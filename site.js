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
  /* Pages under case-studies/ (case-study-01.html, case-study-02.html, and
     every CMS-generated case study) live one directory below the rest of
     the site, but their CMS-stored content (hero banners, the shared
     footer rig images, etc.) still carries plain site-root-relative
     paths like "assets/...", same as on every other page. Rather than
     migrating every stored JSON value, resolve such a path at render
     time against how deep the current page actually sits. */
  const nestedUnderCaseStudies = /\/case-studies\/[^/]+$/.test(location.pathname);
  const assetPrefix = nestedUnderCaseStudies ? '../' : '';
  const resolveAsset = v => {
    if (!assetPrefix || typeof v !== 'string') return v;
    if (/^([a-zA-Z][a-zA-Z0-9+.-]*:|\/\/|\/|\.\.\/)/.test(v)) return v; // absolute, scheme, or already relative-up
    return assetPrefix + v;
  };
  const setCmsValue = (id, value) => {
    const el = document.getElementById(id);
    if (!el) return;
    const tag = el.tagName;
    if (tag === 'IMG') el.src = resolveAsset(value);
    else if (tag === 'VIDEO') el.poster = resolveAsset(value);
    else if (tag === 'META') el.setAttribute('content', value); // most meta fields are plain text; see share_image below for the image ones
    else if (tag === 'image' || tag === 'IMAGE') el.setAttribute('href', resolveAsset(value));
    else el.textContent = value;
  };
  const applyCmsData = d => {
    if (!d) return;
    Object.keys(d).forEach(k => {
      if (k === 'share_image') {
        const v = resolveAsset(d[k]);
        setCmsValue('ogImage', v); setCmsValue('twitterImage', v);
        return;
      }
      setCmsValue(k, d[k]);
    });
  };
  let stem = location.pathname.split('/').pop().replace(/\.html$/, '');
  if (!stem) stem = 'index';
  fetch(`${assetPrefix}content/site.json`).then(r => r.ok ? r.json() : null).then(applyCmsData).catch(() => {});
  const pageDataPromise = fetch(`${assetPrefix}content/${stem}.json`).then(r => r.ok ? r.json() : null).catch(() => null);
  pageDataPromise.then(applyCmsData);

  /* New-style case studies (created from the CMS, one JSON file per page
     in content/case-studies/, matching the live page's own filename).
     Only does anything on a page built from templates/case-study.html,
     which has empty #heroStats / #sections containers to fill. */
  const sectionsEl = document.getElementById('sections');
  const heroStatsEl = document.getElementById('heroStats');
  if (sectionsEl || heroStatsEl) {
    fetch(`${assetPrefix}content/case-studies/${stem}.json`).then(r => r.ok ? r.json() : null).then(d => {
      if (!d) return;
      applyCmsData(d);
      if (heroStatsEl && Array.isArray(d.heroStats)) {
        heroStatsEl.innerHTML = d.heroStats.map(s =>
          `<div><b>${esc(s.num)}</b><span>${esc(s.label)}</span></div>`).join('');
      }
      if (sectionsEl && Array.isArray(d.sections)) {
        sectionsEl.innerHTML = d.sections.map(renderSection).join('');
      }
    }).catch(() => {});
  }

  /* Case Studies hub page: cards appear in this order —
       1. The two hand-built cards already in the HTML (cs1/cs2).
       2. "Extra cards" pinned by hand on the Case Studies page itself
          (content/case-studies.json → extraCards), for featuring
          something or linking outside the auto pipeline entirely.
       3. One card per new-style case study, auto-generated from the
          manifest the build step maintains whenever a case study is
          created or deleted via the CMS — no manual step needed.
     Both sources are awaited together so the order above is always
     right, regardless of which fetch resolves first. */
  const casesEl = document.getElementById('cases');
  if (casesEl) {
    const cardHtml = (href, category, cover, title, meta, summary) => `
      <a class="card" href="${esc(href)}">
      <p class="small">${esc(category || '')}</p>
      <div class="coverimg"><img src="${esc(cover || 'assets/shared/miko.webp')}" alt=""></div>
      <h3>${esc(title || '')}</h3>
      <p class="small" style="color:var(--rust)">${esc(meta || '')}</p>
      <p>${esc(summary || '')}</p>
      <p class="more">Read the case study →</p></a>`;
    Promise.all([
      pageDataPromise,
      fetch(`${assetPrefix}content/case-studies-index.json`).then(r => r.ok ? r.json() : null).catch(() => null),
    ]).then(([pageData, list]) => {
      const extra = (pageData && Array.isArray(pageData.extraCards)) ? pageData.extraCards : [];
      const auto = Array.isArray(list) ? list : [];
      const html =
        extra.map(c => cardHtml(c.link || '#', c.category, c.cover, c.title, c.meta, c.summary)).join('') +
        auto.map(c => cardHtml(`case-studies/${c.urlSlug}.html`, c.cardCategory, c.cover, c.pageTitle, c.cardDate, c.cardSummary)).join('');
      casesEl.insertAdjacentHTML('beforeend', html);
    }).catch(() => {});
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function para(body) {
    return (body || '').split(/\n{2,}/).filter(Boolean)
      .map(p => `<p>${esc(p)}</p>`).join('');
  }

  function renderSection(s) {
    const tint = s.tint ? ' tint' : '';
    const badgeMap = { Real: 'e-real', Simulated: 'e-sim', Illustrative: 'e-ill' };
    const badge = s.badge && badgeMap[s.badge]
      ? `<span class="chip e ${badgeMap[s.badge]}" title="Evidence: ${s.badge}">${s.badge}</span>` : '';
    const small = s.small ? `<p class="small">${esc(s.small)}</p>` : '';
    let right = '';
    switch (s._template || s.type) {
      case 'stats':
        right = `<div class="stats" style="border-top:0;padding-top:0">${
          (s.items || []).map(i => `<div><b>${esc(i.num)}</b><span>${esc(i.label)}</span></div>`).join('')
        }</div>${s.body ? `<div style="margin-top:18px">${para(s.body)}</div>` : ''}`;
        break;
      case 'steps':
        right = `<ol class="steps">${
          (s.items || []).map(i => `<li>${esc(i.title)}${i.sub ? `<br><span class="small">${esc(i.sub)}</span>` : ''}</li>`).join('')
        }</ol>${s.body ? `<div style="margin-top:18px">${para(s.body)}</div>` : ''}`;
        break;
      case 'rows':
        right = `<ol class="rows">${
          (s.items || []).map(i => `<li><b>${esc(i.title)}</b><p>${esc(i.body)}</p></li>`).join('')
        }</ol>`;
        break;
      case 'facts':
        right = `<div class="castgrid">${
          (s.items || []).map(i => `<div><b>${esc(i.label)}</b>${esc(i.value)}</div>`).join('')
        }</div>${s.body ? `<div style="margin-top:18px">${para(s.body)}</div>` : ''}`;
        break;
      case 'frames':
        right = `<div class="frames">${
          (s.items || []).map(i => `<div class="frame">${esc(i.line1)}${i.line2 ? `<br>${esc(i.line2)}` : ''}</div>`).join('')
        }</div>${s.body ? `<div style="margin-top:14px">${para(s.body)}</div>` : ''}`;
        break;
      case 'bars':
        right = `<ul class="bars">${
          (s.items || []).map(i => `<li><span>${esc(i.label)}</span><i style="--p:${Number(i.percent) || 0}%"></i><b>${esc(i.display)}</b></li>`).join('')
        }</ul>${s.note ? `<p class="note" style="margin-top:12px">${esc(s.note)}</p>` : ''}`;
        break;
      case 'inbox':
        right = `<ul class="inbox">${
          (s.items || []).map(i => `<li><span>${esc(i.tag)}</span>${esc(i.label)}</li>`).join('')
        }</ul>${s.body ? `<div style="margin-top:16px">${para(s.body)}</div>` : ''}`;
        break;
      case 'point':
        right = `${para(s.body)}${s.quote ? `<p><b>${esc(s.quote)}</b></p>` : ''}${
          s.ctaText && s.ctaLink ? `<a class="cta" href="${esc(s.ctaLink)}">${esc(s.ctaText)}</a>` : ''}`;
        break;
      case 'text':
      default:
        right = `${s.lead ? `<p class="lead">${esc(s.lead)}</p>` : ''}${para(s.body)}`;
    }
    return `<section class="sec${tint}"><div class="wrap two">
      <div><h2>${esc(s.heading)}</h2>${small}${badge}</div>
      <div>${right}</div>
      </div></section>`;
  }
})();
}
