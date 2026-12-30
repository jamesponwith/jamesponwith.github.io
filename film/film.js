// Hands what film.wasm computes to WebGL2. The shapes, motion, camera and shaders are all Blood.
const calm = matchMedia('(prefers-reduced-motion: reduce)')

export async function open(canvas, base = new URL('.', import.meta.url)) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' })
  if (!gl) throw Error('This browser has no WebGL2.')
  const load = async (name) => {
    const r = await fetch(new URL(name, base))
    if (!r.ok) throw Error(`${name} did not load (HTTP ${r.status}).`)
    return r.arrayBuffer()
  }
  const [code, courts] = await Promise.all([load('film.wasm'), load('courts.bin')])
  const { instance: { exports: e } } = await WebAssembly.instantiate(code, {})
  e.__wasm_call_ctors?.()

  const room = (bytes) => {
    const at = e.blood_alloc(bytes, 16) >>> 0
    if (!at) throw Error('Out of memory.')
    return at
  }
  const sizesAt = room(36)
  e.film_sizes(sizesAt, 9)
  const [SEED, DOT, ORB, STATE, INPUT, SCENE, lights, most, orbs] = new Uint32Array(e.memory.buffer.slice(sizesAt, sizesAt + 36))
  const courtsAt = room(courts.byteLength), seeds = room(SEED * lights), state = room(STATE), input = room(INPUT)
  const was = room(12 * lights), dots = room(DOT * most), balls = room(ORB * orbs), scene = room(SCENE), text = room(16384)
  new Uint8Array(e.memory.buffer, courtsAt, courts.byteLength).set(new Uint8Array(courts))
  e.film_open(courtsAt, courts.byteLength / 2, seeds, lights, state, 1)

  const shader = (which) => new TextDecoder().decode(new Uint8Array(e.memory.buffer, text, e.film_shader(which, text, 16384))).trim()
  const program = (vertex, pixel) => {
    const p = gl.createProgram()
    for (const [type, which] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, pixel]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, shader(which)); gl.compileShader(s); gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join(''))
    const at = {}
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); at[name] = gl.getUniformLocation(p, name) }
    return { p, at }
  }
  const dot = program(0, 1), orb = program(2, 3), shrink = program(4, 5), spread = program(4, 6), finish = program(4, 7)

  const none = gl.createVertexArray(), array = gl.createVertexArray(), buffer = gl.createBuffer()
  gl.bindVertexArray(array)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, DOT * most, gl.STREAM_DRAW)
  for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, DOT, i * 12); gl.vertexAttribDivisor(i, 1) }

  // Light adds up past white and spills over, so the picture is kept in half floats where it can be.
  const deep = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')
  const target = (w, h, depth) => {
    const picture = gl.createTexture(), frame = gl.createFramebuffer(), store = depth && gl.createRenderbuffer()
    gl.bindTexture(gl.TEXTURE_2D, picture)
    gl.texImage2D(gl.TEXTURE_2D, 0, deep ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, deep ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, picture, 0)
    if (depth) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, store)
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, store)
    }
    return { picture, frame, store, w, h }
  }
  let main, halos = [], px = 1, detail = 1
  function resize() {
    px = Math.min(devicePixelRatio || 1, 2) * detail
    const w = Math.max(Math.round(canvas.clientWidth * px), 2), h = Math.max(Math.round(canvas.clientHeight * px), 2)
    if (main?.w === w && main.h === h) return
    for (const t of [main, ...halos]) if (t) { gl.deleteTexture(t.picture); gl.deleteFramebuffer(t.frame); if (t.store) gl.deleteRenderbuffer(t.store) }
    canvas.width = w; canvas.height = h
    main = target(w, h, true)
    halos = Array.from({ length: 6 }, (_, i) => target(Math.max(w >> (i + 1), 1), Math.max(h >> (i + 1), 1)))
  }

  function draw(goal, passed, drift, still) {
    resize()
    new Float32Array(e.memory.buffer, input, 7).set([goal, passed, canvas.clientWidth, canvas.clientHeight, ...drift, still ? 1 : 0])
    e.film_frame(state, 1, input, 1, seeds, lights, was, lights, dots, most, balls, orbs, scene, 1)
    const S = new Float32Array(e.memory.buffer, scene, SCENE / 4), O = new Float32Array(e.memory.buffer, balls, orbs * ORB / 4)
    const right = S.subarray(32, 35), up = S.subarray(36, 39), ahead = S.subarray(40, 43), eye = S.subarray(44, 47), count = S[47], lens = S.subarray(48, 52)

    gl.bindFramebuffer(gl.FRAMEBUFFER, main.frame)
    gl.viewport(0, 0, main.w, main.h)
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.useProgram(orb.p); gl.bindVertexArray(none)
    gl.uniformMatrix4fv(orb.at.view, false, S, 0, 16); gl.uniform4fv(orb.at.lens, lens)
    for (const [name, value] of Object.entries({ right, up, ahead, eye })) gl.uniform3fv(orb.at[name], value)
    for (let i = 0; i < orbs; i++) {
      const o = i * ORB / 4
      if (O[o + 11] <= 0) continue
      gl.uniform4fv(orb.at.place, O, o, 4); gl.uniform3fv(orb.at.ox, O, o + 4, 3); gl.uniform3fv(orb.at.oy, O, o + 7, 3); gl.uniform2fv(orb.at.trait, O, o + 10, 2)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    gl.useProgram(dot.p); gl.bindVertexArray(array); gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, DOT * most, gl.STREAM_DRAW) // a fresh store, so the GPU never waits for the last frame
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Uint8Array(e.memory.buffer, dots, count * DOT))
    gl.uniformMatrix4fv(dot.at.view, false, S, 0, 16); gl.uniformMatrix4fv(dot.at.before, false, S, 16, 16)
    gl.uniform2f(dot.at.screen, main.w, main.h); gl.uniform1f(dot.at.px, px); gl.uniform1f(dot.at.focal, lens[1])
    gl.uniform1f(dot.at.focus, S[35]); gl.uniform1f(dot.at.blur, S[39]); gl.uniform1f(dot.at.shutter, S[43])
    // Felt hides the felt behind it; light only adds up.
    for (const felt of S[55] < 1 ? [1, 0] : [0]) {
      gl.depthMask(felt === 1); gl.uniform1f(dot.at.felt, felt)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count)
    }
    gl.depthMask(true)

    // The halo: halve the picture six times, then add the halves back up.
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(none); gl.blendFunc(gl.ONE, gl.ONE)
    const pass = (p, from, to, add) => {
      gl[add ? 'enable' : 'disable'](gl.BLEND)
      gl.useProgram(p.p)
      gl.bindFramebuffer(gl.FRAMEBUFFER, to?.frame ?? null)
      gl.viewport(0, 0, to?.w ?? main.w, to?.h ?? main.h)
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from.picture); gl.uniform1i(p.at.picture, 0)
      if (p.at.texel) gl.uniform2f(p.at.texel, 1 / from.w, 1 / from.h)
    }
    const fill = () => gl.drawArrays(gl.TRIANGLES, 0, 3)
    halos.forEach((h, i) => { pass(shrink, i ? halos[i - 1] : main, h); fill() })
    for (let i = halos.length - 1; i > 0; i--) { pass(spread, halos[i], halos[i - 1], true); fill() }
    pass(finish, main, null)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, halos[0].picture); gl.uniform1i(finish.at.halo, 1)
    gl.uniform3fv(finish.at.mood, S.subarray(52, 55)); gl.uniform1f(finish.at.time, still ? 0 : performance.now() / 1000)
    fill()
  }

  return {
    draw,
    /** Takes a cell down; false when it is down already or is the last one up. */
    fail: (cell) => e.film_fail(state, 1, cell) === 1,
    /** What the router is doing: each cell's health and its share of the traffic. */
    cells: () => { const c = new Float32Array(e.memory.buffer, state, 9); return [0, 1, 2].map((i) => ({ up: c[6 + i] <= 0, share: c[3 + i] })) },
    /** The part of full resolution to draw at. */
    detail: (part) => { detail = part },
  }
}

