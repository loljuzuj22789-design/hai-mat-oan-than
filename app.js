/* ==========================================================================
   HAI MẶT – OÁN THÂN | Interactive 1:1 Arknights Web Engine (Offline-Ready)
   ========================================================================== */

(function () {
  'use strict';

  /* ---------- 1. PRELOADER ---------- */
  (function initPreloader() {
    let p = 0;
    const fill = document.getElementById('preFill');
    const pct = document.getElementById('prePct');
    const pre = document.getElementById('preloader');
    const iv = setInterval(() => {
      p = Math.min(100, p + 25);
      fill.style.width = p + '%';
      pct.textContent = `- LOADING ${p}% -`;
      if (p >= 100) {
        clearInterval(iv);
        setTimeout(() => pre.classList.add('done'), 260);
      }
    }, 100);
  })();

  /* ---------- 2. FULL-VIEWPORT 100VH SNAP SCROLLING (.home-wrap) ---------- */
  const homeWrap = document.getElementById('homeWrap');
  const pages = [...document.querySelectorAll('.home-page')];
  const footer = document.querySelector('.home-footer');
  const navTabs = [...document.querySelectorAll('.nav-tab')];
  const navUnderline = document.getElementById('navUnderline');
  let curIdx = 0;
  let isDesktop = () => window.innerWidth >= 1024;
  let scrollLock = false;

  function moveUnderline(idx) {
    const tabIdx = Math.min(idx, navTabs.length - 1);
    const el = navTabs[tabIdx];
    if (!el) return;
    navTabs.forEach((t, i) => t.classList.toggle('active', i === tabIdx));
    navUnderline.style.width = el.offsetWidth + 'px';
    navUnderline.style.transform = `translateX(${el.offsetLeft}px)`;
  }

  function goToSection(idx) {
    const maxIdx = pages.length; // 0..6 = sections, 7 = footer snap
    curIdx = Math.max(0, Math.min(maxIdx, idx));
    moveUnderline(curIdx);

    if (!isDesktop()) {
      const target = curIdx < pages.length ? pages[curIdx] : footer;
      target.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const vh = window.innerHeight;
    const footerH = footer ? footer.offsetHeight : 158;
    const offsetY = curIdx < pages.length ? -(curIdx * vh) : -((pages.length - 1) * vh + footerH);
    homeWrap.style.transform = `translate3d(0, ${offsetY}px, 0)`;
  }

  let lastWinW = window.innerWidth;
  window.addEventListener('resize', () => {
    const newW = window.innerWidth;
    if (!isDesktop() && newW === lastWinW) return; // ignore Chrome Android URL-bar height-only resize
    lastWinW = newW;
    if (isDesktop()) {
      goToSection(curIdx);
    } else {
      homeWrap.style.transform = 'none';
    }
    moveUnderline(curIdx);
  });

  // Wheel snap (ignore when scrolling inside a modal or zooming 3D map)
  window.addEventListener('wheel', (e) => {
    if (!isDesktop()) return;
    if (document.querySelector('.ak-modal.open')) return;
    if (e.target.closest('#prtsCanvasWrap') && !document.getElementById('prtsAerial').classList.contains('show')) return;
    if (Math.abs(e.deltaY) < 20 || scrollLock) return;
    scrollLock = true;
    goToSection(curIdx + (e.deltaY > 0 ? 1 : -1));
    setTimeout(() => { scrollLock = false; }, 680);
  }, { passive: true });

  function syncBodyScrollLock() {
    const hasOpenModal = !!document.querySelector('.ak-modal.open');
    const hasOpenDrawer = !!(mobDrawer && mobDrawer.classList.contains('open'));
    document.body.classList.toggle('no-scroll', !isDesktop() && (hasOpenModal || hasOpenDrawer));
  }

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (document.querySelector('.ak-modal.open')) {
      if (e.key === 'Escape') {
        document.querySelectorAll('.ak-modal.open').forEach(m => m.classList.remove('open'));
        syncBodyScrollLock();
      }
      return;
    }
    if (e.key === 'Escape' && curIdx === 3 && window._resetPrtsMap) {
      window._resetPrtsMap();
      return;
    }
    if (!isDesktop()) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); goToSection(curIdx + 1); }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); goToSection(curIdx - 1); }
  });

  document.querySelectorAll('[data-go]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      closeMobDrawer();
      goToSection(Number(el.dataset.go));
    });
  });
  setTimeout(() => moveUnderline(0), 80);

  /* ---------- 2B. MOBILE DRAWER & SCROLLSPY ---------- */
  const mobMenuBtn = document.getElementById('mobMenuBtn');
  const mobCloseBtn = document.getElementById('mobCloseBtn');
  const mobDrawer = document.getElementById('mobDrawer');
  const mobBackdrop = document.getElementById('mobBackdrop');
  const mobLinks = [...document.querySelectorAll('.mob-link')];

  function openMobDrawer() {
    if (!mobDrawer) return;
    mobDrawer.classList.add('open');
    mobBackdrop.classList.add('open');
    mobDrawer.setAttribute('aria-hidden', 'false');
    mobMenuBtn.setAttribute('aria-expanded', 'true');
    syncBodyScrollLock();
  }
  function closeMobDrawer() {
    if (!mobDrawer) return;
    mobDrawer.classList.remove('open');
    mobBackdrop.classList.remove('open');
    mobDrawer.setAttribute('aria-hidden', 'true');
    mobMenuBtn.setAttribute('aria-expanded', 'false');
    syncBodyScrollLock();
  }
  if (mobMenuBtn) mobMenuBtn.addEventListener('click', openMobDrawer);
  if (mobCloseBtn) mobCloseBtn.addEventListener('click', closeMobDrawer);
  if (mobBackdrop) mobBackdrop.addEventListener('click', closeMobDrawer);

  function setMobActive(idx) {
    mobLinks.forEach((lnk, i) => lnk.classList.toggle('active', i === idx));
  }
  const mobObserver = new IntersectionObserver((entries) => {
    if (isDesktop()) return;
    entries.forEach(en => {
      if (en.isIntersecting) {
        const idx = pages.indexOf(en.target);
        if (idx >= 0) {
          curIdx = idx;
          setMobActive(idx);
        }
      }
    });
  }, { threshold: 0.35 });
  pages.forEach(p => mobObserver.observe(p));

  /* ---------- 3. HERO 6-PV AUTO-TRANSITION + FLASH WIPE ---------- */
  const PV_CAPTIONS = [
    'PV 001 // CHÍNH THỨC RA MẮT — HAI MẶT MỘT THÂN (02.02.2027)',
    'PV 002 // LIÊN — BÊN HỒ NƯỚC & CẦU GỖ TRONG SƯƠNG',
    'PV 003 // LIÊN — TRƯỚC CỔNG LÀNG ĐÊM HOÀNG HÔN',
    'PV 004 // LIÊN — TƯỜNG VÔI & MÁI NGÓI NHÀ PHÚ HỘ',
    'PV 005 // LIÊN — ÁNH MẮT OÁN NIỆM HAI ĐẦU',
    'PV 006 // SONG HÀNH — MINH & LIÊN GIỮA SƯƠNG MÙ'
  ];
  const pvBtns = [...document.querySelectorAll('.pv-btn')];
  const kvFlash = document.getElementById('kvFlash');
  const kvCaption = document.getElementById('kvCaption');
  let curPv = 0;
  let pvTimer = null;

  function setPv(idx, triggerFlash = true) {
    curPv = (idx + pvBtns.length) % pvBtns.length;
    pvBtns.forEach((b, i) => {
      if (i === curPv) {
        b.classList.remove('active');
        void b.offsetWidth; // restart progress bar animation cleanly
        b.classList.add('active');
      } else {
        b.classList.remove('active');
      }
      const bg = document.getElementById('kvBg' + i);
      if (bg) bg.classList.toggle('active', i === curPv);
    });
    if (kvCaption) kvCaption.textContent = PV_CAPTIONS[curPv] || '';
    const homeSec = document.getElementById('home');
    if (homeSec) homeSec.classList.toggle('pv0-active', curPv === 0);
    if (triggerFlash && kvFlash) {
      kvFlash.classList.remove('run');
      void kvFlash.offsetWidth;
      kvFlash.classList.add('run');
    }
  }
  function resetPvTimer() {
    if (pvTimer) clearInterval(pvTimer);
    pvTimer = setInterval(() => setPv(curPv + 1, true), 5500);
  }
  pvBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      setPv(Number(btn.dataset.pv), true);
      resetPvTimer();
    });
  });
  resetPvTimer();

  /* ---------- 4. CHARACTER DOSSIER (DEFAULT OÁN NIỆM + HORIZONTAL AUTO-SLIDE) ---------- */
  const CHAR_ORDER = ['lien', 'minh', 'lien_human', 'phuho'];
  const CHARACTERS = {
    lien: {
      num: '01',
      stars: '★★★★★★',
      name: 'LIÊN',
      alias: 'OAN HỒN HAI ĐẦU // NGƯỜI HẦU NHÀ PHÚ HỘ',
      meta: 'AGE: 20 · ARCHIVE ID: VN-BB-001',
      classCode: 'SP',
      classLabel: 'OAN HỒN',
      faction: 'VEN HỒ BẮC BỘ',
      bio: 'Cô gái 20 tuổi hiền lành, thật thà và giàu lòng tự trọng, thích ca hát và chăm hoa sen bên hồ. Bị kẻ quyền thế nhà phú hộ hãm hại, vu khống và bị cả làng quay lưng; bị trói dìm xuống hồ phi tang, hóa thành oan hồn hai đầu: một đầu đau đớn cam chịu, một đầu méo mó phẫn nộ.',
      img: 'assets/char_nu_e2.png',
      tag: 'ARCHIVE // OÁN NIỆM — PHẪN NỘ',
    },
    minh: {
      num: '02',
      stars: '★★★★★',
      name: 'MINH',
      alias: 'THẦY THUỐC TRẺ // NHÂN VẬT NGƯỜI CHƠI',
      meta: 'AGE: 24 · ARCHIVE ID: VN-BB-002',
      classCode: 'MD',
      classLabel: 'THẦY THUỐC',
      faction: 'THĂNG LONG / BẮC BỘ',
      bio: 'Bạn thân thuở nhỏ của Liên, điềm đạm, tốt bụng và kiên trì. Từng rời làng lên Thăng Long học nghề thuốc và hứa sẽ trở về. Trở lại ngôi làng hoang tàn phủ sương, Minh mang túi vải đựng thuốc đi tìm sự thật, thu thập ký ức để giải thoát oán niệm cho Liên.',
      img: 'assets/char_nam_e2.png',
      tag: 'ARCHIVE // OÁN NIỆM — ĐỐI MẶT SỰ THẬT',
    },
    lien_human: {
      num: '03',
      stars: '★★★★★',
      name: 'LIÊN (NHÂN GIAN)',
      alias: 'THIẾU NỮ LÀNG QUÊ // LÚC CÒN SỐNG',
      meta: 'AGE: 20 · ARCHIVE ID: VN-BB-003',
      classCode: 'CV',
      classLabel: 'NẠN NHÂN',
      faction: 'NHÀ PHÚ HỘ / VEN HỒ',
      bio: 'Hình bóng trong trẻo của Liên trước đêm bi kịch: cô gái 20 tuổi hiền lành, chịu thương chịu khó, yêu ca hát và chăm hoa sen bên hồ nước. Nụ cười dịu dàng ấy đã bị dập tắt bởi sự tàn nhẫn của nhà phú hộ và sự im lặng quay lưng của cả ngôi làng.',
      img: 'assets/char_lien_human_e2.png',
      tag: 'ARCHIVE // KÝ ỨC — TRƯỚC BI KỊCH',
    },
    phuho: {
      num: '04',
      stars: '★★★★★',
      name: 'PHÚ HỘ',
      alias: 'ĐỊA CHỦ QUYỀN THẾ // KẺ GÂY TỘI ÁC',
      meta: 'AGE: 54 · ARCHIVE ID: VN-BB-004',
      classCode: 'AN',
      classLabel: 'ĐỊA CHỦ',
      faction: 'NHÀ PHÚ HỘ BẮC BỘ',
      bio: 'Kẻ đứng đầu gia tộc giàu có và quyền lực bậc nhất trong làng Bắc Bộ đầu thế kỷ XX. Ẩn sau vẻ ngoài đạo mạo áo gấm khăn đóng là bản chất tàn độc, lợi dụng tiền tài và địa vị để hãm hại Liên rồi dùng nỗi sợ hãi bịt miệng cả cộng đồng.',
      img: 'assets/char_phuho_e2.png',
      tag: 'ARCHIVE // OÁN NIỆM — KẺ THỦ ÁC',
    }
  };

  let curCharIdx = 0;
  let charTimer = null;
  let charPaused = false;
  let charSwitching = false;

  function restartCharSlotProgress() {
    const key = CHAR_ORDER[curCharIdx];
    document.querySelectorAll('.char-slot[data-char]').forEach(s => {
      if (s.dataset.char === key) {
        s.classList.remove('active');
        void s.offsetWidth;
        s.classList.add('active');
      } else {
        s.classList.remove('active');
      }
    });
  }

  function applyCharData(c) {
    document.getElementById('charStars').textContent = c.stars;
    document.getElementById('charName').textContent = c.name;
    document.getElementById('charAlias').textContent = c.alias;
    document.getElementById('charMeta').textContent = c.meta;
    document.getElementById('charClassCode').textContent = c.classCode;
    document.getElementById('charClassLabel').textContent = c.classLabel;
    document.getElementById('charFactionLabel').textContent = c.faction;
    document.getElementById('charBio').textContent = c.bio;
    document.getElementById('charBigNum').textContent = c.num;
    document.getElementById('charFrameTag').textContent = c.tag;
    const sq = document.getElementById('charFrameSq');
    sq.classList.add('e2-mode');
    const img = document.getElementById('charImg');
    img.src = c.img;
    img.alt = c.name;
  }

  function slideToCharacter(nextIdx, dir = 1, animate = true) {
    const targetIdx = (nextIdx + CHAR_ORDER.length) % CHAR_ORDER.length;
    if (animate && (charSwitching || targetIdx === curCharIdx)) return;
    curCharIdx = targetIdx;
    const c = CHARACTERS[CHAR_ORDER[curCharIdx]];
    const img = document.getElementById('charImg');
    const info = document.querySelector('.char-left');

    if (!animate) {
      applyCharData(c);
      restartCharSlotProgress();
      return;
    }

    charSwitching = true;
    const outCls = dir >= 0 ? 'out-left' : 'out-right';
    const inCls = dir >= 0 ? 'in-from-right' : 'in-from-left';
    img.classList.add(outCls);
    if (info) info.classList.add(outCls);

    setTimeout(() => {
      applyCharData(c);
      img.classList.remove(outCls);
      img.classList.add(inCls);
      if (info) { info.classList.remove(outCls); info.classList.add(inCls); }
      void img.offsetWidth;
      requestAnimationFrame(() => {
        img.classList.remove(inCls);
        if (info) info.classList.remove(inCls);
        charSwitching = false;
      });
    }, 240);
    restartCharSlotProgress();
  }

  function resetCharTimer() {
    if (charTimer) clearInterval(charTimer);
    charTimer = setInterval(() => {
      if (charPaused || document.getElementById('rosterModal').classList.contains('open')) return;
      slideToCharacter(curCharIdx + 1, 1, true);
    }, 6500);
  }

  applyCharData(CHARACTERS.lien);
  restartCharSlotProgress();
  resetCharTimer();

  const charSec = document.getElementById('character');
  if (charSec) {
    charSec.addEventListener('mouseenter', () => { charPaused = true; });
    charSec.addEventListener('mouseleave', () => { charPaused = false; });
  }
  document.querySelectorAll('.char-slot[data-char]').forEach(s => {
    s.addEventListener('click', () => {
      const idx = CHAR_ORDER.indexOf(s.dataset.char);
      if (idx >= 0) {
        slideToCharacter(idx, idx > curCharIdx ? 1 : -1, true);
        resetCharTimer();
      }
    });
  });
  const charPrevBtn = document.getElementById('charPrev');
  const charNextBtn = document.getElementById('charNext');
  if (charPrevBtn) charPrevBtn.addEventListener('click', () => { slideToCharacter(curCharIdx - 1, -1, true); resetCharTimer(); });
  if (charNextBtn) charNextBtn.addEventListener('click', () => { slideToCharacter(curCharIdx + 1, 1, true); resetCharTimer(); });

  // Touch swipe support on Character Center Stage
  const charCenter = document.getElementById('charCenter');
  if (charCenter) {
    let chTouchX = 0;
    charCenter.addEventListener('touchstart', (e) => { chTouchX = e.touches[0].clientX; }, { passive: true });
    charCenter.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - chTouchX;
      if (Math.abs(dx) > 40) {
        slideToCharacter(curCharIdx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, true);
        resetCharTimer();
      }
    });
  }

  // Roster Modal (MORE +)
  const rosterModal = document.getElementById('rosterModal');
  document.getElementById('openRosterBtn').addEventListener('click', () => { rosterModal.classList.add('open'); syncBodyScrollLock(); });
  document.getElementById('closeRoster').addEventListener('click', () => { rosterModal.classList.remove('open'); syncBodyScrollLock(); });
  rosterModal.addEventListener('click', (e) => { if (e.target === rosterModal) { rosterModal.classList.remove('open'); syncBodyScrollLock(); } });
  document.querySelectorAll('.roster-card[data-pick]').forEach(card => {
    card.addEventListener('click', () => {
      const idx = CHAR_ORDER.indexOf(card.dataset.pick);
      if (idx >= 0) slideToCharacter(idx, idx > curCharIdx ? 1 : -1, true);
      resetCharTimer();
      rosterModal.classList.remove('open');
      syncBodyScrollLock();
    });
  });

  /* ---------- 5. NEWS SECTION (HORIZONTAL SLIDE TRACK + AUTO-ADVANCE) ---------- */
  const NEWS_SLIDES = [
    {
      tag: 'OFFICIAL LAUNCH // 02.02.2027',
      title: '[RA MẮT] CHÍNH THỨC RA MẮT HAI MẶT MỘT THÂN — 02.02.2027 (08:00–17:00)',
      img: 'assets/promo_banner.jpg',
      body: [
        'Sự kiện ra mắt chính thức đồ án game kinh dị dân gian Bắc Bộ HAI MẶT MỘT THÂN diễn ra từ 08:00 đến 17:00 ngày 02/02/2027 tại FPT Polytechnic.',
        'Bộ ấn phẩm truyền thông chính thức (Poster, Banner, Standee) đã được cập nhật trong mục GALLERY → ẤN PHẨM.',
        'Nhóm thực hiện: Đinh Trần Hồng Anh · Nguyễn Thị Anh · Nguyễn Mai Giang.'
      ]
    },
    {
      tag: 'ARCHIVE // 01',
      title: '[PV MỚI] LIÊN — BÊN HỒ NƯỚC & CẦU GỖ TRONG SƯƠNG',
      img: 'assets/V5_PV_Nu_GiengDoi.png',
      body: ['Góc quay đơn nhân vật mới đưa Liên đứng sát cụm hồ nước đá hình số 8 và cây cầu gỗ sáng ánh đèn ấm.', 'Sương mù xanh xám tạo tương phản mạnh giữa khao khát sống và oán niệm ngàn năm.']
    },
    {
      tag: 'ARCHIVE // 02',
      title: '[PV MỚI] LIÊN — TRƯỚC CỔNG LÀNG ĐÊM HOÀNG HÔN',
      img: 'assets/V5_PV_Nu_CongChua.png',
      body: ['Cổng làng mái ngói đỏ rêu phong (đã khôi phục hoàn chỉnh) loé ánh đèn vàng phía sau bóng dáng hai đầu tái nhợt của Liên.', 'Toàn bộ cảnh quay được render 2K Arnold kết hợp khử nhiễu Intel OIDN.']
    },
    {
      tag: 'ARCHIVE // 03',
      title: '[PV MỚI] LIÊN — TƯỜNG VÔI & MÁI NGÓI NHÀ PHÚ HỘ',
      img: 'assets/V5_PV_Nu_PhuHo.png',
      body: ['Nơi bi kịch bắt đầu — tường vôi vàng ấm cùng gỗ lim đỏ sẫm tương phản sắc lạnh của viền sáng Rhodes Cyan.', 'Không chỉ kẻ gây tội ác mới đáng sợ, sự im lặng của cộng đồng mới là điều kinh hoàng nhất.']
    },
    {
      tag: 'ARCHIVE // 04',
      title: '[HỒ SƠ] CẬN CẢNH OÁN NIỆM — LIÊN (75MM DOF)',
      img: 'assets/V5_03_Spotlight_Nu_GiengDoi.png',
      body: ['Ống kính tele 75mm xoá phông mượt mà làm nổi bật hai gương mặt đối lập trên một thân thể.', 'Mặc định hiển thị tạo hình Oán Niệm với viền sáng 2 màu Cyan – Đỏ Cam.']
    },
    {
      tag: 'ARCHIVE // 05',
      title: '[HỒ SƠ] MINH — THẦY THUỐC TRẺ TRỞ VỀ LÀNG',
      img: 'assets/V5_04_Spotlight_Nam_PhuHo.png',
      body: ['Minh mang theo túi thuốc và ký ức thuở nhỏ quay lại ngôi làng hoang tàn để tìm sự thật.', 'Người chơi trực tiếp điều khiển Minh ở góc nhìn thứ nhất, chú trọng khám phá & giải đố.']
    }
  ];

  const NEWS_CATS = {
    latest: [
      { t: '[RA MẮT] Hai Mặt Một Thân — 02/02/2027 · 08:00–17:00 (FPT Polytechnic)', d: '02/02/2027', s: 0 },
      { t: 'Khôi phục mái ngói Cổng Làng, vân gỗ lim Nhà Phú Hộ & tán Cây Đa xanh', d: '12/20/2026', s: 2 },
      { t: 'Hồ sơ nhân vật tự lướt ngang & chuyển sang mặc định Oán Niệm', d: '12/20/2026', s: 4 },
      { t: 'Công bố hồ sơ chính thức nhân vật Minh (Thầy thuốc trẻ)', d: '12/20/2026', s: 5 }
    ],
    event: [
      { t: 'Sự kiện ra mắt chính thức tại FPT Polytechnic (02.02.2027)', d: '02/02/2027', s: 0 },
      { t: 'Đêm mở hồ sơ Cổng Làng: Giải mã những lá thư chưa gửi', d: '12/18/2026', s: 2 },
      { t: 'Sự kiện môi trường: Tìm di vật hoa sen bên Hồ Nước', d: '12/17/2026', s: 1 }
    ],
    lore: [
      { t: 'Ý nghĩa biểu tượng hai chiếc đầu: Khao khát sống & Oán hận', d: '12/14/2026', s: 4 },
      { t: 'Chủ đề xã hội: Phản ánh định kiến & sự im lặng đổ lỗi nạn nhân', d: '12/12/2026', s: 3 },
      { t: 'Hành trình từ Thăng Long về làng ven hồ của Minh', d: '12/10/2026', s: 5 }
    ]
  };

  const newsTrack = document.getElementById('newsSliderTrack');
  const newsSegsWrap = document.getElementById('newsSegs');
  if (newsTrack) {
    newsTrack.innerHTML = NEWS_SLIDES.map(s => `<img class="news-slide-item" src="${s.img}" alt="${s.title}" />`).join('');
  }
  if (newsSegsWrap) {
    newsSegsWrap.innerHTML = NEWS_SLIDES.map((_, i) => `<div class="news-seg${i === 0 ? ' active' : ''}" data-ns="${i}"></div>`).join('');
  }

  let curNewsSlide = 0;
  let newsTimer = null;
  let newsPaused = false;

  function setNewsSlide(i) {
    curNewsSlide = (i + NEWS_SLIDES.length) % NEWS_SLIDES.length;
    const s = NEWS_SLIDES[curNewsSlide];
    if (newsTrack) newsTrack.style.transform = `translate3d(-${curNewsSlide * 100}%, 0, 0)`;
    document.getElementById('newsFeatTitle').textContent = s.title;
    document.querySelectorAll('.news-seg').forEach((seg, idx) => {
      if (idx === curNewsSlide) {
        seg.classList.remove('active');
        void seg.offsetWidth;
        seg.classList.add('active');
      } else {
        seg.classList.remove('active');
      }
    });
  }
  function resetNewsTimer() {
    if (newsTimer) clearInterval(newsTimer);
    newsTimer = setInterval(() => {
      if (newsPaused) return;
      setNewsSlide(curNewsSlide + 1);
    }, 4500);
  }
  const newsFeatCard = document.getElementById('newsFeatCard');
  if (newsFeatCard) {
    newsFeatCard.addEventListener('mouseenter', () => { newsPaused = true; });
    newsFeatCard.addEventListener('mouseleave', () => { newsPaused = false; });
    let nwTouchX = 0;
    newsFeatCard.addEventListener('touchstart', (e) => { nwTouchX = e.touches[0].clientX; }, { passive: true });
    newsFeatCard.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - nwTouchX;
      if (Math.abs(dx) > 40) {
        setNewsSlide(curNewsSlide + (dx < 0 ? 1 : -1));
        resetNewsTimer();
      }
    });
  }
  const newsPrev = document.getElementById('newsPrev');
  const newsNext = document.getElementById('newsNext');
  if (newsPrev) newsPrev.addEventListener('click', (e) => { e.stopPropagation(); setNewsSlide(curNewsSlide - 1); resetNewsTimer(); });
  if (newsNext) newsNext.addEventListener('click', (e) => { e.stopPropagation(); setNewsSlide(curNewsSlide + 1); resetNewsTimer(); });

  function renderNewsRows(cat) {
    const box = document.getElementById('newsRows');
    box.innerHTML = NEWS_CATS[cat].map(r => `
      <div class="news-row" data-s="${r.s}">
        <span class="nt">${r.t}</span>
        <span class="nd">| ${r.d}</span>
      </div>
    `).join('');
    box.querySelectorAll('.news-row').forEach(el => {
      el.addEventListener('click', () => {
        const idx = Number(el.dataset.s);
        const slide = NEWS_SLIDES[idx];
        setNewsSlide(idx);
        resetNewsTimer();
        openReader(slide.tag, el.querySelector('.nt').textContent, slide.img, slide.body);
      });
    });
  }
  renderNewsRows('latest');
  setNewsSlide(0);
  resetNewsTimer();
  document.querySelectorAll('.news-seg').forEach(seg => seg.addEventListener('click', () => {
    setNewsSlide(Number(seg.dataset.ns));
    resetNewsTimer();
  }));
  document.querySelectorAll('.folder-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.folder-tab').forEach(t => t.classList.toggle('active', t === tab));
      renderNewsRows(tab.dataset.ncat);
    });
  });

  const readerModal = document.getElementById('readerModal');
  function openReader(tag, title, img, paragraphs) {
    document.getElementById('readerTag').textContent = tag;
    document.getElementById('readerTitle').textContent = title;
    document.getElementById('readerImg').src = img;
    document.getElementById('readerBody').innerHTML = paragraphs.map(p => `<p>${p}</p>`).join('');
    readerModal.classList.add('open');
    syncBodyScrollLock();
  }
  document.getElementById('newsFeatOpen').addEventListener('click', () => {
    const s = NEWS_SLIDES[curNewsSlide];
    openReader(s.tag, s.title, s.img, s.body);
  });
  document.getElementById('newsMoreBtn').addEventListener('click', () => {
    const s = NEWS_SLIDES[curNewsSlide];
    openReader('PROJECT OVERVIEW', 'HAI MẶT – OÁN THÂN: THÔNG ĐIỆP & BỐI CẢNH', s.img, [
      'Thể loại: Kinh dị sinh tồn (Survival Horror) – Tâm lý (Psychological Horror) – Phiêu lưu khám phá – Giải đố. Góc nhìn thứ nhất.',
      'Thông điệp cốt lõi: Phản ánh nạn bạo lực tình dục, bất công và định kiến đổ lỗi cho nạn nhân nữ. Điều đáng sợ nhất không chỉ là kẻ gây tội ác mà là sự im lặng và thái độ quay lưng của cộng đồng.',
      'Nhóm thực hiện: Đinh Trần Hồng Anh, Nguyễn Thị Anh, Nguyễn Mai Giang.'
    ]);
  });
  document.getElementById('closeReader').addEventListener('click', () => { readerModal.classList.remove('open'); syncBodyScrollLock(); });
  readerModal.addEventListener('click', (e) => { if (e.target === readerModal) { readerModal.classList.remove('open'); syncBodyScrollLock(); } });

  /* ---------- 6. DISCOVER — PRTS 3D HEXAGONAL MAP ENGINE (ZERO-CDN, 60FPS) ---------- */
  const MAP_NODES = [
    {
      id: 'phuho', q: -2, r: -2, h: 2.4, col: '#c95c48',
      short: '01 · PHÚ HỘ',
      code: 'NODE // 01 · NHÀ PHÚ HỘ',
      title: 'NHÀ PHÚ HỘ',
      desc: 'Quần thể nhà ngói đỏ, cột gỗ lim cổ và tường vôi bao quanh — nơi Liên từng làm người hầu và là nơi tội ác khởi nguồn. Cất giấu thư từ và chứng cứ bị che giấu.'
    },
    {
      id: 'sandinh', q: 2, r: -2, h: 3.2, col: '#1f6f36',
      short: '02 · ĐÌNH·ĐA',
      code: 'NODE // 02 · SÂN ĐÌNH & CÂY ĐA',
      title: 'SÂN ĐÌNH & CÂY ĐA',
      desc: 'Sân đình cổ cùng gốc cây đa tán xanh rậm rạp ở góc đông bắc làng — chứng nhân câm lặng của cả cộng đồng trước tiếng kêu cứu của Liên.'
    },
    {
      id: 'honuoc', q: 0, r: 0, h: 1.2, col: '#22b8ee',
      short: '03 · HỒ',
      code: 'NODE // 03 · HỒ NƯỚC',
      title: 'HỒ NƯỚC',
      desc: 'Cụm hồ đá hình số 8 bắc qua cây cầu gỗ phủ sương ngay trung tâm làng — gắn liền với chiếc cọc chạc đôi và bi kịch dìm nước của Liên.'
    },
    {
      id: 'conglang', q: 0, r: 3, h: 2.5, col: '#d47c3c',
      short: '04 · CỔNG',
      code: 'NODE // 04 · CỔNG LÀNG',
      title: 'CỔNG LÀNG',
      desc: 'Cổng làng mái ngói đỏ rêu phong án ngữ lối vào phía nam giữa màn sương đặc — ranh giới giữa thế giới bên ngoài và ngôi làng bị nguyền rủa.'
    },
    {
      id: 'nhadan', q: -2, r: 2, h: 1.7, col: '#9a8255',
      short: '05 · DÂN',
      code: 'NODE // 05 · NHÀ CÔ GÁI & NHÀ DÂN',
      title: 'NHÀ CÔ GÁI & NHÀ DÂN',
      desc: 'Những mái nhà tranh vách đất đơn sơ của Liên và dân làng Bắc Bộ đầu thế kỷ XX nằm trải đều hai cánh tây nam và đông nam quanh cổng làng.'
    }
  ];

  let activeNodeId = 'phuho';
  function selectMapNode(id) {
    activeNodeId = id;
    const n = MAP_NODES.find(x => x.id === id) || MAP_NODES[0];
    document.getElementById('mapNodeCode').textContent = n.code;
    document.getElementById('mapNodeTitle').textContent = n.title;
    document.getElementById('mapNodeDesc').textContent = n.desc;
    document.querySelectorAll('.prts-pin').forEach(p => p.classList.toggle('active', p.dataset.node === id));
  }

  (function initPrtsHexEngine() {
    const wrap = document.getElementById('prtsCanvasWrap');
    const pinsLayer = document.getElementById('prtsPinsLayer');
    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    wrap.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    // Generate hexagonal village island
    const tiles = [];
    const radius = 4;
    for (let q = -radius; q <= radius; q++) {
      for (let r = -radius; r <= radius; r++) {
        if (Math.abs(q + r) <= radius) {
          const special = MAP_NODES.find(n => n.q === q && n.r === r);
          const isWingCottage = (q === 2 && r === 2);
          const dist = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
          const h = special ? special.h : (isWingCottage ? 1.55 : Math.max(0.45, 1.5 - dist * 0.22 + (Math.sin(q * 2.1 + r * 1.4) * 0.25)));
          tiles.push({
            q, r, h,
            col: special ? special.col : (isWingCottage ? '#87724c' : (dist === radius ? '#1f2b36' : (q + r) % 2 === 0 ? '#2b3b49' : '#324554')),
            topHi: special ? '#ffffff' : 'rgba(130, 178, 204, 0.22)',
            nodeId: special ? special.id : null
          });
        }
      }
    }

    // Create HTML pins once
    const pinEls = {};
    MAP_NODES.forEach(n => {
      const el = document.createElement('div');
      el.className = 'prts-pin' + (n.id === activeNodeId ? ' active' : '');
      el.dataset.node = n.id;
      el.innerHTML = `<div class="prts-pin-label">${n.title}</div><div class="prts-pin-stem"></div><div class="prts-pin-dot"></div>`;
      el.addEventListener('click', (e) => { e.stopPropagation(); selectMapNode(n.id); });
      pinsLayer.appendChild(el);
      pinEls[n.id] = el;
    });

    let rotY = 0.08;
    let tiltX = 0.66;
    let zoom = 0.88;
    let dragging = false;
    let lastX = 0, lastY = 0;

    window._resetPrtsMap = () => { rotY = 0.08; tiltX = 0.66; zoom = 0.88; };

    wrap.addEventListener('mousedown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
    window.addEventListener('mouseup', () => { dragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.0065;
      tiltX = Math.max(0.35, Math.min(1.15, tiltX + (e.clientY - lastY) * 0.005));
      lastX = e.clientX; lastY = e.clientY;
    });
    // Single-finger touch drag rotate + two-finger pinch-to-zoom for Android
    let pinchDist = null;
    wrap.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        dragging = true;
        pinchDist = null;
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
      } else if (e.touches.length === 2) {
        dragging = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchDist = Math.hypot(dx, dy);
      }
    }, { passive: true });
    wrap.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && pinchDist !== null) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const newDist = Math.hypot(dx, dy);
        if (pinchDist > 10) {
          zoom = Math.max(0.65, Math.min(1.45, zoom * (newDist / pinchDist)));
        }
        pinchDist = newDist;
        return;
      }
      if (!dragging || e.touches.length !== 1) return;
      e.preventDefault();
      const tx = e.touches[0].clientX;
      const ty = e.touches[0].clientY;
      rotY += (tx - lastX) * 0.008;
      tiltX = Math.max(0.35, Math.min(1.15, tiltX + (ty - lastY) * 0.006));
      lastX = tx; lastY = ty;
    }, { passive: false });
    wrap.addEventListener('touchend', (e) => {
      if (e.touches.length < 2) pinchDist = null;
      if (e.touches.length === 0) dragging = false;
    });
    wrap.addEventListener('touchcancel', () => { dragging = false; pinchDist = null; });
    wrap.addEventListener('wheel', (e) => {
      e.preventDefault();
      zoom = Math.max(0.68, Math.min(1.45, zoom - e.deltaY * 0.0008));
    }, { passive: false });

    const zIn = document.getElementById('prtsZoomIn');
    const zOut = document.getElementById('prtsZoomOut');
    const zRst = document.getElementById('prtsReset');
    if (zIn) zIn.addEventListener('click', () => { zoom = Math.min(1.45, zoom + 0.16); });
    if (zOut) zOut.addEventListener('click', () => { zoom = Math.max(0.65, zoom - 0.16); });
    if (zRst) zRst.addEventListener('click', () => window._resetPrtsMap());

    function hexToXZ(q, r, sz) {
      return { x: sz * (Math.sqrt(3) * q + (Math.sqrt(3) / 2) * r), z: sz * (1.5 * r) };
    }

    function project(x, y, z, cx, cy, scale) {
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const sx = cx + x1 * scale;
      const sy = cy + (z1 * tiltX - y) * scale;
      return { x: sx, y: sy, depth: z1 };
    }

    function shade(hex, f) {
      const c = parseInt(hex.slice(1), 16);
      const r = Math.min(255, Math.max(0, Math.round(((c >> 16) & 255) * f)));
      const g = Math.min(255, Math.max(0, Math.round(((c >> 8) & 255) * f)));
      const b = Math.min(255, Math.max(0, Math.round((c & 255) * f)));
      return `rgb(${r},${g},${b})`;
    }

    let mapVisible = true;
    let mapRaf = null;
    const discoverSec = document.getElementById('discover');
    function scheduleMapFrame() {
      if (mapRaf !== null) return;
      mapRaf = requestAnimationFrame(() => {
        mapRaf = null;
        renderFrame();
      });
    }
    if (discoverSec && 'IntersectionObserver' in window) {
      const mapObs = new IntersectionObserver((entries) => {
        const wasHidden = !mapVisible;
        mapVisible = entries.some(en => en.isIntersecting);
        if (mapVisible && wasHidden) scheduleMapFrame();
      }, { rootMargin: '120px 0px' });
      mapObs.observe(discoverSec);
    }

    function renderFrame() {
      if (!mapVisible && !isDesktop()) {
        return; // paused offscreen; IntersectionObserver wakes it smoothly
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = wrap.clientWidth || 960;
      const h = wrap.clientHeight || 520;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Subtle HUD concentric radar rings (centered on mobile with extra separation for pins)
      const isMobMap = w < 768;
      const isNarrowMob = w < 440;
      const cx = isMobMap ? w * 0.50 : w * 0.54;
      const cy = isMobMap ? h * 0.56 : h * 0.60;
      ctx.strokeStyle = 'rgba(34, 184, 238, 0.10)';
      ctx.lineWidth = 1;
      [120, 210, 300].forEach(rad => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rad * zoom, rad * zoom * tiltX * 0.92, 0, 0, Math.PI * 2);
        ctx.stroke();
      });

      if (!dragging) rotY += 0.0011;

      const hexSz = 36;
      const elevPx = 22;
      const baseScale = isNarrowMob
        ? Math.min(w / 620, h / 450)
        : (isMobMap ? Math.min(w / 580, h / 430) : Math.min(w / 760, h / 460));
      const scale = zoom * baseScale;

      // Depth-sort tiles back-to-front
      const sorted = tiles.map(t => {
        const pos = hexToXZ(t.q, t.r, hexSz);
        const pCenter = project(pos.x, 0, pos.z, cx, cy, scale);
        return { ...t, pos, depth: pCenter.depth };
      }).sort((a, b) => a.depth - b.depth);

      const showAerial = document.getElementById('prtsAerial').classList.contains('show');
      const aerialCoords = {
        phuho: [0.30, 0.34],
        sandinh: [0.64, 0.25],
        honuoc: [0.59, 0.44],
        conglang: [0.56, 0.77],
        nhadan: [0.75, 0.66]
      };

      sorted.forEach(t => {
        const topPts = [];
        const botPts = [];
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 180) * (60 * i - 30);
          const vx = t.pos.x + (hexSz * 0.95) * Math.cos(ang);
          const vz = t.pos.z + (hexSz * 0.95) * Math.sin(ang);
          topPts.push(project(vx, t.h * elevPx, vz, cx, cy, scale));
          botPts.push(project(vx, 0, vz, cx, cy, scale));
        }
        // Draw side walls
        for (let i = 0; i < 6; i++) {
          const j = (i + 1) % 6;
          if (botPts[i].y > topPts[i].y || botPts[j].y > topPts[j].y) {
            ctx.beginPath();
            ctx.moveTo(topPts[i].x, topPts[i].y);
            ctx.lineTo(topPts[j].x, topPts[j].y);
            ctx.lineTo(botPts[j].x, botPts[j].y);
            ctx.lineTo(botPts[i].x, botPts[i].y);
            ctx.closePath();
            ctx.fillStyle = shade(t.col, 0.56 + (i % 3) * 0.12);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.08)';
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
        // Draw top hex face
        ctx.beginPath();
        topPts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.closePath();
        ctx.fillStyle = t.nodeId === activeNodeId ? '#22b8ee' : shade(t.col, 1.05);
        ctx.fill();
        ctx.strokeStyle = t.nodeId ? 'rgba(255,255,255,0.75)' : 'rgba(180,220,240,0.22)';
        ctx.lineWidth = t.nodeId ? 1.4 : 0.8;
        ctx.stroke();

        // Update HTML projected pin (compact tags on narrow Android 3D hex mode)
        if (t.nodeId && pinEls[t.nodeId]) {
          const pinEl = pinEls[t.nodeId];
          const lblEl = pinEl.querySelector('.prts-pin-label');
          const nodeMeta = MAP_NODES.find(x => x.id === t.nodeId);
          const useCompactHex = isNarrowMob && !showAerial;
          if (lblEl && nodeMeta) {
            const wantText = useCompactHex ? nodeMeta.short : nodeMeta.title;
            if (lblEl.textContent !== wantText) lblEl.textContent = wantText;
            lblEl.classList.toggle('hex-compact', useCompactHex);
          }
          if (showAerial) {
            const ac = aerialCoords[t.nodeId];
            pinEl.style.left = (ac[0] * 100) + '%';
            pinEl.style.top = (ac[1] * 100) + '%';
          } else {
            const tip = project(t.pos.x, t.h * elevPx + 8, t.pos.z, cx, cy, scale);
            pinEl.style.left = tip.x + 'px';
            pinEl.style.top = tip.y + 'px';
          }
        }
      });

      scheduleMapFrame();
    }
    scheduleMapFrame();
  })();

  // Toggle 3D PRTS Hex vs Twilight Aerial Render
  const modeHexBtn = document.getElementById('modeHexBtn');
  const modeAerialBtn = document.getElementById('modeAerialBtn');
  const prtsAerial = document.getElementById('prtsAerial');
  modeHexBtn.addEventListener('click', () => {
    modeHexBtn.classList.add('active');
    modeAerialBtn.classList.remove('active');
    prtsAerial.classList.remove('show');
  });
  modeAerialBtn.addEventListener('click', () => {
    modeAerialBtn.classList.add('active');
    modeHexBtn.classList.remove('active');
    prtsAerial.classList.add('show');
  });

  /* ---------- 7. GAMEPLAY — 5 PILLARS 3D COVERFLOW ---------- */
  const PILLARS = [
    { num: '01', title: 'KHÁM PHÁ (EXPLORATION)', desc: 'Di chuyển trong ngôi làng phủ sương, tìm manh mối, đồ vật và ký ức bị chôn giấu.', img: 'assets/V5_01_Hero_CongChua.png' },
    { num: '02', title: 'SINH TỒN & LẨN TRỐN', desc: 'Không tập trung chiến đấu — né tránh oan hồn hai đầu và tìm nơi ẩn nấp để sống sót.', img: 'assets/V5_03_Spotlight_Nu_GiengDoi.png' },
    { num: '03', title: 'GIẢI ĐỐ (PUZZLE SOLVING)', desc: 'Giải mã bí mật, khôi phục sự thật về cái chết của Liên qua vật phẩm và dấu vết.', img: 'assets/V5_04_Spotlight_Nam_PhuHo.png' },
    { num: '04', title: 'KỂ CHUYỆN QUA MÔI TRƯỜNG', desc: 'Tìm hiểu bi kịch của Liên qua thư từ, di vật, nhà phú hộ, hồ nước và sân đình.', img: 'assets/V5_02_Hero_NhaPhuHo.png' },
    { num: '05', title: 'KINH DỊ TÂM LÝ', desc: 'Dùng âm thanh, bóng tối, ảo giác và hình ảnh méo mó tạo cảm giác bất an, ám ảnh.', img: 'assets/V5_05_Env_BridgeWell.png' }
  ];
  let cfIdx = 0;
  const cfEl = document.getElementById('coverflow');
  cfEl.innerHTML = PILLARS.map((p, i) => `
    <div class="cf-card" data-cf="${i}">
      <img src="${p.img}" alt="${p.title}" />
      <div class="cf-caption">
        <small>PILLAR // ${p.num}</small>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
      </div>
    </div>
  `).join('');

  function layoutCoverflow() {
    const vw = window.innerWidth;
    const stepX = vw < 640 ? Math.min(130, vw * 0.34) : (vw < 1024 ? 190 : 255);
    const stepZ = vw < 640 ? 90 : 140;
    const cards = [...cfEl.querySelectorAll('.cf-card')];
    cards.forEach((card, i) => {
      let diff = i - cfIdx;
      if (diff > PILLARS.length / 2) diff -= PILLARS.length;
      if (diff < -PILLARS.length / 2) diff += PILLARS.length;
      const abs = Math.abs(diff);
      const tx = diff * stepX;
      const tz = -abs * stepZ;
      const ry = -diff * (vw < 640 ? 18 : 24);
      const sc = abs === 0 ? 1.0 : abs === 1 ? 0.84 : 0.68;
      card.style.transform = `translate3d(${tx}px, 0, ${tz}px) rotateY(${ry}deg) scale(${sc})`;
      card.style.zIndex = 10 - abs;
      card.style.opacity = abs > 2 ? 0 : (abs === 0 ? 1 : (vw < 640 && abs > 1 ? 0 : 0.72));
      card.style.filter = abs === 0 ? 'none' : 'brightness(0.76) saturate(0.85)';
    });
    document.getElementById('cfCounter').textContent = `0${cfIdx + 1} / 0${PILLARS.length}`;
  }
  layoutCoverflow();
  cfEl.querySelectorAll('.cf-card').forEach(c => c.addEventListener('click', () => { cfIdx = Number(c.dataset.cf); layoutCoverflow(); }));
  document.getElementById('cfPrev').addEventListener('click', () => { cfIdx = (cfIdx - 1 + PILLARS.length) % PILLARS.length; layoutCoverflow(); });
  document.getElementById('cfNext').addEventListener('click', () => { cfIdx = (cfIdx + 1) % PILLARS.length; layoutCoverflow(); });
  // Touch swipe support for Coverflow
  let cfTouchX = 0;
  cfEl.addEventListener('touchstart', (e) => { cfTouchX = e.touches[0].clientX; }, { passive: true });
  cfEl.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - cfTouchX;
    if (Math.abs(dx) > 40) {
      cfIdx = (cfIdx + (dx < 0 ? 1 : -1) + PILLARS.length) % PILLARS.length;
      layoutCoverflow();
    }
  });

  /* ---------- 8. COMIC & STORY — CURVED VERTICAL ARC ---------- */
  const CHAPTERS = [
    { ch: 'CH.01', title: 'LỜI HỨA BÊN HỒ SEN', desc: 'Minh rời làng lên Thăng Long học nghề thuốc, để lại Liên với giấc mơ giản dị bên hồ sen.', img: 'assets/V5_04_Spotlight_Nam_PhuHo.png' },
    { ch: 'CH.02', title: 'SỰ IM LẶNG CỦA LÀNG QUÊ', desc: 'Bi kịch ập đến trong nhà phú hộ. Khi Liên lên tiếng tố cáo, định kiến và sợ hãi khiến cả làng quay lưng.', img: 'assets/V5_02_Hero_NhaPhuHo.png' },
    { ch: 'CH.03', title: 'CỌC GỖ CHẠC ĐÔI', desc: 'Liên bị dìm xuống hồ phi tang, linh hồn bị xé làm hai: một bên thương nhớ, một bên phẫn nộ tột cùng.', img: 'assets/V5_03_Spotlight_Nu_GiengDoi.png' },
    { ch: 'CH.04', title: 'NGÀY TRỞ VỀ TRONG SƯƠNG', desc: 'Minh trở lại giữa ngôi làng hoang lạnh, mở từng lớp ký ức để giải thoát cho người bạn năm xưa.', img: 'assets/V5_01_Hero_CongChua.png' }
  ];
  let arcIdx = 0;
  const arcWrap = document.getElementById('comicArc');
  arcWrap.innerHTML = CHAPTERS.map((ch, i) => `
    <div class="arc-slide" data-arc="${i}">
      <img src="${ch.img}" alt="${ch.title}" />
      <div>
        <small>${ch.ch}</small>
        <h4>${ch.title}</h4>
        <p>${ch.desc}</p>
      </div>
    </div>
  `).join('');

  function layoutArc() {
    const isMob = window.innerWidth < 640;
    arcWrap.querySelectorAll('.arc-slide').forEach((el, i) => {
      let diff = i - arcIdx;
      if (diff > CHAPTERS.length / 2) diff -= CHAPTERS.length;
      if (diff < -CHAPTERS.length / 2) diff += CHAPTERS.length;
      const ty = diff * (isMob ? 86 : 104);
      const tx = Math.abs(diff) * (isMob ? 10 : 40);
      const rot = diff * (isMob ? 3 : 6);
      el.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${diff === 0 ? 1 : 0.86})`;
      el.style.opacity = Math.abs(diff) > 1 ? 0 : (diff === 0 ? 1 : 0.62);
      el.style.pointerEvents = Math.abs(diff) > 1 ? 'none' : 'auto';
      el.style.zIndex = 10 - Math.abs(diff);
    });
    document.getElementById('arcIdx').textContent = `0${arcIdx + 1} / 0${CHAPTERS.length}`;
  }
  layoutArc();
  window.addEventListener('resize', () => { layoutCoverflow(); layoutArc(); });
  let arcTouchY = 0, arcTouchX = 0;
  arcWrap.addEventListener('touchstart', (e) => {
    arcTouchX = e.touches[0].clientX;
    arcTouchY = e.touches[0].clientY;
  }, { passive: true });
  arcWrap.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - arcTouchX;
    const dy = e.changedTouches[0].clientY - arcTouchY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      arcIdx = (arcIdx + (dx < 0 ? 1 : -1) + CHAPTERS.length) % CHAPTERS.length;
      layoutArc();
    }
  });
  arcWrap.querySelectorAll('.arc-slide').forEach(el => el.addEventListener('click', () => {
    const idx = Number(el.dataset.arc);
    if (idx === arcIdx) {
      const c = CHAPTERS[idx];
      openReader(c.ch, c.title, c.img, [c.desc, 'Hai chiếc đầu trên một thân thể tượng trưng cho hai số phận: cô gái từng khao khát sống hạnh phúc và oan hồn bị đẩy tới tận cùng thù hận.']);
    } else {
      arcIdx = idx;
      layoutArc();
    }
  }));
  document.getElementById('arcPrev').addEventListener('click', () => { arcIdx = (arcIdx - 1 + CHAPTERS.length) % CHAPTERS.length; layoutArc(); });
  document.getElementById('arcNext').addEventListener('click', () => { arcIdx = (arcIdx + 1) % CHAPTERS.length; layoutArc(); });
  const openFullStory = () => {
    const c = CHAPTERS[arcIdx];
    openReader('STORY & MESSAGE', 'HAI MẶT – OÁN THÂN', c.img, [
      'Bối cảnh: Ngôi làng Bắc Bộ hư cấu đầu thế kỷ XX (thời Pháp thuộc), nơi tồn tại bất công giai cấp và định kiến nặng nề với phụ nữ.',
      'Thông điệp: Điều đáng sợ nhất không chỉ là kẻ gây tội ác, mà là sự im lặng và thái độ quay lưng của cả cộng đồng trước nạn nhân.'
    ]);
  };
  document.getElementById('readStoryBtn').addEventListener('click', openFullStory);
  document.getElementById('comicSideMore').addEventListener('click', openFullStory);

  /* ---------- 9. GALLERY & LIGHTBOX (9 FINAL 2K RENDERS + 3 PROMO ASSETS) ---------- */
  const GALLERY = [
    { tag: 'char', title: 'PV 001 // LIÊN — BÊN HỒ NƯỚC & CẦU GỖ', spec: '35MM', img: 'assets/V5_PV_Nu_GiengDoi.png' },
    { tag: 'char', title: 'PV 002 // LIÊN — TRƯỚC CỔNG LÀNG ĐÊM SƯƠNG', spec: '38MM', img: 'assets/V5_PV_Nu_CongChua.png' },
    { tag: 'char', title: 'PV 003 // LIÊN — TRƯỚC NHÀ PHÚ HỘ', spec: '40MM', img: 'assets/V5_PV_Nu_PhuHo.png' },
    { tag: 'char', title: 'SPOTLIGHT // LIÊN — OÁN HỒN HAI ĐẦU', spec: '75MM', img: 'assets/V5_03_Spotlight_Nu_GiengDoi.png' },
    { tag: 'char', title: 'SPOTLIGHT // MINH — THẦY THUỐC TRẺ', spec: '75MM', img: 'assets/V5_04_Spotlight_Nam_PhuHo.png' },
    { tag: 'char', title: 'SPOTLIGHT // LIÊN — NHÂN GIAN (LÚC CÒN SỐNG)', spec: '75MM', img: 'assets/V5_Spotlight_Lien_Human.png' },
    { tag: 'char', title: 'SPOTLIGHT // PHÚ HỘ — ĐỊA CHỦ BẮC BỘ', spec: '75MM', img: 'assets/V5_Spotlight_PhuHo.png' },
    { tag: 'wall', title: 'HERO // CỔNG LÀNG SONG HÀNH (35MM DOF)', spec: '35MM', img: 'assets/V5_01_Hero_CongChua.png' },
    { tag: 'wall', title: 'HERO // NHÀ PHÚ HỘ HOÀNG HÔN (38MM DOF)', spec: '38MM', img: 'assets/V5_02_Hero_NhaPhuHo.png' },
    { tag: 'wall', title: 'ENV // HỒ NƯỚC & CẦU GỖ TRONG SƯƠNG', spec: '32MM', img: 'assets/V5_05_Env_BridgeWell.png' },
    { tag: 'wall', title: 'DISCOVER // TOÀN CẢNH LÀNG BẮC BỘ', spec: 'TILT-SHIFT', img: 'assets/V5_06_Discover_TwilightMap.png' },
    { tag: 'promo', title: 'BANNER RA MẮT // 02.02.2027 · 08:00–17:00', spec: 'BANNER', img: 'assets/promo_banner.jpg', promo: true },
    { tag: 'promo', title: 'POSTER CHÍNH THỨC // HAI MẶT MỘT THÂN', spec: 'POSTER', img: 'assets/promo_poster.jpg', promo: true },
    { tag: 'promo', title: 'STANDEE SỰ KIỆN // FPT POLYTECHNIC', spec: 'STANDEE', img: 'assets/promo_standee.jpg', promo: true }
  ];
  const galGrid = document.getElementById('galGrid');
  function renderGallery(filter) {
    const list = filter === 'all'
      ? GALLERY.filter(g => g.tag !== 'promo')
      : GALLERY.filter(g => g.tag === filter);
    galGrid.classList.toggle('cols-4', list.length > 6);
    galGrid.innerHTML = list.map(g => `
      <div class="gal-card${g.promo ? ' promo-card' : ''}" data-img="${g.img}" data-title="${g.title}">
        <img src="${g.img}" alt="${g.title}" />
        <div class="gal-cap"><span>${g.title}</span><span>${g.spec}</span></div>
      </div>
    `).join('');
    galGrid.querySelectorAll('.gal-card').forEach(card => {
      card.addEventListener('click', () => {
        document.getElementById('lbImg').src = card.dataset.img;
        document.getElementById('lbTitle').textContent = card.dataset.title;
        document.getElementById('lbDl').href = card.dataset.img;
        document.getElementById('lightboxModal').classList.add('open');
        syncBodyScrollLock();
      });
    });
  }
  renderGallery('all');
  document.querySelectorAll('.gal-tab').forEach(t => {
    t.addEventListener('click', () => {
      document.querySelectorAll('.gal-tab').forEach(x => x.classList.toggle('active', x === t));
      renderGallery(t.dataset.gtab);
    });
  });
  document.getElementById('closeLightbox').addEventListener('click', () => { document.getElementById('lightboxModal').classList.remove('open'); syncBodyScrollLock(); });
  document.getElementById('lightboxModal').addEventListener('click', (e) => {
    if (e.target.id === 'lightboxModal') { document.getElementById('lightboxModal').classList.remove('open'); syncBodyScrollLock(); }
  });

  /* ---------- 10. ORIGINAL FOLKLORE × ARKNIGHTS OST (SEAMLESS LOOP + FADE) ---------- */
  const bgmAudio = document.getElementById('bgmAudio');
  const bgmBtn = document.getElementById('bgmToggle');
  const bgmToast = document.getElementById('bgmToast');
  let bgmOn = false;
  let fadeRaf = null;

  function fadeAudio(targetVol, durationMs, onDone) {
    if (!bgmAudio) return;
    if (fadeRaf) cancelAnimationFrame(fadeRaf);
    const startVol = bgmAudio.volume;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / durationMs);
      bgmAudio.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * p));
      if (p < 1) {
        fadeRaf = requestAnimationFrame(step);
      } else {
        fadeRaf = null;
        if (onDone) onDone();
      }
    }
    fadeRaf = requestAnimationFrame(step);
  }

  function hideToast() {
    if (bgmToast) bgmToast.classList.add('hide');
  }

  function setBgmState(play) {
    if (!bgmAudio || !bgmBtn) return;
    bgmOn = play;
    if (play) {
      bgmAudio.volume = 0;
      const pr = bgmAudio.play();
      if (pr && pr.catch) {
        pr.catch(() => {
          bgmOn = false;
          bgmBtn.classList.remove('playing');
          bgmBtn.classList.add('muted');
        });
      }
      bgmBtn.classList.add('playing');
      bgmBtn.classList.remove('muted');
      fadeAudio(0.58, 700);
      hideToast();
    } else {
      bgmBtn.classList.remove('playing');
      bgmBtn.classList.add('muted');
      fadeAudio(0.0, 350, () => { bgmAudio.pause(); });
    }
  }

  if (bgmBtn) bgmBtn.addEventListener('click', () => setBgmState(!bgmOn));
  if (bgmToast) {
    bgmToast.addEventListener('click', () => setBgmState(true));
    setTimeout(hideToast, 8500);
  }
})();
