(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const view = $('#view');
  const BASE = 'https://irynachelombitko.github.io/filewave/';
  const IMG = (n, small) => `assets/img/fw-${String(n).padStart(2, '0')}${small ? '-s' : ''}.jpg`;
  const RINGS = [
    'M34 22C78 4 168 6 190 38C206 66 182 118 112 126C52 132 8 110 8 72C8 44 30 24 64 14',
    'M150 12C96 2 22 16 12 58C4 98 52 128 112 124C170 120 198 86 188 50C180 24 140 10 100 14',
    'M60 16C110 0 186 14 192 60C198 104 150 130 92 126C36 122 4 92 14 54C20 34 42 22 74 20'
  ];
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
    if (!e.target.closest('.theme-btn')) return;
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    toast(next === 'dark' ? 'Dark theme' : 'Light theme');
  });

  const fmtBytes = (b) => {
    if (b >= 1e9) return (b / 1e9).toFixed(1) + ' GB';
    if (b >= 1e6) return (b / 1e6).toFixed(1) + ' MB';
    if (b >= 1e3) return Math.round(b / 1e3) + ' KB';
    return b + ' B';
  };
  const fromFiles = (files) => [...files].map((f) => ({ name: f.name, size: f.size, kind: /^image\//.test(f.type) ? 'photo' : /^video\//.test(f.type) ? 'video' : 'file', thumb: /^image\/(jpeg|png|gif|webp|avif)/.test(f.type) ? URL.createObjectURL(f) : null }));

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
  const S = { files: [], p: 0, done: false, wantLink: false, title: '', note: '', set: [0, 0, 0, 0], pw: 'linden-42', timer: null, copied: false, bg: 0 };
  const total = () => S.files.reduce((a, f) => a + f.size, 0);
  const LINK = 'filewave.app/t/kv-0412';

  const addFiles = (list) => {
    const wasEmpty = !S.files.length;
    S.files.push(...list);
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
          ${settingsMarkup('ss', SEND_SETTINGS, S.set)}
          <div class="actions" id="actions"></div>
        </div>
      </div>
      <input type="file" id="picker" multiple hidden>
    </section>`;
    const v = $('video', view); if (v) { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    paintSendFill(); paintActions();
  }
  function paintSendFill() {
    if (!S.files.length) return;
    const bytes = total(), sent = bytes * S.p / 100;
    const n = S.files.length;
    paintLevel('sf', S,
      S.done ? 'Uploaded, every file checked' : S.paused ? `Paused, ${n} ${n === 1 ? 'item' : 'items'}` : `Uploading ${n} ${n === 1 ? 'item' : 'items'}`,
      S.done ? 'The link is ready\nto share' : S.paused ? `${fmtBytes(sent)} of ${fmtBytes(bytes)}\nWaiting for you` : `${fmtBytes(sent)} of ${fmtBytes(bytes)}\n${(speedAt(S.p) / 1e6).toFixed(0)} MB/s, ${timeLeft(bytes, S.p)}`);
  }
  function paintActions() {
    const a = $('#actions'); if (!a) return;
    const has = S.files.length > 0;
    const pwLine = S.set[1] ? `<span class="hint">Password: <b>${esc(S.pw)}</b>. Send it separately from the link.</span>` : '';
    if (has && S.done && S.wantLink) {
      a.innerHTML = `
        <div class="linkbox"><span>${LINK}</span><button data-act="copy">${S.copied ? 'Copied' : 'Copy link'}</button></div>
        <div class="link-row"><button class="link-btn" data-act="share">Share</button><button class="link-btn" data-act="email">Email it</button><a class="link-btn" href="#kv-0412">Open the page</a></div>${pwLine}`;
    } else if (has && S.wantLink) {
      a.innerHTML = `<button class="primary" disabled>Link ready at 100%</button><span class="hint">Keep this tab open. The link opens for your client once every file is checked.</span>`;
    } else {
      a.innerHTML = `<button class="primary" data-act="getlink" ${has ? '' : 'disabled'}>Get link</button>${has && !S.done ? `<span class="hint">${S.paused ? '<button class="link-btn" data-act="resume">Resume upload</button>' : '<button class="link-btn quiet" data-act="pause">Pause upload</button>'}</span>` : ''}`;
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
  view.addEventListener('click', (e) => {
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
      if (!S.files.length) { cancelAnimationFrame(S.timer); S.p = 0; S.done = false; S.wantLink = false; }
      renderSend(true); return;
    }
    if (act === 'pick') { $('#picker').click(); return; }
    if (act === 'sample') { addFiles(SAMPLE.map((f) => ({ ...f }))); return; }
    if (act === 'getlink') { S.wantLink = true; paintActions(); if (S.done) toast('The link is ready'); return; }
    if (act === 'pause') { S.paused = true; paintSendFill(); paintActions(); return; }
    if (act === 'resume') { S.paused = false; paintSendFill(); paintActions(); return; }
    if (act === 'copy') { copy(BASE + '#kv-0412'); S.copied = true; paintActions(); toast('Link copied'); return; }
    if (act === 'share') {
      if (navigator.share) navigator.share({ title: S.title || 'FileWave', url: BASE + '#kv-0412' }).catch(() => {});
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
  view.addEventListener('input', (e) => {
    const id = e.target.id;
    if (id === 'fw-title') S.title = e.target.value;
    if (id === 'fw-note') S.note = e.target.value;
    if (id === 'fw-pw') { S.pw = e.target.value; const h = $('#actions .hint b'); if (h) h.textContent = S.pw; }
    if (id === 'rq-title') { R.draft.title = e.target.value; paintReqActions(); }
    if (id === 'rq-note') R.draft.note = e.target.value;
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
    { group: 'Earlier', id: 'contract', glyph: true, title: 'Kovalenko contract.pdf', meta: '4 pages, 1.2 MB', to: 'Link, opened by Anna', s1: 'Link expired', s2: 'Nov 30', act: 'Renew', err: true }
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

  /* ---------- REQUESTS ---------- */
  const R = {
    open: { guests: true },
    draft: { title: '', note: '', set: [0, 0, 0, 0], made: false },
    sheet: false,
    list: [
      { id: 'kv-guests', key: 'guests', group: 'Open', thumbs: [5, 6, 10], title: 'Your photos from the wedding', short: 'Guest photos', who: 'Anyone with the link', s1: '148 photos from 23 guests', s2: 'Collecting until Dec 20', act: 'Copy link',
        note: 'Anna and Max asked me to gather everything you shot on August 23. Drop your photos and videos here, in full quality. Until December 20.',
        detail: () => `
          <div class="picks"><span>Latest from guests</span>
            <div class="row">${[5, 10, 7, 6, 4].map((n) => `<img class="lt" src="${IMG(n, true)}" alt="">`).join('')}<span class="soft">and 143 more</span></div>
            <button class="link-btn" data-ract="dl">${'Download all 154 files'}</button>
          </div>
          <div class="activity num">
            <span class="soft">Today 12:40</span><span>Sofia sent 31 photos</span>
            <span class="soft">Today 09:15</span><span>Taras sent 18 photos and 2 videos</span>
            <span class="soft">Dec 7, 22:30</span><span>Lida sent 9 photos</span>
            <span class="soft">Dec 6, 10:02</span><span>You shared the link in the wedding chat</span>
          </div>` },
      { id: 'kv-contract', key: 'contract', group: 'Open', glyph: true, title: 'Signed contract', short: 'Signed contract', who: 'Only Max', s1: 'Waiting for Max', s2: 'Due Dec 10', act: 'Remind',
        note: 'Max, please sign page 4 and send the scan or a photo of it here.' },
      { id: 'kv-refs', key: 'refs', group: 'Done', thumbs: [13, 14, 12], title: 'Reference photos', short: 'Reference photos', who: 'Only Anna', s1: '6 photos from Anna', s2: 'Dec 3', act: 'See files',
        note: 'Send me a few pictures you love, from anywhere. They help me see the light and the mood you want.',
        detail: () => `
          <div class="picks"><span>Anna sent 6 photos with a note: “Soft evening light, no posing please”</span>
            <div class="row">${[13, 14, 12, 11, 1, 9].map((n) => `<img class="lt" src="${IMG(n, true)}" alt="">`).join('')}</div>
          </div>
          <div class="activity num">
            <span class="soft">Dec 3, 20:41</span><span>Anna sent 6 photos</span>
            <span class="soft">Dec 1, 10:15</span><span>You asked Anna</span>
          </div>` }
    ]
  };
  const REQ_SETTINGS = [
    { label: 'Who can send', values: ['Anyone with the link', 'Only people I name'] },
    { label: 'Collect until', values: ['Dec 20', 'Dec 31', 'Jan 15', 'No end date'] },
    { label: 'Ask for a name', values: ['On', 'Off'] },
    { label: 'Tell me', values: ['On every upload', 'Once a day', 'Never'] }
  ];
  SETTING_GROUPS.rq = { list: REQ_SETTINGS, vals: () => R.draft.set };
  const reqRow = (o) => {
    const isOpen = !!(o.detail && R.open[o.key]);
    return `
    <div class="item${isOpen ? ' open' : ''}" data-ritem="${o.key}">
      <div class="tr${o.detail ? ' can-open' : ''}">
        <div class="thumbs${o.glyph || !o.thumbs ? ' glyph-lg' : ''}">${o.glyph || !o.thumbs ? FILE_GLYPH : thumbsOf(o.thumbs)}</div>
        <div class="sub">${o.detail ? `<h2><button class="row-toggle" data-rtoggle="${o.key}" aria-expanded="${isOpen}">${esc(o.short)}</button></h2>` : `<h2>${esc(o.short)}</h2>`}<span>${o.who}</span><a class="soft plain" href="#r-${o.id}">filewave.app/r/${o.id}</a></div>
        <div class="st"><b class="${o.fresh ? 'fresh' : ''}">${o.s1}</b><span>${o.s2}</span></div>
        <button class="act" data-ract="${o.key}">${o.act}</button>
      </div>
      ${o.detail ? `<div class="detail-row"><span></span>${o.detail()}</div>` : ''}
    </div>`;
  };
  function renderRequests() {
    document.body.classList.remove('client');
    const groups = [...new Set(R.list.map((r) => r.group))];
    view.innerHTML = `
    <div class="page requests">
      <div class="t-head">
        <h1>Requests</h1>
        <button class="primary small" data-ract="new">${PLUS}New request</button>
      </div>
      <p class="t-lead soft">Ask clients and guests to send you files. They get a page to drop them on, no account needed.</p>
      ${groups.map((g) => `<section class="grp"><p class="group">${g}</p><div class="list">${R.list.filter((r) => r.group === g).map(reqRow).join('')}</div></section>`).join('')}
    </div>
    ${R.sheet ? sheetMarkup() : ''}`;
    if (R.sheet) afterSheet();
  }
  const draftSlug = () => (R.draft.title || 'new').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24) || 'new';
  function sheetMarkup() {
    return `
    <div class="scrim" data-ract="close"></div>
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-h">
      <div class="sheet-top"><h2 id="sheet-h">New request</h2><button class="x" data-ract="close" aria-label="Close">${X}</button></div>
      <div class="panel in-sheet">
        <div class="fold"></div>
        <div class="fill">
          <div class="drop waiting">${MARK_LOW}<span>Files people send will fill this up</span><span class="soft small-t">You will see each upload in Requests</span></div>
        </div>
        <div class="pbody">
          <label class="field-label" for="rq-title">What you need</label>
          <input id="rq-title" type="text" placeholder="For example, guest photos" value="${esc(R.draft.title)}">
          <label class="field-label" for="rq-note">Note for them, optional</label>
          <textarea id="rq-note" rows="2" placeholder="What to send and by when">${esc(R.draft.note)}</textarea>
          ${settingsMarkup('rq', REQ_SETTINGS, R.draft.set)}
          <div class="actions" id="rq-actions"></div>
        </div>
      </div>
    </div>`;
  }
  function afterSheet() {
    paintReqActions();
    const f = $('#rq-title'); if (f && !R.draft.made) f.focus();
    document.body.classList.add('locked');
  }
  function paintReqActions() {
    const a = $('#rq-actions'); if (!a) return;
    if (R.draft.made) {
      a.innerHTML = `<div class="linkbox"><span>filewave.app/r/${R.draft.made}</span><button data-ract="copynew">Copy link</button></div>
        <div class="link-row"><a class="link-btn" href="#r-${R.draft.made}">Open the page</a><button class="link-btn" data-ract="another">Ask for something else</button></div>`;
    } else {
      a.innerHTML = `<button class="primary" data-ract="create" ${R.draft.title.trim() ? '' : 'disabled'}>Get link</button><span class="hint">You can change all of this later</span>`;
    }
  }
  const closeSheet = () => { R.sheet = false; document.body.classList.remove('locked'); const s = $('.sheet'), sc = $('.scrim'); if (s) s.remove(); if (sc) sc.remove(); const b = $('[data-ract="new"]'); if (b) b.focus(); };
  view.addEventListener('click', (e) => {
    if (!$('.requests', view)) return;
    const tg = e.target.closest('[data-rtoggle]') || (!e.target.closest('a,button,input') && e.target.closest('.requests .tr.can-open'));
    if (tg) {
      const item = tg.closest('.item'); const k = item.dataset.ritem;
      R.open[k] = !R.open[k]; item.classList.toggle('open', R.open[k]);
      const b = $('[data-rtoggle]', item); if (b) b.setAttribute('aria-expanded', R.open[k]);
      return;
    }
    const t = e.target.closest('[data-ract]'); if (!t) return;
    const a = t.dataset.ract;
    if (a === 'new') { R.sheet = true; view.insertAdjacentHTML('beforeend', sheetMarkup()); afterSheet(); return; }
    if (a === 'close') { closeSheet(); return; }
    if (a === 'create') {
      const slug = draftSlug(); R.draft.made = slug;
      R.list.unshift({ id: slug, key: slug, group: 'Open', fresh: true, ask: R.draft.set[2] === 0, title: R.draft.title.trim(), short: R.draft.title.trim(), who: REQ_SETTINGS[0].values[R.draft.set[0]], s1: 'Nothing yet', s2: R.draft.set[1] === 3 ? 'No end date' : 'Collecting until ' + REQ_SETTINGS[1].values[R.draft.set[1]], act: 'Copy link', note: R.draft.note.trim() });
      const list = $('.requests .list'); if (list) list.insertAdjacentHTML('afterbegin', reqRow(R.list[0]));
      paintReqActions(); toast('Request created'); return;
    }
    if (a === 'copynew') { copy(BASE + '#r-' + R.draft.made); toast('Link copied'); return; }
    if (a === 'another') { R.draft = { title: '', note: '', set: [0, 0, 0, 0], made: false }; const s = $('.sheet'), sc = $('.scrim'); s.remove(); sc.remove(); view.insertAdjacentHTML('beforeend', sheetMarkup()); afterSheet(); return; }
    if (a === 'dl') { toast('Saving 154 files to Downloads'); return; }
    const req = R.list.find((r) => r.key === a); if (!req) return;
    if (req.act === 'Remind') { toast('Reminder sent to Max'); t.textContent = 'Reminded'; t.disabled = true; return; }
    if (req.act === 'See files') { const item = t.closest('.item'); R.open[a] = !R.open[a]; item.classList.toggle('open', R.open[a]); return; }
    copy(BASE + '#r-' + req.id); toast('Link copied');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && R.sheet && !menu) closeSheet(); });

  /* ---------- REQUEST PAGE (what a guest sees) ---------- */
  const G = { files: [], p: 0, done: false, timer: null, name: '', sent: 0, reqId: '' };
  const GUEST_SAMPLE = () => [{ name: '14 photos from your phone', meta: 'HEIC and JPG', size: 86e6, thumb: IMG(8, true), kind: 'photo', count: 14 }, { name: 'First dance.mov', meta: '1 min 04 s', size: 212e6, thumb: IMG(6, true), kind: 'video' }];
  const gTotal = () => G.files.reduce((a, f) => a + f.size, 0);
  function renderGuest(id) {
    document.body.classList.add('client');
    const req = R.list.find((r) => r.id === id) || R.list[0];
    if (G.reqId !== req.id) { cancelAnimationFrame(G.timer); Object.assign(G, { files: [], p: 0, done: false, sent: 0, reqId: req.id }); }
    const isGuests = req.key === 'guests';
    const askName = req.fresh ? req.ask : true;
    view.innerHTML = `
    <div class="client-wrap guest">
      <header class="c-top"><b>Olena Kovalenko Photography</b><span class="soft who">asks you for files</span>${THEME_BTN}</header>
      <section class="g-hero">
        <h1>${esc(req.title)}</h1>
        ${req.note ? `<p>${esc(req.note)}<br><span class="soft">Olena</span></p>` : ''}
      </section>
      <div class="g-body">
        <div class="g-panel-wrap"><div class="panel g-panel">
          <div class="fold"></div>
          <div class="fill" id="gf"></div>
          <div class="pbody" id="g-body"></div>
        </div></div>
        ${isGuests ? `
        <aside class="g-side">
          <p class="num" id="g-count"><b>148 photos and 6 videos</b><br><span class="soft">from 23 guests so far</span></p>
          <div class="g-mosaic" id="g-mosaic">${[5, 10, 7, 6, 4, 11].map((n) => `<img src="${IMG(n, true)}" alt="">`).join('')}</div>
          <p class="soft small-t" id="g-names">Sofia, Taras, Lida and 20 more</p>
        </aside>` : ''}
      </div>
      <footer class="c-foot"><span>Files reach Olena in full quality. No account needed.</span><a href="#requests">Sent with FileWave</a></footer>
      <input type="file" id="g-picker" multiple hidden>
    </div>`;
    G.askName = askName;
    paintGuest();
  }
  function paintGuest() {
    const fill = $('#gf'), body = $('#g-body'); if (!fill) return;
    const has = G.files.length > 0;
    if (!has) {
      fill.innerHTML = `<div class="drop" id="drop">${MARK_LOW}<span>Drop photos and videos here</span><span class="links"><button class="link-btn" data-gact="pick">Choose files</button><button class="link-btn" data-gact="sample">Try with sample files</button></span></div>`;
    } else if (!$('#gf-level')) fill.innerHTML = fillMarkup('gf');
    const nameField = G.askName ? `<label class="field-label" for="g-name">Your name, so Olena knows whose photos these are</label><input id="g-name" type="text" placeholder="For example, Sofia" value="${esc(G.name)}" autocomplete="given-name">` : '';
    if (G.done) {
      const c = $('#g-count');
      if (c) {
        const ph = G.files.reduce((a, f) => a + (f.kind === 'photo' ? (f.count || 1) : 0), 0), vi = G.files.filter((f) => f.kind === 'video').length;
        c.innerHTML = `<b>${148 + ph} photos and ${6 + vi} videos</b><br><span class="soft">from 24 guests so far, you included</span>`;
        const t = G.files.find((f) => f.thumb); const first = $('#g-mosaic img'); if (t && first) first.src = t.thumb;
        const nm = G.name.trim(); $('#g-names').textContent = nm ? `${nm}, Sofia, Taras and 21 more` : 'You, Sofia, Taras and 21 more';
      }
      const who = G.name.trim() ? `Thank you, ${esc(G.name.trim())}.` : 'Thank you.';
      body.innerHTML = `<div class="g-thanks"><p class="big-t">${who}</p><p class="soft">${G.files.length} ${G.files.length === 1 ? 'file' : 'files'}, ${fmtBytes(gTotal())}, reached Olena. You can close this page.</p><button class="link-btn" data-gact="again">Send more</button></div>`;
    } else if (has) {
      body.innerHTML = `
        <div class="files-head"><span class="num">${G.files.length} ${G.files.length === 1 ? 'item' : 'items'}, ${fmtBytes(gTotal())}</span><button class="ghost" data-gact="pick">${PLUS}Add more</button></div>
        ${G.files.slice(0, 5).map((f) => `<div class="file">${f.thumb ? `<img class="thumb" src="${f.thumb}" alt="">` : `<span class="glyph">${FILE_GLYPH}</span>`}<span style="min-width:0"><div class="name">${esc(f.name)}</div><div class="meta num">${f.meta ? esc(f.meta) + ', ' : ''}${fmtBytes(f.size)}</div></span></div>`).join('')}
        ${G.files.length > 5 ? `<div class="file more soft num">and ${G.files.length - 5} more</div>` : ''}
        ${nameField}
        <span class="hint g-hint">Keep this page open until it says Done</span>`;
    } else {
      body.innerHTML = `${nameField}<span class="hint g-hint">Photos and videos in full quality, up to 50 GB</span>`;
    }
    paintGuestFill();
  }
  function paintGuestFill() {
    if (!G.files.length) return;
    const bytes = gTotal(), sent = bytes * G.p / 100;
    paintLevel('gf', G, G.done ? 'Olena has them now' : `Sending ${G.files.length} ${G.files.length === 1 ? 'item' : 'items'} to Olena`,
      G.done ? `${fmtBytes(bytes)}\nevery file checked` : `${fmtBytes(sent)} of ${fmtBytes(bytes)}\n${timeLeft(bytes, G.p)}`);
  }
  function guestAdd(list) {
    if (G.done) { G.files = []; G.done = false; }
    G.files.push(...list);
    paintGuest();
    runUpload(G, gTotal(), paintGuestFill, () => { paintGuest(); });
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
  const ALTS = ['Couple walking through the meadow', 'Hands with rings on the table', 'Anna laughing by the window', 'Max getting ready, black and white', 'Guests cheering at the door', 'First dance under the lights', 'The dinner table from above', 'Kiss in the farmhouse doorway', 'The dress before the ceremony', 'Max dancing with his grandmother', 'Long table at sunset', 'The two of them at blue hour'];
  const picked = new Set([2, 3, 8, 10]);
  const C = { sentAt: null, sentSet: null, dl: null };
  const pickCount = () => picked.size + 8;
  const sameAsSent = () => C.sentSet && C.sentSet.size === picked.size && [...picked].every((n) => C.sentSet.has(n));
  function renderClient() {
    document.body.classList.add('client');
    view.innerHTML = `
    <div class="client-wrap">
      <header class="c-top"><b>Olena Kovalenko Photography</b><span class="soft who">shared 312 photos with you</span>${THEME_BTN}</header>
      <section class="c-hero">
        <div class="grow"><h1>Anna and Max</h1><p>August 23, the old farmhouse near Zhovkva. The day from 10:40 to midnight</p></div>
        <div class="btns"><button class="big solid" data-cact="dl">${DL}Download all, 18.4 GB</button><button class="big" data-cact="show">Slideshow</button></div>
      </section>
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
      <footer class="c-foot"><span>All 312 files arrived intact</span><a href="#send">Sent with FileWave</a></footer>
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
    if (!$('.c-hero', view)) return;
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
    document.body.appendChild(m); document.body.classList.add('locked');
    const close = () => { m.remove(); document.body.classList.remove('locked'); document.removeEventListener('keydown', key); const b = $('[data-cact="send"]'); if (b) b.focus(); };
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

  /* lightbox with circling */
  function openLightbox(n) {
    const lb = document.createElement('div');
    lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Slideshow');
    const draw = () => {
      const on = picked.has(n);
      lb.innerHTML = `<figure class="lb-fig${on ? ' on' : ''}"><img src="${IMG(n)}" alt="${ALTS[n - 1]}">${ring(n)}</figure>
        <button class="lb-close" aria-label="Close">${X}</button>
        <button class="lb-prev" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button>
        <button class="lb-next" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>
        <div class="lb-bar num"><span>${n} of 12</span><button class="lb-pick${on ? ' on' : ''}" aria-pressed="${on}">${on ? 'Circled' : 'Circle it'}</button><span class="lb-key">${pickCount()} of 40, press C</span></div>`;
    };
    const go = (d) => { n = ((n - 1 + d + 12) % 12) + 1; draw(); };
    const pick = () => {
      const on = togglePick(n);
      $('.lb-fig', lb).classList.toggle('on', on);
      const btn = $('.lb-pick', lb); btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'Circled' : 'Circle it';
      $('.lb-key', lb).textContent = `${pickCount()} of 40, press C`;
    };
    const close = () => { lb.remove(); document.removeEventListener('keydown', key); document.body.classList.remove('locked'); };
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
    document.addEventListener('keydown', key);
    draw(); document.body.appendChild(lb); document.body.classList.add('locked'); $('.lb-next', lb).focus();
  }

  /* ---------- ROUTER ---------- */
  function route() {
    const h = location.hash.replace(/^#\/?/, '').replace(/^t\//, 'kv-') || 'send';
    clearInterval(trTimer); closeMenu();
    document.body.classList.remove('locked');
    if (R.sheet && !h.startsWith('requests')) R.sheet = false;
    document.querySelectorAll('.rail-links a').forEach((a) => a.classList.toggle('on', h.startsWith(a.dataset.route)));
    if (h.startsWith('kv-')) renderClient();
    else if (h.startsWith('r-')) renderGuest(h.slice(2));
    else if (h.startsWith('transfers')) renderTransfers();
    else if (h.startsWith('requests')) renderRequests();
    else renderSend();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
