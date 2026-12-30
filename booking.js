// Academy schedule and booking: <script src="booking.js" defer></script> then <aat-booking></aat-booking>.
// Same database, spots, waitlist and roster as the All About Tennis app (aat-mobile). The key is the
// public one the app ships with; every rule lives in the database functions. No payment here.
(() => {
  const API = 'https://pzalaszmsbafmnehnzgs.supabase.co';
  const KEY = 'sb_publishable_aGHjoMoKffvLduEXhcrGDg_tPhobxhn';
  const EMAIL = 'AllAboutTennisAcademy@gmail.com';
  const APP = 'https://apps.apple.com/app/id6801365777';
  const PRIVACY = 'https://allabouttennis.com/policies/privacy-policy';
  const tz = { timeZone: 'America/Phoenix' }; // the academy's clock, wherever the visitor is

  const CSS = `
    :host { display: block; scroll-margin-top: 110px; color: #1c1c1c; font: 16px/1.5 Inter, system-ui, sans-serif; text-align: left; }
    * { box-sizing: border-box; }
    .bar { display: flex; flex-wrap: wrap; gap: 8px; margin: 0 0 16px; }
    button { font: inherit; cursor: pointer; border: 0; border-radius: 999px; padding: 10px 18px; background: #e8edf3; color: #002244; font-weight: 600; }
    button[aria-pressed=true] { background: #003366; color: #fff; }
    button:focus-visible, input:focus-visible, a:focus-visible { outline: 3px solid #f5c518; outline-offset: 2px; }
    button:disabled { opacity: .55; cursor: default; }
    .go { background: #f5c518; color: #001a33; font-weight: 700; width: 100%; padding: 13px; }
    .link { background: none; color: #a11; padding: 4px; }
    h3 { font-size: 1.05em; margin: 22px 0 8px; color: #002244; }
    .card { background: #fff; border-radius: 12px; border-left: 4px solid #f5c518; box-shadow: 0 2px 8px rgba(0,26,51,.1); padding: 14px 16px; margin: 0 0 10px; }
    .row { display: flex; gap: 12px; justify-content: space-between; align-items: center; flex-wrap: wrap; }
    .title { font-weight: 700; color: #002244; }
    .off .title { text-decoration: line-through; }
    .dim { color: #555; font-size: .93em; }
    .err { color: #a11; font-weight: 600; }
    .ok { background: #e7f4ea; border-left-color: #2e7d32; }
    form { display: grid; gap: 10px; margin-top: 14px; }
    label { font-weight: 600; font-size: .93em; display: grid; gap: 4px; }
    input { font: inherit; font-size: max(16px, 1em); padding: 11px 12px; border: 1px solid #8a97a6; border-radius: 8px; width: 100%; background: #fff; color: inherit; }
    a { color: #003366; }`;

  // Text always goes in as text, never as HTML.
  const h = (tag, props = {}, ...kids) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in el ? (el[k] = v) : el.setAttribute(k, v);
    el.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false));
    return el;
  };
  const day = (iso) => new Date(iso).toLocaleDateString('en-US', { ...tz, weekday: 'long', month: 'long', day: 'numeric' });
  const clock = (iso) => new Date(iso).toLocaleTimeString('en-US', { ...tz, hour: 'numeric', minute: '2-digit' });
  const span = (x) => `${clock(x.starts_at)} – ${clock(x.ends_at)}`;
  const details = (...xs) => xs.filter(Boolean).join(' · ');

  const mailed = (who) => `A confirmation is on its way to ${who.p_email.trim()}.`;

  let device;
  const deviceId = () => {
    try { device ??= localStorage.getItem('aat.device'); } catch {}
    if (!device) {
      device = 'web-' + Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
      try { localStorage.setItem('aat.device', device); } catch {} // private mode: works until the tab closes
    }
    return device;
  };

  class Booking extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      this.attachShadow({ mode: 'open' }).append(h('style', { textContent: CSS }), (this.box = h('div', { 'aria-live': 'polite' })));
      this.s = { tab: 'classes', who: 'all', minutes: 60, open: null, contact: { player: '', phone: '', email: '' } };
      this.load();
      // Left open for a while: fresh spots when they come back, unless they're filling in the form.
      document.addEventListener('visibilitychange', () => { if (!document.hidden && !this.s.open && !this.s.sending) this.load(true); });
    }
    async call(path, body) {
      const offline = "Couldn't connect. Check your internet and try again.";
      const res = await fetch(`${this.getAttribute('api') ?? API}/rest/v1/${path}`, {
        method: body ? 'POST' : 'GET',
        headers: { apikey: KEY, 'Content-Type': 'application/json' },
        body: body && JSON.stringify(body),
      }).catch(() => { throw new Error(offline); });
      const text = await res.text();
      if (res.ok) return text ? JSON.parse(text) : null;
      let e = {};
      try { e = JSON.parse(text); } catch {}
      throw new Error(e.code === 'P0001' ? e.message : 'Something went wrong. Please try again.'); // P0001: written for the customer
    }
    set(change) { Object.assign(this.s, change); this.render(); }
    async load(quiet) {
      const s = this.s;
      const minutes = s.minutes;
      try {
        const [classes, slots, mine] = await Promise.all([
          this.call(`classes?select=*,booked_count&order=starts_at&ends_at=gt.${new Date().toISOString()}`),
          this.call('rpc/lesson_slots', { p_minutes: minutes }),
          this.call('rpc/my_bookings', { p_device: deviceId() }),
        ]);
        if (minutes === s.minutes) this.set({ classes, slots, mine, error: null }); // else a newer load is on its way
      } catch (e) { if (!quiet) this.set({ error: e.message }); }
    }
    open(id) {
      this.set({ open: id, formError: null, done: null });
      const card = this.box.querySelector('form')?.closest('.card');
      if (!card) return;
      card.tabIndex = -1;
      card.focus({ preventScroll: true });
      card.scrollIntoView({ block: 'center', behavior: 'smooth' }); // it opens below the fold on a phone
    }
    pick(label, on, change) {
      return h('button', { type: 'button', 'aria-pressed': String(on), textContent: label, onclick: () => { this.set({ open: null, ...change }); if (change.minutes) this.load(); } });
    }
    form(label, send) {
      const { contact, sending, formError } = this.s;
      const field = (key, text, props) =>
        h('label', {}, text, h('input', { name: key, value: contact[key], required: true, oninput: (e) => { contact[key] = e.target.value; }, ...props }));
      return h('form', {
        onsubmit: async (e) => {
          e.preventDefault();
          if (this.s.sending) return;
          this.set({ sending: true, formError: null });
          try {
            const done = await send({ p_device: deviceId(), p_token: null, p_player: contact.player, p_phone: contact.phone, p_email: contact.email });
            contact.player = ''; // ready for a second child
            this.set({ sending: false, open: null, done, booked: true });
            this.scrollIntoView({ behavior: 'smooth' });
          } catch (err) { this.set({ sending: false, formError: err.message }); }
          this.load();
        },
      },
        field('player', "Player's name", { autocomplete: 'name', maxLength: 60 }),
        field('phone', "Phone (a parent's, for juniors)", { type: 'tel', autocomplete: 'tel', maxLength: 20 }),
        field('email', 'Email (for your confirmation and any changes)', { type: 'email', autocomplete: 'email', maxLength: 254 }),
        formError && h('div', { className: 'err', textContent: formError }),
        h('button', { className: 'go', disabled: Boolean(sending), textContent: sending ? 'Booking…' : label }),
        h('div', { className: 'dim' }, 'Pay at the academy. We use your details only to run your booking. ', h('a', { href: PRIVACY, target: '_blank', rel: 'noopener', textContent: 'Privacy policy' })));
    }
    opener(id, label) {
      return this.s.open !== id && h('button', { type: 'button', textContent: label, onclick: () => this.open(id) });
    }
    classCard(c) {
      const left = Math.max(0, (c.capacity ?? 0) - c.booked_count);
      const spots = c.cancelled ? 'Cancelled' : c.capacity === null ? null : left === 0 ? 'Full' : left === 1 ? '1 spot left' : `${left} spots left`;
      const bookable = !c.cancelled && c.capacity !== null && new Date(c.starts_at) > new Date();
      return h('div', { className: c.cancelled ? 'card off' : 'card' },
        h('div', { className: 'row' },
          h('div', {},
            h('div', { className: 'title', textContent: c.title }),
            h('div', { textContent: span(c) }),
            h('div', { className: 'dim', textContent: details(c.level, c.coach && `with ${c.coach}`, c.location, c.price, spots) }),
            c.notes && h('div', { className: 'dim', textContent: c.notes })),
          bookable && this.opener(c.id, left ? 'Reserve' : 'Join waitlist'),
          c.capacity === null && !c.cancelled && h('a', { href: `mailto:${EMAIL}?subject=${encodeURIComponent(c.title)}`, textContent: 'Email us' })),
        c.description && h('div', { className: 'dim', textContent: c.description }),
        bookable && this.s.open === c.id && this.form(left ? 'Reserve this spot' : 'Join the waitlist', async (who) => {
          const got = await this.call('rpc/book_class', { ...who, p_class: c.id });
          return got === 'waitlist'
            ? `${who.p_player.trim()} is on the waitlist for ${c.title}, ${day(c.starts_at)}. We'll email ${who.p_email.trim()} if a spot opens.`
            : `${who.p_player.trim()} is booked: ${c.title}, ${day(c.starts_at)}, ${span(c)}. ${mailed(who)}`;
        }));
    }
    byDay(rows, draw) {
      const groups = new Map();
      for (const r of rows) groups.set(day(r.starts_at), [...(groups.get(day(r.starts_at)) ?? []), r]);
      return [...groups].map(([title, xs]) => h('section', {}, h('h3', { textContent: title }), draw(xs)));
    }
    lessons() {
      const { slots, minutes, open } = this.s;
      const id = (x) => x.coach + x.starts_at;
      const coaches = new Set(slots.map((x) => x.coach)).size;
      const chosen = slots.find((x) => id(x) === open);
      return [
        h('div', { className: 'bar' }, [30, 60, 90].map((m) => this.pick(`${m} minutes`, m === minutes, { minutes: m }))),
        this.s.formError && !chosen && h('p', { className: 'err', textContent: this.s.formError }), // the time went while they typed
        !slots.length && h('p', { textContent: 'No times open for that length right now. Try a shorter lesson.' }),
        this.byDay(slots, (xs) => h('div', {},
          h('div', { className: 'bar' }, xs.map((x) => h('button', {
            type: 'button', 'aria-pressed': String(id(x) === open),
            textContent: clock(x.starts_at) + (coaches > 1 ? ` · ${x.coach}` : ''),
            onclick: () => this.open(id(x)),
          }))),
          chosen && xs.includes(chosen) && h('div', { className: 'card' },
            h('div', { className: 'title', textContent: `${day(chosen.starts_at)}, ${span(chosen)}` }),
            h('div', { className: 'dim', textContent: details(`Private lesson with ${chosen.coach}`, chosen.location, chosen.price) }),
            this.form('Book this lesson', async (who) => {
              await this.call('rpc/book_lesson', { ...who, p_coach: chosen.coach, p_starts: chosen.starts_at, p_minutes: minutes });
              return `${who.p_player.trim()} is booked: private lesson with ${chosen.coach}, ${day(chosen.starts_at)}, ${span(chosen)}. ${mailed(who)}`;
            })))),
      ];
    }
    mineCard(b) {
      const status = b.cancelled ? 'Cancelled by the academy' : b.place ? `Waitlist, #${b.place} in line` : 'Booked';
      return h('div', { className: 'card row' },
        h('div', {},
          h('div', { className: 'title', textContent: `${status}: ${b.title}` }),
          h('div', { textContent: `${day(b.starts_at)}, ${span(b)}` }),
          h('div', { className: 'dim', textContent: b.player })),
        !b.cancelled && h('button', {
          type: 'button', className: 'link', textContent: this.s.confirm === b.id ? 'Tap again to cancel' : 'Cancel', 'aria-label': `Cancel ${b.title} for ${b.player}`,
          onclick: async () => {
            if (this.s.confirm !== b.id) return this.set({ confirm: b.id });
            try {
              await this.call('rpc/cancel_booking', { p_device: deviceId(), p_booking: b.id });
              this.set({ confirm: null, booked: false, done: `Cancelled: ${b.title}, ${day(b.starts_at)}, ${b.player}.` });
            } catch (e) { this.set({ done: null, error: e.message }); }
            this.load();
          },
        }));
    }
    render() {
      // Everything is redrawn, so put the cursor back where it was.
      const at = this.shadowRoot.activeElement;
      const id = (el) => el.name || el.getAttribute('aria-label') || el.textContent;
      this.draw();
      if (!at || at.isConnected) return;
      const same = [...this.box.querySelectorAll(at.tagName)].filter((el) => id(el) === id(at));
      if (same.length === 1) same[0].focus({ preventScroll: true });
    }
    draw() {
      const { classes, mine, error, done, tab, who } = this.s;
      const confirmed = done && h('div', { className: 'card ok' }, h('div', { className: 'title', textContent: done }),
        this.s.booked && h('div', { className: 'dim' }, 'To cancel, come back to this page on this device, or reply to the email. Questions? ', h('a', { href: `mailto:${EMAIL}`, textContent: EMAIL }), '. Want reminders? Book in the ', h('a', { href: APP, target: '_blank', rel: 'noopener', textContent: 'All About Tennis app' }), '.'));
      // A booking that went through must never be hidden by a reload that didn't.
      if (error) return this.box.replaceChildren(...[confirmed].filter(Boolean), h('p', { className: 'err', textContent: error }), h('button', { type: 'button', textContent: 'Try again', onclick: () => { this.set({ error: null }); this.load(); } }));
      if (!classes) return this.box.replaceChildren(h('p', { textContent: 'Loading the schedule…' }));
      const shown = classes.filter((c) => who === 'all' || c.audience === who);
      this.box.replaceChildren(...[
        confirmed,
        mine.length > 0 && h('section', {}, h('h3', { textContent: 'Your bookings on this device' }), mine.map((b) => this.mineCard(b))),
        h('div', { className: 'bar' }, this.pick('Classes', tab === 'classes', { tab: 'classes' }), this.pick('Private lessons', tab === 'lessons', { tab: 'lessons' })),
        ...(tab === 'lessons' ? this.lessons() : [
          h('div', { className: 'bar' }, [['all', 'All'], ['adults', 'Adults'], ['juniors', 'Juniors']].map(([k, t]) => this.pick(t, who === k, { who: k }))),
          !shown.length && h('p', { textContent: 'No classes scheduled right now. Check back soon.' }),
          ...this.byDay(shown, (xs) => h('div', {}, xs.map((c) => this.classCard(c)))),
        ]),
        h('p', { className: 'dim', textContent: 'All times are Arizona time.' }),
      ].flat().filter(Boolean));
    }
  }
  customElements.define('aat-booking', Booking);
})();