/** Runs the film behind the page: chapter k is reached when the k-th section is in the middle of the screen. */
export async function run(canvas, sections, after) {
  const film = await open(canvas)
  const drift = [0, 0]
  let last = 0, drawn = -1, part = 1, spent = 0, frames = 0, before = 0
  const goal = () => {
    const middle = innerHeight / 2, at = sections.map((s) => { const r = s.getBoundingClientRect(); return r.top + r.height / 2 - middle })
    if (at[0] >= 0) return 0
    for (let k = 1; k < at.length; k++) if (at[k] > 0) return k - at[k] / (at[k] - at[k - 1])
    const box = sections.at(-1).getBoundingClientRect()
    return at.length - 1 + Math.min(-at.at(-1) / (box.height / 2 + middle), 1)
  }
  function frame(now) {
    requestAnimationFrame(frame)
    const covered = after.getBoundingClientRect().top <= 0
    if (covered) { last = 0; return }
    const passed = last ? (now - last) / 1000 : 0
    last = now
    if (calm.matches) {
      // No motion of its own and no flight between chapters: each is a still.
      const s = Math.round(goal()), key = `${s} ${innerWidth} ${innerHeight}`
      if (key !== drawn) { drawn = key; film.draw(s, 0, [0, 0], true) }
      return
    }
    drawn = -1
    film.draw(goal(), passed, drift, false)
    // A GPU that cannot keep up gets fewer pixels. If that does not help, the browser is holding the rate down
    // (30 a second in low power mode), so the sharp picture comes back for good.
    if (part === 0 || passed <= 0 || passed > 0.2) return
    spent += passed
    if (++frames < 60) return
    const each = spent / frames
    spent = frames = 0
    if (before && each > before * 0.93) { part = 0; film.detail(1) }
    else if (each > 0.024 && part > 0.5) { before = each; part *= 0.8; film.detail(part) }
    else before = 0
  }
  addEventListener('pointermove', (p) => { if (p.pointerType !== 'touch') { drift[0] = p.clientX / innerWidth * 2 - 1; drift[1] = p.clientY / innerHeight * 2 - 1 } }, { passive: true })
  requestAnimationFrame(frame)
  return film
}
