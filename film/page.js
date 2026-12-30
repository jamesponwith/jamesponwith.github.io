// The page round the film: which chapter shows, the cells, and the list of work.
import { open, run } from './film.js'

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement
const sections = $$('.ch'), words = $$('.words'), marks = $$('.score a'), after = $('#after')

// ---- Which chapter is up
let shown = -1
function follow() {
  const middle = innerHeight / 2
  const off = sections.map((s) => { const r = s.getBoundingClientRect(); return (r.top + r.height / 2 - middle) / r.height })
  const k = off.reduce((best, x, i) => Math.abs(x) < Math.abs(off[best]) ? i : best, 0)
  words.forEach((w, i) => w.classList.toggle('on', i === k && (Math.abs(off[i]) < 0.36 || (i === 0 && off[0] > 0))))
  root.classList.toggle('past', off[0] < -0.3)
  root.classList.toggle('after', after.getBoundingClientRect().top < middle)
  if (k !== shown) { shown = k; marks.forEach((m, i) => i === k ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current')) }
}
addEventListener('scroll', follow, { passive: true })
addEventListener('resize', follow)
follow()
// A chapter is best seen from its middle, not from its top edge.
marks.forEach((m, i) => m.addEventListener('click', (c) => {
  c.preventDefault()
  const r = sections[i].getBoundingClientRect()
  scrollTo({ top: i ? scrollY + r.top + (r.height - innerHeight) / 2 : 0 })
  history.replaceState(null, '', m.hash)
}))

// ---- The film
// No film, or the browser took the GPU back: the still picture, and nothing to press.
const still = () => { root.classList.add('still'); $('.cells').hidden = true; $('#route').hidden = true }
$('#film').addEventListener('webglcontextlost', still)
const film = run($('#film'), sections, after)
film.then((f) => {
  if (calm) { $('.cells').hidden = true; $('#route').hidden = true; return } // stills have no traffic to move
  const buttons = $$('[data-cell]'), said = $('#route'), names = 'ABC'
  let last = ''
  buttons.forEach((b, i) => b.addEventListener('click', () => {
    if (!f.fail(i) && f.cells()[i].up) said.textContent = `Cell ${names[i]} is the last one up, so it stays up.`
  }))
  setInterval(() => {
    if (shown !== 2) return
    const cells = f.cells(), up = cells.map((c, i) => c.up ? names[i] : '').join('')
    cells.forEach((c, i) => { $('span', buttons[i]).textContent = `${Math.round(c.share * 100)}%`; buttons[i].classList.toggle('down', !c.up) })
    if (up !== last && last) said.textContent = up.length === 3 ? 'All three cells are back and sharing the traffic.' : `Traffic is moving to ${[...up].map((n) => `cell ${n}`).join(' and ')}.`
    last = up
  }, 120)
}, (error) => { console.error(error); still() })
window.film = film

// ---- All the work, from the same list every design of this site uses. Last, so the film never waits on it.
const media = (p) => {
  const m = p.media
  if (!m) return `<pre>${p.term.map(esc).join('\n')}</pre>`
  if (m.type === 'img') return `<img src="${m.src}" alt="${esc(p.title)}" loading="lazy" decoding="async">`
  return `<video src="${m.src}" poster="${m.poster}" muted loop playsinline preload="none" ${calm ? 'controls' : 'data-auto'} aria-label="${esc(p.title)} demo"></video>`
}
const link = (l) => `<a href="${l.href}"${/^https?:/.test(l.href) ? ' target="_blank" rel="noopener"' : ''}>${esc(l.label)}</a>`
// These have a shape of their own in the film. It plays in their row.
const SCENES = { rocketlab: 10, aegis: 11, strata: 12 }
$('#list').innerHTML = SITE.projects.map((p) => `<details name="work" id="p-${p.id}">
  <summary><h3>${esc(p.title)}</h3><span class="kind">${esc(p.subtitle)}</span><span>${p.year}</span></summary>
  <div class="more"><div class="text"><p>${esc(p.blurb)}</p>${p.bullets ? `<ul>${p.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
  <p class="stack">${p.stack.map(esc).join(', ')}</p>${p.links.length ? `<p class="links">${p.links.map(link).join('')}</p>` : ''}</div><div class="seen">${p.id in SCENES ? `<div class="live" data-scene="${SCENES[p.id]}"></div>` : ''}${media(p)}</div></div>
</details>`).join('')
$('#list').addEventListener('toggle', (t) => $$('video[data-auto]', t.target).forEach((v) => t.target.open ? v.play().catch(() => {}) : v.pause()), true)
// One more canvas, made when the first such row opens, moves to whichever row is open.
let spare
$('#list').addEventListener('toggle', async ({ target }) => {
  const slot = $('.live', target)
  if (!slot || !target.open) return
  spare ??= (async () => { const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); return { canvas, film: await open(canvas) } })()
  const { canvas, film } = await spare.catch(() => ({}))
  if (!film) { slot.remove(); return }
  slot.append(canvas)
  let last = performance.now()
  const draw = (now) => {
    if (!target.open || canvas.parentNode !== slot) return
    const r = slot.getBoundingClientRect()
    if (r.bottom > 0 && r.top < innerHeight) film.draw(+slot.dataset.scene, (now - last) / 1000, [0, 0], calm)
    last = now
    if (!calm) requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)
}, true)
$('#bio').insertAdjacentHTML('beforeend', SITE.about.map((t) => `<p>${esc(t)}</p>`).join(''))
