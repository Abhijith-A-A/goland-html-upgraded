/**
 * GO.Land — Scroll Choreography, 3-Plane Parallax, Bilingual RTL/LTR,
 * Editable Config Hydration, Navigation Drawer, Forms & Motion QA Hook.
 */
(function () {
  'use strict';

  var CFG = window.GOLAND_CONFIG;
  var T = CFG.i18n;
  var lang = 'he';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };

  /* -------------------- 1. BUILD KINETIC DOM ELEMENTS -------------------- */
  // Explosive GO.Land hero letters (always Latin!)
  var lettersWrap = $('letters');
  'GO.Land'.split('').forEach(function (ch) {
    var s = document.createElement('span');
    s.textContent = ch;
    s.setAttribute('aria-hidden', 'true');
    lettersWrap.appendChild(s);
  });
  var letterEls = [].slice.call(lettersWrap.children);

  // Bowling 10 pins in triangle formation
  var pinsEl = $('pins');
  var pins = [];
  for (var r = 1; r <= 4; r++) {
    var row = document.createElement('div');
    row.className = 'pr';
    for (var c = 0; c < r; c++) {
      var pEl = document.createElement('i');
      pEl.className = 'bp';
      // Deterministic scatter seeded by row/col for reliable QA & smooth reverse scroll
      var seed = (r * 7 + c * 13) % 11;
      pEl.dataset.dx = String(((seed - 5) * 14) + (c - (r - 1) / 2) * 32);
      pEl.dataset.dy = String(-(22 + (seed % 6) * 11));
      pEl.dataset.rot = String((seed - 5) * 95);
      row.appendChild(pEl);
      pins.push(pEl);
    }
    pinsEl.appendChild(row);
  }

  // Laser Tag: 10 sweeping beams (terracotta, chalk & subtle framed cyan accents)
  var beamsEl = $('beams');
  var beams = [];
  for (var bi = 0; bi < 10; bi++) {
    var b = document.createElement('div');
    var cls = bi % 3 === 1 ? ' w' : (bi % 4 === 2 ? ' c' : '');
    b.className = 'beam' + cls;
    b.style.left = (bi < 5 ? (2 + bi * 2) : (98 - (bi - 5) * 2)) + '%';
    beamsEl.appendChild(b);
    beams.push(b);
  }

  // Parties: 64-piece deterministic confetti burst
  var cfsEl = $('cfs');
  var confetti = [];
  var cfCols = ['#F5F4F1', '#F3EADB', '#E85D26', '#33261C', '#93A578'];
  for (var ci = 0; ci < 64; ci++) {
    var e = document.createElement('i');
    e.className = 'cf';
    e.style.background = cfCols[ci % cfCols.length];
    var frac = (ci * 0.6180339) % 1;
    e.dataset.a = String(Math.PI * (1.06 + frac * 0.88));
    e.dataset.sp = String(0.28 + ((ci * 17) % 100) / 150);
    e.dataset.spin = String((((ci * 29) % 100) - 50) * 28);
    cfsEl.appendChild(e);
    confetti.push(e);
  }

  // Parties: 8 rising balloons
  var blsEl = $('bls');
  var balloons = [];
  var bCols = ['#F5F4F1', '#E85D26', '#F3EADB', '#33261C', '#93A578', '#F5F4F1', '#E85D26', '#DECDB3'];
  for (var ni = 0; ni < 8; ni++) {
    var bl = document.createElement('i');
    bl.className = 'bl';
    bl.style.left = (4 + ni * 12.2) + '%';
    bl.style.background = bCols[ni];
    blsEl.appendChild(bl);
    balloons.push(bl);
  }

  /* -------------------- 2. CONFIG HYDRATION (BANNER, MENU, TABLES, LINKS) -------------------- */
  function hydrateStaticBrand() {
    var br = CFG.brand;
    $('btn-waze').href = br.wazeUrl;
    $('btn-maps').href = br.mapsUrl;
    $('btn-call').href = 'tel:' + br.phoneTel;
    $('btn-wa').href = 'https://wa.me/' + br.whatsappNumber;
    $('wa-fab').href = 'https://wa.me/' + br.whatsappNumber;
    $('map-iframe').src = br.mapEmbedUrl;

    var ftTel = $('ft-tel');
    ftTel.href = 'tel:' + br.phoneTel;
    ftTel.textContent = br.phoneDisplay;
    $('ft-wa').href = 'https://wa.me/' + br.whatsappNumber;
    var ftMail = $('ft-mail');
    ftMail.href = 'mailto:' + br.email;
    ftMail.textContent = br.email;

    var socWrap = $('ft-socials-list');
    socWrap.innerHTML = '';
    br.socials.forEach(function (soc) {
      var a = document.createElement('a');
      a.href = soc.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = soc.label + ' · ' + soc.handle;
      socWrap.appendChild(a);
    });

    $('a11y-contact-inline').textContent = br.accessibilityContact;
    $('a11y-contact-modal').textContent = br.accessibilityContact;
    var aMail = $('a11y-mail');
    aMail.href = 'mailto:' + br.email;
    aMail.textContent = br.email;
    var aTel = $('a11y-tel');
    aTel.href = 'tel:' + br.phoneTel;
    aTel.textContent = br.phoneDisplay;
  }

  var menuItems = [];
  var storyWordEls = [];

  function renderLocalizedLists() {
    var d = T[lang];

    // Editable opening announcement banner
    var banner = $('open-banner');
    if (CFG.banner && CFG.banner.enabled) {
      banner.hidden = false;
      $('open-banner-text').textContent = CFG.banner[lang];
    } else {
      banner.hidden = true;
    }

    // Food & Bar menu (all items from config.js)
    var foodMenu = $('food-menu');
    foodMenu.innerHTML = '';
    menuItems = CFG.menu.map(function (item) {
      var row = document.createElement('div');
      row.className = 'mi';
      var nameSpan = document.createElement('span');
      nameSpan.textContent = item[lang];
      var priceSpan = document.createElement('span');
      priceSpan.textContent = item.price;
      row.appendChild(nameSpan);
      row.appendChild(priceSpan);
      foodMenu.appendChild(row);
      return row;
    });

    // Prices table
    var pricesList = $('prices-list');
    pricesList.innerHTML = '';
    CFG.prices.forEach(function (pr) {
      var row = document.createElement('div');
      row.className = 'row';
      var left = document.createElement('div');
      left.className = 'row-main';
      var title = document.createElement('span');
      title.textContent = pr[lang];
      left.appendChild(title);
      var noteTxt = lang === 'he' ? pr.noteHe : pr.noteEn;
      if (noteTxt) {
        var note = document.createElement('span');
        note.className = 'row-note';
        note.textContent = noteTxt;
        left.appendChild(note);
      }
      var val = document.createElement('span');
      val.className = 'row-val';
      val.textContent = (lang === 'he' && pr.priceHe) ? pr.priceHe : pr.price;
      row.appendChild(left);
      row.appendChild(val);
      pricesList.appendChild(row);
    });

    // Hours table
    var hoursList = $('hours-list');
    hoursList.innerHTML = '';
    CFG.hours.forEach(function (hr) {
      var row = document.createElement('div');
      row.className = 'row';
      var left = document.createElement('div');
      left.className = 'row-main';
      left.textContent = hr[lang];
      var val = document.createElement('span');
      val.className = 'row-val' + (hr.isText ? ' is-text' : '');
      val.textContent = lang === 'he' ? hr.timeHe : hr.timeEn;
      row.appendChild(left);
      row.appendChild(val);
      hoursList.appendChild(row);
    });

    // Word-by-word scroll story (#words)
    var wordsEl = $('words');
    wordsEl.innerHTML = '';
    storyWordEls = d.words.split(/\s+/).map(function (word, idx, arr) {
      var span = document.createElement('span');
      span.className = 'w' + (RM ? ' on' : '');
      span.textContent = word + (idx < arr.length - 1 ? ' ' : '');
      wordsEl.appendChild(span);
      return span;
    });

    // Birthday month dropdown (fm)
    var monthSel = $('bday-month');
    var prevMonth = monthSel.value;
    monthSel.innerHTML = '';
    var emptyOpt = document.createElement('option');
    emptyOpt.value = '';
    emptyOpt.textContent = d.fmPick;
    monthSel.appendChild(emptyOpt);
    d.months.forEach(function (mName, idx) {
      var opt = document.createElement('option');
      opt.value = String(idx + 1);
      opt.textContent = mName;
      monthSel.appendChild(opt);
    });
    if (prevMonth) monthSel.value = prevMonth;

    // Event type dropdown
    var evSel = $('event-type');
    var prevEv = evSel.selectedIndex;
    evSel.innerHTML = '';
    d.ftypeOpts.forEach(function (label) {
      var opt = document.createElement('option');
      opt.value = label;
      opt.textContent = label;
      evSel.appendChild(opt);
    });
    if (prevEv >= 0 && prevEv < d.ftypeOpts.length) evSel.selectedIndex = prevEv;

    // Seamless dual marquee groups (zero jump RTL/LTR)
    var mqRepeat = d.mq + d.mq + d.mq;
    $('mqt-a').textContent = mqRepeat;
    $('mqt-b').textContent = mqRepeat;
  }

  function applyLang() {
    var d = T[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
    document.title = d.pageTitle;
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', d.metaDesc);

    document.querySelectorAll('[data-i]').forEach(function (el) {
      var key = el.dataset.i;
      if (d[key] !== undefined) el.textContent = d[key];
    });

    $('lang').textContent = lang === 'he' ? 'EN' : 'עב';
    $('menu-open').setAttribute('aria-label', d.menuOpen);
    $('menu-close').setAttribute('aria-label', d.menuClose);
    $('wa-fab').setAttribute('aria-label', d.waAria);
    $('ft-email').setAttribute('placeholder', d.footNewsEmail);

    renderLocalizedLists();
    if (progFill) renderFrame(true);
  }

  hydrateStaticBrand();
  applyLang();

  $('lang').addEventListener('click', function () {
    lang = lang === 'he' ? 'en' : 'he';
    applyLang();
  });

  /* -------------------- 3. SLIDE-OVER NAV DRAWER & A11Y MODAL -------------------- */
  var drawer = $('drawer');
  var drawerBg = $('drawer-bg');
  var menuOpenBtn = $('menu-open');
  var menuCloseBtn = $('menu-close');

  function setDrawer(open) {
    drawer.hidden = !open;
    drawerBg.hidden = !open;
    menuOpenBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      menuCloseBtn.focus();
    } else {
      menuOpenBtn.focus();
    }
  }
  menuOpenBtn.addEventListener('click', function () { setDrawer(true); });
  menuCloseBtn.addEventListener('click', function () { setDrawer(false); });
  drawerBg.addEventListener('click', function () { setDrawer(false); });
  drawer.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setDrawer(false); });
  });

  var a11yModal = $('a11y-modal');
  var lastModalTrigger = null;
  function openA11y(trigger) {
    lastModalTrigger = trigger || null;
    if (!drawer.hidden) {
      drawer.hidden = true;
      drawerBg.hidden = true;
      menuOpenBtn.setAttribute('aria-expanded', 'false');
    }
    if (typeof a11yModal.showModal === 'function') {
      a11yModal.showModal();
    } else {
      a11yModal.setAttribute('open', '');
    }
  }
  function closeA11y() {
    if (typeof a11yModal.close === 'function') a11yModal.close();
    else a11yModal.removeAttribute('open');
    if (lastModalTrigger) lastModalTrigger.focus();
  }
  $('open-a11y').addEventListener('click', function () { openA11y(this); });
  $('drawer-a11y').addEventListener('click', function () { openA11y(menuOpenBtn); });
  $('close-a11y').addEventListener('click', closeA11y);
  a11yModal.addEventListener('click', function (ev) {
    if (ev.target === a11yModal) closeA11y();
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !drawer.hidden) setDrawer(false);
  });

  /* -------------------- 4. FORMS (INLINE VALIDATION + BIRTHDAY CLUB + CONFIRMATION) -------------------- */
  var tabLaunchBtn = $('tab-btn-launch');
  var tabDateBtn = $('tab-btn-date');
  var formLaunch = $('f-launch');
  var formDate = $('f-date');
  var formOk = $('form-ok');

  function switchTab(which) {
    formOk.hidden = true;
    var isLaunch = which === 'launch';
    tabLaunchBtn.classList.toggle('is-active', isLaunch);
    tabLaunchBtn.setAttribute('aria-selected', String(isLaunch));
    tabDateBtn.classList.toggle('is-active', !isLaunch);
    tabDateBtn.setAttribute('aria-selected', String(!isLaunch));
    formLaunch.hidden = !isLaunch;
    formDate.hidden = isLaunch;
  }
  tabLaunchBtn.addEventListener('click', function () { switchTab('launch'); });
  tabDateBtn.addEventListener('click', function () { switchTab('date'); });

  document.querySelectorAll('[data-tab-jump]').forEach(function (el) {
    el.addEventListener('click', function () {
      switchTab(el.dataset.tabJump);
    });
  });

  // Birthday Club checkbox toggles child's birthday month field (fm!)
  var bdayChk = $('bday-club-chk');
  var monthWrap = $('month-wrap');
  bdayChk.addEventListener('change', function () {
    monthWrap.hidden = !bdayChk.checked;
  });

  function clearErrors(form) {
    form.querySelectorAll('.field-err').forEach(function (el) { el.textContent = ''; });
  }
  function setError(form, field, msg) {
    var box = form.querySelector('[data-err-for="' + field + '"]');
    if (box) box.textContent = msg;
  }
  function validateCommon(form) {
    clearErrors(form);
    var d = T[lang];
    var ok = true;
    var name = form.name.value.trim();
    var phone = form.phone.value.trim();
    var email = form.email.value.trim();
    if (!name) { setError(form, 'name', d.errName); ok = false; }
    if (phone.replace(/\D/g, '').length < 7) { setError(form, 'phone', d.errPhone); ok = false; }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError(form, 'email', d.errEmail); ok = false; }
    return ok;
  }

  var lastSummary = '';
  function showConfirmation(subject, summary) {
    lastSummary = summary;
    formLaunch.hidden = true;
    formDate.hidden = true;
    $('ok-summary').textContent = summary;
    $('ok-mailto').href = 'mailto:' + CFG.brand.email +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(summary);
    $('ok-wa').href = 'https://wa.me/' + CFG.brand.whatsappNumber +
      '?text=' + encodeURIComponent(subject + '\n' + summary);
    $('ok-copy').textContent = T[lang].okCopy;
    formOk.hidden = false;
    formOk.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'nearest' });
  }

  formLaunch.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!validateCommon(formLaunch)) return;
    var monthVal = $('bday-month').value;
    var monthLabel = monthVal ? T[lang].months[Number(monthVal) - 1] : '';
    var lines = [
      'Name: ' + formLaunch.name.value.trim(),
      'Phone: ' + formLaunch.phone.value.trim(),
      'Email: ' + (formLaunch.email.value.trim() || '-'),
      'Birthday Club: ' + (bdayChk.checked ? 'Yes' : 'No')
    ];
    if (bdayChk.checked && monthLabel) lines.push('Child Birthday Month: ' + monthLabel);
    showConfirmation('GO.Land Launch List & Birthday Club', lines.join('\n'));
  });

  formDate.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!validateCommon(formDate)) return;
    var lines = [
      'Name: ' + formDate.name.value.trim(),
      'Phone: ' + formDate.phone.value.trim(),
      'Email: ' + (formDate.email.value.trim() || '-'),
      'Planning: ' + (formDate.event_type.value || '-'),
      'Preferred Date: ' + (formDate.date.value || '-'),
      'Guests: ' + (formDate.guests.value || '-')
    ];
    if (formDate.notes.value.trim()) lines.push('Notes: ' + formDate.notes.value.trim());
    showConfirmation('GO.Land Date / Event Inquiry', lines.join('\n'));
  });

  $('ok-copy').addEventListener('click', function () {
    var btn = this;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastSummary).then(function () {
        btn.textContent = T[lang].okCopied;
      }).catch(function () { btn.textContent = T[lang].okCopied; });
    } else {
      btn.textContent = T[lang].okCopied;
    }
  });
  $('ok-reset').addEventListener('click', function () {
    formLaunch.reset();
    formDate.reset();
    monthWrap.hidden = true;
    switchTab(tabDateBtn.classList.contains('is-active') ? 'date' : 'launch');
  });

  // Footer newsletter + Birthday Club quick sign-up
  $('f-foot').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var form = ev.target;
    var email = form.email.value.trim();
    var okEl = $('ft-news-ok');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      okEl.hidden = false;
      okEl.textContent = T[lang].errEmail;
      return;
    }
    var club = form.club.checked ? 'Yes' : 'No';
    var msg = 'Newsletter Sign-up\nEmail: ' + email + '\nBirthday Club: ' + club;
    okEl.hidden = false;
    okEl.innerHTML = '';
    var txt = document.createTextNode(T[lang].footNewsOk + ' ');
    var lnk = document.createElement('a');
    lnk.href = 'mailto:' + CFG.brand.email + '?subject=' + encodeURIComponent('GO.Land Newsletter') + '&body=' + encodeURIComponent(msg);
    lnk.textContent = CFG.brand.email;
    okEl.appendChild(txt);
    okEl.appendChild(lnk);
  });

  /* -------------------- 5. 3-PLANE PARALLAX & SCROLL CHOREOGRAPHY -------------------- */
  var progFill = $('prog-fill');
  var heroSec = $('home');
  var heroWm = $('hero-wm');
  var heroHorizon = $('hero-horizon');
  var heroMid = $('hero-mid');
  var heroFg = $('hero-fg');
  var hintEl = $('hint');

  var deckCards = [].slice.call(document.querySelectorAll('#deck .card'));
  var pkgCards = [].slice.call(document.querySelectorAll('#packages .pkg-card'));

  var bwSec = $('bw'), bwWm = $('bw-wm'), bwGlow = $('bw-glow'), bwHead = $('bw-head'),
      bwPhoto = $('bw-photo'), bwLaneWrap = $('bw-lane-wrap'), bwDeals = $('bw-deals'),
      ball = $('ball'), strike = $('strike');

  var vrSec = $('vr'), vrWm = $('vr-wm'), vrHead = $('vr-head'), vrMedallion = $('vr-medallion'),
      vrFg = $('vr-fg'), portalRings = [].slice.call(document.querySelectorAll('.portal-ring'));

  var lzSec = $('lz'), lzWm = $('lz-wm'), lzHead = $('lz-head'), lzP1 = $('lz-p1'),
      lzP2 = $('lz-p2'), lzP3 = $('lz-p3'), lzFg = $('lz-fg'),
      n1 = $('n1'), n2 = $('n2'), n3 = $('n3');

  var ptSec = $('pt'), ptWm = $('pt-wm'), ptPhoto = $('pt-photo'), ptt = $('ptt'),
      chips = [].slice.call(document.querySelectorAll('#pt-chips .chip'));

  var fdSec = $('fd'), fdWm = $('fd-wm'), fdHead = $('fd-head'), fdPhoto = $('fd-photo'),
      glassWrap = $('glass-wrap'), liq = $('liq');

  var rvSec = $('rv'), overEl = $('over');
  var wdSec = $('wd'), wdWm = $('wd-wm'), wdPhoto = $('wd-photo'), wdTags = $('wd-tags');
  var mqw = $('mqw');
  var paletteSections = [].slice.call(document.querySelectorAll('[data-bg]'));

  var activeBg = '';
  var lastY = window.scrollY;
  var vel = 0;

  function prog(el) {
    var r = el.getBoundingClientRect();
    var span = Math.max(1, r.height - window.innerHeight);
    return clamp(-r.top / span, 0, 1);
  }

  function updatePalette() {
    var mid = window.innerHeight * 0.48;
    var chosen = paletteSections[0];
    for (var i = 0; i < paletteSections.length; i++) {
      var r = paletteSections[i].getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) {
        chosen = paletteSections[i];
        break;
      }
    }
    if (chosen && chosen.dataset.bg !== activeBg) {
      activeBg = chosen.dataset.bg;
      document.body.style.backgroundColor = chosen.dataset.bg;
      document.body.style.color = chosen.dataset.fg;
    }
  }

  function stackScale(group) {
    var vh = window.innerHeight;
    for (var i = 0; i < group.length; i++) {
      var c = group[i];
      var nx = group[i + 1];
      if (!nx) {
        c.style.transform = 'scale(1)';
        continue;
      }
      var dist = nx.getBoundingClientRect().top - c.getBoundingClientRect().top;
      var t = clamp(1 - dist / (vh * 0.62), 0, 1);
      var rot = (i % 2 === 0 ? -1 : 1) * t * 1.1;
      c.style.transform = 'scale(' + (1 - t * 0.065).toFixed(4) + ') rotate(' + rot.toFixed(2) + 'deg)';
    }
  }

  function renderFrame(force) {
    updatePalette();

    var sy = window.scrollY;
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    progFill.style.transform = 'scaleX(' + clamp(sy / maxScroll, 0, 1).toFixed(4) + ')';

    if (RM && !force) return;
    if (RM && force) return;

    var vh = window.innerHeight;
    var vw = window.innerWidth;
    var dirSign = lang === 'he' ? -1 : 1;

    // Velocity skew for marquee
    vel += ((sy - lastY) - vel) * 0.16;
    lastY = sy;
    mqw.style.transform = 'skewX(' + clamp(-vel * 0.35, -13, 13).toFixed(2) + 'deg)';

    // Scene 1: Hero (3-plane scatter)
    var hp = prog(heroSec);
    heroWm.style.transform = 'translate(-50%, -50%) translateX(' + (-hp * 90 * dirSign).toFixed(1) + 'px)';
    heroHorizon.style.transform = 'translateY(' + (hp * 48).toFixed(1) + 'px) scale(' + (1 + hp * 0.06).toFixed(3) + ')';
    for (var li = 0; li < letterEls.length; li++) {
      var off = li - (letterEls.length - 1) / 2;
      letterEls[li].style.transform =
        'translate(' + (off * hp * 24).toFixed(2) + 'vw,' + (Math.sin(li + hp * 5.2) * hp * 13).toFixed(2) + 'vh) ' +
        'rotate(' + (off * hp * 26).toFixed(1) + 'deg) scale(' + (1 + hp * 0.36).toFixed(3) + ')';
    }
    heroMid.style.transform = 'translateY(' + (-hp * 26).toFixed(1) + 'px)';
    heroFg.style.transform = 'translateY(' + (-hp * 64).toFixed(1) + 'px)';
    hintEl.style.opacity = clamp(1 - hp * 3.4, 0, 1).toFixed(2);

    // Scene 2 & 8: Sticky stacking decks
    stackScale(deckCards);
    stackScale(pkgCards);

    // Scene 3: Bowling (3-plane parallax + rolling ball + 10 exploding pins + STRIKE!)
    var bp = prog(bwSec);
    bwWm.style.transform = 'translate(-50%, -50%) translateX(' + ((bp - 0.5) * 140).toFixed(1) + 'px)';
    bwGlow.style.transform = 'translateX(-50%) scale(' + (0.9 + bp * 0.35).toFixed(3) + ')';
    bwHead.style.transform = 'translateY(' + (-bp * 16).toFixed(1) + 'px)';
    bwPhoto.style.transform = 'translateY(' + ((0.5 - bp) * 34).toFixed(1) + 'px) rotate(' + (2 - bp * 3.5).toFixed(2) + 'deg)';
    bwLaneWrap.style.transform = 'translateY(' + ((0.5 - bp) * 16).toFixed(1) + 'px)';
    bwDeals.style.transform = 'translateY(' + ((0.5 - bp) * 26).toFixed(1) + 'px)';

    var by = clamp(bp / 0.58, 0, 1);
    var laneH = bwLaneWrap.clientHeight || 260;
    ball.style.transform = 'translate(-50%, ' + (-by * laneH * 0.66).toFixed(1) + 'px) scale(' + (1 - by * 0.52).toFixed(3) + ') rotate(' + (by * 520).toFixed(0) + 'deg)';
    var q = clamp((bp - 0.58) / 0.24, 0, 1);
    for (var pi = 0; pi < pins.length; pi++) {
      var pe = pins[pi];
      pe.style.transform =
        'translate(' + (Number(pe.dataset.dx) * q).toFixed(1) + 'px,' +
        (Number(pe.dataset.dy) * q).toFixed(1) + 'px) ' +
        'rotate(' + (Number(pe.dataset.rot) * q).toFixed(0) + 'deg)';
      pe.style.opacity = (1 - q * 0.72).toFixed(2);
    }
    strike.style.opacity = clamp(q * 1.4, 0, 1).toFixed(2);
    strike.style.transform = 'translate(-50%, -50%) scale(' + (0.45 + q * 0.62).toFixed(3) + ') rotate(' + (-10 + q * 8).toFixed(1) + 'deg)';

    // Scene 4: VR Arena (concentric portal rings + floating lodge medallion + FG stats)
    var vp = prog(vrSec);
    vrWm.style.transform = 'translate(-50%, -50%) translateX(' + ((0.5 - vp) * 140).toFixed(1) + 'px)';
    vrHead.style.transform = 'translateY(' + (-vp * 16).toFixed(1) + 'px)';
    portalRings.forEach(function (ring, idx) {
      var phase = (vp * 1.35 + idx * 0.26) % 1.25;
      ring.style.transform = 'scale(' + (0.55 + phase * 1.45).toFixed(3) + ') rotate(' + ((idx % 2 ? 1 : -1) * vp * 60).toFixed(1) + 'deg)';
      ring.style.opacity = clamp(1 - Math.abs(phase - 0.62) * 1.45, 0.08, 0.68).toFixed(2);
    });
    vrMedallion.style.transform =
      'perspective(1000px) rotateY(' + ((vp - 0.5) * 10 * dirSign).toFixed(2) + 'deg) ' +
      'rotateX(' + ((0.5 - vp) * 7).toFixed(2) + 'deg) ' +
      'scale(' + lerp(0.9, 1.04, clamp(vp * 1.4, 0, 1)).toFixed(3) + ')';
    vrFg.style.transform = 'translateY(' + ((0.5 - vp) * 28).toFixed(1) + 'px)';

    // Scene 5: Laser Tag (10 beams + 3 real framed photos + counters 24 / 2 / 17+)
    var lp = prog(lzSec);
    lzWm.style.transform = 'translate(-50%, -50%) translateX(' + ((lp - 0.5) * 160).toFixed(1) + 'px)';
    lzHead.style.transform = 'translateY(' + (-lp * 14).toFixed(1) + 'px)';
    for (var bi2 = 0; bi2 < beams.length; bi2++) {
      var base = bi2 < 5 ? -(8 + bi2 * 9) : (8 + (bi2 - 5) * 9);
      beams[bi2].style.transform = 'rotate(' + (base + Math.sin(lp * 8.5 + bi2 * 1.2) * 20).toFixed(1) + 'deg)';
    }
    var isDesk = vw >= 768;
    lzP1.style.transform = 'translateY(' + ((0.5 - lp) * 26).toFixed(1) + 'px) scale(' + (0.94 + lp * 0.09).toFixed(3) + ')';
    lzP2.style.transform = 'translateY(' + ((lp - 0.5) * 30).toFixed(1) + 'px) rotate(' + (isDesk ? (-3 + lp * 3).toFixed(1) : '0') + 'deg)';
    lzP3.style.transform = 'translateY(' + ((lp - 0.5) * 42).toFixed(1) + 'px) rotate(' + (isDesk ? (3 - lp * 3).toFixed(1) : '0') + 'deg)';
    lzFg.style.transform = 'translateY(' + ((0.5 - lp) * 26).toFixed(1) + 'px)';

    var q2 = clamp((lp - 0.08) / 0.52, 0, 1);
    n1.textContent = String(Math.round(24 * q2));
    n2.textContent = String(Math.round(2 * q2));
    n3.textContent = Math.round(17 * q2) + '+';

    // Scene 6: Parties (confetti + balloons + loft photo + scaling headline + chips)
    var pp = prog(ptSec);
    ptWm.style.transform = 'translate(-50%, -50%) translateX(' + ((0.5 - pp) * 140).toFixed(1) + 'px)';
    var ct = clamp(pp / 0.78, 0, 1);
    var spread = Math.min(vw, 900) * 0.85;
    for (var ci2 = 0; ci2 < confetti.length; ci2++) {
      var ce = confetti[ci2];
      var a = Number(ce.dataset.a);
      var sp = Number(ce.dataset.sp);
      var spin = Number(ce.dataset.spin);
      var x = Math.cos(a) * sp * ct * spread;
      var y = Math.sin(a) * sp * ct * vh * 0.88 + ct * ct * vh * 0.54;
      ce.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + (spin * ct).toFixed(0) + 'deg)';
      ce.style.opacity = (ct < 0.02 ? 0 : 1 - clamp((ct - 0.82) / 0.18, 0, 1)).toFixed(2);
    }
    for (var ni2 = 0; ni2 < balloons.length; ni2++) {
      balloons[ni2].style.transform = 'translateY(' + (-pp * vh * (1.25 + ni2 * 0.07)).toFixed(1) + 'px)';
    }
    ptPhoto.style.transform = 'translateY(' + ((0.5 - pp) * 32).toFixed(1) + 'px) scale(' + (0.94 + clamp(pp * 1.4, 0, 1) * 0.08).toFixed(3) + ')';
    ptt.style.transform = 'scale(' + (0.78 + clamp(pp / 0.34, 0, 1) * 0.22).toFixed(3) + ') translateY(' + ((0.5 - pp) * 20).toFixed(1) + 'px)';
    for (var ch = 0; ch < chips.length; ch++) {
      var ca = clamp((pp - 0.22 - ch * 0.08) / 0.14, 0, 1);
      chips[ch].style.opacity = ca.toFixed(2);
      chips[ch].style.transform = 'translateY(' + ((1 - ca) * 24).toFixed(1) + 'px)';
    }

    // Scene 7: Food & Bar (staggered menu drop + filling glass + kosher platter photo)
    var fp = prog(fdSec);
    fdWm.style.transform = 'translate(-50%, -50%) translateX(' + ((fp - 0.5) * 140).toFixed(1) + 'px)';
    fdHead.style.transform = 'translateY(' + (-fp * 12).toFixed(1) + 'px)';
    fdPhoto.style.transform = 'translateY(' + ((0.5 - fp) * 26).toFixed(1) + 'px) scale(' + (0.96 + fp * 0.06).toFixed(3) + ')';
    glassWrap.style.transform = 'translateY(' + ((0.5 - fp) * 36).toFixed(1) + 'px)';
    for (var mi = 0; mi < menuItems.length; mi++) {
      var tt = clamp((fp - 0.03 - mi * 0.055) / 0.14, 0, 1);
      var ez = 1 - Math.pow(1 - tt, 3);
      menuItems[mi].style.transform = 'translateY(' + (-(1 - ez) * 42).toFixed(1) + 'px) rotate(' + ((1 - ez) * (mi % 2 ? 3 : -3)).toFixed(1) + 'deg)';
      menuItems[mi].style.opacity = clamp(tt * 3, 0, 1).toFixed(2);
    }
    liq.style.height = (clamp((fp - 0.06) / 0.72, 0, 1) * 86).toFixed(1) + '%';

    // Scene 9: Circular clip-path reveal (#rv / #over)
    var rvp = prog(rvSec);
    var radius = Math.pow(clamp((rvp - 0.06) / 0.76, 0, 1), 1.08) * 155;
    overEl.style.clipPath = 'circle(' + radius.toFixed(1) + '% at 50% 50%)';

    // Scene 10: Word-by-word scroll story (#wd / #words)
    var wp = prog(wdSec);
    wdWm.style.transform = 'translate(-50%, -50%) translateX(' + ((0.5 - wp) * 120).toFixed(1) + 'px)';
    var litCount = Math.floor(clamp((wp - 0.04) / 0.76, 0, 1) * (storyWordEls.length + 1));
    for (var wi = 0; wi < storyWordEls.length; wi++) {
      storyWordEls[wi].classList.toggle('on', wi < litCount);
    }
    wdPhoto.style.transform = 'translateY(' + ((0.5 - wp) * 34).toFixed(1) + 'px) rotate(' + (-2 + wp * 3.5).toFixed(2) + 'deg)';
    wdTags.style.transform = 'translateY(' + ((0.5 - wp) * 20).toFixed(1) + 'px)';
  }

  var ticking = false;
  function requestTick() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      renderFrame(false);
    });
  }
  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick, { passive: true });
  renderFrame(true);

  // Deterministic QA hook for automated Playwright multi-breakpoint & reverse-scroll testing
  window.__motionQA = {
    seek: function (progress) {
      var p = clamp(Number(progress) || 0, 0, 1);
      var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({ top: Math.round(maxScroll * p), behavior: 'instant' });
      renderFrame(true);
      return { progress: p, scrollY: window.scrollY, maxScroll: maxScroll };
    },
    setLang: function (nextLang) {
      if (T[nextLang]) {
        lang = nextLang;
        applyLang();
      }
      return lang;
    },
    version: '2.0.0'
  };
})();
