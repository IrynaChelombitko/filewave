(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const view = $('#view');
  const BASE = 'https://irynachelombitko.github.io/swell/';
  const IMG = (n, small) => `assets/img/fw-${String(n).padStart(2, '0')}${small ? '-s' : ''}.jpg`;
  const RINGS = [
    'M34 22C78 4 168 6 190 38C206 66 182 118 112 126C52 132 8 110 8 72C8 44 30 24 64 14',
    'M150 12C96 2 22 16 12 58C4 98 52 128 112 124C170 120 198 86 188 50C180 24 140 10 100 14',
    'M60 16C110 0 186 14 192 60C198 104 150 130 92 126C36 122 4 92 14 54C20 34 42 22 74 20'
  ];
  const ALTS = ['Couple walking through the meadow', 'Hands with rings on the table', 'Anna laughing by the window', 'Max getting ready, black and white', 'Guests cheering at the door', 'First dance under the lights', 'The dinner table from above', 'Kiss in the farmhouse doorway', 'The dress before the ceremony', 'Max dancing with his grandmother', 'Long table at sunset', 'The two of them at blue hour'];
  const ring = (i) => `<svg class="ring" viewBox="0 0 200 134" preserveAspectRatio="none" aria-hidden="true"><path d="${RINGS[i % 3]}"/></svg>`;
  const FILE_GLYPH = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M6 1H33L47 15V50Q47 55 42 55H6Q1 55 1 50V6Q1 1 6 1Z"/><path d="M33 1V11Q33 15 37 15H47"/></svg>';
  const MARK_LOW = '<svg width="34" height="40" viewBox="0 0 48 56" aria-hidden="true"><path class="mk-body" d="M6 1H33L47 15V50Q47 55 42 55H6Q1 55 1 50V6Q1 1 6 1Z"/><path class="mk-wave" d="M1 44Q8.67 39 16.33 44T31.67 44T47 44V50Q47 55 42 55H6Q1 55 1 50Z"/></svg>';
  const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  const CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>';
  const WAVE = '<svg viewBox="0 0 760 14" aria-hidden="true"><path d="M0 14V8Q30 0 60 8T120 8T180 8T240 8T300 8T360 8T420 8T480 8T540 8T600 8T660 8T720 8T780 8V14Z"/></svg>';
  const THEME_BTN = '<button class="theme-btn" type="button" aria-label="Switch theme"><svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/></svg><svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg></button>';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* toast */
  let toastT;
  const toast = (msg) => {
    const t = $('.toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  };
  const copy = (text) => { try { navigator.clipboard.writeText(text).catch(() => {}); } catch (e) {} };

  /* theme */
  const setTheme = (t) => { document.documentElement.dataset.theme = t; try { localStorage.setItem('fw-theme', t); } catch (e) {} };
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.theme-btn'); if (!btn) return;
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    const said = () => toast(next === 'dark' ? 'Dark theme' : 'Light theme');
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) { setTheme(next); said(); return; }
    /* the new theme spreads from the button as a circle */
    const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => setTheme(next));
    vt.ready.then(() => document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] },
      { duration: 700, easing: 'cubic-bezier(.35,.1,.15,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    vt.finished.then(said, said);
  });

  const fmtBytes = (b) => {
    if (b >= 1e9) return (b / 1e9).toFixed(1) + ' GB';
    if (b >= 1e6) return (b / 1e6).toFixed(1) + ' MB';
    if (b >= 1e3) return Math.round(b / 1e3) + ' KB';
    return b + ' B';
  };
  const fromFiles = (files) => [...files].map((f) => ({ file: f, name: f.name, size: f.size, kind: /^image\//.test(f.type) ? 'photo' : /^video\//.test(f.type) ? 'video' : 'file', thumb: /^image\/(jpeg|png|gif|webp|avif)/.test(f.type) ? URL.createObjectURL(f) : null }));

  /* ---------- choice menu (settings) ---------- */
  let menu = null, menuAnchor = null;
  const closeMenu = (refocus) => {
    if (!menu) return;
    menu.remove(); menu = null;
    if (menuAnchor) { menuAnchor.setAttribute('aria-expanded', 'false'); if (refocus) menuAnchor.focus(); }
    menuAnchor = null;
  };
  function openMenu(anchor, options, current, onPick) {
    closeMenu();
    menu = document.createElement('div');
    menu.className = 'menu'; menu.setAttribute('role', 'menu');
    menu.innerHTML = options.map((o, i) => `<button type="button" role="menuitemradio" aria-checked="${i === current}" data-i="${i}">${CHECK}<span>${esc(o)}</span></button>`).join('');
    document.body.appendChild(menu);
    const r = anchor.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w + 6));
    const top = r.bottom + 6 + h > window.innerHeight - 8 ? r.top - h - 6 : r.bottom + 6;
    menu.style.left = left + 'px'; menu.style.top = top + 'px';
    menuAnchor = anchor; anchor.setAttribute('aria-expanded', 'true'); menu._top = r.top;
    const items = $$('[data-i]', menu);
    (items[current] || items[0]).focus({ preventScroll: true });
    menu.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; onPick(+b.dataset.i); closeMenu(true); });
    menu.addEventListener('keydown', (e) => {
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); closeMenu(true); }
    });
  }
  document.addEventListener('pointerdown', (e) => { if (menu && !menu.contains(e.target) && e.target.closest('[aria-expanded="true"]') !== menuAnchor) closeMenu(); });
  window.addEventListener('resize', () => closeMenu());
  document.addEventListener('scroll', () => { if (menu && menuAnchor && Math.abs(menuAnchor.getBoundingClientRect().top - menu._top) > 4) closeMenu(); }, true);

  const settingsMarkup = (key, list, vals) => `<div class="settings">${list.map((s, i) => `
    <div class="setting"><span id="${key}-l${i}">${s.label}</span><button type="button" data-set="${key}:${i}" aria-haspopup="menu" aria-expanded="false" aria-labelledby="${key}-l${i} ${key}-v${i}"><span id="${key}-v${i}">${s.values[vals[i]]}</span>${CHEV}</button></div>
    ${s.extra ? s.extra(vals[i]) : ''}`).join('')}</div>`;

  /* ---------- the filling panel, shared by Send and the request page ---------- */
  const fillMarkup = (id) => `<div class="level" id="${id}-level">${WAVE}</div><div class="info num"><span class="head" id="${id}-head"></span><div class="row" id="${id}-row"><span class="pct" id="${id}-pct">0%</span><span class="detail" id="${id}-det"></span></div></div>`;
  function paintLevel(id, st, head, detail) {
    const fill = $('#' + id); if (!fill) return;
    const lvl = $('#' + id + '-level'); if (!lvl) return;
    const px = fill.offsetHeight * st.p / 100;
    lvl.style.height = Math.round(px) + 'px';
    fill.classList.toggle('done', st.done);
    fill.classList.toggle('stalled', !!st.paused && !st.done);
    fill.classList.toggle('offline', !!st.offline && !st.done);
    $('#' + id + '-pct').textContent = st.done ? 'Done' : Math.floor(st.p) + '%';
    $('#' + id + '-head').textContent = head;
    $('#' + id + '-det').textContent = detail;
    $('#' + id + '-head').classList.toggle('on-amber', px > fill.offsetHeight - 40);
    $('#' + id + '-row').classList.toggle('on-amber', px > 30);
  }
  function runUpload(st, bytes, onFrame, onDone) {
    cancelAnimationFrame(st.timer);
    st.done = false; st.p = 0; st.paused = false;
    st.dur = reduced ? 1200 : Math.max(2600, Math.min(14000, bytes / 1.4e6));
    st.t0 = performance.now();
    const tick = (now) => {
      if (st.paused) { st.t0 = now - st.p / 100 * st.dur; st.timer = requestAnimationFrame(tick); return; }
      st.p = Math.min(100, ((now - st.t0) / st.dur) * 100);
      onFrame();
      if (st.p < 100) st.timer = requestAnimationFrame(tick);
      else { st.done = true; onFrame(); onDone(); }
    };
    st.timer = requestAnimationFrame(tick);
  }
  const speedAt = (p) => 41e6 + Math.sin(p / 6) * 4e6;
  const timeLeft = (bytes, p) => {
    const secs = Math.max(0, Math.round(bytes * (1 - p / 100) / speedAt(p)));
    return secs > 90 ? Math.ceil(secs / 60) + ' min left' : secs + ' s left';
  };

  /* ---------- SEND ---------- */
  const SAMPLE = [
    { name: 'Kovalenko wedding', meta: '312 photos', size: 18.4e9, thumb: IMG(1, true) },
    { name: 'Album proof v2.pdf', meta: '36 pages', size: 12.4e6 }
  ];
  const BACKGROUNDS = [
    { label: 'Milky Way over the Carpathians', video: true, thumb: 'assets/video/sky.jpg' },
    { label: 'Blue hour above the farmhouse', img: IMG(12), thumb: IMG(12, true) },
    { label: 'Long table at sunset', img: IMG(11), thumb: IMG(11, true) }
  ];
  const SEND_SETTINGS = [
    { label: 'Link works until', values: ['Dec 15', 'Dec 22', 'Jan 7', 'Always'] },
    { label: 'Password', values: ['Off', 'On'], extra: (v) => v ? `<div class="pw"><label for="fw-pw">Password for the page</label><input id="fw-pw" type="text" value="${esc(S.pw)}" autocomplete="off" spellcheck="false"></div>` : '' },
    { label: 'Client can circle', values: ['Up to 40', 'Up to 20', 'Any number', 'Off'] },
    { label: 'Ask for a name', values: ['On', 'Off'] }
  ];
  const S = { files: [], p: 0, done: false, wantLink: false, title: '', note: '', set: [0, 0, 0, 0], pw: 'linden-42', timer: null, copied: false, bg: 0, cover: null };
  const total = () => S.files.reduce((a, f) => a + f.size, 0);
  const LINK = 'swell.app/t/kv-0412';

  const addFiles = (list) => {
    const wasEmpty = !S.files.length;
    S.files.push(...list);
    list.filter((f) => f.kind === 'video' && f.file && !f.thumb).forEach((f) => grabFrame(f.file).then((src) => {
      if (!src) return; f.thumb = src; f.frame = true;
      if ($('.send', view)) paintCoverRow();
    }));
    if (wasEmpty && !S.title) S.title = guessTitle();
    renderSend(true);
    S.copied = false;
    runUpload(S, total(), paintSendFill, () => { paintActions(); if (S.wantLink && $('.send', view)) toast('Upload finished. The link is ready'); });
    paintActions();
  };
  const guessTitle = () => {
    const f = S.files[0]; if (!f) return '';
    if (f.name === 'Kovalenko wedding') { S.note = 'Here is the whole day. Circle up to 40 photos for the album by Dec 15.'; return 'Anna and Max'; }
    return f.name.replace(/\.[a-z0-9]+$/i, '');
  };
  const bgMarkup = () => {
    const b = BACKGROUNDS[S.bg];
    return b.video
      ? '<video class="bg" autoplay muted loop playsinline poster="assets/video/sky.jpg" aria-hidden="true"><source src="assets/video/sky.webm" type="video/webm"><source src="assets/video/sky.mp4" type="video/mp4"></video>'
      : `<img class="bg" src="${b.img}" alt="">`;
  };

  function renderSend(keepBg) {
    document.body.classList.remove('client');
    const hasFiles = S.files.length > 0;
    const old = keepBg && $('.send .bg', view);
    const shown = S.files.slice(0, 6), more = S.files.length - shown.length;
    view.innerHTML = `
    <section class="send" aria-label="Send">
      ${old ? old.outerHTML : bgMarkup()}
      <div class="caption"><span id="bg-cap">${BACKGROUNDS[S.bg].label}, from your portfolio</span><button class="link-btn" data-act="bg" aria-expanded="false">Change background</button></div>
      <div class="panel">
        <h1 class="sr">Send files</h1>
        <div class="fold"></div>
        <div class="fill" id="sf">
          ${hasFiles ? fillMarkup('sf') : `
          <div class="drop" id="drop">
            ${MARK_LOW}
            <span>Drop files or folders anywhere</span>
            <span class="links"><button class="link-btn" data-act="pick">Add files</button><button class="link-btn" data-act="sample">Try a sample shoot</button></span>
          </div>`}
        </div>
        <div class="pbody">
          ${hasFiles ? `
          <div class="files-head"><span class="num">${S.files.length} ${S.files.length === 1 ? 'item' : 'items'}, ${fmtBytes(total())}</span><button class="ghost" data-act="pick">${PLUS}Add more</button></div>
          ${shown.map((f, i) => `
            <div class="file">
              ${f.thumb ? `<img class="thumb" src="${f.thumb}" alt="">` : `<span class="glyph">${FILE_GLYPH}</span>`}
              <span style="min-width:0"><div class="name">${esc(f.name)}</div><div class="meta num">${f.meta ? esc(f.meta) + ', ' : ''}${fmtBytes(f.size)}</div></span>
              <button class="x" data-rm="${i}" aria-label="Remove ${esc(f.name)}">${X}</button>
            </div>`).join('')}
          ${more > 0 ? `<div class="file more soft num">and ${more} more ${more === 1 ? 'file' : 'files'}</div>` : ''}` : ''}
          <label class="field-label" for="fw-title">Page title</label>
          <input id="fw-title" type="text" placeholder="For example, Anna and Max" value="${esc(S.title)}">
          <label class="field-label" for="fw-note">Note on the page, optional</label>
          <textarea id="fw-note" rows="2" placeholder="A few words for your client">${esc(S.note)}</textarea>
          ${hasFiles ? `<div class="setting cover-row"><span id="cv-l">Cover</span><button type="button" data-act="cover" aria-haspopup="dialog" aria-labelledby="cv-l cv-v"></button></div>` : ''}
          ${settingsMarkup('ss', SEND_SETTINGS, S.set)}
          <div class="actions" id="actions"></div>
        </div>
      </div>
      <input type="file" id="picker" multiple hidden>
    </section>`;
    const v = $('video', view); if (v) { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    paintSendFill(); paintActions(); paintCoverRow();
  }
  function paintSendFill() {
    if (!S.files.length) return;
    const bytes = total(), sent = bytes * S.p / 100;
    const n = S.files.length;
    paintLevel('sf', S,
      S.done ? 'Uploaded, every file checked' : S.offline ? 'No connection' : S.paused ? `Paused, ${n} ${n === 1 ? 'item' : 'items'}` : `Uploading ${n} ${n === 1 ? 'item' : 'items'}`,
      S.done ? 'The link is ready\nto share' : S.offline ? `${fmtBytes(sent)} of ${fmtBytes(bytes)}\nResumes on its own` : S.paused ? `${fmtBytes(sent)} of ${fmtBytes(bytes)}\nWaiting for you` : `${fmtBytes(sent)} of ${fmtBytes(bytes)}\n${(speedAt(S.p) / 1e6).toFixed(0)} MB/s, ${timeLeft(bytes, S.p)}`);
  }
  function paintActions() {
    const a = $('#actions'); if (!a) return;
    const has = S.files.length > 0;
    const offline = S.offline && !S.done ? `<p class="offline-note" role="status"><b>Connection lost.</b> Nothing is lost: the upload goes on from ${Math.floor(S.p)}% when you are back online.</p>` : '';
    const pwLine = S.set[1] ? `<span class="hint">Password: <b>${esc(S.pw)}</b>. Send it separately from the link.</span>` : '';
    if (has && S.done && S.wantLink) {
      a.innerHTML = `
        <div class="linkbox"><span>${LINK}</span><button data-act="copy">${S.copied ? 'Copied' : 'Copy link'}</button></div>
        <div class="link-row"><button class="link-btn" data-act="share">Share</button><button class="link-btn" data-act="email">Email it</button><a class="link-btn" href="#kv-0412">Open the page</a></div>${pwLine}${linkPreview()}`;
    } else if (has && S.wantLink) {
      a.innerHTML = `${offline}<button class="primary" disabled>Link ready at 100%</button><span class="hint">Keep this tab open. The link opens for your client once every file is checked.</span>`;
    } else {
      a.innerHTML = `${offline}<button class="primary" data-act="getlink" ${has ? '' : 'disabled'}>Get link</button>${has && !S.done && !S.offline ? `<span class="hint">${S.paused ? '<button class="link-btn" data-act="resume">Resume upload</button>' : '<button class="link-btn quiet" data-act="pause">Pause upload</button>'}</span>` : ''}`;
    }
  }
  function openBgPicker(anchor) {
    closeMenu();
    menu = document.createElement('div');
    menu.className = 'menu bg-menu'; menu.setAttribute('role', 'menu');
    menu.innerHTML = `<p class="soft">Backgrounds come from your portfolio</p>` + BACKGROUNDS.map((b, i) => `<button type="button" role="menuitemradio" aria-checked="${i === S.bg}" data-i="${i}"><img src="${b.thumb}" alt=""><span>${b.label}${b.video ? '<small class="soft">Video, 10 s loop</small>' : ''}</span>${CHECK}</button>`).join('');
    document.body.appendChild(menu);
    const r = anchor.getBoundingClientRect();
    menu.style.left = Math.max(8, Math.min(window.innerWidth - menu.offsetWidth - 8, r.right - menu.offsetWidth)) + 'px';
    menu.style.top = (r.top - menu.offsetHeight - 10) + 'px';
    menuAnchor = anchor; anchor.setAttribute('aria-expanded', 'true'); menu._top = r.top;
    const items = $$('[data-i]', menu); items[S.bg].focus({ preventScroll: true });
    menu.addEventListener('click', (e) => {
      const b = e.target.closest('[data-i]'); if (!b) return;
      S.bg = +b.dataset.i; closeMenu();
      const cur = $('.send .bg', view); if (cur) cur.outerHTML = bgMarkup();
      const v = $('video', view); if (v) { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      $('#bg-cap').textContent = BACKGROUNDS[S.bg].label + ', from your portfolio';
      $('[data-act="bg"]', view).focus();
    });
    menu.addEventListener('keydown', (e) => {
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); closeMenu(true); }
    });
  }

  /* generic settings handler: data-set="key:index" */
  const SETTING_GROUPS = {};
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-set]'); if (!t) return;
    const [key, idx] = t.dataset.set.split(':'); const i = +idx;
    const g = SETTING_GROUPS[key]; if (!g) return;
    if (menuAnchor === t) { closeMenu(true); return; }
    openMenu(t, g.list[i].values, g.vals()[i], (v) => { g.vals()[i] = v; g.after ? g.after(i) : (t.querySelector('span').textContent = g.list[i].values[v]); });
  });
  SETTING_GROUPS.ss = { list: SEND_SETTINGS, vals: () => S.set, after: (i) => {
    const btn = $(`[data-set="ss:${i}"]`); if (btn) btn.querySelector('span').textContent = SEND_SETTINGS[i].values[S.set[i]];
    if (i === 1) {
      const old = $('.pw', view); if (old) old.remove();
      if (S.set[1]) { btn.closest('.setting').insertAdjacentHTML('afterend', SEND_SETTINGS[1].extra(1)); }
      paintActions();
    }
  } };

  view.addEventListener('click', (e) => {
    if (!$('.send', view)) return;
    const t = e.target.closest('[data-act],[data-rm]'); if (!t) return;
    const act = t.dataset.act;
    if (t.dataset.rm !== undefined) {
      S.files.splice(+t.dataset.rm, 1);
      if (S.cover && S.cover.kind === 'photo' && !photosOf().some((ph) => ph.src === S.cover.src)) S.cover = null;
      if (!S.files.length) { cancelAnimationFrame(S.timer); S.p = 0; S.done = false; S.wantLink = false; }
      renderSend(true); return;
    }
    if (act === 'cover') { openTransferCover(); return; }
    if (act === 'pick') { $('#picker').click(); return; }
    if (act === 'sample') { addFiles(SAMPLE.map((f) => ({ ...f }))); return; }
    if (act === 'getlink') { S.wantLink = true; paintActions(); if (S.done) toast('The link is ready'); return; }
    if (act === 'pause') { S.paused = true; paintSendFill(); paintActions(); return; }
    if (act === 'resume') { S.paused = false; paintSendFill(); paintActions(); return; }
    if (act === 'copy') { copy(BASE + '#kv-0412'); S.copied = true; paintActions(); toast('Link copied'); return; }
    if (act === 'share') {
      if (navigator.share) navigator.share({ title: S.title || 'Swell', url: BASE + '#kv-0412' }).catch(() => {});
      else { copy(BASE + '#kv-0412'); toast('Link copied. On a phone this opens your messengers'); }
      return;
    }
    if (act === 'email') { window.location.href = 'mailto:?subject=' + encodeURIComponent(S.title || 'Your photos') + '&body=' + encodeURIComponent(BASE + '#kv-0412'); return; }
    if (act === 'bg') { if (menuAnchor === t) closeMenu(true); else openBgPicker(t); }
  });
  view.addEventListener('change', (e) => {
    if (e.target.id === 'picker') { const list = fromFiles(e.target.files); if (list.length) addFiles(list); }
    if (e.target.id === 'g-picker') { const list = fromFiles(e.target.files); if (list.length) guestAdd(list); }
  });
  document.addEventListener('input', (e) => {
    const id = e.target.id;
    if (id === 'fw-title') S.title = e.target.value;
    if (id === 'fw-note') S.note = e.target.value;
    if (id === 'fw-pw') { S.pw = e.target.value; const h = $('#actions .hint b'); if (h) h.textContent = S.pw; }
    if (id === 'rq-title') { R.draft.title = e.target.value; paintReqActions(); }
    if (id === 'rq-note') R.draft.note = e.target.value;
    if (id === 'rq-people') R.draft.people = e.target.value;
    if (id === 'g-name') G.name = e.target.value;
    if (id === 'tr-q') { T.q = e.target.value; filterTransfers(); }
  });
  ['dragenter', 'dragover'].forEach((ev) => view.addEventListener(ev, (e) => {
    if (!$('.send, .guest', view)) return; e.preventDefault(); const d = $('#drop'); if (d) d.classList.add('over');
  }));
  view.addEventListener('dragleave', (e) => { const d = $('#drop'); if (d && !view.contains(e.relatedTarget)) d.classList.remove('over'); });
  view.addEventListener('drop', (e) => {
    if (!$('.send, .guest', view)) return; e.preventDefault();
    const list = fromFiles(e.dataTransfer.files || []);
    if (!list.length) return;
    if ($('.guest', view)) guestAdd(list); else addFiles(list);
  });

  /* ---------- COVER: what a page and its link preview open with ---------- */
  const MARK_MINI = '<svg viewBox="0 0 48 56" aria-hidden="true"><path class="mk-body" d="M6 1H33L47 15V50Q47 55 42 55H6Q1 55 1 50V6Q1 1 6 1Z"/><path class="mk-wave" d="M1 40Q8.67 35 16.33 40T31.67 40T47 40V50Q47 55 42 55H6Q1 55 1 50Z"/></svg>';
  const grabFrame = (file) => new Promise((res) => {
    try {
      const v = document.createElement('video'); v.muted = true; v.preload = 'auto'; v.playsInline = true; v.src = URL.createObjectURL(file);
      v.addEventListener('loadeddata', () => { v.currentTime = Math.min(1, (v.duration || 3) / 3); }, { once: true });
      v.addEventListener('seeked', () => {
        try { const c = document.createElement('canvas'); c.width = 640; c.height = Math.round(640 * (v.videoHeight || 360) / (v.videoWidth || 640)); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.82)); } catch (e) { res(null); }
      }, { once: true });
      v.addEventListener('error', () => res(null), { once: true });
      setTimeout(() => res(null), 5000);
    } catch (e) { res(null); }
  });
  /* photos a transfer can use as its cover, in shooting order */
  const photosOf = () => {
    if (!S.files.length || S.files.some((f) => f.name === 'Kovalenko wedding')) return ALTS.map((a, i) => ({ src: IMG(i + 1), thumb: IMG(i + 1, true), label: a }));
    return S.files.filter((f) => f.thumb).map((f) => ({ src: f.thumb, thumb: f.thumb, label: f.frame ? 'Frame from ' + f.name : f.name, frame: !!f.frame }));
  };
  function coverOf() {
    if (S.cover) return S.cover;
    const ph = photosOf();
    if (ph.length) return { kind: 'first', src: ph[0].src, thumb: ph[0].thumb, label: ph[0].frame ? ph[0].label : 'First photo', fx: 50, fy: 62 };
    const vid = S.files.find((f) => f.kind === 'video');
    return { kind: 'none', src: null, label: vid ? 'Title only, until the video frame is ready' : 'Title only' };
  }
  const titleOnly = (name) => `<div class="t-only">${MARK_MINI}<b>${esc(name || 'Untitled')}</b></div>`;
  const cropOf = (c, name) => c.src ? `<img src="${c.src}" alt="" style="object-position:${c.fx}% ${c.fy}%">` : titleOnly(name);
  const coverThumb = (c) => c.src ? `<img class="cv-thumb" src="${c.thumb || c.src}" alt="" style="object-position:${c.fx}% ${c.fy}%">` : `<span class="cv-thumb cv-none">${MARK_MINI}</span>`;

  function openCoverPicker(o) {
    const first = o.photos[0];
    let cur = o.current && o.current.kind !== 'first' ? { ...o.current } : (o.current ? { ...o.current } : (first && o.firstIsDefault ? { kind: 'first', src: first.src, thumb: first.thumb, label: 'First photo', fx: 50, fy: 62 } : { kind: 'none', src: null, label: 'Title only' }));
    const ret = document.activeElement;
    const m = document.createElement('div'); m.className = 'modal-wrap';
    const draw = (refocus) => {
      m.innerHTML = `<div class="scrim" data-cv="close"></div>
      <div class="sheet modal cover-modal" role="dialog" aria-modal="true" aria-labelledby="cv-h">
        <div class="sheet-top"><h2 id="cv-h">${esc(o.title)}</h2><button class="x" data-cv="close" aria-label="Close">${X}</button></div>
        <p class="soft cv-lead">${esc(o.lead)}</p>
        <div class="cv-stage">
          ${cur.src ? `<button class="cv-full" data-cv="focus" aria-label="What stays in frame. Use the arrow keys to move it"><img src="${cur.src}" alt=""><span class="cv-dot" style="left:${cur.fx}%;top:${cur.fy}%"></span></button>` : `<div class="cv-full cv-empty">${titleOnly(o.name)}</div>`}
          <div class="cv-crops">
            <figure><div class="cv-crop wide">${cropOf(cur, o.name)}</div><figcaption class="soft">Page and link preview</figcaption></figure>
            <figure><div class="cv-crop tall">${cropOf(cur, o.name)}</div><figcaption class="soft">On a phone</figcaption></figure>
          </div>
        </div>
        ${cur.src ? '<p class="soft small-t cv-tip">Tap the photo where the people or the subject are, so both crops keep them.</p>' : ''}
        <p class="cv-label">${esc(o.sourceLabel)}</p>
        ${o.photos.length ? `<div class="cv-strip" role="radiogroup" aria-label="${esc(o.sourceLabel)}">${o.photos.map((p, i) => `<button type="button" role="radio" aria-checked="${cur.src === p.src}" data-cvp="${i}" aria-label="${esc(p.label)}"><img src="${p.thumb}" alt="">${i === 0 && o.firstIsDefault ? '<span class="tag">First</span>' : ''}</button>`).join('')}</div>` : `<p class="soft small-t">${esc(o.emptyNote)}</p>`}
        <div class="cv-alt"><button type="button" class="link-btn" data-cv="upload">Upload another image</button><button type="button" class="link-btn" data-cv="none" aria-pressed="${!cur.src}">${cur.src ? 'Use the title only' : 'Title only is on'}</button></div>
        <p class="soft small-t cv-rule">${esc(o.rule)}</p>
        <div class="sp-btns"><button type="button" class="send-picks" data-cv="use">Use this cover</button><button type="button" class="big" data-cv="close">Cancel</button></div>
        <input type="file" accept="image/*" hidden id="cv-file">
      </div>`;
      const f = refocus && $(refocus, m); if (f) f.focus({ preventScroll: true });
    };
    draw();
    document.body.appendChild(m); lockPage(true); const untrap = trapTab(m);
    const close = () => { m.remove(); untrap(); lockPage(false); document.removeEventListener('keydown', key); if (ret && document.contains(ret)) ret.focus(); };
    const key = (e) => {
      if (e.key === 'Escape') { close(); return; }
      if (document.activeElement && document.activeElement.dataset.cv === 'focus' && /^Arrow/.test(e.key)) {
        e.preventDefault();
        const d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
        cur.fx = Math.max(0, Math.min(100, cur.fx + d[0])); cur.fy = Math.max(0, Math.min(100, cur.fy + d[1]));
        if (cur.kind === 'first') cur.kind = 'photo';
        draw('[data-cv="focus"]');
      }
    };
    document.addEventListener('keydown', key);
    m.addEventListener('click', (e) => {
      const p = e.target.closest('[data-cvp]');
      if (p) { const ph = o.photos[+p.dataset.cvp]; cur = { kind: +p.dataset.cvp === 0 && o.firstIsDefault ? 'first' : 'photo', src: ph.src, thumb: ph.thumb, label: +p.dataset.cvp === 0 && o.firstIsDefault ? 'First photo' : o.pickedLabel(ph), fx: 50, fy: 55 }; draw(`[data-cvp="${p.dataset.cvp}"]`); return; }
      const t = e.target.closest('[data-cv]'); if (!t) return;
      const a = t.dataset.cv;
      if (a === 'close') { close(); return; }
      if (a === 'focus') {
        const r = $('img', t).getBoundingClientRect();
        cur.fx = Math.round(Math.max(0, Math.min(100, (e.clientX - r.left) / r.width * 100)));
        cur.fy = Math.round(Math.max(0, Math.min(100, (e.clientY - r.top) / r.height * 100)));
        if (cur.kind === 'first') cur.kind = 'photo';
        draw('[data-cv="focus"]'); return;
      }
      if (a === 'none') { cur = { kind: 'none', src: null, label: 'Title only' }; draw('[data-cv="none"]'); return; }
      if (a === 'upload') { $('#cv-file', m).click(); return; }
      if (a === 'use') { o.onUse(cur); close(); toast(cur.src ? 'Cover saved' : 'The page opens with the title'); }
    });
    m.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0]; if (!file) return;
      const src = URL.createObjectURL(file);
      cur = { kind: 'upload', src, thumb: src, label: 'Your own image', fx: 50, fy: 50 }; draw('[data-cv="focus"]');
    });
    const firstFocus = $('[aria-checked="true"]', m) || $('[data-cv="use"]', m); if (firstFocus) firstFocus.focus({ preventScroll: true });
  }
  const openTransferCover = () => openCoverPicker({
    title: 'Cover for this page', name: S.title || 'Your photos',
    lead: 'Your client sees it at the top of their page and in the link preview when you send the link in a message.',
    sourceLabel: 'From this transfer', photos: photosOf(), firstIsDefault: true,
    emptyNote: 'There are no photos in this transfer. Upload an image, or the page opens with the title.',
    rule: 'If you do not choose, the first photo becomes the cover. With only videos, a frame from the first one is used. With documents only, the page opens with the title.',
    current: coverOf(), pickedLabel: () => 'Photo you chose',
    onUse: (c) => { S.cover = c.kind === 'first' ? null : c; paintCoverRow(); paintActions(); }
  });
  function paintCoverRow() {
    const b = $('[data-act="cover"]'); if (!b) return;
    const c = coverOf();
    b.innerHTML = `${coverThumb(c)}<span id="cv-v">${esc(c.label)}</span>${CHEV}`;
  }
  const linkPreview = () => {
    const c = coverOf(), n = S.files.some((f) => f.name === 'Kovalenko wedding') ? '312 photos and a PDF' : `${S.files.length} ${S.files.length === 1 ? 'file' : 'files'}`;
    return `<div class="lp-wrap"><span class="soft small-t">How the link looks in a message</span><div class="lp"><div class="lp-img">${cropOf(c, S.title)}</div><div class="lp-t"><b>${esc(S.title || 'Your files')}</b><span>${n} from Olena Kovalenko Photography</span><span class="soft">swell.app</span></div></div></div>`;
  };

  /* ---------- TRANSFERS ---------- */
  const T = { tab: 'sent', q: '', film: 48, filmPaused: false, renewed: false, open: { wedding: true } };
  let trTimer = null;
  const thumbsOf = (ns, wide) => ns.map((n) => `<img class="${wide ? 'wide' : ''}" src="${IMG(n, true)}" alt="">`).join('');
  const SENT = [
    { group: 'This week', id: 'wedding', thumbs: [1, 3, 6], title: 'Kovalenko wedding', meta: '312 photos, 18.4 GB', to: 'Link, opened by Anna and Max', s1: 'Downloaded by Anna', s2: 'Today, 14:32. Link works until Dec 15', act: 'Open page', href: '#kv-0412',
      detail: () => `
        <div class="picks"><span>Anna circled 12 photos for the album</span>
          <div class="row">${[3, 8, 12, 2].map((n, i) => `<span class="circled"><img src="${IMG(n, true)}" alt="">${ring(i)}</span>`).join('')}<span class="soft">and 8 more</span></div>
        </div>
        <div class="activity num">
          <span class="soft">Today 14:32</span><span>Anna downloaded everything</span>
          <span class="soft">Today 14:05</span><span>Anna sent her picks</span>
          <span class="soft">Dec 7, 21:05</span><span>Max opened it in Lviv</span>
          <span class="soft">Dec 6, 11:10</span><span>You copied the link</span>
        </div>` },
    { group: 'This week', id: 'film', thumbs: [11], wide: true, title: 'Wedding film.mov', meta: '4K, 3 min 12 s, 6.7 GB', to: 'Link, not shared yet', s1: 'Uploading', s2: '', act: 'Pause', bar: true },
    { group: 'This week', id: 'proof', glyph: true, title: 'Album proof v2.pdf', meta: '36 pages, 12.4 MB', to: 'Link, opened by Max', s1: 'Opened by Max', s2: 'Yesterday, not downloaded yet', act: 'Copy link',
      detail: () => `
        <div class="picks"><span>Max read 22 of 36 pages</span><span class="soft">He stopped on page 23, the spread with the first dance</span></div>
        <div class="activity num">
          <span class="soft">Yesterday 19:20</span><span>Max opened it on his phone</span>
          <span class="soft">Dec 6, 11:14</span><span>You emailed the link to Max</span>
        </div>` },
    { group: 'Earlier', id: 'print', thumbs: [13, 14], title: 'Carpathians, for print', meta: '24 photos, 2.2 GB', to: 'Emailed to Fotolab Lviv', s1: 'Downloaded', s2: 'Dec 4, 09:12', act: 'Copy link' },
    { group: 'Earlier', id: 'contract', glyph: true, title: 'Kovalenko contract.pdf', meta: '4 pages, 1.2 MB', to: 'Link, opened by Anna', s1: 'Link expired', s2: 'Nov 30', act: 'Renew', err: true,
      detail: () => `
        <div class="picks"><span>${T.renewed ? 'The link works again until Dec 22' : 'Anna tried to open it yesterday and asked you to renew it'}</span><a class="link-btn" href="#kv-expired">See what Anna sees</a></div>
        <div class="activity num">
          <span class="soft">Yesterday 18:02</span><span>Anna asked you to renew the link</span>
          <span class="soft">Nov 30</span><span>The link stopped working</span>
          <span class="soft">Nov 16, 10:30</span><span>Anna downloaded it</span>
        </div>` }
  ];
  const RECEIVED = [
    { group: 'From your requests', id: 'r-guests', thumbs: [5, 6, 10], title: 'Guest photos', meta: '148 photos, 6 videos, 3.1 GB', to: 'From 23 guests', s1: 'Still arriving', s2: 'Sofia sent 31 today', act: 'Open request', href: '#requests' },
    { group: 'From your requests', id: 'r-refs', thumbs: [13, 14, 12], title: 'Reference photos', meta: '6 photos, 34 MB', to: 'From Anna', s1: 'Received', s2: 'Dec 3, 20:41', act: 'Download' },
    { group: 'Sent to you', id: 'r-scan', glyph: true, title: 'Test print scans.pdf', meta: '8 pages, 46 MB', to: 'From Fotolab Lviv', s1: 'Received', s2: 'Nov 28', act: 'Download' }
  ];
  const trRow = (o) => {
    const isOpen = !!(o.detail && T.open[o.id]);
    let s1 = o.s1, s2 = o.s2, act = o.act, err = o.err;
    if (o.id === 'contract' && T.renewed) { s1 = 'Works again'; s2 = 'Until Dec 22'; act = 'Copy link'; err = false; }
    if (o.id === 'film') act = T.filmPaused ? 'Resume' : 'Pause';
    return `
    <div class="item${isOpen ? ' open' : ''}" data-item="${o.id}">
      <div class="tr${o.detail ? ' can-open' : ''}">
        <div class="thumbs${o.glyph ? ' glyph-lg' : ''}">${o.glyph ? FILE_GLYPH : thumbsOf(o.thumbs, o.wide)}</div>
        <div class="sub">${o.detail ? `<h2><button class="row-toggle" data-toggle="${o.id}" aria-expanded="${isOpen}">${o.title}</button></h2>` : `<h2>${o.title}</h2>`}<span class="num">${o.meta}</span><span>${o.to}</span></div>
        <div class="st"><b class="${err ? 'err' : ''}" ${o.bar ? 'id="film-a"' : ''}>${s1}</b><span ${o.bar ? 'id="film-b"' : ''}>${s2}</span></div>
        ${o.href ? `<a class="act" href="${o.href}">${act}</a>` : `<button class="act" data-tact="${o.id}">${act}</button>`}
        ${o.bar ? `<div class="bar" id="trbar" style="width:${T.film}%"></div>` : ''}
      </div>
      ${o.detail ? `<div class="detail-row"><span></span>${o.detail()}</div>` : ''}
    </div>`;
  };
  function renderTransfers() {
    document.body.classList.remove('client');
    const rows = T.tab === 'sent' ? SENT : RECEIVED;
    const groups = [...new Set(rows.map((r) => r.group))];
    view.innerHTML = `
    <div class="page transfers">
      <div class="t-head">
        <h1>Transfers</h1>
        <div class="tabs" role="tablist">
          <button role="tab" data-tab="sent" aria-selected="${T.tab === 'sent'}" class="${T.tab === 'sent' ? 'on' : ''}">Sent</button>
          <button role="tab" data-tab="received" aria-selected="${T.tab === 'received'}" class="${T.tab === 'received' ? 'on' : ''}">Received <span class="count num">2 new</span></button>
        </div>
        <label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg><span class="sr">Search transfers</span><input id="tr-q" type="search" placeholder="Name, person or file" value="${esc(T.q)}"></label>
      </div>
      ${groups.map((g) => `<section class="grp"><p class="group">${g}</p><div class="list">${rows.filter((r) => r.group === g).map(trRow).join('')}</div></section>`).join('')}
      <p class="nothing soft" hidden></p>
    </div>`;
    filterTransfers();
    clearInterval(trTimer);
    if (T.tab === 'sent') { paintFilm(); trTimer = setInterval(() => { if (!T.filmPaused) T.film = T.film >= 99 ? 30 : T.film + 0.3; paintFilm(); }, 120); }
  }
  function paintFilm() {
    const a = $('#film-a'), b = $('#film-b'), bar = $('#trbar'); if (!a) { clearInterval(trTimer); return; }
    a.textContent = `${T.filmPaused ? 'Paused' : 'Uploading'}, ${Math.floor(T.film)}%`;
    const secs = Math.round((6.7e9 * (1 - T.film / 100)) / 39e6);
    b.textContent = T.filmPaused ? 'Resume when you are ready' : `${Math.floor(secs / 60)} min ${String(secs % 60).padStart(2, '0')} s left`;
    bar.style.width = T.film + '%';
    bar.classList.toggle('paused', T.filmPaused);
  }
  function filterTransfers() {
    const q = T.q.trim().toLowerCase();
    let shown = 0;
    $$('.item', view).forEach((it) => { const hit = !q || it.textContent.toLowerCase().includes(q); it.hidden = !hit; if (hit) shown++; });
    $$('.grp', view).forEach((g) => { g.hidden = !$$('.item', g).some((it) => !it.hidden); });
    const n = $('.nothing', view); if (n) { n.hidden = shown > 0; n.textContent = `Nothing matches “${T.q.trim()}”. Try a name, a person or a file type.`; }
  }
  view.addEventListener('click', (e) => {
    if (!$('.transfers', view)) return;
    const tab = e.target.closest('[data-tab]');
    if (tab) { T.tab = tab.dataset.tab; renderTransfers(); $(`[data-tab="${T.tab}"]`).focus(); return; }
    const tg = e.target.closest('[data-toggle]') || (!e.target.closest('a,button,input') && e.target.closest('.tr.can-open'));
    if (tg) {
      const item = tg.closest('.item'); const id = item.dataset.item;
      T.open[id] = !T.open[id]; item.classList.toggle('open', T.open[id]);
      const b = $('[data-toggle]', item); if (b) b.setAttribute('aria-expanded', T.open[id]);
      return;
    }
    const t = e.target.closest('[data-tact]'); if (!t) return;
    const id = t.dataset.tact;
    if (id === 'film') { T.filmPaused = !T.filmPaused; t.textContent = T.filmPaused ? 'Resume' : 'Pause'; paintFilm(); toast(T.filmPaused ? 'Upload paused' : 'Upload resumed'); return; }
    if (id === 'contract' && !T.renewed) { T.renewed = true; renderTransfers(); toast('The link works again until Dec 22'); return; }
    if (id === 'r-refs' || id === 'r-scan') { toast('Saving to Downloads'); return; }
    copy(BASE + '#kv-0412'); toast('Link copied');
  });

  /* ---------- dialogs: keep the page behind out of reach ---------- */
  const FOCUSABLE = 'a[href],button:not([disabled]),input:not([type=hidden]),textarea,select,[tabindex]:not([tabindex="-1"])';
  const traps = [];
  function trapTab(container) {
    traps.push(container);
    const h = (e) => {
      if (e.key !== 'Tab' || e.defaultPrevented || menu || traps[traps.length - 1] !== container) return;
      const f = $$(FOCUSABLE, container).filter((el) => el.getClientRects().length && !el.hidden);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1], inside = container.contains(document.activeElement);
      if (e.shiftKey && (!inside || document.activeElement === first)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (!inside || document.activeElement === last)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', h);
    return () => { document.removeEventListener('keydown', h); const i = traps.indexOf(container); if (i > -1) traps.splice(i, 1); };
  }
  let locks = 0;
  const lockPage = (on) => { locks = on === 'reset' ? 0 : Math.max(0, locks + (on ? 1 : -1)); const app = $('.app'); if (app) app.inert = locks > 0; document.body.classList.toggle('locked', locks > 0); };

  /* ---------- REQUESTS ---------- */
  const FILE_PATH = 'M6 1H33L47 15V50Q47 55 42 55H6Q1 55 1 50V6Q1 1 6 1Z';
  let meterId = 0;
  const meter = (p, size, live) => {
    const id = 'fm' + (++meterId), y = (55 - 54 * Math.max(0, Math.min(1, p))).toFixed(1);
    const wave = p > 0 ? `<g clip-path="url(#${id})"><path class="fm-wave${live ? ' live' : ''}" d="M-48 ${y}Q-40 ${y - 3.5} -32 ${y}T-16 ${y}T0 ${y}T16 ${y}T32 ${y}T48 ${y}T64 ${y}V60H-48Z"/></g>` : '';
    return `<svg class="fmeter ${size}" viewBox="-1 -1 50 58" aria-hidden="true"><defs><clipPath id="${id}"><path d="${FILE_PATH}"/></clipPath></defs><path class="fm-bg" d="${FILE_PATH}"/>${wave}<path class="fm-line" d="${FILE_PATH}"/><path class="fm-line" d="M33 1V11Q33 15 37 15H47"/></svg>`;
  };
  const thumbRow = (ns) => ns.map((n) => `<img src="${IMG(n, true)}" alt="">`).join('');
  const R = {
    sel: 'guests',
    draft: { title: '', note: '', people: '', cover: null, set: [0, 0, 0, 0], made: false },
    list: [
      { id: 'kv-guests', key: 'guests', done: false, cover: { kind: 'photo', src: IMG(12), thumb: IMG(12, true), label: 'Blue hour, from Kovalenko wedding', fx: 50, fy: 88 }, title: 'Your photos from the wedding', short: 'Guest photos', who: 'Anyone with the link', until: 'Dec 20',
        expect: 60, sent: 23, unit: 'guests', files: 154, summary: '148 photos and 6 videos',
        note: 'Anna and Max asked me to gather everything you shot on August 23. Drop your photos and videos here, in full quality. Until December 20.',
        senders: [
          { name: 'Sofia', what: '31 photos', when: 'Today 12:40', thumbs: [5, 10, 7] },
          { name: 'Taras', what: '18 photos and 2 videos', when: 'Today 09:15', thumbs: [6, 11] },
          { name: 'Lida', what: '9 photos', when: 'Dec 7, 22:30', thumbs: [4] }
        ], more: 20, waiting: [] },
      { id: 'kv-contract', key: 'contract', done: false, title: 'Signed contract', short: 'Signed contract', who: 'Only Max', until: 'Dec 10', due: true,
        expect: 1, sent: 0, unit: 'people', files: 0,
        note: 'Max, please sign page 4 and send me the scan or a photo of it here.',
        senders: [], waiting: [{ name: 'Max Kovalenko', what: 'Asked Dec 1. Opened the page Dec 6, nothing sent yet' }] },
      { id: 'kv-refs', key: 'refs', done: true, cover: null, title: 'Reference photos', short: 'Reference photos', who: 'Only Anna', until: 'Dec 3',
        expect: 1, sent: 1, unit: 'people', files: 6, summary: '6 photos',
        note: 'Send me a few pictures you love, from anywhere. They help me see the light and the mood you want.',
        senders: [{ name: 'Anna', what: '6 photos, with a note: “Soft evening light, no posing please”', when: 'Dec 3, 20:41', thumbs: [13, 14, 12, 11, 1, 9] }], waiting: [] }
    ]
  };
  const REQ_SETTINGS = [
    { label: 'Who can send', values: ['Anyone with the link', 'Only people I name'], extra: (v) => v ? `<div class="pw"><label for="rq-people">Their names or emails, separated by commas</label><input id="rq-people" type="text" value="${esc(R.draft.people)}" placeholder="Max Kovalenko, anna@example.com" autocomplete="off"></div>` : '' },
    { label: 'Collect until', values: ['Dec 20', 'Dec 31', 'Jan 15', 'No end date'] },
    { label: 'Ask for a name', values: ['On', 'Off'] },
    { label: 'Tell me', values: ['On every upload', 'Once a day', 'Never'] }
  ];
  SETTING_GROUPS.rq = { list: REQ_SETTINGS, vals: () => R.draft.set, after: (i) => {
    const btn = $(`[data-set="rq:${i}"]`); if (btn) btn.querySelector('span').textContent = REQ_SETTINGS[i].values[R.draft.set[i]];
    if (i === 0) { const old = $('.sheet .pw'); if (old) old.remove(); if (R.draft.set[0]) btn.closest('.setting').insertAdjacentHTML('afterend', REQ_SETTINGS[0].extra(1)); }
  } };
  const progressText = (r) => {
    if (r.done) return `Done. ${r.summary} from ${r.senders[0].name}`;
    if (!r.sent) return r.waiting.length ? `Waiting for ${r.waiting[0].name.split(' ')[0]}` : 'Nothing yet';
    return `${r.files} files from ${r.sent} ${r.unit}`;
  };
  const untilText = (r) => r.done ? `Closed ${r.until}` : r.until === 'No end date' ? 'No end date' : `${r.due ? 'Due' : 'Until'} ${r.until}`;

  function renderRequests(selId) {
    document.body.classList.remove('client');
    if (selId) { const f = R.list.find((r) => r.id === selId); if (f) R.sel = f.key; }
    const hasSel = !!selId;
    const groups = [['Open', R.list.filter((r) => !r.done)], ['Done', R.list.filter((r) => r.done)]].filter((g) => g[1].length);
    const cur = R.list.find((r) => r.key === R.sel) || R.list[0];
    view.innerHTML = `
    <div class="page requests${hasSel ? ' has-sel' : ''}">
      <div class="t-head">
        <h1>Requests</h1>
        <button class="primary small" data-ract="new">${PLUS}New request</button>
      </div>
      <p class="t-lead soft">Ask clients and guests to send you files. They get a page to drop them on, no account needed.</p>
      <div class="rq-split">
        <nav class="rq-list" aria-label="Your requests">
          ${groups.map(([g, rs]) => `<p class="group">${g}</p>${rs.map((r) => `
            <a class="rq-item${r.key === cur.key ? ' on' : ''}" href="#requests/${r.id}" ${r.key === cur.key ? 'aria-current="true"' : ''}>
              ${meter(r.sent / r.expect, 'sm')}
              <span class="rq-t"><b>${esc(r.short)}</b><span class="soft num">${progressText(r)}</span></span>
              <span class="rq-when soft num">${untilText(r)}</span>
            </a>`).join('')}`).join('')}
        </nav>
        ${detailMarkup(cur)}
      </div>
    </div>`;
  }
  function detailMarkup(r) {
    const p = r.sent / r.expect;
    const prog = r.done ? `<b>Done.</b> ${r.senders[0].name} sent ${r.summary}`
      : r.sent ? `<b>${r.sent} of about ${r.expect} ${r.unit}</b> sent ${r.summary}`
      : r.waiting.length ? `<b>Nothing yet.</b> Waiting for ${esc(r.waiting[0].name)}` : '<b>Nothing yet.</b> Share the link to start';
    return `
    <section class="rq-detail" aria-labelledby="rqd-h">
      <a class="rq-back" href="#requests">All requests</a>
      <div class="rqd-head">
        ${meter(p, 'lg', !r.done && r.sent > 0)}
        <div class="rqd-title">
          <h2 id="rqd-h">${esc(r.short)}</h2>
          <p class="soft">${r.who}. ${r.done ? 'Closed ' + r.until : r.until === 'No end date' ? 'No end date' : (r.due ? 'Due ' : 'Collecting until ') + r.until}</p>
          <p class="rqd-prog num">${prog}</p>
        </div>
      </div>
      ${r.done ? '' : `<div class="linkbox"><span>swell.app/r/${r.id}</span><button data-ract="copy">Copy link</button></div>`}
      <div class="rqd-cover"><span class="soft">Cover</span>${coverThumb(r.cover || { src: null })}<span class="rqd-cv">${r.cover ? esc(r.cover.label) : 'Title only'}</span>${r.done ? '' : '<button class="link-btn" data-ract="cover">Change</button>'}</div>
      <div class="link-row">
        <a class="link-btn" href="#r-${r.id}">${r.done ? 'See the page they used' : 'Preview the page they see'}</a>
        ${r.files ? `<button class="link-btn" data-ract="dl">Download all ${r.files} files</button>` : ''}
      </div>
      ${r.waiting.length ? `
      <h3>Still waiting for</h3>
      <ul class="people">${r.waiting.map((w) => `
        <li><span class="slot" aria-hidden="true"></span><span class="pp"><b>${esc(w.name)}</b><span class="soft">${w.what}</span></span><button class="ghost" data-ract="remind">Remind</button></li>`).join('')}
      </ul>` : ''}
      ${r.senders.length ? `
      <h3>${r.done ? 'What came in' : 'Who sent files'}</h3>
      <ul class="people">${r.senders.map((s) => `
        <li><img class="lead" src="${IMG(s.thumbs[0], true)}" alt=""><span class="pp"><b>${esc(s.name)}</b><span class="soft">${s.what}</span></span><span class="soft num when">${s.when}</span>
          ${s.thumbs.length > 1 ? `<span class="pthumbs">${thumbRow(s.thumbs.slice(1))}</span>` : ''}</li>`).join('')}
      </ul>
      ${r.more ? `<p class="soft more-people">and ${r.more} more ${r.unit}</p>` : ''}` : ''}
      ${!r.sent && !r.waiting.length ? `<p class="soft empty-note">When someone sends files, you will see who it was and what they sent here.</p>` : ''}
    </section>`;
  }

  const sheetCoverInner = () => { const c = R.draft.cover || { src: null }; return `${coverThumb(c)}<span id="rcv-v">${c.src ? esc(c.label) : 'Title only'}</span>${CHEV}`; };
  const openRequestCover = (current, name, done) => openCoverPicker({
    title: 'Cover for the request page', name,
    lead: 'People see it at the top of the page where they send you files.',
    sourceLabel: 'From Kovalenko wedding, your transfer to Anna and Max', photos: ALTS.map((a, i) => ({ src: IMG(i + 1), thumb: IMG(i + 1, true), label: a })), firstIsDefault: false,
    emptyNote: '', rule: 'If you do not choose, the page opens with the title. Files people send never become the cover on their own.',
    current: current || { kind: 'none', src: null, label: 'Title only' }, pickedLabel: () => 'From Kovalenko wedding',
    onUse: (c) => done(c.src ? c : null)
  });
  /* new request sheet, outside the app so the page behind can be made inert */
  let sheetEl = null, sheetReturn = null;
  function sheetMarkup() {
    return `
    <div class="scrim" data-sact="close"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-h">
      <div class="sheet-top"><h2 id="sheet-h">New request</h2><button class="x" data-sact="close" aria-label="Close">${X}</button></div>
      <div class="panel in-sheet">
        <div class="fold"></div>
        <div class="fill">
          <div class="drop waiting">${MARK_LOW}<span>Files people send will fill this up</span><span class="soft small-t">You will see each upload in Requests</span></div>
        </div>
        <div class="pbody">
          <label class="field-label" for="rq-title">What you need</label>
          <input id="rq-title" type="text" placeholder="For example, guest photos" value="${esc(R.draft.title)}" autocomplete="off">
          <label class="field-label" for="rq-note">Note for them, optional</label>
          <textarea id="rq-note" rows="2" placeholder="What to send and by when">${esc(R.draft.note)}</textarea>
          <div class="setting cover-row"><span id="rcv-l">Cover</span><button type="button" data-sact="cover" aria-haspopup="dialog" aria-labelledby="rcv-l rcv-v">${sheetCoverInner()}</button></div>
          ${settingsMarkup('rq', REQ_SETTINGS, R.draft.set)}
          <div class="actions" id="rq-actions"></div>
        </div>
      </div>
    </div>`;
  }
  function openSheet() {
    closeSheet(true);
    sheetReturn = document.activeElement;
    sheetEl = document.createElement('div'); sheetEl.className = 'sheet-root';
    sheetEl.innerHTML = sheetMarkup();
    document.body.appendChild(sheetEl); lockPage(true); sheetEl._untrap = trapTab(sheetEl);
    paintReqActions();
    $('#rq-title').focus();
  }
  function closeSheet(silent) {
    if (!sheetEl) return;
    closeMenu(); sheetEl._untrap(); sheetEl.remove(); sheetEl = null; lockPage(false);
    if (silent) return;
    const back = sheetReturn && document.contains(sheetReturn) ? sheetReturn : ($('.rq-item.on') || $('[data-ract="new"]'));
    if (back) back.focus();
  }
  function paintReqActions() {
    const a = $('#rq-actions'); if (!a) return;
    if (R.draft.made) {
      a.innerHTML = `<div class="linkbox"><span>swell.app/r/${R.draft.made}</span><button data-sact="copy">Copy link</button></div>
        <div class="link-row"><a class="link-btn" href="#r-${R.draft.made}" data-sact="go">Preview the page they see</a><button class="link-btn" data-sact="another">Ask for something else</button></div>`;
    } else {
      const ok = !!R.draft.title.trim();
      a.innerHTML = `<button class="primary" data-sact="create" ${ok ? '' : 'disabled'}>Get link</button><span class="hint">${ok ? 'You can change all of this later' : 'Name what you need to get a link'}</span>`;
    }
  }
  document.addEventListener('click', (e) => {
    if (!sheetEl || !sheetEl.contains(e.target)) return;
    const t = e.target.closest('[data-sact]'); if (!t) return;
    const a = t.dataset.sact;
    if (a === 'close') { closeSheet(); return; }
    if (a === 'go') { closeSheet(true); return; }
    if (a === 'create') {
      const d = R.draft, slug = (d.title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'new') + '-' + Math.floor(Math.random() * 90 + 10);
      const cover = d.cover || null, named = d.set[0] === 1 ? d.people.split(',').map((x) => x.trim()).filter(Boolean) : [];
      R.list.unshift({ id: slug, key: slug, done: false, fresh: true, cover, ask: d.set[2] === 0, title: d.title.trim(), short: d.title.trim(), who: named.length ? 'Only ' + named.join(', ') : REQ_SETTINGS[0].values[d.set[0]],
        until: REQ_SETTINGS[1].values[d.set[1]], expect: Math.max(1, named.length), sent: 0, unit: 'people', files: 0, note: d.note.trim(), senders: [],
        waiting: named.map((n) => ({ name: n, what: 'Asked just now' })) });
      d.made = slug; R.sel = slug;
      if ($('.requests', view)) renderRequests();
      paintReqActions(); toast('Request created. The link is ready'); $('[data-sact="copy"]').focus(); return;
    }
    if (a === 'copy') { copy(BASE + '#r-' + R.draft.made); t.textContent = 'Copied'; toast('Link copied'); return; }
    if (a === 'cover') { openRequestCover(R.draft.cover, R.draft.title || 'Your request', (c) => { R.draft.cover = c; const b = $('[data-sact="cover"]'); if (b) { b.innerHTML = sheetCoverInner(); b.focus(); } }); return; }
    if (a === 'another') { R.draft = { title: '', note: '', people: '', cover: null, set: [0, 0, 0, 0], made: false }; openSheet(); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheetEl && !menu && !$('.modal-wrap')) closeSheet(); });
  view.addEventListener('click', (e) => {
    if (!$('.requests', view)) return;
    const t = e.target.closest('[data-ract]'); if (!t) return;
    const a = t.dataset.ract;
    const r = R.list.find((x) => x.key === R.sel);
    if (a === 'new') { R.draft = R.draft.made ? { title: '', note: '', people: '', cover: null, set: [0, 0, 0, 0], made: false } : R.draft; openSheet(); return; }
    if (a === 'copy') { copy(BASE + '#r-' + r.id); t.textContent = 'Copied'; toast('Link copied'); return; }
    if (a === 'dl') { toast(`Saving ${r.files} files to Downloads`); return; }
    if (a === 'cover') { openRequestCover(r.cover, r.title, (c) => { r.cover = c; renderRequests(location.hash.split('/')[1]); const b = $('[data-ract="cover"]'); if (b) b.focus(); }); return; }
    if (a === 'remind') { t.textContent = 'Reminded'; t.disabled = true; toast(`Reminder sent to ${r.waiting[0].name.split(' ')[0]}`); }
  });

  /* ---------- REQUEST PAGE (what a guest sees) ---------- */
  const G = { files: [], p: 0, done: false, timer: null, name: '', reqId: '' };
  const GUEST_SAMPLE = () => [{ name: '14 photos from your phone', meta: 'HEIC and JPG', size: 86e6, thumb: IMG(8, true), kind: 'photo', count: 14 }, { name: 'First dance.mov', meta: '1 min 04 s', size: 212e6, thumb: IMG(6, true), kind: 'video' }];
  const gTotal = () => G.files.reduce((a, f) => a + f.size, 0);
  function renderGuest(id) {
    document.body.classList.add('client');
    const req = R.list.find((r) => r.id === id) || R.list[0];
    if (G.reqId !== req.id) { cancelAnimationFrame(G.timer); Object.assign(G, { files: [], p: 0, done: false, reqId: req.id }); }
    G.req = req; G.askName = req.fresh ? req.ask && !/^Only /.test(req.who) : !/^Only /.test(req.who);
    const isGuests = req.key === 'guests';
    const head = `<header class="c-top"><b>Olena Kovalenko Photography</b><span class="soft who">asks you for files</span>${THEME_BTN}</header>`;
    const note = req.note ? `<p class="g-note">${esc(req.note)}<br><span class="soft">Olena</span></p>` : '';
    view.innerHTML = `
    <div class="client-wrap guest g-head">${head}</div>
    ${req.cover ? `
    <section class="g-cover">
      <img src="${req.cover.src}" alt="" style="object-position:${req.cover.fx}% ${req.cover.fy}%">
      <div class="g-cover-in">${isGuests ? '<p>Anna and Max, August 23</p>' : ''}<h1>${esc(req.title)}</h1></div>
    </section>` : `<div class="client-wrap guest"><section class="g-hero"><h1>${esc(req.title)}</h1>${note}</section></div>`}
    <div class="client-wrap guest g-main${req.cover ? ' over' : ''}">
      <div class="g-body">
        <div class="g-panel-wrap"><div class="panel g-panel">
          <div class="fold"></div>
          <div class="fill" id="gf"></div>
          <div class="pbody" id="g-body"></div>
        </div></div>
        <aside class="g-side">
          ${req.cover ? note : ''}
          ${isGuests ? `
          <p class="num g-count" id="g-count"><b>148 photos and 6 videos</b><br><span class="soft">from 23 guests so far</span></p>
          <div class="g-mosaic" id="g-mosaic">${[5, 10, 7, 6, 4, 11].map((n) => `<img src="${IMG(n, true)}" alt="">`).join('')}</div>
          <p class="soft small-t" id="g-names">Sofia, Taras, Lida and 20 more</p>` : ''}
        </aside>
      </div>
      <footer class="c-foot"><span>Files reach Olena in full quality. No account needed.</span><a href="#requests">Sent with Swell</a></footer>
      <input type="file" id="g-picker" multiple hidden accept="${isGuests ? 'image/*,video/*' : ''}">
    </div>`;
    paintGuest();
  }
  function paintGuest() {
    const fill = $('#gf'), body = $('#g-body'); if (!fill) return;
    const has = G.files.length > 0, isGuests = G.req && G.req.key === 'guests';
    const what = isGuests ? 'photos and videos' : 'files';
    if (!has) {
      fill.innerHTML = `<div class="drop" id="drop">${MARK_LOW}
        <span class="on-desk">Drop ${what} here</span>
        <span class="links on-desk"><button class="link-btn" data-gact="pick">Choose files</button><button class="link-btn" data-gact="sample">Try with sample files</button></span>
        <button class="primary on-touch" data-gact="pick">Choose ${what}</button>
        <button class="link-btn on-touch" data-gact="sample">Try with sample files</button>
      </div>`;
    } else if (!$('#gf-level')) fill.innerHTML = fillMarkup('gf');
    const nameField = G.askName ? `<label class="field-label" for="g-name">Your name, so Olena knows who sent them</label><input id="g-name" type="text" placeholder="For example, Sofia" value="${esc(G.name)}" autocomplete="given-name">` : '';
    if (G.done) {
      const c = $('#g-count');
      if (c) {
        const ph = G.files.reduce((a, f) => a + (f.kind === 'photo' ? (f.count || 1) : 0), 0), vi = G.files.filter((f) => f.kind === 'video').length;
        c.innerHTML = `<b>${148 + ph} photos and ${6 + vi} videos</b><br><span class="soft">from 24 guests so far, you included</span>`;
        const t = G.files.find((f) => f.thumb); const first = $('#g-mosaic img'); if (t && first) first.src = t.thumb;
        const nm = G.name.trim(); $('#g-names').textContent = nm ? `${nm}, Sofia, Taras and 21 more` : 'You, Sofia, Taras and 21 more';
      }
      const who = G.name.trim() ? `Thank you, ${esc(G.name.trim())}.` : 'Thank you.';
      body.innerHTML = `<div class="g-thanks" role="status"><p class="big-t">${who}</p><p class="soft">${G.files.length} ${G.files.length === 1 ? 'file' : 'files'}, ${fmtBytes(gTotal())}, reached Olena. You can close this page.</p><button class="link-btn" data-gact="again">Send more</button></div>`;
    } else if (has) {
      body.innerHTML = `
        <div class="files-head"><span class="num">${G.files.length} ${G.files.length === 1 ? 'item' : 'items'}, ${fmtBytes(gTotal())}</span><button class="ghost" data-gact="pick">${PLUS}Add more</button></div>
        ${G.files.slice(0, 5).map((f) => `<div class="file">${f.thumb ? `<img class="thumb" src="${f.thumb}" alt="">` : `<span class="glyph">${FILE_GLYPH}</span>`}<span style="min-width:0"><div class="name">${esc(f.name)}</div><div class="meta num">${f.meta ? esc(f.meta) + ', ' : ''}${fmtBytes(f.size)}</div></span></div>`).join('')}
        ${G.files.length > 5 ? `<div class="file more soft num">and ${G.files.length - 5} more</div>` : ''}
        ${nameField}
        <span class="hint g-hint">Keep this page open until it says Done</span>`;
    } else {
      body.innerHTML = `${nameField}<span class="hint g-hint">${isGuests ? 'Photos and videos in full quality, up to 50 GB' : 'Any file type, up to 50 GB'}</span>`;
    }
    paintGuestFill();
  }
  function paintGuestFill() {
    if (!G.files.length) return;
    const bytes = gTotal(), sent = bytes * G.p / 100;
    paintLevel('gf', G, G.done ? 'Olena has them now' : G.offline ? 'No connection. Keep this page open' : `Sending ${G.files.length} ${G.files.length === 1 ? 'item' : 'items'} to Olena`,
      G.done ? `${fmtBytes(bytes)}\nevery file checked` : G.offline ? `${fmtBytes(sent)} of ${fmtBytes(bytes)}\nResumes on its own` : `${fmtBytes(sent)} of ${fmtBytes(bytes)}\n${timeLeft(bytes, G.p)}`);
  }
  function guestAdd(list) {
    if (G.done) { G.files = []; G.done = false; }
    G.files.push(...list);
    paintGuest();
    runUpload(G, gTotal(), paintGuestFill, () => { paintGuest(); const t = $('.g-thanks'); if (t) t.querySelector('button').focus({ preventScroll: true }); });
  }
  view.addEventListener('click', (e) => {
    if (!$('.guest', view)) return;
    const t = e.target.closest('[data-gact]'); if (!t) return;
    const a = t.dataset.gact;
    if (a === 'pick') $('#g-picker').click();
    if (a === 'sample') guestAdd(GUEST_SAMPLE());
    if (a === 'again') { cancelAnimationFrame(G.timer); G.files = []; G.done = false; G.p = 0; $('#gf').innerHTML = ''; paintGuest(); }
  });

  /* ---------- CLIENT PAGE ---------- */
  const DAY = [[9, '10:40', 'The dress'], [4, '11:15', 'Max gets ready'], [5, '14:30', 'Out of the door'], [7, '18:05', 'Dinner'], [6, '21:20', 'First dance'], [12, '22:10', 'Blue hour']];
  const picked = new Set([2, 3, 8, 10]);
  const C = { sentAt: null, sentSet: null, dl: null };
  const pickCount = () => picked.size + 8;
  const sameAsSent = () => C.sentSet && C.sentSet.size === picked.size && [...picked].every((n) => C.sentSet.has(n));
  function renderClient() {
    document.body.classList.add('client');
    const cv = clientCover();
    const btns = `<div class="btns"><button class="big solid" data-cact="dl">${DL}Download all, 18.4 GB</button><button class="big" data-cact="show">Slideshow</button></div>`;
    const sub = 'August 23, the old farmhouse near Zhovkva. The day from 10:40 to midnight';
    view.innerHTML = `
    <div class="client-wrap${cv.src ? ' g-head' : ''}">
      <header class="c-top"><b>Olena Kovalenko Photography</b><span class="soft who">shared 312 photos with you</span>${THEME_BTN}</header>
      ${cv.src ? '' : `<section class="c-hero"><div class="grow"><h1>Anna and Max</h1><p>${sub}</p></div>${btns}</section>`}
    </div>
    ${cv.src ? `<section class="c-cover"><img class="c-cover-img" src="${cv.src}" alt="" style="object-position:${cv.fx}% ${cv.fy}%"><div class="c-cover-in"><div class="grow"><p>${sub}</p><h1>Anna and Max</h1></div>${btns}</div></section>` : ''}
    <div class="client-wrap client-page">
      <div class="strip">${DAY.map(([n, tm, lab]) => `<figure><button class="strip-btn" data-open="${n}" aria-label="Open ${lab}"><img src="${IMG(n)}" alt="${lab}" loading="lazy"></button><figcaption class="num"><b>${tm}</b><span class="soft">${lab}</span></figcaption></figure>`).join('')}</div>
      <section class="c-note">
        <p>Anna, Max, here is the whole day, 312 photos. Circle the ones you want in the album, up to 40, and send them to me by December 15.<br><span class="soft">Olena</span></p>
        <div class="pick-box" id="pick-box"></div>
      </section>
      <div class="grid-head"><span>Tap a photo to circle it. Double tap to open it</span><span class="soft" style="font-size:13px">Showing 12 of 312</span></div>
      <section class="grid" aria-label="Photos">
        ${ALTS.map((alt, i) => { const n = i + 1; const on = picked.has(n); return `
          <figure><figcaption class="num"><span>IMG_${4100 + n * 9}</span><b data-flag="${n}">${on ? 'Circled' : ''}</b></figcaption>
          <button class="photo${on ? ' on' : ''}" data-photo="${n}" aria-pressed="${on}" aria-label="${alt}"><img src="${IMG(n)}" alt="${alt}" loading="lazy">${ring(n)}</button></figure>`; }).join('')}
      </section>
      <footer class="c-foot"><span>All 312 files arrived intact</span><a href="#send">Sent with Swell</a></footer>
    </div>
    <div class="dock" id="dock"></div>`;
    paintPicks();
  }
  function paintPicks() {
    const n = pickCount(), w = (n / 40 * 100) + '%';
    const box = $('#pick-box'), dock = $('#dock'); if (!box) return;
    const sent = !!C.sentAt, same = sameAsSent();
    const status = sent ? (same ? `Sent to Olena ${C.sentAt}. You can change them until Dec 15` : 'You changed your picks after sending') : 'until Dec 15';
    const btn = sent ? (same ? '' : `<button class="send-picks" data-cact="send">Send changes</button>`) : `<button class="send-picks" data-cact="send">Send picks to Olena</button>`;
    box.innerHTML = `<div class="top num"><b>${n} of 40 circled</b><span class="soft">${sent && same ? 'Sent' : 'until Dec 15'}</span></div><div class="meter"><i style="width:${w}"></i></div>${sent ? `<span class="soft small-t">${status}</span>` : ''}${btn}`;
    dock.innerHTML = `<div class="m num"><b>${n} of 40 circled</b><div class="meter"><i style="width:${w}"></i></div></div>${sent && same ? '<span class="soft small-t">Sent</span>' : `<button class="send-picks" data-cact="send">${sent ? 'Send changes' : 'Send picks'}</button>`}`;
  }
  const togglePick = (n) => {
    if (picked.has(n)) picked.delete(n); else picked.add(n);
    const on = picked.has(n);
    const ph = $(`[data-photo="${n}"]`); if (ph) { ph.classList.toggle('on', on); ph.setAttribute('aria-pressed', on); }
    const f = $(`[data-flag="${n}"]`); if (f) f.textContent = on ? 'Circled' : '';
    paintPicks();
    return on;
  };
  view.addEventListener('click', (e) => {
    if (!$('.client-page', view)) return;
    const ph = e.target.closest('[data-photo]');
    if (ph) {
      const n = +ph.dataset.photo;
      if (e.detail === 2) { togglePick(n); openLightbox(n); return; }
      togglePick(n); return;
    }
    const op = e.target.closest('[data-open]'); if (op) { openLightbox(+op.dataset.open); return; }
    const c = e.target.closest('[data-cact]'); if (!c) return;
    const a = c.dataset.cact;
    if (a === 'send') openSendPicks();
    if (a === 'dl') startDownload();
    if (a === 'show') openLightbox(1);
  });
  function openSendPicks() {
    const ns = [...picked].sort((a, b) => a - b);
    const m = document.createElement('div');
    m.className = 'modal-wrap';
    m.innerHTML = `<div class="scrim"></div><div class="sheet modal" role="dialog" aria-modal="true" aria-labelledby="sp-h">
      <div class="sheet-top"><h2 id="sp-h">Send ${pickCount()} picks to Olena?</h2><button class="x" data-m="close" aria-label="Close">${X}</button></div>
      <div class="sp-row">${ns.map((n, i) => `<span class="circled"><img src="${IMG(n, true)}" alt="">${ring(i)}</span>`).join('')}<span class="soft">and 8 you circled earlier</span></div>
      <label class="field-label" for="sp-msg">Message for Olena, optional</label>
      <textarea id="sp-msg" rows="3" placeholder="For example, the one by the window is for my mum"></textarea>
      <div class="sp-btns"><button class="send-picks" data-m="send">Send picks</button><button class="big" data-m="close">Keep choosing</button></div>
    </div>`;
    document.body.appendChild(m); lockPage(true); const untrap = trapTab(m);
    const close = () => { m.remove(); untrap(); lockPage(false); document.removeEventListener('keydown', key); const b = $('[data-cact="send"]'); if (b) b.focus(); };
    const key = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', key);
    m.addEventListener('click', (e) => {
      if (e.target.classList.contains('scrim') || e.target.closest('[data-m="close"]')) { close(); return; }
      if (e.target.closest('[data-m="send"]')) {
        const d = new Date(); C.sentAt = `today at ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
        C.sentSet = new Set(picked); close(); paintPicks(); toast(`Sent. Olena has your ${pickCount()} picks`);
      }
    });
    $('[data-m="send"]', m).focus();
  }
  function startDownload() {
    if (C.dl) return;
    const card = document.createElement('div');
    card.className = 'dl-card'; card.setAttribute('role', 'status');
    card.innerHTML = `<div class="dl-fill"><i></i></div><div class="dl-t num"><b id="dl-a">Preparing 312 photos</b><span class="soft" id="dl-b">18.4 GB, one zip file</span></div><button class="x" aria-label="Cancel download">${X}</button>`;
    document.body.appendChild(card);
    const st = { p: 0, done: false };
    C.dl = st;
    const end = (msg) => { cancelAnimationFrame(st.timer); C.dl = null; if (msg) toast(msg); setTimeout(() => card.remove(), msg ? 0 : 3200); };
    $('.x', card).addEventListener('click', () => end('Download cancelled'));
    runUpload(st, 9e9, () => {
      $('i', card).style.height = st.p + '%';
      $('#dl-a').textContent = st.done ? 'Downloaded' : `Downloading, ${Math.floor(st.p)}%`;
      $('#dl-b').textContent = st.done ? 'In the real app the zip lands in Downloads' : `${fmtBytes(18.4e9 * st.p / 100)} of 18.4 GB`;
    }, () => { $('.x', card).remove(); end(); });
  }

  /* ---------- CLIENT: page behind a password, and an expired link ---------- */
  const GATE = { unlocked: false, err: '', sent: false };
  const LOCK_MARK = '<svg class="lock-mark" viewBox="0 0 48 56" aria-hidden="true"><path class="mk-body" d="M6 1H33L47 15V50Q47 55 42 55H6Q1 55 1 50V6Q1 1 6 1Z"/><path class="mk-fold" d="M33 1V11Q33 15 37 15H47"/><circle class="mk-hole" cx="24" cy="30" r="4.5"/><path class="mk-hole" d="M22 33.5L20.5 43H27.5L26 33.5Z"/></svg>';
  const clientHead = (who) => `<div class="client-wrap g-head"><header class="c-top"><b>Olena Kovalenko Photography</b><span class="soft who">${who}</span>${THEME_BTN}</header></div>`;
  function renderGate() {
    document.body.classList.add('client');
    const cv = clientCover();
    view.innerHTML = `
    ${clientHead('shared photos with you')}
    <section class="lock-cover" aria-hidden="true">${cv.src ? `<img src="${cv.src}" alt="" style="object-position:${cv.fx}% ${cv.fy}%">` : ''}</section>
    <div class="client-wrap lock-main">
      <div class="g-panel-wrap lock-panel"><div class="panel g-panel">
        <div class="fold"></div>
        <div class="fill" id="lk"><div class="drop lock-ic">${LOCK_MARK}</div></div>
        <form class="pbody lock-form" id="lock-form" novalidate>
          <h1>Anna and Max</h1>
          <p class="soft">Olena locked this page with a password. She sent it to you in a separate message.</p>
          <label class="field-label" for="lk-pw">Password</label>
          <div class="pw-field"><input id="lk-pw" type="password" autocomplete="current-password" aria-describedby="lk-err lk-demo" ${GATE.err ? 'aria-invalid="true"' : ''}><button type="button" class="link-btn quiet" data-lk="show" aria-pressed="false">Show</button></div>
          <p class="lk-err" id="lk-err" role="alert">${esc(GATE.err)}</p>
          <button class="primary" type="submit">Open the photos</button>
          <p class="soft small-t" id="lk-demo">In this prototype the password is ${esc(S.pw)}</p>
        </form>
      </div></div>
    </div>`;
    $('#lk-pw').focus({ preventScroll: true });
  }
  function renderExpired() {
    document.body.classList.add('client');
    view.innerHTML = `
    ${clientHead('shared a file with you')}
    <div class="client-wrap lock-main no-cover">
      <div class="g-panel-wrap lock-panel"><div class="panel g-panel">
        <div class="fold"></div>
        <div class="fill"><div class="drop lock-ic expired">${MARK_LOW.replace('class="mk-wave"', 'class="mk-wave gone"')}<span class="soft small-t num">Kovalenko contract.pdf, 1.2 MB</span></div></div>
        <div class="pbody lock-form" id="xp-body">
          <h1>This link stopped working on November 30</h1>
          <p class="soft">Olena set it to work for two weeks. Ask her to turn it back on, and this same link will open again.</p>
          ${GATE.sent ? `<p class="xp-done" role="status"><b>Sent.</b> Olena has your note. You will get an email when the link works again.</p>` : `
          <label class="field-label" for="xp-msg">Message for Olena, optional</label>
          <textarea id="xp-msg" rows="2" placeholder="For example, I need it for the notary on Friday"></textarea>
          <button class="primary" type="button" data-lk="ask">Ask Olena to renew it</button>`}
        </div>
      </div></div>
    </div>`;
  }
  const clientCover = () => (!S.files.length || S.files.some((f) => f.name === 'Kovalenko wedding')) ? coverOf() : { kind: 'first', src: IMG(1), fx: 50, fy: 62 };
  view.addEventListener('submit', (e) => {
    if (e.target.id !== 'lock-form') return;
    e.preventDefault();
    const input = $('#lk-pw'), v = input.value.trim();
    if (!v) { GATE.err = 'Type the password Olena sent you.'; }
    else if (v.toLowerCase() !== S.pw.toLowerCase()) { GATE.err = 'That password does not match. Check Olena’s message, and mind the dash.'; }
    else {
      GATE.err = ''; GATE.unlocked = true;
      $('#lk').innerHTML = '<div class="lk-rise"></div><span class="lk-word" role="status">Opening the photos</span>';
      setTimeout(() => { if ($('#lk')) renderClient(); }, reduced ? 50 : 750);
      return;
    }
    $('#lk-err').textContent = GATE.err; input.setAttribute('aria-invalid', 'true'); input.select();
    const pf = input.closest('.pw-field'); pf.classList.remove('shake'); void pf.offsetWidth; pf.classList.add('shake');
  });
  view.addEventListener('click', (e) => {
    const t = e.target.closest('[data-lk]'); if (!t) return;
    if (t.dataset.lk === 'show') { const i = $('#lk-pw'); const on = i.type === 'password'; i.type = on ? 'text' : 'password'; t.textContent = on ? 'Hide' : 'Show'; t.setAttribute('aria-pressed', on); i.focus(); }
    if (t.dataset.lk === 'ask') { GATE.sent = true; renderExpired(); toast('Olena has your note'); const d = $('.xp-done'); if (d) d.setAttribute('tabindex', '-1'), d.focus(); }
  });

  /* ---------- connection lost while uploading ---------- */
  window.addEventListener('offline', () => {
    if (S.files.length && !S.done) { S.offline = true; S.paused = true; paintSendFill(); paintActions(); }
    if (G.files.length && !G.done) { G.offline = true; G.paused = true; paintGuestFill(); }
  });
  window.addEventListener('online', () => {
    let any = false;
    if (S.offline) { S.offline = false; S.paused = false; paintSendFill(); paintActions(); any = true; }
    if (G.offline) { G.offline = false; G.paused = false; paintGuestFill(); any = true; }
    if (any) toast('Back online. The upload goes on');
  });

  /* lightbox with circling */
  function openLightbox(n) {
    const ret = document.activeElement;
    const lb = document.createElement('div');
    lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Slideshow');
    const draw = () => {
      const on = picked.has(n);
      lb.innerHTML = `<figure class="lb-fig${on ? ' on' : ''}"><img src="${IMG(n)}" alt="${ALTS[n - 1]}">${ring(n)}</figure>
        <button class="lb-close" aria-label="Close">${X}</button>
        <button class="lb-prev" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
        <button class="lb-next" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
        <div class="lb-bar num"><span>${n} of 12</span><button class="lb-pick${on ? ' on' : ''}" aria-pressed="${on}">${on ? 'Circled' : 'Circle it'}</button><span class="lb-key">${pickCount()} of 40, press C</span></div>`;
      const img = $('.lb-fig img', lb);
      if (img.complete) place(); else img.addEventListener('load', place, { once: true });
    };
    /* arrows sit halfway between the screen edge and the photo */
    const place = () => {
      const prev = $('.lb-prev', lb), next = $('.lb-next', lb), img = $('.lb-fig img', lb);
      if (!prev || !img) return;
      if (innerWidth <= 760) { prev.style.left = ''; next.style.right = ''; return; }
      const r = img.getBoundingClientRect();
      prev.style.left = Math.max(8, r.left / 2 - 28) + 'px';
      next.style.right = Math.max(8, (innerWidth - r.right) / 2 - 28) + 'px';
    };
    const go = (d) => { n = ((n - 1 + d + 12) % 12) + 1; draw(); };
    const pick = () => {
      const on = togglePick(n);
      $('.lb-fig', lb).classList.toggle('on', on);
      const btn = $('.lb-pick', lb); btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'Circled' : 'Circle it';
      $('.lb-key', lb).textContent = `${pickCount()} of 40, press C`;
    };
    const close = () => { lb.remove(); untrap(); document.removeEventListener('keydown', key); removeEventListener('resize', place); lockPage(false); if (ret && document.contains(ret)) ret.focus({ preventScroll: true }); };
    const key = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'c' || e.key === 'C') pick();
    };
    lb.addEventListener('click', (e) => {
      if (e.target.closest('.lb-close') || e.target === lb) close();
      else if (e.target.closest('.lb-prev')) go(-1);
      else if (e.target.closest('.lb-next')) go(1);
      else if (e.target.closest('.lb-pick')) pick();
    });
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); x0 = null; });
    document.addEventListener('keydown', key); addEventListener('resize', place);
    draw(); document.body.appendChild(lb); place(); lockPage(true); const untrap = trapTab(lb); $('.lb-next', lb).focus();
  }

  /* ---------- ROUTER ---------- */
  function route() {
    const h = location.hash.replace(/^#\/?/, '').replace(/^t\//, 'kv-') || 'send';
    clearInterval(trTimer); closeMenu();
    closeSheet(true);
    $$('.modal-wrap, .lightbox').forEach((x) => x.remove());
    lockPage('reset');
    document.querySelectorAll('.rail-links a').forEach((a) => a.classList.toggle('on', h.startsWith(a.dataset.route)));
    if (h === 'kv-expired') renderExpired();
    else if (h === 'kv-locked' || (h.startsWith('kv-') && S.set[1] === 1 && !GATE.unlocked)) renderGate();
    else if (h.startsWith('kv-')) renderClient();
    else if (h.startsWith('r-')) renderGuest(h.slice(2));
    else if (h.startsWith('transfers')) renderTransfers();
    else if (h.startsWith('requests')) renderRequests(h.split('/')[1]);
    else renderSend();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
