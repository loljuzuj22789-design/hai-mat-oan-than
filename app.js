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

  window.addEventListener('resize', () => {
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

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (document.querySelector('.ak-modal.open')) {
      if (e.key === 'Escape') document.querySelectorAll('.ak-modal.open').forEach(m => m.classList.remove('open'));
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
  }
  function closeMobDrawer() {
    if (!mobDrawer) return;
    mobDrawer.classList.remove('open');
    mobBackdrop.classList.remove('open');
    mobDrawer.setAttribute('aria-hidden', 'true');
    mobMenuBtn.setAttribute('aria-expanded', 'false');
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

  /* ---------- 3. HERO PV 001 / PV 002 SWITCHER ---------- */
  const pvBtns = [...document.querySelectorAll('.pv-btn')];
  pvBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.pv);
      pvBtns.forEach(b => b.classList.toggle('active', b === btn));
      document.getElementById('kvBg0').classList.toggle('active', idx === 0);
      document.getElementById('kvBg1').classList.toggle('active', idx === 1);
    });
  });

  /* ---------- 4. CHARACTER DOSSIER (LIÊN & MINH + REAL E0/E2 CUTOUT SWAP) ---------- */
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
      e0: 'assets/char_nu_e0.png',
      e2: 'assets/char_nu_e2.png',
      e0Tag: 'ARCHIVE // E0 — TĨNH LẶNG',
      e2Tag: 'ARCHIVE // E2 — OÁN NIỆM PHẪN NỘ',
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
      e0: 'assets/char_nam_e0.png',
      e2: 'assets/char_nam_e2.png',
      e0Tag: 'ARCHIVE // E0 — HÀNH TRANG TRỞ VỀ',
      e2Tag: 'ARCHIVE // E2 — ĐỐI MẶT SỰ THẬT',
    }
  };

  let curChar = 'lien';
  let curE = 'e0';

  function updateCharacter(animate = true) {
    const c = CHARACTERS[curChar];
    const img = document.getElementById('charImg');
    const sq = document.getElementById('charFrameSq');
    const apply = () => {
      document.getElementById('charStars').textContent = c.stars;
      document.getElementById('charName').textContent = c.name;
      document.getElementById('charAlias').textContent = c.alias;
      document.getElementById('charMeta').textContent = c.meta;
      document.getElementById('charClassCode').textContent = c.classCode;
      document.getElementById('charClassLabel').textContent = c.classLabel;
      document.getElementById('charFactionLabel').textContent = c.faction;
      document.getElementById('charBio').textContent = c.bio;
      document.getElementById('charBigNum').textContent = c.num;
      document.getElementById('charFrameTag').textContent = curE === 'e0' ? c.e0Tag : c.e2Tag;
      sq.classList.toggle('e2-mode', curE === 'e2');
      img.src = c[curE];
      img.alt = c.name;
      img.classList.remove('switching');
    };
    if (animate) {
      img.classList.add('switching');
      setTimeout(apply, 180);
    } else {
      apply();
    }
    document.querySelectorAll('.char-slot[data-char]').forEach(s => s.classList.toggle('active', s.dataset.char === curChar));
    document.querySelectorAll('.e-btn').forEach(b => b.classList.toggle('active', b.dataset.e === curE));
  }
  updateCharacter(false);

  document.querySelectorAll('.char-slot[data-char]').forEach(s => {
    s.addEventListener('click', () => { curChar = s.dataset.char; updateCharacter(true); });
  });
  document.querySelectorAll('.e-btn').forEach(b => {
    b.addEventListener('click', () => { curE = b.dataset.e; updateCharacter(true); });
  });

  // Roster Modal (MORE +)
  const rosterModal = document.getElementById('rosterModal');
  document.getElementById('openRosterBtn').addEventListener('click', () => rosterModal.classList.add('open'));
  document.getElementById('closeRoster').addEventListener('click', () => rosterModal.classList.remove('open'));
  rosterModal.addEventListener('click', (e) => { if (e.target === rosterModal) rosterModal.classList.remove('open'); });
  document.querySelectorAll('.roster-card[data-pick]').forEach(card => {
    card.addEventListener('click', () => {
      curChar = card.dataset.pick;
      updateCharacter(true);
      rosterModal.classList.remove('open');
    });
  });

  /* ---------- 5. NEWS SECTION (FEATURED + CHAMFERED TABS + READER) ---------- */
  const NEWS_SLIDES = [
    {
      tag: 'ARCHIVE // 01',
      title: '[SỰ KIỆN] CỔNG CHÙA & ĐÊM SƯƠNG ĐẦU THẾ KỶ XX',
      img: 'assets/V5_01_Hero_CongChua.png',
      body: ['Bối cảnh ngôi làng Bắc Bộ hư cấu thời Pháp thuộc được dựng lại với ánh sáng hoàng hôn lạnh, đèn lồng ấm trước Cổng Chùa và lớp sương mù chiều sâu Arnold aiFog.', 'Người chơi trong vai Minh lần theo dấu vết xưa để khôi phục ký ức bị cả ngôi làng cố tình vùi lấp.']
    },
    {
      tag: 'ARCHIVE // 02',
      title: '[HỒ SƠ] BI KỊCH NHÀ PHÚ HỘ & NGƯỜI HẦU TÊN LIÊN',
      img: 'assets/V5_02_Hero_NhaPhuHo.png',
      body: ['Gian nhà ngói đỏ cổ của nhà phú hộ là nơi bi kịch bắt đầu. Liên từng là cô gái hiền lành, sống thật thà và có lòng tự trọng.', 'Không chỉ kẻ gây tội ác mới đáng sợ — sự im lặng và định kiến quay lưng của cộng đồng mới đẩy cô đến tận cùng oán niệm.']
    },
    {
      tag: 'ARCHIVE // 03',
      title: '[DEVLOG] KỸ THUẬT DOF ARNOLD & TÁCH NỀN E0/E2',
      img: 'assets/V5_03_Spotlight_Nu_GiengDoi.png',
      body: ['Bộ render V5 khôi phục chuẩn không gian màu Raw cho hai nhân vật Liên & Minh, loại bỏ hoàn toàn vết lệch màu trên da và trang phục.', 'Hai phiên bản tách nền RGBA trong suốt (E0 Tĩnh Lặng & E2 Oán Niệm) cho phép đổi trực tiếp ngay trong khung Dossier phong cách Arknights.']
    }
  ];

  const NEWS_CATS = {
    latest: [
      { t: 'Cập nhật ánh sáng Hoàng hôn – Sương mù (Moody V5) cho toàn cảnh làng', d: '12/20/2026', s: 0 },
      { t: 'Công bố hồ sơ chính thức nhân vật Liên (Oan hồn hai đầu)', d: '12/20/2026', s: 2 },
      { t: 'Công bố hồ sơ chính thức nhân vật Minh (Thầy thuốc trẻ)', d: '12/20/2026', s: 1 },
      { t: 'Khảo sát 5 trụ cột gameplay góc nhìn thứ nhất không thiên chiến đấu', d: '12/19/2026', s: 0 },
      { t: 'Ra mắt logo chính thức HAI MẶT – OÁN THÂN', d: '12/19/2026', s: 1 }
    ],
    event: [
      { t: 'Đêm mở hồ sơ Cổng Chùa: Giải mã những lá thư chưa gửi', d: '12/18/2026', s: 0 },
      { t: 'Sự kiện môi trường: Tìm di vật hoa sen bên Giếng Đôi', d: '12/17/2026', s: 2 },
      { t: 'Ghi chép thực địa Nhà Phú Hộ đầu thế kỷ XX', d: '12/15/2026', s: 1 }
    ],
    lore: [
      { t: 'Ý nghĩa biểu tượng hai chiếc đầu: Khao khát sống & Oán hận', d: '12/14/2026', s: 2 },
      { t: 'Chủ đề xã hội: Phản ánh định kiến & sự im lặng đổ lỗi nạn nhân', d: '12/12/2026', s: 1 },
      { t: 'Hành trình từ Thăng Long về làng ven hồ của Minh', d: '12/10/2026', s: 0 }
    ]
  };

  let curNewsSlide = 0;
  function setNewsSlide(i) {
    curNewsSlide = i;
    const s = NEWS_SLIDES[i];
    document.getElementById('newsFeatImg').src = s.img;
    document.getElementById('newsFeatTitle').textContent = s.title;
    document.querySelectorAll('.news-seg').forEach((seg, idx) => seg.classList.toggle('active', idx === i));
  }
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
        const slide = NEWS_SLIDES[Number(el.dataset.s)];
        openReader(slide.tag, el.querySelector('.nt').textContent, slide.img, slide.body);
      });
    });
  }
  renderNewsRows('latest');
  document.querySelectorAll('.news-seg').forEach(seg => seg.addEventListener('click', () => setNewsSlide(Number(seg.dataset.ns))));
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
  document.getElementById('closeReader').addEventListener('click', () => readerModal.classList.remove('open'));
  readerModal.addEventListener('click', (e) => { if (e.target === readerModal) readerModal.classList.remove('open'); });

  /* ---------- 6. DISCOVER — PRTS 3D HEXAGONAL MAP ENGINE (ZERO-CDN, 60FPS) ---------- */
  const MAP_NODES = [
    {
      id: 'phuho', q: -2, r: -1, h: 2.2, col: '#c95c48',
      code: 'NODE // 01 · NHÀ PHÚ HỘ',
      title: 'NHÀ PHÚ HỘ',
      desc: 'Quần thể nhà ngói đỏ cổ với tường vôi bao quanh — nơi Liên từng làm người hầu và là nơi tội ác xảy ra. Chứa nhiều thư từ và chứng cứ bị che giấu.'
    },
    {
      id: 'congchua', q: 1, r: -2, h: 2.6, col: '#d49a4c',
      code: 'NODE // 02 · CỔNG CHÙA',
      title: 'CỔNG CHÙA CỔ',
      desc: 'Cổng tam quan rêu phong giữa màn sương đặc. Ánh đèn lồng ấm tương phản lạnh lẽo với bóng tối bao trùm con đường đất Bắc Bộ.'
    },
    {
      id: 'gieng', q: 0, r: 1, h: 1.4, col: '#22b8ee',
      code: 'NODE // 03 · GIẾNG ĐÔI & CẦU GỖ',
      title: 'GIẾNG ĐÔI VEN HỒ',
      desc: 'Cụm giếng đôi hình số 8 gắn liền với chiếc cọc chạc đôi và bi kịch dìm nước. Nơi oan hồn hai đầu thường xuất hiện khi sương xuống.'
    },
    {
      id: 'cayda', q: 2, r: 1, h: 3.1, col: '#4a7c66',
      code: 'NODE // 04 · CÂY ĐA CỔ THỤ',
      title: 'CÂY ĐA CỔ THỤ',
      desc: 'Gốc đa già án ngữ rìa làng, lưu giữ ký ức về sự im lặng của cả cộng đồng trước tiếng kêu cứu của Liên.'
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
          const dist = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
          const h = special ? special.h : Math.max(0.45, 1.5 - dist * 0.22 + (Math.sin(q * 2.1 + r * 1.4) * 0.25));
          tiles.push({
            q, r, h,
            col: special ? special.col : (dist === radius ? '#1f2b36' : (q + r) % 2 === 0 ? '#2b3b49' : '#324554'),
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

    let rotY = 0.62;
    let tiltX = 0.64;
    let zoom = 0.88;
    let dragging = false;
    let lastX = 0, lastY = 0;

    window._resetPrtsMap = () => { rotY = 0.62; tiltX = 0.64; zoom = 0.88; };

    wrap.addEventListener('mousedown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
    window.addEventListener('mouseup', () => { dragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      rotY += (e.clientX - lastX) * 0.0065;
      tiltX = Math.max(0.35, Math.min(1.15, tiltX + (e.clientY - lastY) * 0.005));
      lastX = e.clientX; lastY = e.clientY;
    });
    // Single-finger touch drag rotate for mobile
    wrap.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        dragging = true;
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
      }
    }, { passive: true });
    wrap.addEventListener('touchmove', (e) => {
      if (!dragging || e.touches.length !== 1) return;
      e.preventDefault();
      const tx = e.touches[0].clientX;
      const ty = e.touches[0].clientY;
      rotY += (tx - lastX) * 0.008;
      tiltX = Math.max(0.35, Math.min(1.15, tiltX + (ty - lastY) * 0.006));
      lastX = tx; lastY = ty;
    }, { passive: false });
    wrap.addEventListener('touchend', () => { dragging = false; });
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

    function renderFrame() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = wrap.clientWidth || 960;
      const h = wrap.clientHeight || 520;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Subtle HUD concentric radar rings (centered on mobile with extra top clearance)
      const isMobMap = w < 768;
      const cx = isMobMap ? w * 0.50 : w * 0.54;
      const cy = isMobMap ? h * 0.66 : h * 0.60;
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
      const scale = zoom * (isMobMap ? Math.min(w / 580, h / 430) : Math.min(w / 760, h / 460));

      // Depth-sort tiles back-to-front
      const sorted = tiles.map(t => {
        const pos = hexToXZ(t.q, t.r, hexSz);
        const pCenter = project(pos.x, 0, pos.z, cx, cy, scale);
        return { ...t, pos, depth: pCenter.depth };
      }).sort((a, b) => a.depth - b.depth);

      const showAerial = document.getElementById('prtsAerial').classList.contains('show');
      const aerialCoords = {
        phuho: [0.37, 0.30],
        congchua: [0.22, 0.44],
        gieng: [0.63, 0.62],
        cayda: [0.86, 0.34]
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

        // Update HTML projected pin
        if (t.nodeId && pinEls[t.nodeId]) {
          if (showAerial) {
            const ac = aerialCoords[t.nodeId];
            pinEls[t.nodeId].style.left = (ac[0] * 100) + '%';
            pinEls[t.nodeId].style.top = (ac[1] * 100) + '%';
          } else {
            const tip = project(t.pos.x, t.h * elevPx + 8, t.pos.z, cx, cy, scale);
            pinEls[t.nodeId].style.left = tip.x + 'px';
            pinEls[t.nodeId].style.top = tip.y + 'px';
          }
        }
      });

      requestAnimationFrame(renderFrame);
    }
    requestAnimationFrame(renderFrame);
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
    { num: '04', title: 'KỂ CHUYỆN QUA MÔI TRƯỜNG', desc: 'Tìm hiểu bi kịch của Liên qua thư từ, di vật, nhà phú hộ, giếng đôi và đình làng.', img: 'assets/V5_02_Hero_NhaPhuHo.png' },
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

  /* ---------- 9. GALLERY & LIGHTBOX ---------- */
  const GALLERY = [
    { tag: 'wall', title: 'HERO // CỔNG CHÙA ĐÊM SƯƠNG (35MM DOF)', spec: '35MM', img: 'assets/V5_01_Hero_CongChua.png' },
    { tag: 'wall', title: 'HERO // NHÀ PHÚ HỘ HOÀNG HÔN (38MM DOF)', spec: '38MM', img: 'assets/V5_02_Hero_NhaPhuHo.png' },
    { tag: 'char', title: 'SPOTLIGHT // LIÊN — OAN HỒN HAI ĐẦU', spec: '75MM', img: 'assets/V5_03_Spotlight_Nu_GiengDoi.png' },
    { tag: 'char', title: 'SPOTLIGHT // MINH — THẦY THUỐC TRẺ', spec: '75MM', img: 'assets/V5_04_Spotlight_Nam_PhuHo.png' },
    { tag: 'wall', title: 'ENV // GIẾNG ĐÔI & CẦU GỖ TRONG SƯƠNG', spec: '32MM', img: 'assets/V5_05_Env_BridgeWell.png' },
    { tag: 'wall', title: 'DISCOVER // TOÀN CẢNH LÀNG BẮC BỘ', spec: 'TILT-SHIFT', img: 'assets/V5_06_Discover_TwilightMap.png' }
  ];
  const galGrid = document.getElementById('galGrid');
  function renderGallery(filter) {
    const list = filter === 'all' ? GALLERY : GALLERY.filter(g => g.tag === 'char');
    galGrid.innerHTML = list.map(g => `
      <div class="gal-card" data-img="${g.img}" data-title="${g.title}">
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
  document.getElementById('closeLightbox').addEventListener('click', () => document.getElementById('lightboxModal').classList.remove('open'));
  document.getElementById('lightboxModal').addEventListener('click', (e) => {
    if (e.target.id === 'lightboxModal') document.getElementById('lightboxModal').classList.remove('open');
  });

  /* ---------- 10. AMBIENT HORROR WIND / DRONE (WEB AUDIO API, MUTED DEFAULT) ---------- */
  let audioCtx = null, gainNode = null, bgmOn = false;
  document.getElementById('bgmToggle').addEventListener('click', function () {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const filt = audioCtx.createBiquadFilter();
      gainNode = audioCtx.createGain();
      osc1.type = 'sine'; osc1.frequency.value = 65.41; // C2 low eerie hum
      osc2.type = 'triangle'; osc2.frequency.value = 98.0; // G2 fifth
      filt.type = 'lowpass'; filt.frequency.value = 210;
      gainNode.gain.value = 0.0;
      osc1.connect(filt); osc2.connect(filt); filt.connect(gainNode); gainNode.connect(audioCtx.destination);
      osc1.start(); osc2.start();
    }
    bgmOn = !bgmOn;
    if (audioCtx.state === 'suspended') audioCtx.resume();
    gainNode.gain.setTargetAtTime(bgmOn ? 0.06 : 0.0, audioCtx.currentTime, 0.35);
    this.classList.toggle('muted', !bgmOn);
  });
})();
