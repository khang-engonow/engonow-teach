/* Engonow Teach — các trang: trang chủ, thư viện, bộ đề của tôi, soạn bộ đề, chơi, vòng quay, giới thiệu, dữ liệu. */
(function () {
  'use strict';
  var EOT = window.EOT, esc = EOT.esc, rich = EOT.rich, $ = EOT.$, $$ = EOT.$$, GAMES = EOT.GAMES, SUBJECTS = EOT.SUBJECTS;
  var LIB = window.EOT_LIBRARY || [], TRACKS = window.EOT_TRACKS || [];
  var ROUTES = ['home', 'library', 'mysets', 'editor', 'play', 'wheel', 'arena', 'discuss', 'join', 'about', 'privacy', 'study', 'exam', 'assign', 'path', 'ai'];
  var state = { route: '', playSet: null, liveSet: null, studySet: null, examSet: null, assignSet: null, back: 'library', joinPin: '', session: null, from: '', filter: { subject: 'all', grade: 'all', game: 'all', track: 'all', q: '', sort: 'path', ptrack: 'col' }, edit: null, demo: null, shown: { lib: 12, pick: 12 } };   /* shown: số thẻ bộ đề đang hiện ở Thư viện và ở trang chọn bộ đề của Đấu trường */
  var view;

  function toast(msg, kind) {
    var el = $('#toast'); if (!el) return;
    el.textContent = msg; el.className = 'toast show' + (kind ? ' ' + kind : '');
    clearTimeout(toast.t); toast.t = setTimeout(function () { el.className = 'toast'; }, 4200);
  }
  function go(route) { if (location.hash.replace('#', '') === route) render(); else location.hash = route; }
  function findSet(id) { return LIB.filter(function (s) { return s.id === id; })[0] || EOT.Mine.get(id); }
  function playSet(set) { state.playSet = set; go('play'); }
  function backFrom(set) { return set && set.source === 'library' ? (state.from === 'path' ? 'path' : 'library') : 'mysets'; }
  function openStudy(set) { state.studySet = set; state.back = backFrom(set); go('study'); }
  function openExam(set) { state.examSet = set; state.examFixed = null; state.back = backFrom(set); go('exam'); }
  /* link giao cho học sinh: bộ trong thư viện dùng mã ngắn; bộ tự soạn mang cả nội dung trong link (chỉ trên teach.engonow.com) */
  function linkFor(kind, s, fx) {
    var web = EOT.CONFIG.env === 'web', base = String(web ? EOT.CONFIG.siteUrl : EOT.CONFIG.joinBase);
    if (kind === 'test') kind = 'test-' + fx.limit + '-' + fx.count;   /* bài test tính giờ: #test-<phút>-<số câu, 0 là tất cả>-<mã bộ> */
    if (s.source === 'library') return base + '#' + kind + '-' + s.id;
    return web ? base + '#' + kind + '.' + EOT.encodeSet(s).slice(5) : '';
  }
  function qrFor(text) { try { if (!text || typeof window.qrcode !== 'function') return ''; var q = window.qrcode(0, 'L'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return ''; } }
  function trackOf(s) { return s.track || 'gdpt'; }
  function trackShort(id) { var t = TRACKS.filter(function (x) { return x.id === id; })[0]; return t ? t.short : ''; }
  function codeOf(s) { return s.no || ''; }
  function metaLine(s) {
    var tr = trackOf(s);
    return esc(SUBJECTS[s.subject]) + ' · ' + (tr !== 'gdpt' && trackShort(tr) ? esc(trackShort(tr)) : 'Lớp ' + esc(s.grade)) + (s.strand ? ' · ' + esc(s.strand) : '');
  }
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); }
  var HAY = {};
  function hay(s) { return HAY[s.id] || (HAY[s.id] = norm([codeOf(s), s.title, s.strand, trackShort(trackOf(s)), SUBJECTS[s.subject], 'lop ' + s.grade, GAMES[s.game].vi, JSON.stringify(s.data)].join(' '))); }
  function libList() {
    var f = state.filter, words = norm(f.q || '').split(/\s+/).filter(Boolean);
    var list = LIB.filter(function (s) {
      return (f.track === 'all' || trackOf(s) === f.track) && (f.subject === 'all' || s.subject === f.subject) &&
        (f.grade === 'all' || (trackOf(s) === 'gdpt' && String(s.grade) === String(f.grade))) && (f.game === 'all' || s.game === f.game) &&
        words.every(function (w) { return hay(s).indexOf(w) >= 0; });
    });
    if (f.sort === 'az') list = list.slice().sort(function (a, b) { return EOT.plain(a.title).localeCompare(EOT.plain(b.title), 'vi'); });
    else if (f.sort === 'size') list = list.slice().sort(function (a, b) { return EOT.toCards(b).length - EOT.toCards(a).length; });
    else if (f.sort === 'game') list = list.slice().sort(function (a, b) { return GAMES[a.game].vi.localeCompare(GAMES[b.game].vi, 'vi'); });
    return list;
  }
  function paintLib() {
    var box = $('#lib-list'), cnt = $('#lib-count'); if (!box) return;
    var list = libList(), q = (state.filter.q || '').trim();
    var n = Math.min(list.length, state.shown.lib);
    if (cnt) cnt.textContent = (q ? 'Có ' + list.length + ' trong ' + LIB.length + ' bộ đề có "' + q + '"' : (list.length === LIB.length ? 'Thư viện có ' + LIB.length + ' bộ đề' : 'Có ' + list.length + ' trong ' + LIB.length + ' bộ đề khớp bộ lọc')) + (n < list.length ? ', đang hiện ' + n + '.' : '.');
    box.innerHTML = list.length ? '<div class="sets">' + list.slice(0, n).map(function (s) { return setCard(s, false); }).join('') + '</div>' + moreRow('lib', n, list.length)
      : '<p class="empty">Chưa có bộ đề nào khớp. Thầy cô thử từ khác, đổi bộ lọc, hoặc <a href="#editor">tự soạn một bộ</a>.</p>';
  }
  function actBtns(s) {
    function b(act, label, cls) { return '<button type="button" class="btn ' + cls + ' btn-sm" data-act="' + act + '" data-id="' + esc(s.id) + '">' + label + '</button>'; }
    return b('play', 'Chơi', 'btn-primary') + (s.nocopy ? '' : b('study', 'Thẻ ghi nhớ', 'btn-line')) + (EOT.canArena(s) ? b('exam', 'Kiểm tra', 'btn-line') + b('arena', 'Đấu trường', 'btn-line') : '') + b('assign', 'Giao bài', 'btn-quiet');
  }
  function unitKey(t, u) { return t.id + ':' + u.no; }
  function newStrip() {
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return '<section class="wrap newstrip"><div class="newstrip-in"><video class="nova-clip" src="assets/nova/nova-hello.mp4" poster="assets/nova/nova-hello.jpg" width="112" height="112" muted loop playsinline preload="metadata" ' + (still ? 'controls' : 'autoplay') + ' aria-label="NOVA vẫy chào rồi nhảy mừng"></video><span class="tag">Mới</span><p><strong>Từ vựng và Ngữ pháp THPT.</strong> 24 chuyên đề, câu nào cũng có giải thích.</p><a class="btn btn-primary btn-sm" href="#path">Mở Lộ trình</a></div></section>';
  }
  function viewPath() {
    var f = state.filter, t = TRACKS.filter(function (x) { return x.id === f.ptrack; })[0] || TRACKS[0];
    if (!t) return '<section class="wrap page"><p class="eyebrow">Lộ trình</p><h1>Lộ trình</h1><p class="empty">Chưa có lộ trình nào.</p></section>';
    var done = EOT.sget('eot.path.v1', {}) || {}, nDone = 0, next = -1;
    t.units.forEach(function (u, i) { if (done[unitKey(t, u)]) nDone++; else if (next < 0) next = i; });
    var items = t.units.map(function (u, i) {
      var isDone = !!done[unitKey(t, u)];
      var rows = u.sets.map(function (id) {
        var s = findSet(id); if (!s) return '';
        return '<div class="unit-row"><span class="unit-set"><span class="set-no">' + esc(codeOf(s)) + '</span>' + rich(s.title) + '<small>' + esc(GAMES[s.game].vi) + ' · ' + esc(EOT.countLabel(s)) + (EOT.explainLabel(s) ? ' · ' + esc(EOT.explainLabel(s)) : '') + '</small></span>' + actBtns(s) + '</div>';
      }).join('');
      var plan = u.plan ? 'Gợi ý 15 phút: Thẻ ghi nhớ 3 phút, Chơi lật thẻ 5 phút, rồi Đấu trường hoặc Kiểm tra 7 phút.'
        : (u.review ? 'Câu hỏi trộn nhiều chủ đề nên khó hơn lúc học từng bài. Điểm thấp hơn một chút là bình thường.'
        : (u.drill ? 'Gợi ý 10 phút: bấm Kiểm tra, chọn Luyện tập để đọc giải thích sau từng câu; rồi mở Đấu trường cho cả lớp thi lại.' : ''));
      return '<li class="unit' + (isDone ? ' done' : '') + (u.review ? ' review' : '') + '">' +
        (i === next ? '<span class="unit-next" aria-hidden="true">' + EOT.nova('point') + '</span><span class="unit-next-tag" aria-hidden="true">Bài tiếp theo</span>' : '') +
        '<span class="unit-no">' + esc(u.no) + '</span><div class="unit-main"><h3 class="unit-title">' + esc(u.title) + '</h3>' + rows +
        '<div class="unit-foot"><p class="unit-plan">' + plan + '</p><button type="button" class="btn btn-line btn-sm btn-done' + (isDone ? ' on' : '') + '" data-done="' + esc(unitKey(t, u)) + '" aria-pressed="' + isDone + '">' + (isDone ? 'Đã dạy' : 'Đánh dấu đã dạy') + '</button></div></div></li>';
    }).join('');
    return '<section class="wrap page path"><p class="eyebrow">Lộ trình</p><h1>Chọn số bài, dạy ngay</h1>' +
      '<p class="lead">Mỗi lộ trình đã xếp sẵn theo thứ tự và đánh số. Thầy cô chọn bài, bấm Chơi để chiếu lên màn hình, hoặc Giao bài để học sinh tự ôn bằng điện thoại.</p>' +
      '<p class="draft-note"><span class="tag">Bản nháp</span> Nội dung do Đội ngũ học thuật Engonow tự soạn, đang chờ Bộ phận Học thuật duyệt. Bộ luyện thi viết theo định dạng đề, không phải đề chính thức.</p>' +
      '<div class="filters">' + segHTML('ptrack', 'Lộ trình', TRACKS.map(function (x) { return [x.id, x.short]; }), t.id) + '</div>' +
      '<div class="path-head"><div><h2>' + esc(t.name) + '</h2><p class="muted">' + esc(t.note) + '</p></div>' +
      '<div class="path-meter"><div class="study-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + t.units.length + '" aria-valuenow="' + nDone + '"><i style="width:' + (t.units.length ? Math.round(nDone / t.units.length * 100) : 0) + '%"></i></div><p class="muted small" id="path-count">Đã dạy ' + nDone + ' trong ' + t.units.length + ' bài. Dấu này lưu trên máy của thầy cô.</p></div></div>' +
      '<ol class="path-list">' + items + '</ol></section>';
  }

  var TEMPLATE_NAME = 'Engonow Teach - file mau.xlsx';
  function downloadTemplate() {
    var blob;
    try { var bin = atob(window.EOT_TEMPLATE_B64 || ''), bytes = new Uint8Array(bin.length), i; for (i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); if (!bytes.length) throw new Error('missing');
      blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); }
    catch (e) { toast('Chưa tải được file mẫu.', 'no'); return; }
    EOT.saveBlob(TEMPLATE_NAME, blob).then(function () { toast('Đã tải file mẫu. Điền nội dung, lưu lại, rồi bấm "Tải lên file Excel".', 'ok'); },
      function (er) { toast(er && er.code === 'declined' ? 'Thầy cô đã huỷ lưu file.' : 'Chưa tải được file mẫu ở chế độ xem này.', 'no'); });
  }
  function handleSheetUpload(file) {
    if (!file) return;
    var ed = state.edit || {};
    EOT.readSheetFile(file).then(function (sheets) {
      var r = EOT.sheetsToSets(sheets, file.name, { subject: ed.subject, grade: ed.grade });
      if (r.sets.length) {
        r.sets.forEach(function (st) { EOT.Mine.save(st); }); EOT.track('sheet_upload', { n: r.sets.length });
        toast('Đã thêm ' + r.sets.length + ' bộ đề từ file.' + (r.notes.length ? ' ' + r.notes[0] : ''), 'ok'); go('mysets'); return;
      }
      if (r.loose) {
        if (!state.edit) state.edit = { id: '', title: '', subject: 'en', grade: 6, strand: '', game: 'pairs', text: '' };
        state.edit.text = EOT.rowsToText(r.loose.rows); if (!state.edit.title) state.edit.title = String(file.name || '').replace(/\.[^.]+$/, '').slice(0, 100);
        toast('Đã đưa nội dung file vào ô Nội dung. Thầy cô chọn trò chơi, xem trước, rồi lưu.', 'ok'); go('editor'); return;
      }
      toast(r.notes[0] || 'File chưa có dòng nào đọc được. Thầy cô kiểm tra lại theo file mẫu.', 'no');
    }, function (er) { toast((er && er.message) || 'Không đọc được file.', 'no'); });
  }

  /* ───────── Trang chủ ───────── */
  var DEMO = [['recycle', 'tái chế'], ['$(a+b)^2$', '$a^2+2ab+b^2$'], ['$\\ce{NaCl}$', 'Muối ăn']];
  function demoNew(fresh) {
    var cards = []; DEMO.forEach(function (p, i) { cards.push({ pair: i, text: p[0] }); cards.push({ pair: i, text: p[1] }); });
    if (fresh) cards = EOT.shuffle(cards);
    else { cards = [cards[2], cards[0], cards[5], cards[3], cards[1], cards[4]]; cards[1].done = true; cards[4].done = true; }
    state.demo = { cards: cards, open: [], lock: false };
  }
  function demoHTML() {
    var d = state.demo, found = d.cards.filter(function (c) { return c.done; }).length / 2;
    return '<div class="demo-grid">' + d.cards.map(function (c, i) {
      return '<button type="button" class="pcard' + (c.up || c.done ? ' up' : '') + (c.done ? ' done' : '') + (EOT.plain(c.text).length > 12 ? ' long' : '') + '" data-demo="' + i + '" aria-label="Thẻ ' + (i + 1) + '"><span class="pcard-in"><span class="pcard-back">' + (i + 1) + '</span><span class="pcard-front">' + rich(c.text) + '</span></span></button>';
    }).join('') + '</div><p class="demo-note" aria-live="polite">' + (found === 3
      ? 'Đủ ba cặp. Trong lớp, mỗi cặp là 1 điểm cho đội đang lượt. <button type="button" class="link" id="demo-again">Trộn lại</button>'
      : 'Thử ngay: lật hai thẻ để tìm một cặp. Đã tìm ' + found + '/3 cặp.') + '</p>';
  }
  function demoFlip(i) {
    var d = state.demo, c = d.cards[i]; if (!c || d.lock || c.up || c.done) return;
    c.up = true; d.open.push(i); paintDemo();
    if (d.open.length < 2) return;
    d.lock = true; var a = d.cards[d.open[0]], b = d.cards[d.open[1]];
    setTimeout(function () {
      if (a.pair === b.pair) a.done = b.done = true; else a.up = b.up = false;
      d.open = []; d.lock = false; if (state.route === 'home') paintDemo(true);
    }, a.pair === b.pair ? 500 : 1300);
  }
  function paintDemo(full) {
    var box = $('#demo'); if (!box) return;
    if (full || !$('.demo-grid', box)) { box.innerHTML = demoHTML(); return; }
    $$('.pcard', box).forEach(function (el) { var c = state.demo.cards[+el.dataset.demo]; el.classList.toggle('up', !!(c.up || c.done)); el.classList.toggle('done', !!c.done); });
  }
  var GAME_ROWS = [
    ['quiz', 'Trắc nghiệm', 'Bốn lựa chọn cho mỗi câu. Chơi theo đội trên màn chiếu, hoặc mở Đấu trường cho cả lớp.', 'sc8-3'],
    ['fill', 'Điền từ', 'Gõ từ, số hoặc cả câu vào chỗ trống. Dùng cho màn chiếu, Kiểm tra và Đấu trường.', 'en8-4'],
    ['pairs', 'Lật thẻ ghép cặp', 'Ghép từ với nghĩa, công thức với tên gọi, đại lượng với đơn vị.', 'ma8-1'],
    ['board', 'Bảng câu hỏi theo đội', 'Ôn cuối chương theo chủ đề và mức điểm. Đội chọn ô, trả lời, nhận điểm.', 'sc9-2'],
    ['sort', 'Phân loại vào nhóm', 'Kim loại hay phi kim, số hữu tỉ hay số vô tỉ, to V hay V-ing.', 'sc8-1'],
    ['order', 'Sắp xếp thứ tự', 'Các bước giải phương trình, các bước cân bằng phương trình hoá học, trật tự từ trong câu.', 'ma8-2'],
    ['wheel', 'Vòng quay', 'Chọn đội đi trước, hoặc gọi một số thứ tự trong lớp.', '']
  ];
  var DEMO_STUDY = (LIB.filter(function (s) { return s.game === 'pairs'; })[0] || LIB[0] || {}).id || '', DEMO_EXAM = (LIB.filter(function (s) { return s.game === 'quiz'; })[0] || LIB.filter(EOT.canArena)[0] || {}).id || '';
  var LIVE_READY = !!(EOT.CONFIG.env === 'web' && EOT.CONFIG.relay && EOT.CONFIG.relay.url);
  /* ───────── Trang chủ ─────────
     Ít chữ, đọc bằng hình: (1) ô vào phòng cho học sinh, (2) sơ đồ lớp học: màn chiếu và ba điện thoại,
     (3) ba bước của một tiết, (4) sơ đồ "một bài, dùng ở ba nơi" kiêm lối vào mọi tính năng, (5) lộ trình có sẵn. */
  var ICON = {
    screen: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="8" width="38" height="24" rx="4"/><path d="M24 32v7M15 40h18"/><path d="M12 15h14M12 21h8" class="ic-soft"/></svg>',
    phone: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="4" width="20" height="40" rx="5"/><path d="M21 38h6"/><rect x="18" y="12" width="5" height="5" rx="1" class="ic-fill"/><rect x="25" y="12" width="5" height="5" rx="1"/><rect x="18" y="19" width="5" height="5" rx="1"/><rect x="25" y="19" width="5" height="5" rx="1"/></svg>',
    home: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 23 24 7l18 16"/><path d="M11 20v20h26V20"/><rect x="20" y="27" width="8" height="13" class="ic-fill"/></svg>',
    sheet: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="7" y="7" width="34" height="34" rx="4"/><path d="M7 18h34M7 29h34M19 7v34"/><rect x="7" y="7" width="34" height="11" class="ic-fill"/></svg>',
    book: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 12c-5-4-11-4-17-2v27c6-2 12-2 17 2 5-4 11-4 17-2V10c-6-2-12-2-17 2z"/><path d="M24 12v27"/></svg>'
  };
  function viewHome() {
    var plays = GAME_ROWS.map(function (g) {
      return g[0] === 'wheel' ? '<a class="tile" href="#wheel">' + g[1] + '</a>' : '<button type="button" class="tile" data-play="' + g[3] + '">' + g[1] + '</button>';
    }).join('');
    var tracks = TRACKS.map(function (t, i) {
      var n = t.units.reduce(function (k, u) { return k + u.sets.length; }, 0);
      return '<a class="trk k' + (i % 4) + '" href="#path" data-ptrack="' + esc(t.id) + '"><span class="trk-n">' + t.units.length + '</span><span class="trk-t">' + esc(t.short) + '</span><span class="trk-s">' + t.units.length + ' bài, ' + n + ' bộ</span></a>';
    }).join('');
    return EOT.NovaUI.welcome(DEMO_STUDY,LIB.length) +
      '<section class="wrap block"><div class="block-head"><h2>Thử nhanh trò chơi</h2><p class="muted">Chọn hoạt động để chơi với bộ đề mẫu.</p></div>' +
        '<div class="usemap" id="usemap"><div class="um-hub"><span class="um-ic">' + ICON.book + '</span><strong>Bài của thầy cô</strong><span class="muted small">từ thư viện hoặc file Excel</span></div>' +
          '<div class="um-rows">' +
            '<div class="um-row"><div class="um-where"><span class="um-ic">' + ICON.screen + '</span><div><h3>Trên màn chiếu</h3><p>Cả lớp chơi theo đội</p></div></div><div class="um-tiles">' + plays + '</div></div>' +
            '<div class="um-row"><div class="um-where"><span class="um-ic">' + ICON.phone + '</span><div><h3>Trên điện thoại</h3><p>Quét mã là vào</p></div></div><div class="um-tiles"><a class="tile" href="#arena">Đấu trường</a><a class="tile" href="#discuss">Thảo luận</a></div></div>' +
            '<div class="um-row"><div class="um-where"><span class="um-ic">' + ICON.home + '</span><div><h3>Ở nhà</h3><p>Giao link để tự ôn</p></div></div><div class="um-tiles"><button type="button" class="tile" data-study="' + esc(DEMO_STUDY) + '">Thẻ ghi nhớ</button><button type="button" class="tile" data-exam="' + esc(DEMO_EXAM) + '">Bài kiểm tra</button></div></div>' +
          '</div></div></section>' +
      '<section class="wrap block"><div class="block-head"><h2>Bài có sẵn, đánh số theo lộ trình</h2><p class="muted">Chọn lộ trình, chọn số bài, bấm Chơi.</p></div><div class="trks">' + tracks + '</div></section>' +
      '<section class="wrap block"><div class="xl"><span class="um-ic">' + ICON.sheet + '</span><div class="xl-t"><h2>Bài đã có trong Excel?</h2><p>Tải file mẫu, điền vào, tải lên. Mỗi trang tính thành một bộ đề.</p></div>' +
        '<div class="row"><button type="button" class="btn btn-line" data-template="1">Tải file mẫu</button><a class="btn btn-primary" href="#editor" data-new="1">Mở trang soạn</a></div></div></section>' +
      newStrip() +
      '<section class="wrap block"><form class="signup" id="signup" novalidate><div><h2>Nhận bộ đề mới qua email</h2><p class="muted">Không bắt buộc. Thầy cô vẫn dùng đủ mọi trò chơi khi không để lại email.</p></div>' +
        '<div class="signup-fields"><div class="field"><label class="label" for="su-email">Email của thầy cô</label><input class="input" type="email" id="su-email" autocomplete="email" placeholder="ten@truong.edu.vn"></div>' +
        '<div class="field"><label class="label" for="su-subject">Môn dạy</label><select class="input" id="su-subject"><option value="en">Tiếng Anh</option><option value="math">Toán</option><option value="sci">Khoa học tự nhiên</option></select></div>' +
        '<label class="check"><input type="checkbox" id="su-ok"><span>Tôi đồng ý để Engonow gửi email khi có bộ đề mới. Tôi có thể huỷ nhận bất cứ lúc nào. <a href="#privacy">Dữ liệu được dùng thế nào</a></span></label>' +
        '<div class="row"><button type="submit" class="btn btn-primary">Đăng ký nhận bộ đề</button></div><p class="form-msg" id="su-msg" aria-live="polite"></p></div></form></section>';
  }
  function bindHome() {
    view.onclick = function (e) {
      var t = e.target.closest('[data-demo],[data-play],[data-subject],[data-new],[data-template],[data-study],[data-exam],[data-ptrack],#demo-again'); if (!t) return;
      if (t.dataset.ptrack) { state.filter.ptrack = t.dataset.ptrack; return; }
      if (t.dataset.template) { downloadTemplate(); return; }
      if (t.dataset.study || t.dataset.exam) { var ss = findSet(t.dataset.study || t.dataset.exam); if (ss) { if (t.dataset.study) openStudy(ss); else openExam(ss); state.back = 'home'; } return; }
      if (t.dataset.demo !== undefined) demoFlip(+t.dataset.demo);
      else if (t.id === 'demo-again') { demoNew(true); paintDemo(true); }
      else if (t.dataset.play) { var s = findSet(t.dataset.play); if (s) playSet(s); }
      else if (t.dataset.subject) { state.filter = { subject: t.dataset.subject, grade: 'all', game: 'all' }; }
      else if (t.dataset.new) { state.edit = null; }
    };
    /* sơ đồ "một bài, ba nơi" vẽ dần một lần khi cuộn tới */
    var um = $('#usemap');
    if (um) { if (!('IntersectionObserver' in window)) um.classList.add('in'); else { var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { um.classList.add('in'); io.disconnect(); } }, { threshold: .25 }); io.observe(um); } }
    var hj = $('#home-join'); if (hj) hj.onsubmit = function (e) {
      e.preventDefault(); var v = ($('#hj-pin').value || '').replace(/\D/g, '');
      if (v.length !== 6) { $('#hj-msg').textContent = 'Mã phòng gồm 6 chữ số, hiện trên màn chiếu của thầy cô.'; $('#hj-pin').focus(); return; }
      if ($('#nu-channel').value === 'studio') {
        location.assign(EOT.NovaUI.url(true)+'?join='+v+'&enter=1');
      } else location.hash = 'join-' + v;
    };
    var f = $('#signup');
    if(f && !EOT.CONFIG.leadEndpoint){f.parentElement.remove();return;}
    if (f) f.onsubmit = function (e) {
      e.preventDefault();
      var email = $('#su-email').value.trim(), ok = $('#su-ok').checked, msg = $('#su-msg');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = 'Email chưa đúng dạng. Ví dụ: ten@truong.edu.vn.'; msg.className = 'form-msg no'; $('#su-email').focus(); return; }
      if (!ok) { msg.textContent = 'Hãy đánh dấu vào ô đồng ý để Engonow được gửi email cho thầy cô.'; msg.className = 'form-msg no'; return; }
      if (EOT.CONFIG.env === 'web' && EOT.CONFIG.leadEndpoint) {
        fetch(EOT.CONFIG.leadEndpoint, { method: 'POST', mode: 'no-cors', body: JSON.stringify({ email: email, subject: $('#su-subject').value, consent: true, at: new Date().toISOString() }) })
          .then(function () { msg.textContent = 'Đã ghi nhận. Engonow sẽ gửi email khi có bộ đề mới.'; msg.className = 'form-msg ok'; f.reset(); })
          .catch(function () { msg.textContent = 'Chưa gửi được. Thầy cô thử lại sau ít phút.'; msg.className = 'form-msg no'; });
      } else { msg.textContent = 'Bản xem thử chưa gửi dữ liệu đi đâu. Khi trang chạy chính thức, email được lưu vào danh sách do bộ phận Marketing của Engonow quản lý.'; msg.className = 'form-msg'; }
    };
  }

  /* ───────── Thư viện ───────── */
  var GAME_ORDER = ['quiz', 'fill', 'pairs', 'board', 'sort', 'order'];   /* thứ tự trong các nút thả xuống */
  function segHTML(name, label, opts, cur) {
    return '<div class="field"><span class="label" id="lb-f-' + name + '">' + label + '</span><div class="seg" role="group" aria-labelledby="lb-f-' + name + '">' + opts.map(function (o) {
      return '<button type="button" class="seg-b' + (String(cur) === String(o[0]) ? ' on' : '') + '" data-filter="' + name + '" data-val="' + o[0] + '" aria-pressed="' + (String(cur) === String(o[0])) + '">' + o[1] + '</button>'; }).join('') + '</div></div>';
  }
  /* hiện 12 bộ mỗi lần (09/12/2026): trang 122 thẻ dài khoảng 50 màn hình điện thoại */
  /* đổi bộ lọc hay từ tìm thì về lại 12 bộ đầu; đã bấm "Hiện tất cả" thì giữ nguyên lựa chọn đó trong lần mở trang này */
  function resetShown() { if (state.shown.lib < 1e4) state.shown.lib = 12; }
  function moreRow(key, n, total) {
    if (n >= total) return '';
    return '<div class="more-row"><button type="button" class="btn btn-line" data-more="' + key + '">Xem thêm ' + Math.min(12, total - n) + ' bộ</button>' +
      '<button type="button" class="btn btn-quiet" data-more="' + key + '" data-all="1" id="' + key + '-all">Hiện tất cả ' + total + ' bộ</button><span class="muted small">Đang hiện ' + n + '/' + total + '</span></div>';
  }
  /* thẻ bộ đề (09/12/2026): một nút chính, các cách dùng còn lại nằm trong nút thả xuống "Thêm".
     lead = 'arena' ở trang chọn bộ đề của Đấu trường: nút chính là "Mở đấu trường". */
  function setCard(s, mine, lead) {
    var id = esc(s.id), arena = EOT.canArena(s), top = lead === 'arena' && arena ? ['arena', 'Mở đấu trường'] : ['play', 'Chơi'];
    function it(act, name, note, cls) { return '<button type="button" class="dd-opt' + (cls ? ' ' + cls : '') + '" data-act="' + act + '" data-id="' + id + '"><strong>' + name + '</strong>' + (note ? '<small>' + note + '</small>' : '') + '</button>'; }
    var items = (top[0] === 'arena' ? it('play', 'Chơi trên màn chiếu', 'Cả lớp chơi theo đội') : (arena ? it('arena', 'Đấu trường', 'Học sinh trả lời bằng điện thoại') : '')) +
      (s.nocopy ? '' : it('study', 'Thẻ ghi nhớ', 'Lật thẻ, tự ôn')) + (arena ? it('exam', 'Kiểm tra', 'Bài tự làm, có chấm điểm') : '') + it('assign', 'Giao bài', 'Link và mã QR cho học sinh') +
      (mine ? it('edit', 'Sửa') + it('code', 'Sao chép mã', 'Gửi cho đồng nghiệp') + (EOT.CONFIG.env === 'web' ? it('link', 'Sao chép link') : '') + it('file', 'Xuất file') + it('del', 'Xoá', '', 'dd-stay dd-danger')
        : (s.nocopy ? '' : it('copy', 'Sao chép để sửa', 'Thành bộ đề của thầy cô')));
    return '<article class="set" data-subject-tone="' + esc(s.subject) + '"><p class="set-game">' + (codeOf(s) ? '<span class="set-no">' + esc(codeOf(s)) + '</span>' : '') + esc(GAMES[s.game].vi) + '</p><h3 class="set-title">' + rich(s.title) + '</h3><p class="muted small">' + metaLine(s) + '</p><p class="muted small">' + esc(EOT.countLabel(s)) + '</p>' + (EOT.explainLabel(s) ? '<p class="muted small set-ex">' + esc(EOT.explainLabel(s)) + '</p>' : '') +
      '<div class="set-actions"><button type="button" class="btn btn-primary" data-act="' + top[0] + '" data-id="' + id + '">' + top[1] + '</button>' +
      '<details class="dd set-dd"><summary class="dd-btn" aria-label="Thêm cách dùng bộ đề ' + esc(EOT.plain(s.title)) + '">Thêm</summary><div class="dd-menu" role="group" aria-label="Cách dùng khác">' + items + '</div></details></div></article>';
  }
  function viewLibrary() {
    var f = state.filter;
    return '<section class="wrap page"><p class="eyebrow">Thư viện</p><h1>Thư viện bộ đề</h1>' +
      '<p class="lead">' + LIB.length + ' bộ đề, đánh số theo bốn lộ trình: lớp 6 đến 9 theo Chương trình giáo dục phổ thông 2018, collocation B2 theo 20 chủ đề, bộ luyện theo định dạng đề tốt nghiệp THPT và phần Tiếng Anh của V-ACT. Thầy cô gõ từ cần tìm, hoặc mở <a href="#path">Lộ trình</a> để dạy theo thứ tự.</p>' +
      '<p class="draft-note"><span class="tag">Bản nháp</span> Các bộ đề đang chờ Bộ phận Học thuật của Engonow duyệt trước khi dùng trong lớp.</p>' +
      '<div class="lib-tools"><div class="field"><label class="label" for="lib-q">Tìm bộ đề</label><input class="input" type="search" id="lib-q" autocomplete="off" placeholder="Gõ tên bài, mã bài hoặc một từ trong bài: raise awareness, phân số, COL-04, V-ACT" value="' + esc(f.q) + '"></div>' +
      '<div class="field"><label class="label" for="lib-sort">Sắp xếp</label><select class="input" id="lib-sort">' + [['path', 'Theo số thứ tự lộ trình'], ['az', 'Tên bài A đến Z'], ['size', 'Nhiều câu nhất trước'], ['game', 'Theo trò chơi']].map(function (o) { return '<option value="' + o[0] + '"' + (f.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div></div>' +
      '<div class="filters">' + segHTML('track', 'Lộ trình', [['all', 'Tất cả']].concat(TRACKS.map(function (x) { return [x.id, x.short]; })), f.track) +
        segHTML('subject', 'Môn', [['all', 'Tất cả'], ['en', 'Tiếng Anh'], ['math', 'Toán'], ['sci', 'KHTN']], f.subject) +
        (f.track === 'all' || f.track === 'gdpt' ? segHTML('grade', 'Lớp', [['all', 'Tất cả'], [6, '6'], [7, '7'], [8, '8'], [9, '9']], f.grade) : '') +
        EOT.ddHTML('f-game', 'Trò chơi', [['all', 'Tất cả', 'Mọi loại bộ đề']].concat(GAME_ORDER.map(function (k) { return [k, GAMES[k].vi, GAMES[k].short]; })), f.game, function (v) { return 'data-filter="game" data-val="' + v + '"'; }) + '</div>' +
      '<p class="muted small" id="lib-count" aria-live="polite"></p><div id="lib-list"></div>' +
      '</section>';
  }

  /* ───────── Bộ đề của tôi ───────── */
  function viewMine() {
    var list = EOT.Mine.all();
    return '<section class="wrap page"><p class="eyebrow">Bộ đề của tôi</p><h1>Bộ đề thầy cô đã soạn</h1>' +
      '<p class="lead">Các bộ đề này lưu trong trình duyệt trên máy của thầy cô. Muốn dùng trên máy khác hoặc gửi cho đồng nghiệp, hãy sao chép mã hoặc xuất file.</p>' +
      '<div class="row"><a class="btn btn-primary" href="#editor" data-new="1">Soạn bộ đề mới</a></div>' +
      (list.length ? '<div class="sets">' + list.map(function (s) { return setCard(s, true); }).join('') + '</div>' : '<p class="empty">Thầy cô chưa lưu bộ đề nào. Soạn một bộ mới, hoặc vào Thư viện và bấm "Sao chép để sửa".</p>') +
      (EOT.CONFIG.env !== 'web' ? '<p class="muted small">Link chia sẻ sẽ bật khi trang chạy trên teach.engonow.com. Ở bản xem thử, thầy cô dùng mã bộ đề.</p>' : '') +
      '<section class="cloud" id="cloud-box" aria-labelledby="cloud-h"></section>' +
      '<div class="import"><h2>Nhận bộ đề từ đồng nghiệp</h2><div class="import-grid"><div class="field"><label class="label" for="imp-code">Dán mã bộ đề (bắt đầu bằng EOT1.)</label><textarea class="input" id="imp-code" rows="3" spellcheck="false"></textarea><div class="row"><button type="button" class="btn btn-line" id="imp-go">Thêm bằng mã</button></div></div>' +
      '<div class="field"><label class="label" for="imp-file">Hoặc chọn file: bộ đề (.json) hay file Excel theo mẫu (.xlsx, .csv)</label><input class="input" type="file" id="imp-file" accept=".json,.xlsx,.csv,application/json"><div class="row"><button type="button" class="btn btn-quiet btn-sm" data-template="1">Tải file mẫu Excel</button></div></div></div></div>' +
      '</section>';
  }
  function importSet(obj) { var s = EOT.cleanSet(obj); s.id = EOT.uid(); EOT.Mine.save(s); return s; }
  function bindSets() {
    var qi = $('#lib-q'), so = $('#lib-sort');
    if (qi) { paintLib(); qi.oninput = function () { state.filter.q = qi.value; resetShown(); paintLib(); }; }
    if (so) so.onchange = function () { state.filter.sort = so.value; resetShown(); paintLib(); };
    view.onclick = function (e) {
      var b = e.target.closest('button,[data-new]'); if (!b) return;
      state.from = state.route;
      if (b.dataset && b.dataset.done) { var dn = EOT.sget('eot.path.v1', {}) || {}; if (dn[b.dataset.done]) delete dn[b.dataset.done]; else { dn[b.dataset.done] = 1; EOT.novaFx('ok', 'Xong một bài!'); } EOT.sset('eot.path.v1', dn); var y = window.scrollY; render(); window.scrollTo(0, y); return; }
      if (b.dataset && b.dataset.new) { state.edit = null; return; }
      if (b.dataset.template) { downloadTemplate(); return; }
      if (b.dataset.more) {
        /* xem thêm: giữ nguyên chỗ đang đọc, đưa con trỏ bàn phím tới thẻ mới đầu tiên */
        var mk = b.dataset.more, was = state.shown[mk], y3 = window.scrollY; state.shown[mk] = b.dataset.all ? 1e4 : was + 12;
        if (mk === 'lib') paintLib(); else render();
        window.scrollTo(0, y3); var nx = $$('#' + (mk === 'lib' ? 'lib-list' : 'pick-list') + ' .set')[was], fb = nx && $('button', nx); if (fb) { try { fb.focus({ preventScroll: true }); } catch (er0) { /* thôi */ } }
        return;
      }
      if (b.dataset.filter) { resetShown(); state.filter[b.dataset.filter] = b.dataset.val; if (b.dataset.filter === 'track' && b.dataset.val !== 'all' && b.dataset.val !== 'gdpt') state.filter.grade = 'all'; var y2 = window.scrollY; render(); window.scrollTo(0, y2); return; }
      if (b.id === 'imp-go') {
        try { var s = EOT.decodeSet($('#imp-code').value); s.id = EOT.uid(); EOT.Mine.save(s); toast('Đã thêm bộ đề "' + EOT.plain(s.title) + '".', 'ok'); render(); }
        catch (er) { toast(er.message, 'no'); }
        return;
      }
      var id = b.dataset.id, act = b.dataset.act; if (!act) return;
      var s2 = findSet(id); if (!s2) return;
      if (act === 'play') playSet(s2);
      else if (act === 'study') openStudy(s2);
      else if (act === 'exam') openExam(s2);
      else if (act === 'assign') { state.assignSet = s2; state.back = state.route === 'arena' ? 'arena' : backFrom(s2); go('assign'); }
      else if (act === 'arena') { state.liveSet = s2; go('arena'); }
      else if (act === 'copy') { state.edit = { id: '', title: s2.title, subject: s2.subject, grade: s2.grade, strand: s2.strand || '', game: s2.game, text: EOT.toText(s2.game, s2.data), bank: !!s2.data.bank }; go('editor'); }
      else if (act === 'edit') { state.edit = { id: s2.id, title: s2.title, subject: s2.subject, grade: s2.grade, strand: s2.strand || '', game: s2.game, text: EOT.toText(s2.game, s2.data), bank: !!s2.data.bank }; go('editor'); }
      else if (act === 'code') { EOT.copyText(EOT.encodeSet(s2)).then(function () { toast('Đã sao chép mã bộ đề. Gửi mã này cho đồng nghiệp để họ dán vào mục "Nhận bộ đề".', 'ok'); }, function () { toast('Trình duyệt không cho sao chép tự động. Thầy cô dùng Xuất file thay thế.', 'no'); }); }
      else if (act === 'link') { EOT.copyText(EOT.CONFIG.siteUrl + '#bo.' + EOT.encodeSet(s2).slice(5)).then(function () { toast('Đã sao chép link bộ đề.', 'ok'); }, function () { toast('Trình duyệt không cho sao chép tự động.', 'no'); }); }
      else if (act === 'file') {
        var name = 'engonow-teach-' + (EOT.plain(s2.title).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 50) || 'bo-de') + '.json';
        EOT.saveFile(name, JSON.stringify({ engonowTeach: 1, title: s2.title, subject: s2.subject, grade: s2.grade, strand: s2.strand || '', game: s2.game, data: s2.data }, null, 2))
          .then(function () { toast('Đã xuất file ' + name + '.', 'ok'); }, function (er) { toast(er && er.code === 'declined' ? 'Thầy cô đã huỷ lưu file.' : 'Chưa lưu được file ở chế độ xem này. Thầy cô dùng Sao chép mã thay thế.', 'no'); });
      }
      else if (act === 'del') {
        if (b.dataset.sure) { EOT.Mine.remove(id); toast('Đã xoá bộ đề.', 'ok'); render(); }
        else { var lab = $('strong', b) || b; b.dataset.sure = '1'; lab.textContent = 'Bấm lần nữa để xoá hẳn'; setTimeout(function () { if (document.body.contains(b)) { delete b.dataset.sure; lab.textContent = 'Xoá'; } }, 4000); }   /* đổi chữ trong nhãn, không thay phần tử: nút thả xuống cần biết lần bấm nằm trong nó */
      }
    };
    var file = $('#imp-file'); if (file) file.onchange = function () {
      var f = file.files && file.files[0]; if (!f) return;
      if (f.size > 2 * 1024 * 1024) { toast('File quá lớn so với một bộ đề.', 'no'); return; }
      /* nhận diện theo nội dung, không theo đuôi file: file bộ đề là JSON bắt đầu bằng dấu { */
      f.text().then(function (text) {
        if (!/^\s*\{/.test(text)) { handleSheetUpload(f); return; }
        try { var s = importSet(JSON.parse(text)); toast('Đã thêm bộ đề "' + EOT.plain(s.title) + '".', 'ok'); render(); }
        catch (er) { toast(er instanceof SyntaxError ? 'File không đúng định dạng bộ đề.' : er.message, 'no'); }
      }, function () { toast('Không đọc được file.', 'no'); });
    };
  }

  /* ───────── Soạn bộ đề ───────── */
  /* ───────── Soạn nháp với AI (giai đoạn 1): mẫu lệnh để thầy cô dán vào trợ lý AI đang dùng. Trang không gọi AI và không gửi gì đi ───────── */
  var AI_GAMES = ['quiz', 'fill', 'pairs', 'sort', 'order', 'board'];
  var AI_SPEC = {
    quiz: { what: 'câu trắc nghiệm', cols: 'Câu hỏi | A | B | C | D | chữ cái của đáp án đúng | Giải thích ngắn', rules: ['Mỗi câu có đúng 4 lựa chọn và chỉ một đáp án đúng.', 'Ba lựa chọn sai dựa trên lỗi học sinh hay mắc; không dùng "tất cả đều đúng" hay "không có đáp án nào".', 'Đáp án đúng rải đều ở A, B, C, D.'], ex: 'Thủ đô của Việt Nam là thành phố nào? | Hà Nội | Huế | Đà Nẵng | Cần Thơ | A | Hà Nội là thủ đô của Việt Nam.' },
    fill: { what: 'câu điền từ', cols: 'Câu có đáp án đặt trong ngoặc vuông ngay tại chỗ trống | Gợi ý | Giải thích ngắn', rules: ['Mỗi câu có từ 1 đến 3 chỗ trống; đáp án nằm trong ngoặc vuông, ví dụ [has lived].', 'Có nhiều cách viết đúng thì ngăn bằng dấu gạch chéo có khoảng trắng hai bên: [colour / color].', 'Câu đủ ngữ cảnh để chỉ có một đáp án hợp lý.'], ex: 'She [has lived] in Da Nang since 2019. | (live) | since + mốc thời gian: hiện tại hoàn thành' },
    pairs: { what: 'thẻ từ vựng', cols: 'Thuật ngữ | Nghĩa tiếng Việt | Định nghĩa tiếng Anh | Câu ví dụ tiếng Anh', rules: ['Định nghĩa viết bằng từ dễ hơn chính thuật ngữ.', 'Câu ví dụ một ý, dưới 16 từ, dùng đúng thuật ngữ.', 'Không lặp thuật ngữ.'], ex: 'recycle | tái chế | to process used materials so that they can be used again | We recycle paper and glass at school.' },
    sort: { what: 'mục để phân loại vào nhóm', cols: 'Tên nhóm | Mục thuộc nhóm đó', rules: ['Có từ 2 đến 4 nhóm, số mục mỗi nhóm gần bằng nhau.', 'Mỗi mục chỉ thuộc đúng một nhóm.'], ex: 'Kim loại | Iron (Fe)\nPhi kim | Oxygen (O)' },
    order: { what: 'lượt sắp xếp thứ tự', cols: 'Câu lệnh | Bước 1 | Bước 2 | Bước 3 | thêm bước nếu cần', rules: ['Mỗi lượt có từ 3 đến 6 bước, viết theo đúng thứ tự.', 'Chỉ có một thứ tự đúng.'], ex: 'Put the words in order. | Did | you | watch | the film | yesterday?' },
    board: { what: 'câu hỏi cho bảng câu hỏi theo đội', cols: 'Chủ đề | Điểm | Câu hỏi | Đáp án', rules: ['Chia thành 3 đến 5 chủ đề; mỗi chủ đề có các mức điểm 100, 200, 300, câu điểm cao khó hơn.', 'Đáp án ngắn, đọc to được.'], ex: 'Tam giác | 100 | Tổng ba góc của một tam giác? | $180^\\circ$' }
  };
  function aiPrompt(o) {
    var g = AI_SPEC[o.game] ? o.game : 'quiz', sp = AI_SPEC[g], n = +o.count || 10, topic = String(o.topic || '').trim() || '[chủ đề của bài]', level = String(o.level || '').trim() || '[lớp hoặc trình độ]', note = String(o.note || '').trim();
    var lines = ['Hãy đóng vai một giáo viên có kinh nghiệm. Soạn ' + n + ' ' + sp.what + ' về chủ đề "' + topic + '" cho học sinh ' + level + '.', '', 'Yêu cầu nội dung:']
      .concat(sp.rules.map(function (r) { return '- ' + r; }))
      .concat(['- Nội dung chính xác, vừa trình độ; không chép nguyên văn câu hỏi từ sách hay đề thi có bản quyền.', '- Công thức Toán và Hoá viết giữa hai dấu $ theo LaTeX, ví dụ $x^2$, $\\frac{1}{2}$, $\\ce{H2SO4}$.'])
      .concat(note ? ['- ' + note] : [])
      .concat(['', 'Định dạng trả về (bắt buộc):', '- Chỉ trả về một khối mã, không thêm lời dẫn.', '- Mỗi dòng một mục, các cột ngăn bằng dấu | theo đúng thứ tự: ' + sp.cols, '- Không có dòng tiêu đề, không đánh số thứ tự, không có dấu | ở đầu hay cuối dòng, không dùng dấu | bên trong nội dung.', '', 'Ví dụ:', sp.ex]);
    return { game: g, text: lines.join('\n'), example: sp.ex };
  }
  EOT.aiPrompt = aiPrompt;
  function viewAi() {
    var a = state.ai || (state.ai = { game: 'quiz', topic: '', level: '', count: 10, note: '' }), p = aiPrompt(a);
    function seg(id, label, attr, vals, cur, text) { return '<div class="field"><span class="label" id="' + id + '">' + label + '</span><div class="seg seg-sm seg-wrap" role="group" aria-labelledby="' + id + '">' + vals.map(function (v) { return '<button type="button" class="seg-b' + (cur === v ? ' on' : '') + '" ' + attr + '="' + v + '" aria-pressed="' + (cur === v) + '">' + text(v) + '</button>'; }).join('') + '</div></div>'; }
    return '<section class="wrap page ai-page"><p class="eyebrow">Soạn bộ đề</p><h1>Soạn nháp với AI</h1>' +
      '<p class="lead">Thầy cô lấy mẫu lệnh ở đây, dán vào trợ lý AI đang dùng, rồi dán kết quả vào trang Soạn bộ đề. Trang này không gửi gì cho AI.</p>' +
      '<ol class="ai-steps"><li><strong>Chọn loại bộ đề</strong>, điền chủ đề và lớp.</li><li><strong>Sao chép lệnh</strong>, dán vào trợ lý AI của thầy cô.</li><li><strong>Dán kết quả</strong> vào ô Nội dung ở trang Soạn bộ đề, xem trước, sửa rồi lưu.</li></ol>' +
      '<div class="ai-grid"><form class="ai-form" id="ai-form" novalidate>' +
        seg('lb-aig', 'Loại bộ đề', 'data-ai-game', AI_GAMES, a.game, function (v) { return esc(GAMES[v].vi); }) +
        '<div class="field"><label class="label" for="ai-topic">Chủ đề</label><input class="input" id="ai-topic" maxlength="120" autocomplete="off" value="' + esc(a.topic) + '" placeholder="Ví dụ: Thì hiện tại hoàn thành"></div>' +
        '<div class="field"><label class="label" for="ai-level">Lớp hoặc trình độ</label><input class="input" id="ai-level" maxlength="60" autocomplete="off" value="' + esc(a.level) + '" placeholder="Ví dụ: lớp 9, hoặc IELTS 5.5"></div>' +
        seg('lb-aic', 'Số mục', 'data-ai-count', [10, 15, 20], a.count, function (v) { return v; }) +
        '<div class="field"><label class="label" for="ai-note">Yêu cầu thêm (không bắt buộc)</label><input class="input" id="ai-note" maxlength="200" autocomplete="off" value="' + esc(a.note) + '" placeholder="Ví dụ: dùng từ vựng Unit 5, sách Global Success 9"></div></form>' +
        '<div class="ai-out"><label class="label" for="ai-prompt">Mẫu lệnh</label><textarea class="input mono" id="ai-prompt" rows="16" readonly spellcheck="false">' + esc(p.text) + '</textarea>' +
          '<div class="row"><button type="button" class="btn btn-primary" id="ai-copy">Sao chép lệnh</button><button type="button" class="btn btn-line" id="ai-open">Mở trang soạn loại này</button></div><p class="form-msg" id="ai-msg" aria-live="polite"></p></div></div>' +
      '<div class="draft-note ai-care"><h2>Trước khi dùng trên lớp</h2><ul><li>AI có thể sai. Thầy cô đọc và sửa từng câu, nhất là đáp án và giải thích.</li><li>Không dán tên hay thông tin của học sinh vào trợ lý AI.</li><li>Bộ đề thầy cô tự soạn nằm trong Bộ đề của tôi. Nội dung vào Thư viện Engonow vẫn do Academic Lead duyệt.</li></ul></div></section>';
  }
  function bindAi() {
    var a = state.ai;
    function paint() { var ta = $('#ai-prompt'); if (ta) ta.value = aiPrompt(a).text; }
    view.oninput = function (e) { var t = e.target; if (t.id === 'ai-topic') a.topic = t.value; else if (t.id === 'ai-level') a.level = t.value; else if (t.id === 'ai-note') a.note = t.value; else return; paint(); };
    view.onsubmit = function (e) { if (e.target && e.target.id === 'ai-form') e.preventDefault(); };
    view.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; var msg = $('#ai-msg');
      if (b.dataset.aiGame || b.dataset.aiCount) {
        var sel = b.dataset.aiGame ? '[data-ai-game="' + b.dataset.aiGame + '"]' : '[data-ai-count="' + b.dataset.aiCount + '"]';
        if (b.dataset.aiGame) a.game = b.dataset.aiGame; else a.count = +b.dataset.aiCount;
        view.innerHTML = viewAi(); bindAi(); var nb = view.querySelector(sel); if (nb) nb.focus();
      }
      else if (b.id === 'ai-copy') { EOT.copyText($('#ai-prompt').value).then(function () { msg.textContent = 'Đã sao chép lệnh. Thầy cô dán vào trợ lý AI.'; msg.className = 'form-msg ok'; }, function () { msg.textContent = 'Trình duyệt không cho sao chép tự động. Thầy cô bôi đen ô Mẫu lệnh rồi sao chép.'; msg.className = 'form-msg no'; $('#ai-prompt').select(); }); }
      else if (b.id === 'ai-open') {
        if (state.edit && state.edit.text) toast('Thầy cô đang có một bộ đề soạn dở. Trang soạn giữ nguyên bộ đó.', 'ok');
        else state.edit = { id: '', title: a.topic, subject: 'en', grade: 6, strand: '', game: a.game, text: '' };
        go('editor');
      }
    };
  }
  function viewEditor() {
    if (!state.edit) state.edit = { id: '', title: '', subject: 'en', grade: 6, strand: '', game: 'pairs', text: '' };
    var ed = state.edit, g = GAMES[ed.game];
    return '<section class="wrap page"><p class="eyebrow">' + (ed.id ? 'Sửa bộ đề' : 'Soạn bộ đề') + '</p><h1>' + (ed.id ? 'Sửa bộ đề' : 'Soạn bộ đề của thầy cô') + '</h1>' +
      '<div class="upload"><div class="upload-t"><h2>Tải lên từ Excel</h2><p class="muted small">Điền file mẫu, mỗi trang tính là một trò chơi. Tải lên xong, mỗi trang có nội dung thành một bộ đề trong Bộ đề của tôi.</p></div>' +
        '<div class="row"><button type="button" class="btn btn-line" data-template="1">Tải file mẫu Excel</button><label class="btn btn-primary upload-btn"><input class="sr" type="file" id="ed-file" accept=".xlsx,.csv,.tsv,.txt">Tải lên file Excel</label></div></div>' +
      '<div class="editor"><div class="editor-form">' +
        '<div class="field"><label class="label" for="ed-title">Tên bộ đề</label><input class="input" id="ed-title" maxlength="120" value="' + esc(ed.title) + '" placeholder="Ví dụ: Từ vựng Unit 5, lớp 7A"></div>' +
        '<div class="field-row"><div class="field"><label class="label" for="ed-subject">Môn</label><select class="input" id="ed-subject">' + Object.keys(SUBJECTS).map(function (k) { return '<option value="' + k + '"' + (ed.subject === k ? ' selected' : '') + '>' + SUBJECTS[k] + '</option>'; }).join('') + '</select></div>' +
        '<div class="field"><label class="label" for="ed-grade">Lớp</label><select class="input" id="ed-grade">' + [6, 7, 8, 9, 10, 11, 12].map(function (n) { return '<option value="' + n + '"' + (+ed.grade === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></div></div>' +
        EOT.ddHTML('ed-game', 'Loại bộ đề', GAME_ORDER.map(function (k) { return [k, GAMES[k].vi, GAMES[k].short]; }), ed.game, function (v) { return 'data-game="' + v + '"'; }) +
        '<div class="field"><label class="label" for="ed-text">Nội dung</label><p class="muted small" id="ed-hint">' + esc(g.hint) + ' Thầy cô sao chép các ô từ Excel hay Google Sheets rồi dán vào đây. Khi gõ tay, ngăn các cột bằng dấu |.</p>' +
          '<p class="cols">' + g.cols.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</p>' +
          '<textarea class="input mono" id="ed-text" rows="11" spellcheck="false" aria-describedby="ed-hint">' + esc(ed.text) + '</textarea>' +
          (ed.game === 'fill' ? '<label class="check"><input type="checkbox" id="ed-bank"' + (ed.bank ? ' checked' : '') + '><span>Hiện khung từ khi chơi trên màn chiếu và ở Đấu trường (các đáp án ngắn, xếp lẫn nhau)</span></label>' : '') +
          '<div class="row"><button type="button" class="btn btn-quiet btn-sm" id="ed-sample">Điền ví dụ mẫu</button><a class="btn btn-quiet btn-sm" href="#ai">Soạn nháp với AI</a><span class="muted small">Công thức viết giữa hai dấu $, ví dụ $\\frac{1}{2}$, $x^2$, $\\ce{H2SO4}$.</span></div></div>' +
        '<div class="row"><button type="button" class="btn btn-primary" id="ed-play">Lưu và chơi ngay</button><button type="button" class="btn btn-line" id="ed-save">Lưu vào bộ đề của tôi</button></div>' +
        '<p class="form-msg" id="ed-msg" aria-live="polite"></p>' +
      '</div><aside class="editor-preview" aria-label="Xem trước"><h2>Xem trước</h2><div id="ed-preview"></div></aside></div></section>';
  }
  function previewHTML(game, data) {
    /* điền từ: mỗi cách viết được chấp nhận hiện thành một ô riêng, để thầy cô thấy trang hiểu đáp án thế nào */
    if (game === 'fill') return '<table class="ptable"><tbody>' + data.items.map(function (it) { return '<tr><td class="fill-text"><div class="fill-s">' + EOT.fillHTML(it.text, function (i, ans) { return EOT.fillAlts(ans).map(function (a) { return '<span class="gap done ok' + (EOT.fillLong(ans) ? ' big' : '') + '">' + esc(a) + '</span>'; }).join('<span class="gap-or">hoặc</span>'); }) + '</div>' +
      (it.hint ? '<span class="pt-ex">Gợi ý: ' + rich(it.hint) + '</span>' : '') + (it.explain ? '<span class="pt-ex">' + rich(it.explain) + '</span>' : '') + '</td></tr>'; }).join('') + '</tbody></table>';
    if (game === 'quiz') return '<table class="ptable"><tbody>' + data.questions.map(function (q) { return '<tr><td>' + rich(q.q) + '</td><td>' + q.options.map(function (o, i) { return (i === q.answer ? '<strong class="ok-t">' : '<span>') + 'ABCD'.charAt(i) + '. ' + rich(o) + (i === q.answer ? '</strong>' : '</span>'); }).join('<br>') + (q.explain ? '<span class="pt-ex">' + rich(q.explain) + '</span>' : '') + '</td></tr>'; }).join('') + '</tbody></table>';
    if (game === 'pairs') { var more = data.pairs.some(function (p) { return p[2] || p[3]; });
      return '<table class="ptable"><tbody>' + data.pairs.map(function (p) { return '<tr><td>' + rich(p[0]) + '</td><td>' + rich(p[1]) + '</td>' + (more ? '<td class="pt-more">' + (p[2] ? rich(p[2]) : '') + (p[3] ? '<em>' + rich(p[3]) + '</em>' : '') + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table>'; }
    if (game === 'board') return data.categories.map(function (c) { return '<h3 class="pv-h">' + rich(c.name) + '</h3><table class="ptable"><tbody>' + c.questions.map(function (q) { return '<tr><td class="num">' + q.points + '</td><td>' + rich(q.q) + '</td><td>' + rich(q.a) + '</td></tr>'; }).join('') + '</tbody></table>'; }).join('');
    if (game === 'sort') return data.groups.map(function (g) { return '<h3 class="pv-h">' + rich(g.name) + '</h3><p class="pills">' + g.items.map(function (x) { return '<span class="pill">' + rich(x) + '</span>'; }).join('') + '</p>'; }).join('');
    return data.rounds.map(function (r) { return '<h3 class="pv-h">' + rich(r.prompt) + '</h3><ol class="pv-steps">' + r.steps.map(function (s) { return '<li>' + rich(s) + '</li>'; }).join('') + '</ol>'; }).join('');
  }
  function paintPreview() {
    var ed = state.edit, box = $('#ed-preview'); if (!box || !ed) return;
    if (!ed.text.trim()) { box.innerHTML = '<p class="muted">Dán nội dung vào ô bên trái để xem trước ở đây.</p>'; return; }
    var r = EOT.parseText(ed.game, ed.text), html = '';
    if (r.error) html += '<p class="form-msg no">' + esc(r.error) + '</p>';
    if (r.skipped.length) html += '<ul class="skipped">' + r.skipped.slice(0, 6).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + (r.skipped.length > 6 ? '<li>và ' + (r.skipped.length - 6) + ' dòng khác</li>' : '') + '</ul>';
    if (r.data) html += '<p class="muted small">' + esc(EOT.countLabel({ game: ed.game, data: r.data })) + (EOT.explainLabel({ game: ed.game, data: r.data }) ? ' · <span id="ed-explain">' + esc(EOT.explainLabel({ game: ed.game, data: r.data })) + '</span>' : '') + '</p>' + previewHTML(ed.game, r.data);
    box.innerHTML = html;
  }
  function bindEditor() {
    var ed = state.edit; paintPreview();
    view.onchange = function (e) { if (e.target.id === 'ed-file') handleSheetUpload(e.target.files && e.target.files[0]); else if (e.target.id === 'ed-bank') ed.bank = e.target.checked; };
    view.oninput = function (e) {
      var t = e.target;
      if (t.id === 'ed-title') ed.title = t.value; else if (t.id === 'ed-subject') ed.subject = t.value; else if (t.id === 'ed-grade') ed.grade = +t.value;
      else if (t.id === 'ed-text') { ed.text = t.value; clearTimeout(bindEditor.t); bindEditor.t = setTimeout(paintPreview, 180); }
    };
    view.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.template) { downloadTemplate(); return; }
      if (b.dataset.game) { ed.game = b.dataset.game; render(); return; }
      if (b.id === 'ed-sample') { ed.text = GAMES[ed.game].sample; $('#ed-text').value = ed.text; paintPreview(); return; }
      if (b.id === 'ed-save' || b.id === 'ed-play') {
        var msg = $('#ed-msg');
        if (!ed.title.trim()) { msg.textContent = 'Bộ đề chưa có tên.'; msg.className = 'form-msg no'; $('#ed-title').focus(); return; }
        var r = EOT.parseText(ed.game, ed.text);
        if (!r.data) { msg.textContent = r.error || 'Nội dung chưa đọc được.'; msg.className = 'form-msg no'; $('#ed-text').focus(); return; }
        var set;
        if (ed.game === 'fill' && ed.bank) r.data.bank = true;
        try { set = EOT.cleanSet({ id: ed.id || EOT.uid(), title: ed.title, subject: ed.subject, grade: ed.grade, strand: ed.strand, game: ed.game, data: r.data }); }
        catch (er) { msg.textContent = er.message; msg.className = 'form-msg no'; return; }
        var kept = EOT.Mine.save(set); ed.id = set.id;
        EOT.track('set_saved', { g: set.game });
        if (b.id === 'ed-play') { playSet(set); return; }
        msg.textContent = kept ? 'Đã lưu vào Bộ đề của tôi.' : 'Trình duyệt này không cho lưu lâu dài. Bộ đề chỉ giữ được đến khi đóng trang; thầy cô hãy sao chép mã để giữ.'; msg.className = 'form-msg ' + (kept ? 'ok' : 'no');
      }
    };
  }

  /* ───────── Chọn bộ đề cho Đấu trường ───────── */
  function viewArenaPick() {
    var mine = EOT.Mine.all().filter(EOT.canArena), lib = LIB.filter(EOT.canArena);
    return '<section class="wrap page"><div class="pick-head"><div><p class="eyebrow">Đấu trường</p><h1>Chọn bộ đề để mở đấu trường</h1>' +
      '<p class="lead">Dùng được bộ Trắc nghiệm, Điền từ, Lật thẻ và Phân loại. Học sinh quét mã QR trên màn chiếu và trả lời bằng điện thoại.</p></div><div class="pick-nova">' + EOT.nova('cheer') + '</div></div>' +
      (mine.length ? '<h2>Bộ đề của tôi</h2><div class="sets">' + mine.map(function (s) { return setCard(s, false, 'arena'); }).join('') + '</div>' : '') +
      '<h2>Thư viện</h2><div id="pick-list"><div class="sets">' + lib.slice(0, state.shown.pick).map(function (s) { return setCard(s, false, 'arena'); }).join('') + '</div>' + moreRow('pick', Math.min(lib.length, state.shown.pick), lib.length) + '</div></section>';
  }

  /* ───────── Giao bài cho học sinh: link và mã QR, không cần tài khoản ───────── */
  function assignTestCard(s) {
    var tt = state.assignTest || (state.assignTest = { limit: 15, count: 10 }), nq = EOT.toQuiz(s, s.game === 'fill' ? 'fill' : 'quiz').length;
    var counts = [5, 10, 20].filter(function (n) { return n < nq; }); if (counts.indexOf(tt.count) < 0) tt.count = 0;
    var url = linkFor('test', s, tt), qr = qrFor(url);
    function seg(id, label, attr, vals, cur, text) { return '<div class="field"><span class="label" id="' + id + '">' + label + '</span><div class="seg seg-sm seg-wrap" role="group" aria-labelledby="' + id + '">' + vals.map(function (n) { return '<button type="button" class="seg-b' + (cur === n ? ' on' : '') + '" ' + attr + '="' + n + '" aria-pressed="' + (cur === n) + '">' + text(n) + '</button>'; }).join('') + '</div></div>'; }
    return '<article class="assign-card assign-test" id="as-test"><span class="badge">Đồng hồ đếm ngược</span><h2>Bài test tính giờ</h2><p class="muted">Thầy cô đặt số phút và số câu. Học sinh bấm Bắt đầu là đồng hồ chạy; hết giờ bài tự nộp, rồi các em xem điểm và đáp án.</p>' +
      seg('lb-tm', 'Thời gian', 'data-tmin', [1, 5, 10, 15, 20, 30, 45], tt.limit, function (n) { return n === 1 ? '1 phút (thử nhanh)' : n + ' phút'; }) +
      seg('lb-tc', 'Số câu', 'data-tcount', counts.concat([0]), tt.count, function (n) { return n ? n + ' câu' : 'Tất cả (' + nq + ')'; }) +
      (url ? (qr ? '<div class="qr">' + qr + '</div>' : '<p class="muted small">Link này dài quá nên không tạo được mã QR. Thầy cô gửi link qua tin nhắn của lớp.</p>') +
          '<p class="assign-link" id="as-link-test">' + esc(url) + '</p><button type="button" class="btn btn-primary" data-copy="test">Sao chép link</button>'
        : '<p class="draft-note">Link cho bộ đề tự soạn sẽ bật khi trang chạy trên teach.engonow.com. Ở bản xem thử, thầy cô mở trực tiếp bằng nút bên dưới.</p>') +
      '<button type="button" class="btn btn-line" data-open="test">Làm thử ngay</button></article>';
  }
  function viewAssign() {
    var s = state.assignSet, web = EOT.CONFIG.env === 'web', lib = s.source === 'library';
    function card(kind, badge, title, text) {
      var url = linkFor(kind, s), qr = qrFor(url);
      return '<article class="assign-card"><span class="badge">' + badge + '</span><h2>' + title + '</h2><p class="muted">' + text + '</p>' +
        (url ? (qr ? '<div class="qr">' + qr + '</div>' : '<p class="muted small">Link này dài quá nên không tạo được mã QR. Thầy cô gửi link qua tin nhắn của lớp.</p>') +
            '<p class="assign-link" id="as-link-' + kind + '">' + esc(url) + '</p><button type="button" class="btn btn-primary" data-copy="' + kind + '">Sao chép link</button>'
          : '<p class="draft-note">Link cho bộ đề tự soạn sẽ bật khi trang chạy trên teach.engonow.com. Ở bản xem thử, thầy cô mở trực tiếp bằng nút bên dưới.</p>') +
        '<button type="button" class="btn btn-line" data-open="' + kind + '">' + (kind === 'hoc' ? 'Mở thẻ ghi nhớ' : 'Mở bài kiểm tra') + '</button></article>';
    }
    return '<section class="wrap page"><p class="eyebrow">Giao bài</p><h1>' + rich(s.title) + '</h1><p class="muted">' + metaLine(s) + ' · ' + esc(EOT.countLabel(s)) + '</p>' +
      '<p class="lead">' + (web ? 'Học sinh quét mã hoặc mở link là học được ngay trên điện thoại, không cần tài khoản.' : 'Trên teach.engonow.com, học sinh quét mã hoặc mở link là học được ngay, không cần tài khoản.') + '</p>' +
      (web || !lib ? '' : '<p class="draft-note"><span class="tag">Bản xem thử</span> Link dưới đây trỏ về bản xem thử trên claude.ai. Khi bản xem thử được chia sẻ công khai, ai có link cũng mở được thẻ ghi nhớ và bài kiểm tra; phòng Đấu trường và Thảo luận thì vẫn cần đăng nhập Claude cho tới khi trang lên teach.engonow.com.</p>') +
      '<div class="assign-grid">' + card('hoc', 'Thẻ ghi nhớ', 'Tự ôn bằng thẻ', 'Ba chế độ: Lật thẻ, Học, Gõ đáp án. Tiến độ lưu trên máy của học sinh.') +
        (EOT.canArena(s) ? card('thi', 'Bài kiểm tra', s.game === 'fill' ? 'Điền từ tự làm' : 'Trắc nghiệm tự làm', 'Học sinh làm bài, xem điểm và câu cần xem lại, rồi sao chép kết quả gửi cho thầy cô.') + assignTestCard(s) : '') +
        (EOT.canArena(s) ? '<article class="assign-card"><span class="badge">Đấu trường</span><h2>Chơi trực tiếp cả lớp</h2><p class="muted">Thầy cô mở phòng trên màn chiếu, học sinh quét mã QR của phòng. Chọn cả lớp cùng trả lời từng câu, hoặc mỗi em tự làm cả bài.</p><button type="button" class="btn btn-primary" data-open="arena">Mở đấu trường</button></article>' : '') +
      '</div><div class="row"><button type="button" class="btn btn-quiet" data-open="back">Quay lại</button></div></section>';
  }
  function bindAssign() {
    view.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; var s = state.assignSet;
      if (b.dataset.tmin || b.dataset.tcount !== undefined) {
        var tt = state.assignTest, sel = b.dataset.tmin ? '[data-tmin="' + b.dataset.tmin + '"]' : '[data-tcount="' + b.dataset.tcount + '"]';
        if (b.dataset.tmin) tt.limit = +b.dataset.tmin; else tt.count = +b.dataset.tcount;
        var box = document.getElementById('as-test'); if (box) { box.outerHTML = assignTestCard(s); var nb = view.querySelector('#as-test ' + sel); if (nb) nb.focus(); }
      }
      else if (b.dataset.open === 'test') { state.examSet = s; state.examFixed = { limit: state.assignTest.limit, count: state.assignTest.count }; state.assignBack = state.back; state.back = 'assign'; go('exam'); }
      else if (b.dataset.copy) { EOT.copyText(linkFor(b.dataset.copy, s, state.assignTest)).then(function () { toast('Đã sao chép link. Dán vào tin nhắn của lớp.', 'ok'); }, function () { toast('Trình duyệt không cho sao chép tự động. Thầy cô bôi đen link rồi sao chép.', 'no'); }); }
      else if (b.dataset.open === 'hoc') { var bk = state.back; openStudy(s); state.back = 'assign'; state.assignBack = bk; }
      else if (b.dataset.open === 'thi') { var bk2 = state.back; openExam(s); state.back = 'assign'; state.assignBack = bk2; }
      else if (b.dataset.open === 'arena') { state.liveSet = s; go('arena'); }
      else if (b.dataset.open === 'back') { go(state.assignBack || state.back || 'library'); state.assignBack = ''; }
    };
  }

  /* ───────── Trang tĩnh ───────── */
  function viewAbout() {
    return '<section class="wrap page prose"><p class="eyebrow">Giới thiệu</p><h1>Về Engonow Teach</h1>' +
      '<p class="lead">Engonow Teach là bộ trò chơi lớp học dành cho giáo viên Tiếng Anh, Toán và Khoa học tự nhiên, do Đội ngũ học thuật Engonow xây dựng.</p>' +
      '<h2>Vì sao có trang này</h2><p>Ôn bài bằng trò chơi tốn công chuẩn bị. Engonow Teach gom sáu trò chơi dùng được cho nhiều môn về một nơi, để thầy cô chỉ cần dán nội dung của mình vào. Hướng đi của Engonow là học tập để giảng dạy hiệu quả hơn.</p>' +
      '<h2>Ai đứng sau</h2><p>Engonow bắt đầu từ một câu lạc bộ năm 2016 và trở thành pháp nhân năm 2018. Nội dung thư viện do Đội ngũ học thuật Engonow biên soạn.</p>' +
      '<ul class="facts"><li><strong>Đối tác IELTS của Hội đồng Anh hơn 5 năm.</strong> Engonow được ghi nhận tại British Council IELTS Partner Gathering 2026, ngày 04/11/2026.</li>' +
      '<li><strong>Hợp tác với Hội Giảng dạy Tiếng Anh TP.HCM.</strong> Năm 2024, Engonow hợp tác với Hội để nâng cao chất lượng dạy và học tiếng Anh.</li></ul>' +
      '<h2>Bộ đề được soạn thế nào</h2><p>Bộ đề xếp theo mạch nội dung của Chương trình giáo dục phổ thông 2018 cho lớp 6 đến 9, không theo một bộ sách giáo khoa nào. Ba lộ trình còn lại gồm collocation B2 theo 20 chủ đề, bộ luyện theo định dạng đề Tiếng Anh của Kỳ thi tốt nghiệp THPT và phần Tiếng Anh của bài thi V-ACT; câu hỏi và bài đọc do Đội ngũ học thuật Engonow tự soạn theo định dạng, không chép từ đề chính thức. Mỗi bộ đi qua vòng duyệt của Bộ phận Học thuật trước khi đăng chính thức. Thầy cô thấy chỗ chưa đúng, xin báo cho chúng tôi.</p>' +
      '<p>Góp ý về bộ đề, thầy cô gửi về <a href="mailto:contact@engonow.com">contact@engonow.com</a>.</p>' +
      '<p><a href="https://engonow.com" rel="noopener">engonow.com</a></p></section>';
  }
  function viewPrivacy() {
    return '<section class="wrap page prose"><p class="eyebrow">Dữ liệu</p><h1>Trang này dùng dữ liệu thế nào</h1>' +
      '<p class="lead">Thầy cô dùng Engonow Teach không cần tài khoản. Trang không thu tên hay thông tin nhận diện nào của học sinh.</p>' +
      '<h2>Kho chung của giáo viên Engonow</h2><p>Phần này chỉ dành cho giáo viên Engonow và là phần duy nhất cần đăng nhập. Khi thầy cô đăng nhập bằng Google, máy chủ của trang (Supabase) lưu địa chỉ email Google của thầy cô và các bộ đề thầy cô đưa lên kho, để ghi ai là người đưa lên và ai được sửa, xoá. Giáo viên khác trong danh sách nhìn thấy email của người đưa bộ đề lên. Bộ đề đưa vào thùng rác được xoá hẳn sau 30 ngày. Học sinh không đăng nhập và không có dữ liệu nào ở đây. Muốn gỡ email khỏi danh sách hoặc xoá bộ đề đã đưa lên, thầy cô viết cho contact@engonow.com.</p>' +
      '<h2>Bộ đề thầy cô soạn</h2><p>Bộ đề được lưu trong trình duyệt trên máy của thầy cô. Engonow không nhận được nội dung các bộ đề này. Khi thầy cô xoá dữ liệu trình duyệt, các bộ đề cũng mất, nên hãy sao chép mã hoặc xuất file để giữ.</p>' +
      '<h2>Tên đội và danh sách trong Vòng quay</h2><p>Hai thứ này chỉ nằm trong trang đang mở. Trang không lưu và không gửi đi đâu.</p>' +
      '<h2>Đấu trường và Thảo luận</h2><p>Học sinh vào phòng bằng mã, không cần tài khoản. Mỗi em tự đặt một tên hiển thị hoặc nhận một tên ngẫu nhiên; thầy cô tắt được việc tự đặt tên. Tên chỉ hiện trong phòng đang mở và không được lưu lại. Câu trả lời và ý kiến chỉ được chuyển tới màn hình của thầy cô trong lúc phòng đang mở, qua một máy chủ chuyển tin chỉ phát tin và không lưu nội dung. Ở Thảo luận, khi thầy cô bấm hiện kết quả thì kết quả của lớp cũng hiện trên điện thoại của các em đang trong phòng; mục nào thầy cô ẩn thì điện thoại cũng ẩn. Ở Đấu trường, khi trận kết thúc và thầy cô để bật ô "xem lại", câu hỏi, đáp án và giải thích được gửi tới điện thoại của các em trong phòng; bài làm của mỗi em được ghép ngay trên máy em, không gửi thêm đi đâu. Phần xem lại nằm trong thẻ trình duyệt của em và mất khi em đóng thẻ. Máy chủ chuyển tin không lưu lại gì sau khi đóng phòng.</p>' +
      '<h2>Thẻ ghi nhớ và bài kiểm tra</h2><p>Học sinh mở bằng link hoặc mã QR, không cần tài khoản và không phải điền tên. Tiến độ thẻ và kết quả bài kiểm tra chỉ nằm trong trình duyệt của người học. Trang không gửi kết quả về Engonow hay cho thầy cô; học sinh tự sao chép kết quả để gửi khi thầy cô yêu cầu.</p>' +
      '<h2>File Excel thầy cô tải lên</h2><p>File được đọc ngay trong trình duyệt của thầy cô. Trang không gửi file đi đâu.</p>' +
      '<h2>Đếm lượt dùng</h2><p>Trang đếm số lần một mục được mở và được dùng xong: trò chơi, Vòng quay, Đấu trường, Thảo luận, thẻ ghi nhớ, bài kiểm tra, tải file Excel và lưu bộ đề. Mỗi lượt chỉ kèm loại trò chơi, số lượng (đội, câu, máy đang chơi), chế độ và kiểu câu hỏi. Số đếm không kèm tên, email, mã máy, nội dung bộ đề hay câu trả lời, và không kèm điểm của ai. Khi học sinh mở thẻ ghi nhớ hoặc bài kiểm tra, lượt mở đó cũng được đếm theo đúng cách này.</p>' +
      '<p>Số đếm được ghi vào một bảng tính Google do Engonow quản lý. Google, bên cung cấp bảng tính, nhận yêu cầu kết nối như mọi trang web khác; Engonow không nhận và không lưu địa chỉ mạng của máy gửi. Engonow dùng số đếm để biết mục nào được dùng nhiều và nên làm tiếp mục nào.</p>' +
      '<h2>Email, nếu thầy cô để lại</h2><p>Engonow chỉ lưu email khi thầy cô tự điền và đánh dấu đồng ý. Cùng với email, Engonow lưu môn thầy cô chọn, câu đồng ý và thời điểm đồng ý. Email dùng cho một việc: báo khi có bộ đề mới. Danh sách nằm trong một bảng tính Google do bộ phận Marketing của Engonow quản lý và không chuyển cho bên khác.</p>' +
      '<h2>Huỷ nhận email</h2><p>Thầy cô gửi thư tới <a href="mailto:contact@engonow.com?subject=Hu%E1%BB%B7%20nh%E1%BA%ADn%20email%20Engonow%20Teach">contact@engonow.com</a> từ địa chỉ đã đăng ký, tiêu đề "Huỷ nhận email Engonow Teach". Engonow gỡ địa chỉ khỏi danh sách và gửi thư xác nhận. Huỷ nhận email không ảnh hưởng tới việc dùng trang.</p>' +
      '<h2>Yêu cầu về dữ liệu</h2><p>Đầu mối tiếp nhận là <a href="mailto:contact@engonow.com?subject=Y%C3%AAu%20c%E1%BA%A7u%20v%E1%BB%81%20d%E1%BB%AF%20li%E1%BB%87u%20Engonow%20Teach">contact@engonow.com</a> (Công ty TNHH Đầu tư Giáo dục Quốc tế EngoNow). Thầy cô có quyền hỏi Engonow đang lưu gì về mình, yêu cầu sửa hoặc xoá, và rút lại sự đồng ý đã cho. Engonow phản hồi trong 2 ngày làm việc và hoàn tất trong thời hạn pháp luật về bảo vệ dữ liệu cá nhân quy định.</p>' +
      '<p>Trang không lưu dữ liệu nào gắn với một học sinh cụ thể, nên học sinh và phụ huynh không có gì cần yêu cầu xoá. Mọi thắc mắc về dữ liệu vẫn gửi được về cùng địa chỉ trên.</p>' +
      '<p class="muted small">Cập nhật ngày 09/12/2026.</p></section>';
  }

  /* ───────── Điều hướng ───────── */
  var VIEWS = { home: viewHome, library: viewLibrary, mysets: viewMine, editor: viewEditor, about: viewAbout, privacy: viewPrivacy, path: viewPath, ai: viewAi };
  function currentRoute() {
    var h = location.hash.replace(/^#/, '');
    if (h.indexOf('bo.') === 0 && EOT.CONFIG.env === 'web') {
      try { var s = EOT.decodeSet('EOT1.' + h.slice(3)); s.id = 'b' + EOT.hash(h.slice(3)); EOT.Mine.save(s); state.playSet = s; toast('Đã thêm bộ đề nhận qua link vào Bộ đề của tôi.', 'ok'); }
      catch (e) { toast(e.message, 'no'); history.replaceState(null, '', '#mysets'); return 'mysets'; }
      history.replaceState(null, '', '#play'); return 'play';
    }
    /* #join-<mã 6 số>.<khoá công khai của phòng>: khoá có trong mã QR và link, để điện thoại bỏ tin giả danh giáo viên */
    var jm = /^join(?:-(\d{6})(?:\.([A-Za-z0-9_-]{40,200}))?)?$/.exec(h); if (jm) { state.joinPin = jm[1] || ''; state.joinKey = jm[2] || ''; return 'join'; }
    /* link giao bài: #hoc-<mã bộ trong thư viện>, #thi-<mã>; trên web còn có #hoc.<nội dung bộ đề> và #thi.<nội dung> */
    var tm = /^test-(\d{1,3})-(\d{1,3})([-.])(.+)$/.exec(h);
    if (tm) {
      var ts = null, tl = +tm[1], tc = +tm[2];
      if (tl >= 1 && tl <= 180) {
        if (tm[3] === '-') { if (/^[A-Za-z0-9-]{2,40}$/.test(tm[4])) ts = findSet(tm[4]); }
        else if (EOT.CONFIG.env === 'web') { try { ts = EOT.decodeSet('EOT1.' + tm[4]); ts.id = 'l' + EOT.hash(tm[4]); } catch (e) { ts = null; } }
      }
      if (ts && EOT.canArena(ts)) { state.back = 'home'; state.examSet = ts; state.examFixed = { limit: tl, count: tc }; return 'exam'; }
      toast('Link này không mở được bài test. Bạn kiểm tra lại link, hoặc hỏi thầy cô.', 'no'); history.replaceState(null, '', '#library'); return 'library';
    }
    var dm = /^(hoc|thi)([-.])(.+)$/.exec(h);
    if (dm) {
      var ds = null;
      if (dm[2] === '-') { if (/^[A-Za-z0-9-]{2,40}$/.test(dm[3])) ds = findSet(dm[3]); }
      else if (EOT.CONFIG.env === 'web') { try { ds = EOT.decodeSet('EOT1.' + dm[3]); ds.id = 'l' + EOT.hash(dm[3]); } catch (e) { ds = null; } }
      if (ds && (dm[1] === 'hoc' || EOT.canArena(ds))) { state.back = 'home'; if (dm[1] === 'hoc') { state.studySet = ds; return 'study'; } state.examSet = ds; state.examFixed = null; return 'exam'; }
      toast('Link này không mở được bộ đề. Bạn kiểm tra lại link, hoặc hỏi thầy cô.', 'no'); history.replaceState(null, '', '#library'); return 'library';
    }
    return ROUTES.indexOf(h) >= 0 ? h : 'home';
  }
  function render() {
    var r = currentRoute();
    if (state.session) { state.session.destroy(); state.session = null; }
    view.onclick = view.oninput = view.onchange = null;
    state.route = r;
    document.body.classList.remove('playing');   /* màn hoạt động tự bật lại ngay trong lượt dựng này */
    document.body.dataset.route=r;
    var prevGuide=view.querySelector(':scope > .nu-guide');
    if(prevGuide)prevGuide.remove();
    $$('.nav a').forEach(function (a) { var on = a.getAttribute('href') === '#' + r; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (r === 'play') {
      if (!state.playSet) { history.replaceState(null, '', '#library'); return render(); }
      state.session = new EOT.Play(view, state.playSet, { onExit: function () { go(backFrom(state.playSet)); } });
    } else if (r === 'wheel') { new EOT.Wheel(view); }
    else if (r === 'arena') {
      if (state.liveSet) state.session = new EOT.ArenaHost(view, state.liveSet, { onExit: function () { state.liveSet = null; go('arena'); } });
      else { view.innerHTML = viewArenaPick(); bindSets(); }
    }
    else if (r === 'discuss') { state.session = new EOT.DiscussHost(view, { onExit: function () { go('home'); } }); }
    else if (r === 'study') {
      if (!state.studySet) { history.replaceState(null, '', '#library'); return render(); }
      state.session = new EOT.Study(view, state.studySet, { onExit: function () { go(state.back || 'library'); }, onExam: function (st) { var bk = state.back; openExam(st); state.back = bk; } });
    }
    else if (r === 'exam') {
      if (!state.examSet) { history.replaceState(null, '', '#library'); return render(); }
      state.session = new EOT.Exam(view, state.examSet, { fixed: state.examFixed, onExit: function () { go(state.back || 'library'); }, onStudy: function (st) { var bk = state.back; openStudy(st); state.back = bk; } });
    }
    else if (r === 'assign') {
      if (!state.assignSet) { history.replaceState(null, '', '#library'); return render(); }
      view.innerHTML = viewAssign(); bindAssign();
    }
    else if (r === 'join') { state.session = new EOT.LivePlayer(view, state.joinPin, state.joinKey); }
    else {
      view.innerHTML = VIEWS[r]();
      if (r === 'home') bindHome(); else if (r === 'library' || r === 'mysets' || r === 'path') bindSets(); else if (r === 'editor') bindEditor(); else if (r === 'ai') bindAi();
      if (r === 'mysets' && EOT.Cloud) EOT.Cloud.mount($('#cloud-box'), { toast: toast, localChanged: function () { var y = window.scrollY; render(); window.scrollTo(0, y); } });
    }
    EOT.NovaUI.companion(r);
    document.title = ({ home: 'Engonow Teach', library: 'Thư viện bộ đề', mysets: 'Bộ đề của tôi', editor: 'Soạn bộ đề', ai: 'Soạn nháp với AI', play: 'Đang chơi', wheel: 'Vòng quay', arena: 'Đấu trường', discuss: 'Thảo luận', join: 'Vào phòng', about: 'Giới thiệu', privacy: 'Dữ liệu', study: 'Thẻ ghi nhớ', exam: 'Bài kiểm tra', assign: 'Giao bài', path: 'Lộ trình' }[r]) + (r === 'home' ? '' : ' · Engonow Teach');
    window.scrollTo(0, 0);
  }
  function boot() {
    view = $('#view');
    var bar = $('#review-bar'); if (bar) bar.hidden = EOT.CONFIG.mode !== 'review';
    window.addEventListener('hashchange', render);
    /* điện thoại: thanh điều hướng gom vào nút Menu; chọn xong một mục thì tự đóng */
    var nt = $('#nav-toggle'), hd = $('.site-head');
    function navOpen(on) { if (!nt || !hd) return; hd.classList.toggle('nav-open', on); nt.setAttribute('aria-expanded', String(on)); nt.textContent = on ? 'Đóng' : 'Menu'; }
    if (nt) {
      nt.addEventListener('click', function () { navOpen(!hd.classList.contains('nav-open')); });
      $('#nav').addEventListener('click', function (e) { if (e.target.closest('a')) navOpen(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && hd.classList.contains('nav-open')) { navOpen(false); nt.focus(); } });
    }
    document.addEventListener('click', function (e) { var a = e.target.closest('a[data-new]'); if (!a) return; state.edit = null; if (state.route === 'editor') { e.preventDefault(); render(); } });
    render();
    EOT.track('visit', {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  EOT.app = { go: go, playSet: playSet, openStudy: openStudy, openExam: openExam, state: state, render: render };
  EOT.toast = toast;
})();
