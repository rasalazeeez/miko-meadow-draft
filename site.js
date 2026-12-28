{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* phone nav: keep the current page in view */
{ const a = $('.nav [aria-current]'), n = $('.nav'); if (a && n && n.scrollWidth > n.clientWidth) n.scrollLeft = a.offsetLeft - n.offsetLeft - 16; }

/* Follow the Journey: subscription only, never mixed with enquiries */
const dlg = $('#follow');
$$('[data-follow]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); if (dlg && dlg.showModal) dlg.showModal(); }));
if (dlg) {
  $$('[data-close]', dlg).forEach(b => b.addEventListener('click', () => dlg.close()));
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $('form', dlg).addEventListener('submit', e => { e.preventDefault(); $('.out', dlg).textContent = 'Nothing was sent. Subscriptions open once consent records and the CRM are connected.'; });
}

/* filters on hubs */
$$('[data-filters]').forEach(bar => {
  const list = $(bar.dataset.filters);
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('button', bar).forEach(x => x.setAttribute('aria-pressed', x === b));
    const f = b.dataset.f;
    $$('[data-cat]', list).forEach(it => { it.hidden = f !== 'all' && !it.dataset.cat.split(' ').includes(f); });
  });
});

/* contact: reason can arrive from the link, e.g. #contact-project */
const form = $('#contactForm');
if (form) {
  const pick = () => { const m = location.hash.match(/^#contact-(\w+)/); if (!m) return; const r = $(`input[value="${m[1]}"]`, form); if (r) r.checked = true; $('#contact').scrollIntoView(); };
  pick(); addEventListener('hashchange', pick);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const out = $('.out', form);
    if (!form.reportValidity()) return;
    out.textContent = 'Not sent. This form is not connected yet, so nothing left this page. Please use LinkedIn for now.';
  });
}

/* copy link on notes */
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(location.href); b.textContent = 'Link copied'; }
  catch { b.textContent = 'Copy blocked here: use the address bar'; }
}));

/* Miko in the footer: runs in, points at the lantern, waits; runs on when the footer leaves view */
const ft = $('.ft'), miko = $('.miko');
if (ft && miko) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const noart = () => miko.classList.add('noart');
  $$('img', miko).forEach(i => { if (i.complete && !i.naturalWidth) noart(); else i.addEventListener('error', noart); });
  const set = s => { miko.dataset.s = s; const ph = $('.ph', miko); if (ph) ph.textContent = s === 'point' ? 'Point pose · art to come' : 'Run pose · art to come'; };
  let t;
  if (still) set('point');
  else new IntersectionObserver(([e]) => {
    clearTimeout(t);
    if (e.isIntersecting) { if (miko.dataset.s === 'point' || miko.dataset.s === 'run') return;
      miko.style.transition = 'none'; miko.dataset.s = 'away'; miko.offsetWidth; miko.style.transition = '';
      set('run'); t = setTimeout(() => set('point'), 1350); }
    else if (miko.dataset.s === 'run' || miko.dataset.s === 'point') { set('leave'); t = setTimeout(() => { miko.dataset.s = 'away'; }, 1650); }
  }, { threshold: .4 }).observe(ft);
  $$('.ft .cta').forEach(b => { b.addEventListener('click', () => { b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 900); }); });
}

/* CMS-editable content: fills in any element whose id matches a key in
   content/site.json (shared across every page) or content/<page>.json
   (e.g. about.html reads content/about.json). If a fetch fails for any
   reason (offline, blocked, file missing), nothing happens and the
   static content already baked into the HTML stays as-is.
   Text elements get their textContent replaced; <img> gets a new src;
   <video> gets a new poster; <meta> gets a new content attribute; an
   inline SVG <image> gets a new href. The special key "share_image"
   updates both the og:image and twitter:image meta tags at once. */
(() => {
  const setCmsValue = (id, value) => {
    const el = document.getElementById(id);
    if (!el) return;
    const tag = el.tagName;
    if (tag === 'IMG') el.src = value;
    else if (tag === 'VIDEO') el.poster = value;
    else if (tag === 'META') el.setAttribute('content', value);
    else if (tag === 'image' || tag === 'IMAGE') el.setAttribute('href', value);
    else el.textContent = value;
  };
  const applyCmsData = d => {
    if (!d) return;
    Object.keys(d).forEach(k => {
      if (k === 'share_image') { setCmsValue('ogImage', d[k]); setCmsValue('twitterImage', d[k]); return; }
      setCmsValue(k, d[k]);
    });
  };
  let stem = location.pathname.split('/').pop().replace(/\.html$/, '');
  if (!stem) stem = 'index';
  fetch('content/site.json').then(r => r.ok ? r.json() : null).then(applyCmsData).catch(() => {});
  fetch(`content/${stem}.json`).then(r => r.ok ? r.json() : null).then(applyCmsData).catch(() => {});
})();
}
