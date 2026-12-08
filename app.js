(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const view = $('#view');
  const IMG = (n, small) => `assets/img/fw-${String(n).padStart(2, '0')}${small ? '-s' : ''}.jpg`;
  const RINGS = [
    'M34 22C78 4 168 6 190 38C206 66 182 118 112 126C52 132 8 110 8 72C8 44 30 24 64 14',
    'M150 12C96 2 22 16 12 58C4 98 52 128 112 124C170 120 198 86 188 50C180 24 140 10 100 14',
    'M60 16C110 0 186 14 192 60C198 104 150 130 92 126C36 122 4 92 14 54C20 34 42 22 74 20'
  ];
  const ring = (i) => `<svg class="ring" viewBox="0 0 200 134" preserveAspectRatio="none" aria-hidden="true"><path d="${RINGS[i % 3]}"/></svg>`;
  const FILE_GLYPH = '<svg viewBox="0 0 48 56" aria-hidden="true"><path d="M6 1H33L47 15V50Q47 55 42 55H6Q1 55 1 50V6Q1 1 6 1Z"/><path d="M33 1V11Q33 15 37 15H47"/></svg>';
  const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  const PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  const X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/></svg>';
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* toast */
  let toastT;
  const toast = (msg) => {
    const t = $('.toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600);
  };

  /* theme */
  const setTheme = (t) => { document.documentElement.dataset.theme = t; try { localStorage.setItem('fw-theme', t); } catch (e) {} };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.theme-btn');
    if (!b) return;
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

  /* ---------- SEND ---------- */
  const SAMPLE = [
    { name: 'Kovalenko wedding', meta: '312 photos', size: 18.4e9, thumb: IMG(1, true) },
    { name: 'Album proof v2.pdf', meta: '36 pages', size: 12.4e6 }
  ];
  const SETTINGS = [
    { label: 'Link works until', values: ['Dec 15', 'Dec 22', 'Jan 7', 'Never'] },
    { label: 'Password', values: ['Off', 'On'] },
    { label: 'Client can circle', values: ['Up to 40', 'Up to 20', 'Any number', 'Off'] },
    { label: 'Ask for a name', values: ['On', 'Off'] }
  ];
  const S = { files: [], p: 0, done: false, wantLink: false, title: '', note: '', set: [0, 0, 0, 0], timer: null, t0: 0, dur: 0, copied: false };

  const total = () => S.files.reduce((a, f) => a + f.size, 0);
  const startUpload = () => {
    S.done = false; S.p = 0; S.copied = false;
    const bytes = total();
    S.dur = Math.max(2600, Math.min(14000, bytes / 1.4e6));
    S.t0 = performance.now();
    cancelAnimationFrame(S.timer);
    const tick = (now) => {
      S.p = Math.min(100, ((now - S.t0) / S.dur) * 100);
      paintFill();
      if (S.p < 100) S.timer = requestAnimationFrame(tick);
      else { S.done = true; paintFill(); paintActions(); }
    };
    S.timer = requestAnimationFrame(tick);
    paintActions();
  };
  const addFiles = (list) => {
    const wasEmpty = !S.files.length;
    S.files.push(...list);
    if (wasEmpty && !S.title) S.title = guessTitle();
    renderSend(true);
    startUpload();
  };
  const guessTitle = () => {
    const f = S.files[0]; if (!f) return '';
    if (f.name === 'Kovalenko wedding') { S.note = 'Here is the whole day. Circle up to 40 photos for the album by Dec 15.'; return 'Anna and Max'; }
    return f.name.replace(/\.[a-z0-9]+$/i, '');
  };

  function renderSend(keepVideo) {
    document.body.classList.remove('client');
    const hasFiles = S.files.length > 0;
    const keep = keepVideo && $('.send video', view);
    const video = keep ? keep.outerHTML : `<video class="bg" autoplay muted loop playsinline poster="assets/video/sky.jpg" aria-hidden="true"><source src="assets/video/sky.webm" type="video/webm"><source src="assets/video/sky.mp4" type="video/mp4"></video>`;
    view.innerHTML = `
    <section class="send" aria-label="Send">
      ${video}
      <div class="caption"><span>Milky Way over the Carpathians, from your portfolio</span><a href="#" data-act="bg">Change background</a></div>
      <div class="panel">
        <div class="fold"></div>
        <div class="fill" id="fill">
          ${hasFiles ? `
          <div class="level" id="level"><svg viewBox="0 0 760 14" aria-hidden="true"><path d="M0 14V8Q30 0 60 8T120 8T180 8T240 8T300 8T360 8T420 8T480 8T540 8T600 8T660 8T720 8T780 8V14Z"/></svg></div>
          <div class="info num"><span class="head" id="fhead"></span><div class="row" id="frow"><span class="pct" id="fpct">0%</span><span class="detail" id="fdet"></span></div></div>` : `
          <div class="drop" id="drop">
            <svg width="34" height="40" viewBox="0 0 48 56" aria-hidden="true"><path class="mk-body" d="M6 1H33L47 15V50Q47 55 42 55H6Q1 55 1 50V6Q1 1 6 1Z"/><path class="mk-wave" d="M1 44Q8.67 39 16.33 44T31.67 44T47 44V50Q47 55 42 55H6Q1 55 1 50Z"/></svg>
            <span>Drop files or folders anywhere</span>
            <span class="links"><button class="link-btn" data-act="pick">Add files</button><button class="link-btn" data-act="sample">Try a sample shoot</button></span>
          </div>`}
        </div>
        <div class="pbody">
          ${hasFiles ? `
          <div class="files-head"><span class="num">${S.files.length} ${S.files.length === 1 ? 'item' : 'items'}, ${fmtBytes(total())}</span><button class="ghost" data-act="pick">${PLUS}Add more</button></div>
          ${S.files.map((f, i) => `
            <div class="file">
              ${f.thumb ? `<img class="thumb" src="${f.thumb}" alt="">` : `<span class="glyph">${FILE_GLYPH}</span>`}
              <span style="min-width:0"><div class="name">${esc(f.name)}</div><div class="meta num">${f.meta ? esc(f.meta) + ', ' : ''}${fmtBytes(f.size)}</div></span>
              <button class="x" data-rm="${i}" aria-label="Remove ${esc(f.name)}">${X}</button>
            </div>`).join('')}` : ''}
          <label class="field-label" for="fw-title">Page title</label>
          <input id="fw-title" type="text" placeholder="For example, Anna and Max" value="${esc(S.title)}">
          <label class="field-label" for="fw-note">Note on the page, optional</label>
          <textarea id="fw-note" rows="2" placeholder="A few words for your client">${esc(S.note)}</textarea>
          <div class="settings">
            ${SETTINGS.map((s, i) => `<div class="setting"><span>${s.label}</span><button data-set="${i}" aria-label="${s.label}: ${s.values[S.set[i]]}, change">${s.values[S.set[i]]}${CHEV}</button></div>`).join('')}
          </div>
          <div class="actions" id="actions"></div>
        </div>
      </div>
      <input type="file" id="picker" multiple hidden>
    </section>`;
    const v = $('video', view); if (v) { v.muted = true; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
    paintFill(); paintActions();
  }
  function paintFill() {
    const fill = $('#fill'); if (!fill || !S.files.length) return;
    const level = $('#level'); level.style.height = Math.round(fill.offsetHeight * S.p / 100) + 'px';
    fill.classList.toggle('done', S.done);
    const bytes = total(), sent = bytes * S.p / 100;
    const speed = 41e6 + Math.sin(S.p / 6) * 4e6;
    const secs = Math.max(0, Math.round((bytes - sent) / speed));
    const left = secs > 90 ? Math.ceil(secs / 60) + ' min left' : secs + ' s left';
    $('#fpct').textContent = S.done ? 'Done' : Math.floor(S.p) + '%';
    $('#fhead').textContent = S.done ? 'Uploaded, every file checked' : `Uploading ${S.files.length} ${S.files.length === 1 ? 'item' : 'items'}`;
    $('#fdet').textContent = S.done ? 'The link is ready\nto share' : `${fmtBytes(sent)} of ${fmtBytes(bytes)}\n${(speed / 1e6).toFixed(0)} MB/s, ${left}`;
    const levelPx = fill.offsetHeight * S.p / 100;
    $('#fhead').classList.toggle('on-amber', levelPx > fill.offsetHeight - 40);
    $('#frow').classList.toggle('on-amber', levelPx > 30);
  }
  const LINK = 'irynachelombitko.github.io/filewave/#kv-0412';
  function paintActions() {
    const a = $('#actions'); if (!a) return;
    const has = S.files.length > 0;
    if (has && S.done && S.wantLink) {
      a.innerHTML = `
        <div class="linkbox"><span>filewave.app/t/kv-0412</span><button data-act="copy">${S.copied ? 'Copied' : 'Copy link'}</button></div>
        <div class="link-row"><button class="link-btn" data-act="share">Share</button><button class="link-btn" data-act="email">Email it</button><a class="link-btn" href="#kv-0412">Open the page</a></div>`;
    } else if (has && S.wantLink) {
      a.innerHTML = `<button class="primary" disabled>Link ready at 100%</button><span class="hint">Keep this tab open. You can share the link in a moment.</span>`;
    } else {
      a.innerHTML = `<button class="primary" data-act="getlink" ${has ? '' : 'disabled'}>Get link</button>${has && !S.done ? '<span class="hint">The link opens for your client once the upload finishes</span>' : ''}`;
    }
  }
  view.addEventListener('click', (e) => {
    const t = e.target.closest('[data-act],[data-set],[data-rm]');
    if (!t) return;
    const act = t.dataset.act;
    if (t.dataset.set !== undefined) {
      const i = +t.dataset.set; S.set[i] = (S.set[i] + 1) % SETTINGS[i].values.length;
      t.innerHTML = SETTINGS[i].values[S.set[i]] + CHEV; t.setAttribute('aria-label', `${SETTINGS[i].label}: ${SETTINGS[i].values[S.set[i]]}, change`);
      return;
    }
    if (t.dataset.rm !== undefined) {
      S.files.splice(+t.dataset.rm, 1);
      if (!S.files.length) { cancelAnimationFrame(S.timer); S.p = 0; S.done = false; S.wantLink = false; }
      renderSend(true); return;
    }
    if (act === 'pick') { $('#picker').click(); return; }
    if (act === 'sample') { addFiles(SAMPLE.map((f) => ({ ...f }))); return; }
    if (act === 'getlink') { S.wantLink = true; paintActions(); if (S.done) toast('Link is ready'); return; }
    if (act === 'copy') {
      const url = 'https://' + LINK;
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).catch(() => {});
      S.copied = true; paintActions(); toast('Link copied'); return;
    }
    if (act === 'share') {
      const url = 'https://' + LINK;
      if (navigator.share) navigator.share({ title: S.title || 'FileWave', url }).catch(() => {});
      else toast('Sharing opens your messengers on a phone');
      return;
    }
    if (act === 'email') { window.location.href = 'mailto:?subject=' + encodeURIComponent(S.title || 'Your photos') + '&body=' + encodeURIComponent('https://' + LINK); return; }
    if (act === 'bg') { e.preventDefault(); toast('Backgrounds come from your own portfolio'); return; }
  });
  view.addEventListener('change', (e) => {
    if (e.target.id !== 'picker') return;
    const list = [...e.target.files].map((f) => ({ name: f.name, size: f.size, thumb: /^image\//.test(f.type) ? URL.createObjectURL(f) : null }));
    if (list.length) addFiles(list);
  });
  view.addEventListener('input', (e) => {
    if (e.target.id === 'fw-title') S.title = e.target.value;
    if (e.target.id === 'fw-note') S.note = e.target.value;
  });
  ['dragenter', 'dragover'].forEach((ev) => view.addEventListener(ev, (e) => {
    if (!$('.send', view)) return; e.preventDefault(); const d = $('#drop'); if (d) d.classList.add('over');
  }));
  view.addEventListener('dragleave', (e) => { const d = $('#drop'); if (d && !view.contains(e.relatedTarget)) d.classList.remove('over'); });
  view.addEventListener('drop', (e) => {
    if (!$('.send', view)) return; e.preventDefault();
    const list = [...(e.dataTransfer.files || [])].map((f) => ({ name: f.name, size: f.size, thumb: /^image\//.test(f.type) ? URL.createObjectURL(f) : null }));
    if (list.length) addFiles(list);
  });

  /* ---------- TRANSFERS ---------- */
  let trTimer = null, trP = 48;
  function renderTransfers() {
    document.body.classList.remove('client');
    const thumbs = (ns, wide) => ns.map((n) => `<img class="${wide ? 'wide' : ''}" src="${IMG(n, true)}" alt="">`).join('');
    const row = (o) => `
      <div class="tr${o.open ? ' open' : ''}">
        <div class="thumbs${o.glyph ? ' glyph-lg' : ''}">${o.glyph ? FILE_GLYPH : o.thumbs}</div>
        <div class="sub"><h2>${o.title}</h2><span class="num">${o.meta}</span><span>${o.to}</span></div>
        <div class="st"><b class="${o.err ? 'err' : ''}" ${o.id ? `id="${o.id}-a"` : ''}>${o.s1}</b><span ${o.id ? `id="${o.id}-b"` : ''}>${o.s2}</span></div>
        ${o.href ? `<a class="act" href="${o.href}">${o.act}</a>` : `<button class="act" data-tact="${o.act}">${o.act}</button>`}
        ${o.bar ? `<div class="bar" id="trbar" style="width:${trP}%"></div>` : ''}
      </div>`;
    view.innerHTML = `
    <div class="page">
      <div class="t-head">
        <h1>Transfers</h1>
        <div class="tabs" role="tablist"><button class="on" role="tab" aria-selected="true">Sent</button><button role="tab" aria-selected="false">Received</button><button role="tab" aria-selected="false">Requests</button></div>
        <label class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg><span class="sr">Search transfers</span><input type="search" placeholder="Name, email or file"></label>
      </div>
      <p class="group">This week</p>
      <div class="list">
        ${row({ open: true, thumbs: thumbs([1, 3, 6]), title: 'Kovalenko wedding', meta: '312 photos, 18.4 GB', to: 'Link, opened by Anna and Max', s1: 'Downloaded by Anna', s2: 'Today, 14:32. Link works until Dec 15', act: 'Open page', href: '#kv-0412' })}
        <div class="detail-row">
          <span></span>
          <div class="picks"><span>Anna circled 12 photos for the album</span>
            <div class="row">${[3, 8, 12, 2].map((n, i) => `<span class="circled"><img src="${IMG(n, true)}" alt="">${ring(i)}</span>`).join('')}<span class="soft">and 8 more</span></div>
          </div>
          <div class="activity num">
            <span class="soft">Today 14:32</span><span>Anna downloaded everything</span>
            <span class="soft">Today 14:05</span><span>Anna sent her picks</span>
            <span class="soft">Dec 7, 21:05</span><span>Max opened it in Lviv</span>
            <span class="soft">Dec 6, 11:10</span><span>You copied the link</span>
          </div>
        </div>
        ${row({ thumbs: thumbs([11], true), title: 'Wedding film.mov', meta: '4K, 3 min 12 s, 6.7 GB', to: 'Link, not shared yet', s1: 'Uploading', s2: '', act: 'Pause', bar: true, id: 'film' })}
        ${row({ glyph: true, title: 'Album proof v2.pdf', meta: '36 pages, 12.4 MB', to: 'Link, opened by Max', s1: 'Opened by Max', s2: 'Yesterday, not downloaded yet', act: 'Copy link' })}
      </div>
      <p class="group">Earlier</p>
      <div class="list">
        ${row({ thumbs: thumbs([13, 14]), title: 'Carpathians, for print', meta: '24 photos, 2.2 GB', to: 'Emailed to Fotolab Lviv', s1: 'Downloaded', s2: 'Dec 4, 09:12', act: 'Copy link' })}
        ${row({ glyph: true, title: 'Kovalenko contract.pdf', meta: '4 pages, 1.2 MB', to: 'Link, opened by Anna', s1: 'Link expired', s2: 'Nov 30', act: 'Renew', err: true })}
      </div>
    </div>`;
    clearInterval(trTimer);
    const paint = () => {
      const a = $('#film-a'), b = $('#film-b'), bar = $('#trbar'); if (!a) { clearInterval(trTimer); return; }
      a.textContent = `Uploading, ${Math.floor(trP)}%`;
      const secs = Math.round((6.7e9 * (1 - trP / 100)) / 39e6);
      b.textContent = `${Math.floor(secs / 60)} min ${String(secs % 60).padStart(2, '0')} s left`;
      bar.style.width = trP + '%';
    };
    paint();
    trTimer = setInterval(() => { trP = trP >= 99 ? 30 : trP + 0.3; paint(); }, 120);
  }
  view.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tact]'); if (!t) return;
    const a = t.dataset.tact;
    if (a === 'Copy link') toast('Link copied');
    if (a === 'Pause') toast('Upload paused');
    if (a === 'Renew') toast('Link works again until Dec 22');
  });

  /* ---------- REQUESTS ---------- */
  function renderRequests() {
    document.body.classList.remove('client');
    view.innerHTML = `<div class="empty-page"><h1>Requests</h1><p class="soft">Ask a client to send you files, like references for a shoot or a signed contract. They get a page to drop files on, no account needed.</p><button class="primary" style="padding:0 22px;margin-top:12px" data-tact="req">New request</button></div>`;
  }
  view.addEventListener('click', (e) => { if (e.target.closest('[data-tact="req"]')) toast('Requests are not part of this prototype yet'); });

  /* ---------- CLIENT PAGE ---------- */
  const DAY = [[9, '10:40', 'The dress'], [4, '11:15', 'Max gets ready'], [5, '14:30', 'Out of the door'], [7, '18:05', 'Dinner'], [6, '21:20', 'First dance'], [12, '22:10', 'Blue hour']];
  const ALTS = ['Couple walking through the meadow', 'Hands with rings on the table', 'Anna laughing by the window', 'Max getting ready, black and white', 'Guests cheering at the door', 'First dance under the lights', 'The dinner table from above', 'Kiss in the farmhouse doorway', 'The dress before the ceremony', 'Max dancing with his grandmother', 'Long table at sunset', 'The two of them at blue hour'];
  const picked = new Set([2, 3, 8, 10]);
  const pickCount = () => picked.size + 8;
  function renderClient() {
    document.body.classList.add('client');
    view.innerHTML = `
    <div class="client-wrap">
      <header class="c-top"><b>Olena Kovalenko Photography</b><span class="soft who">shared 312 photos with you</span>
        <button class="theme-btn" type="button" aria-label="Switch theme"><svg class="i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/></svg><svg class="i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></svg></button>
      </header>
      <section class="c-hero">
        <div class="grow"><h1>Anna and Max</h1><p>August 23, the old farmhouse near Zhovkva. The day from 10:40 to midnight</p></div>
        <div class="btns"><button class="big solid" data-cact="dl">${DL}Download all, 18.4 GB</button><button class="big" data-cact="show">Slideshow</button></div>
      </section>
      <div class="strip">${DAY.map(([n, tm, lab]) => `<figure><img src="${IMG(n)}" alt="${lab}" loading="lazy"><figcaption class="num"><b>${tm}</b><span class="soft">${lab}</span></figcaption></figure>`).join('')}</div>
      <section class="c-note">
        <p>Anna, Max, here is the whole day, 312 photos. Circle the ones you want in the album, up to 40, and send them to me by December 15.<br><span class="soft">Olena</span></p>
        <div class="pick-box"><div class="top num"><b id="pc1">${pickCount()} of 40 circled</b><span class="soft">until Dec 15</span></div><div class="meter"><i id="pm1" style="width:${pickCount() / 40 * 100}%"></i></div><button class="send-picks" data-cact="send">Send picks to Olena</button></div>
      </section>
      <div class="grid-head"><span>Tap a photo to circle it</span><span class="soft" style="font-size:13px">Showing 12 of 312</span></div>
      <section class="grid" aria-label="Photos">
        ${ALTS.map((alt, i) => { const n = i + 1; const on = picked.has(n); return `
          <figure><figcaption class="num"><span>${4100 + n * 9}</span><b data-flag="${n}">${on ? 'Picked' : ''}</b></figcaption>
          <button class="photo${on ? ' on' : ''}" data-photo="${n}" aria-pressed="${on}" aria-label="${alt}"><img src="${IMG(n)}" alt="${alt}" loading="lazy">${ring(n)}</button></figure>`; }).join('')}
      </section>
      <footer class="c-foot"><span>All 312 files arrived intact</span><a href="#send">Sent with FileWave</a></footer>
    </div>
    <div class="dock"><div class="m num"><b id="pc2">${pickCount()} of 40 circled</b><div class="meter"><i id="pm2" style="width:${pickCount() / 40 * 100}%"></i></div></div><button class="send-picks" data-cact="send">Send picks</button></div>`;
  }
  const paintPicks = () => {
    ['1', '2'].forEach((k) => { const c = $('#pc' + k), m = $('#pm' + k); if (c) c.textContent = `${pickCount()} of 40 circled`; if (m) m.style.width = (pickCount() / 40 * 100) + '%'; });
  };
  view.addEventListener('click', (e) => {
    const ph = e.target.closest('[data-photo]');
    if (ph) {
      const n = +ph.dataset.photo;
      if (picked.has(n)) picked.delete(n); else picked.add(n);
      const on = picked.has(n);
      ph.classList.toggle('on', on); ph.setAttribute('aria-pressed', on);
      const f = $(`[data-flag="${n}"]`); if (f) f.textContent = on ? 'Picked' : '';
      paintPicks(); return;
    }
    const c = e.target.closest('[data-cact]'); if (!c) return;
    const a = c.dataset.cact;
    if (a === 'send') toast(`Sent. Olena got your ${pickCount()} picks`);
    if (a === 'dl') toast('In this prototype downloads are turned off');
    if (a === 'show') openLightbox(1);
  });

  /* lightbox */
  function openLightbox(n) {
    const lb = document.createElement('div');
    lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Slideshow');
    const draw = () => { lb.innerHTML = `<img src="${IMG(n)}" alt="${ALTS[n - 1]}"><button class="lb-close" aria-label="Close">${X}</button><button class="lb-prev" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><button class="lb-next" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button><div class="lb-cap num">${n} of 12</div>`; };
    const go = (d) => { n = ((n - 1 + d + 12) % 12) + 1; draw(); };
    const close = () => { lb.remove(); document.removeEventListener('keydown', key); };
    const key = (e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
    lb.addEventListener('click', (e) => {
      if (e.target.closest('.lb-close') || e.target === lb) close();
      else if (e.target.closest('.lb-prev')) go(-1);
      else if (e.target.closest('.lb-next')) go(1);
    });
    document.addEventListener('keydown', key);
    draw(); document.body.appendChild(lb); $('.lb-next', lb).focus();
  }

  /* ---------- ROUTER ---------- */
  function route() {
    const h = location.hash.replace(/^#\/?/, '').replace(/^t\//, 'kv-') || 'send';
    clearInterval(trTimer);
    document.querySelectorAll('.rail-links a').forEach((a) => a.classList.toggle('on', h.startsWith(a.dataset.route)));
    if (h.startsWith('kv-')) renderClient();
    else if (h.startsWith('transfers')) renderTransfers();
    else if (h.startsWith('requests')) renderRequests();
    else renderSend();
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();
