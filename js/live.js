/* Engonow Teach — chơi trực tiếp: Đấu trường (trắc nghiệm, học sinh quét mã QR) và Thảo luận (bình chọn, câu hỏi mở).
   Hai phía chỉ trao đổi "trạng thái hiện tại": giáo viên phát trạng thái phòng, mỗi người chơi phát trạng thái của mình.
   Cách này chịu được mất gói tin và dùng chung cho mọi đường truyền (cùng máy, phòng claude.ai, máy chủ chuyển tin). */
(function () {
  'use strict';
  var EOT = window.EOT, esc = EOT.esc, rich = EOT.rich, $ = EOT.$, $$ = EOT.$$;
  var SHAPES = ['◆', '●', '▲', '■'], LET = ['A', 'B', 'C', 'D'], MAX_PLAYERS = 60;
  var L = {
    vi: { q: 'Câu', of: '/', answered: 'đã trả lời', scan: 'Quét mã để vào', orOpen: 'hoặc mở', enter: 'rồi nhập mã', code: 'Mã phòng', players: 'người chơi', waiting: 'Chờ thầy cô bắt đầu',
      youAre: 'Bạn là', pick: 'Chọn đáp án', picked: 'Đã chọn', waitAll: 'Chờ cả lớp trả lời', right: 'Chính xác', wrong: 'Chưa đúng', answer: 'Đáp án', score: 'Điểm', rank: 'Hạng',
      board: 'Bảng xếp hạng', final: 'Kết quả chung cuộc', timeUp: 'Hết giờ', noAnswer: 'Bạn chưa kịp trả lời câu này', ended: 'Phòng đã đóng. Cảm ơn bạn đã tham gia.',
      removed: 'Thầy cô đã mời bạn ra khỏi phòng.', vote: 'Chọn một ý', voted: 'Đã ghi nhận lựa chọn của bạn', send: 'Gửi', sent: 'Đã gửi', typeAns: 'Điền vào chỗ trống', sendAns: 'Gửi câu trả lời', sentAns: 'Đã gửi câu trả lời', youTyped: 'Em đã gõ', blank: 'Chỗ trống', hint: 'Gợi ý', secLeft: 'Còn', sec: 'giây', yourIdea: 'Ý kiến của bạn', left: 'Còn', chars: 'ký tự', words: 'từ', tooLong: 'Đoạn văn đang dài hơn {n} từ. Em rút gọn rồi gửi nhé.',
      moreIdeas: 'Bạn còn gửi được', times: 'lần', closed: 'Thầy cô đã đóng nhận câu trả lời.', joinTitle: 'Vào phòng', pin6: 'Nhập mã phòng gồm 6 chữ số', join: 'Vào phòng', finding: 'Đang tìm phòng',
      notFound: 'Chưa thấy phòng này. Kiểm tra lại mã phòng, hoặc chờ thầy cô mở phòng.', name: 'Tên hiển thị', saveName: 'Lưu tên', review: 'Rà lại cùng cả lớp', correctN: 'đúng', ideas: 'ý kiến', votes: 'lượt chọn', collecting: 'Đang thu câu trả lời', get: 'Sẵn sàng',
      loading: 'Đang tải câu hỏi', doneAll: 'Bạn đã làm xong', waitCollect: 'Chờ thầy cô thu bài', correctOf: 'Số câu đúng', toReview: 'Câu cần xem lại', allRight: 'Bạn trả lời đúng mọi câu.', timeLeft: 'Còn lại',
      finished: 'em đã làm xong', selfNote: 'Mỗi em làm theo tốc độ của mình. Điểm và đáp án hiện sau khi thầy cô thu bài.', word: 'Một từ hoặc cụm từ ngắn', passage: 'Đoạn văn của bạn',
      noRelay: 'Trang này chưa nối máy chủ chuyển tin nên điện thoại chưa vào được phòng. Em báo thầy cô giúp nhé.', rename: 'Đổi tên', editShort: 'đổi', nameOpt: 'Tên hiển thị (không bắt buộc)', nameHint: 'Để trống thì em nhận một tên ngẫu nhiên.', home: 'Về trang chủ', leave: 'Thoát phòng', leaveSure: 'Thoát thật? Bấm lần nữa', tapName: 'Chạm vào tên để đổi', change: 'Đã ghi nhận. Chạm ý khác nếu em muốn đổi.', cancel: 'Thôi' },
    en: { q: 'Question', of: '/', answered: 'answered', scan: 'Scan to join', orOpen: 'or open', enter: 'and enter the code', code: 'Room code', players: 'players', waiting: 'Waiting for the teacher to start',
      youAre: 'You are', pick: 'Choose an answer', picked: 'You chose', waitAll: 'Waiting for the class', right: 'Correct', wrong: 'Not yet', answer: 'Answer', score: 'Score', rank: 'Rank',
      board: 'Leaderboard', final: 'Final results', timeUp: "Time's up", noAnswer: 'You did not answer this one in time', ended: 'The room is closed. Thanks for joining.',
      removed: 'The teacher removed you from the room.', vote: 'Choose one', voted: 'Your choice is in', send: 'Send', sent: 'Sent', typeAns: 'Fill in the blanks', sendAns: 'Send my answer', sentAns: 'Answer sent', youTyped: 'You typed', blank: 'Blank', hint: 'Hint', secLeft: 'Time left:', sec: 's', yourIdea: 'Your idea', left: 'Left:', chars: 'characters', words: 'words', tooLong: 'Your paragraph is over {n} words. Shorten it, then send.',
      moreIdeas: 'You can send', times: 'more', closed: 'The teacher has closed this question.', joinTitle: 'Join a room', pin6: 'Enter the 6-digit room code', join: 'Join', finding: 'Looking for the room',
      notFound: 'Room not found yet. Check the code, or wait for the teacher to open it.', name: 'Display name', saveName: 'Save name', review: 'Review together', correctN: 'correct', ideas: 'ideas', votes: 'votes', collecting: 'Collecting answers', get: 'Get ready',
      loading: 'Loading the questions', doneAll: 'You have finished', waitCollect: 'Waiting for the teacher to collect', correctOf: 'Correct answers', toReview: 'Questions to review', allRight: 'You answered every question correctly.', timeLeft: 'Time left',
      finished: 'finished', selfNote: 'Everyone works at their own pace. Scores and answers show after the teacher collects.', word: 'One word or a short phrase', passage: 'Your paragraph',
      noRelay: 'This site is not connected to the relay server yet, so phones cannot join. Please tell your teacher.', rename: 'Change name', editShort: 'edit', nameOpt: 'Display name (optional)', nameHint: 'Leave it blank to get a random name.', home: 'Back to home', leave: 'Leave room', leaveSure: 'Leave? Tap again', tapName: 'Tap your name to change it', change: 'Got it. Tap another option to change your choice.', cancel: 'Cancel' }
  };
  function clean(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F-\u009F​-‏‪-‮⁦-⁩]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
  /* đếm và cắt theo số từ: một từ là một cụm chữ cách nhau bằng khoảng trắng (dùng cho kiểu Đoạn văn) */
  function wordsOf(v) { var s = clean(v, 1e5); return s ? s.split(' ').length : 0; }
  function cutWords(v, n) { return n > 0 ? String(v).split(' ').slice(0, n).join(' ') : v; }
  function newPin() { return String(Math.floor(100000 + Math.random() * 900000)); }
  var ANIMALS = ['Cáo', 'Sóc', 'Mèo', 'Gấu', 'Thỏ', 'Hổ', 'Cú', 'Voi', 'Nai', 'Rái Cá', 'Cá Heo', 'Chim Én'], TRAITS = ['Nhanh', 'Vui', 'Sáng', 'Bền', 'Khéo', 'Chăm', 'Vững', 'Tinh', 'Giỏi', 'Hăng'];
  function autoNick() { return ANIMALS[Math.floor(Math.random() * ANIMALS.length)] + ' ' + TRAITS[Math.floor(Math.random() * TRAITS.length)] + ' ' + Math.floor(10 + Math.random() * 90); }
  function joinUrl(pin) { return String(EOT.CONFIG.joinBase || EOT.CONFIG.siteUrl) + '#join-' + pin; }
  function mmss(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function qrSvg(text) {
    try { if (typeof window.qrcode !== 'function') return ''; var q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); } catch (e) { return ''; }
  }

  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* đổi một con số trên màn chiếu bằng cách đếm dần tới giá trị mới (tắt khi máy bật "giảm chuyển động") */
  function countTo(el, to) {
    if (!el) return; var from = parseInt(el.dataset.v || el.textContent, 10) || 0; el.dataset.v = to;
    if (el._raf) { cancelAnimationFrame(el._raf); el._raf = 0; }
    if (REDUCED || from === to || !window.requestAnimationFrame) { el.textContent = to; return; }
    var t0 = 0, ms = 420;
    function step(ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / ms); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) el._raf = requestAnimationFrame(step); else el._raf = 0; }
    el._raf = requestAnimationFrame(step);
  }
  function buzz() { try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) { /* máy không rung thì thôi */ } }

  /* ═════════ Đường truyền ═════════ */
  /* 1. Cùng máy (BroadcastChannel): các tab của cùng một trình duyệt. Dùng để thử và để kiểm tra tự động. */
  /* Nội dung lớn (cả bộ câu hỏi cho nhịp "mỗi em tự làm") được chia thành từng phần nhỏ để vừa giới hạn mỗi tin.
     Phía nhận ghép lại theo số phiên bản; thiếu phần nào thì báo "need" để phía phát gửi lại. */
  function splitParts(list, max) {
    var out = [], cur = [], size = 2, enc = new TextEncoder();
    list.forEach(function (x) { var n = enc.encode(JSON.stringify(x)).length + 1; if (cur.length && size + n > max) { out.push(cur); cur = []; size = 2; } cur.push(x); size += n; });
    if (cur.length) out.push(cur); return out;
  }
  function assembler(done) {
    var v = null, got = {}, n = 0;
    return function (m) {
      if (!m || typeof m !== 'object' || !Array.isArray(m.d) || typeof m.v !== 'string') return;
      if (m.v !== v) { v = m.v; got = {}; n = Math.max(0, Math.min(60, parseInt(m.n, 10) || 0)); }
      var i = parseInt(m.i, 10); if (!(i >= 0 && i < n) || got[i]) return; got[i] = m.d;
      if (Object.keys(got).length >= n) { var all = []; for (var k = 0; k < n; k++) all = all.concat(got[k]); done(v, all); }
    };
  }
  function newId() { return 'p' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3); }
  function okId(id) { return typeof id === 'string' && /^[A-Za-z0-9_-]{4,40}$/.test(id); }

  function localTransport() {
    var has = typeof BroadcastChannel !== 'undefined';
    return {
      kind: 'local',
      host: function (pin, on) {
        if (!has) return Promise.reject(new Error('Trình duyệt này không mở được phòng thử.'));
        var ch = new BroadcastChannel('eot-live-' + pin), state = null, players = {}, alive = true, content = null, lastParts = 0;
        function push() { if (alive && state) ch.postMessage({ t: 'h', s: state }); }
        function pushParts() { if (!alive || !content) return; lastParts = Date.now(); content.p.forEach(function (d, i) { ch.postMessage({ t: 'c', v: content.v, i: i, n: content.p.length, d: d }); }); }
        function report() { var now = Date.now(); on.players(Object.keys(players).map(function (id) { return { id: id, state: players[id].s, on: now - players[id].at < 9000 }; })); }
        ch.onmessage = function (e) {
          var m = e.data || {};
          if (m.t === 'hello') { push(); pushParts(); }
          else if (m.t === 'p' && okId(m.id)) { players[m.id] = { s: m.s, at: Date.now() }; report(); if (content && m.s && m.s.need === content.v && Date.now() - lastParts > 1200) pushParts(); }
        };
        var iv = setInterval(function () { push(); report(); }, 1500);
        return Promise.resolve({ setState: function (s) { state = s; push(); }, setContent: function (v, list) { content = list ? { v: v, p: splitParts(list, 2800) } : null; pushParts(); },
          close: function () { if (!alive) return; ch.postMessage({ t: 'h', s: { ph: 'ended' } }); alive = false; clearInterval(iv); ch.close(); } });
      },
      join: function (pin, on, opts) {
        if (!has) return Promise.reject(new Error('Trình duyệt này không vào được phòng thử.'));
        var ch = new BroadcastChannel('eot-live-' + pin), id = opts && okId(opts.id) ? opts.id : newId(), state = {}, alive = true;
        function push() { if (alive) ch.postMessage({ t: 'p', id: id, s: state }); }
        ch.onmessage = function (e) { var m = e.data || {}; if (m.t === 'h') on.host(m.s); else if (m.t === 'c' && on.part) on.part(m); };
        ch.postMessage({ t: 'hello' }); var iv = setInterval(push, 2000);
        return Promise.resolve({ id: function () { return id; }, setState: function (s) { state = s; push(); }, close: function () { alive = false; clearInterval(iv); ch.close(); } });
      }
    };
  }
  /* 2. Phòng của claude.ai (bản xem thử): chỉ những người đang đăng nhập Claude và mở được trang này mới vào được. */
  function roomTransport(room) {
    return {
      kind: 'room',
      host: function (pin, on) {
        return room.join('g' + pin).then(function (r) {
          var state = null, alive = true, content = null, lastParts = 0;
          function push() { if (alive && state) r.emit('host', state).catch(function () {}); }
          function pushParts() { if (!alive || !content) return; lastParts = Date.now(); content.p.forEach(function (d, i) { r.emit('part', { v: content.v, i: i, n: content.p.length, d: d }).catch(function () {}); }); }
          function report() {
            var list = r.peers().filter(function (p) { return !p.sameTab && p.kind === 'viewer' && p.presence && p.presence.eot; }).map(function (p) { return { id: p.peer, state: p.presence.eot, on: true }; });
            on.players(list);
            if (content && Date.now() - lastParts > 2500 && list.some(function (p) { return p.state.need === content.v; })) pushParts();
          }
          var off = r.onPeers(function (c) { report(); if (c.joined && c.joined.length) { push(); pushParts(); } }), iv = setInterval(push, 2500);
          return { setState: function (s) { state = s; push(); }, setContent: function (v, list) { content = list ? { v: v, p: splitParts(list, 2800) } : null; pushParts(); },
            close: function () { if (!alive) return; r.emit('host', { ph: 'ended' }).catch(function () {}); alive = false; clearInterval(iv); off(); r.leave().catch(function () {}); } };
        });
      },
      join: function (pin, on) {
        return room.join('g' + pin).then(function (r) {
          var off = r.on('host', function (m) { on.host(m.data); }), off2 = r.on('part', function (m) { if (on.part) on.part(m.data); });
          return { id: function () { var me = r.peers().filter(function (p) { return p.sameTab; })[0]; return me ? me.peer : ''; },
            setState: function (s) { r.presence({ eot: s }).catch(function () {}); }, close: function () { off(); if (typeof off2 === 'function') off2(); r.leave().catch(function () {}); } };
        });
      }
    };
  }
  /* 3. Máy chủ chuyển tin (bản chính thức, học sinh không cần tài khoản): Supabase Realtime, chỉ dùng kênh phát tin, không lưu gì.
     Mỗi phòng có hai kênh. Kênh "d" đi xuống: giáo viên phát, học sinh nghe. Kênh "u" đi lên: học sinh gửi bằng lệnh HTTP
     (không mở thêm kết nối), chỉ máy giáo viên nghe; nhờ vậy câu trả lời của một em không bị phát cho cả lớp. */
  function loadScript(src) {
    return new Promise(function (res, rej) { var el = document.createElement('script'); el.src = src; el.async = true; el.onload = function () { res(); }; el.onerror = function () { rej(new Error('Không tải được thư viện kết nối. Kiểm tra mạng rồi thử lại.')); }; document.head.appendChild(el); });
  }
  function relayTransport(cfg) {
    var clientP = null, LIB = cfg.lib || 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
    function client() {
      if (!clientP) clientP = (window.supabase && window.supabase.createClient ? Promise.resolve() : loadScript(LIB)).then(function () {
        if (!window.supabase || typeof window.supabase.createClient !== 'function') throw new Error('Không tải được thư viện kết nối.');
        return window.supabase.createClient(cfg.url, cfg.key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }, realtime: { params: { eventsPerSecond: 10 } } });
      });
      return clientP;
    }
    /* mỗi lần kênh vào lại được (kể cả sau khi rớt mạng), gọi lại again() để hai phía đồng bộ lại */
    function sub(ch, again) {
      return new Promise(function (res, rej) {
        var first = true, to = setTimeout(function () { if (first) { first = false; rej(new Error('Không nối được máy chủ chuyển tin. Kiểm tra mạng rồi thử lại.')); } }, 12000);
        ch.subscribe(function (status) {
          if (status === 'SUBSCRIBED') { if (first) { first = false; clearTimeout(to); res(ch); } else if (again) again(); }
          else if ((status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') && first) { first = false; clearTimeout(to); rej(new Error('Không nối được máy chủ chuyển tin. Kiểm tra mạng rồi thử lại.')); }
        });
      });
    }
    function opt() { return { config: { broadcast: { self: false, ack: false } } }; }
    return {
      kind: 'relay',
      host: function (pin, on) {
        return client().then(function (sb) {
          var down = sb.channel('eot-' + pin + '-d', opt()), up = sb.channel('eot-' + pin + '-u', opt()), state = null, players = {}, alive = true, content = null, lastParts = 0;
          function send(ev, payload) { try { var r = down.send({ type: 'broadcast', event: ev, payload: payload }); if (r && r.catch) r.catch(function () {}); } catch (e) { /* bỏ qua, lần phát sau sẽ bù */ } }
          function push() { if (alive && state) send('h', state); }
          function pushParts() { if (!alive || !content) return; lastParts = Date.now(); content.p.forEach(function (d, i) { send('c', { v: content.v, i: i, n: content.p.length, d: d }); }); }
          function report() { var now = Date.now(); on.players(Object.keys(players).map(function (id) { return { id: id, state: players[id].s, on: now - players[id].at < 26000 }; })); }
          up.on('broadcast', { event: 'hello' }, function () { push(); if (Date.now() - lastParts > 1500) pushParts(); });
          up.on('broadcast', { event: 'p' }, function (m) {
            var d = (m && m.payload) || {}; if (!okId(d.id) || (!players[d.id] && Object.keys(players).length >= 400)) return;
            players[d.id] = { s: d.s, at: Date.now() }; report();
            if (content && d.s && d.s.need === content.v && Date.now() - lastParts > 2500) pushParts();
          });
          return Promise.all([sub(down, function () { push(); }), sub(up)]).then(function () {
            var iv = setInterval(function () { push(); report(); }, 8000);
            return { setState: function (s) { state = s; push(); }, setContent: function (v, list) { content = list ? { v: v, p: splitParts(list, 12000) } : null; pushParts(); },
              close: function () { if (!alive) return; send('h', { ph: 'ended' }); alive = false; clearInterval(iv); setTimeout(function () { try { sb.removeChannel(down); sb.removeChannel(up); } catch (e) { /* bỏ qua */ } }, 400); } };
          });
        });
      },
      join: function (pin, on, opts) {
        return client().then(function (sb) {
          var down = sb.channel('eot-' + pin + '-d', opt()), up = sb.channel('eot-' + pin + '-u', opt()), id = opts && okId(opts.id) ? opts.id : newId(), state = {}, alive = true;
          var legacy = typeof up.httpSend !== 'function';
          /* gửi lên bằng lệnh HTTP; nếu máy chủ chưa có đường httpSend mới (báo 404) thì chuyển sang cách gửi cũ của thư viện */
          function upSend(ev, payload) {
            try {
              var r = legacy ? up.send({ type: 'broadcast', event: ev, payload: payload }) : up.httpSend(ev, payload);
              if (r && r.catch) r.catch(function (e) { if (!legacy && /404|requires Realtime/i.test(String((e && e.message) || e))) { legacy = true; upSend(ev, payload); } });
            } catch (e) { /* lần gửi sau sẽ bù */ }
          }
          function push() { if (alive) upSend('p', { id: id, s: state }); }
          down.on('broadcast', { event: 'h' }, function (m) { on.host(m && m.payload); });
          down.on('broadcast', { event: 'c' }, function (m) { if (on.part) on.part(m && m.payload); });
          return sub(down, function () { upSend('hello', {}); push(); }).then(function () {
            upSend('hello', {}); var iv = setInterval(push, 10000);
            return { id: function () { return id; }, setState: function (s) { state = s; push(); }, close: function () { alive = false; clearInterval(iv); try { sb.removeChannel(down); } catch (e) { /* bỏ qua */ } } };
          });
        });
      }
    };
  }
  var transportP = null;
  function transport() {
    if (transportP) return transportP;
    var rl = EOT.CONFIG.relay;
    if (rl && rl.type === 'supabase' && /^https:\/\//.test(rl.url || '') && rl.key) transportP = Promise.resolve(relayTransport(rl));
    else if (EOT.CONFIG.env === 'artifact' && window.claude && typeof window.claude.use === 'function') {
      transportP = window.claude.use('room').then(function (room) { return room ? roomTransport(room) : localTransport(); }, function () { return localTransport(); });
    } else transportP = Promise.resolve(localTransport());
    return transportP;
  }
  function transportNote(kind) {
    if (kind === 'relay') return 'Học sinh quét mã, hoặc mở trang rồi bấm "Vào phòng" và nhập mã. Không cần tài khoản.';
    if (kind === 'room') return 'Bản xem thử: người tham gia phải đang đăng nhập Claude và mở được trang này. Trên teach.engonow.com, học sinh quét mã là vào, không cần tài khoản.';
    return 'Chế độ thử trên cùng máy: mở địa chỉ bên dưới ở một tab khác của trình duyệt này để đóng vai học sinh.';
  }

  /* ═════════ Khung chung cho màn giáo viên ═════════ */
  function hostFrame(root, title, toolsHTML) {
    document.body.classList.add('playing');
    root.innerHTML = '<section class="stage live" id="stage"><header class="stage-top"><div class="stage-title">' + title + '</div><div class="stage-tools" id="live-tools">' + toolsHTML + '</div></header><div class="stage-body" id="stage-body"></div>' +
      '<div class="stage-mark"><img src="assets/logo-engonow.png" alt="ENGONOW" width="120" height="40"></div><div class="join-ov" id="join-ov" hidden></div></section>';
    return $('#stage-body', root);
  }
  /* nhãn mã phòng luôn nằm trên thanh công cụ; bấm vào thì hiện hoặc ẩn mã QR cỡ lớn */
  function pinChip(pin) { return '<button type="button" class="pin-chip" data-act="code" aria-haspopup="dialog" title="Hiện hoặc ẩn mã QR"><span class="pin-chip-k">Mã phòng</span><span class="pin-chip-v">' + pin.slice(0, 3) + ' ' + pin.slice(3) + '</span></button>'; }
  function relayOff() { return '<div class="relay-off" role="note"><strong>Chưa nối máy chủ chuyển tin</strong><p>Điện thoại của học sinh chưa vào được phòng này. Thầy cô chỉ thử được trên chính máy này: mở địa chỉ bên dưới ở một tab khác của cùng trình duyệt.</p></div>'; }
  function pinHTML(pin, t) { return '<p class="pin" aria-label="' + esc(t.code) + ' ' + pin.split('').join(' ') + '">' + pin.split('').map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</p>'; }
  function hostName(url) { return url.replace(/^https?:\/\//, '').replace(/#.*$/, '').replace(/\/$/, ''); }
  function codeOverlay(h, open) {
    var ov = $('#join-ov', h.root); if (!ov) return; h.codeOpen = open === undefined ? !h.codeOpen : open;
    var chip = $('.pin-chip', h.root); if (chip) chip.setAttribute('aria-expanded', String(!!h.codeOpen));
    if (!h.codeOpen) { ov.hidden = true; ov.innerHTML = ''; return; }
    var url = joinUrl(h.pin), t = L[h.lang] || L.vi, qr = h.kind === 'local' ? '' : qrSvg(url);
    ov.innerHTML = '<div class="join-card" role="dialog" aria-modal="true" aria-label="Mã vào phòng">' + (h.kind === 'local' ? relayOff() : '<div class="qr qr-xl">' + (qr || '<p class="muted small">Không tạo được mã QR. Dùng địa chỉ và mã phòng bên cạnh.</p>') + '</div>') +
      '<div class="join-side">' + (h.kind === 'local' ? '' : '<p class="lobby-scan">' + esc(t.scan) + '</p>') + '<p class="lobby-url">' + esc(t.orOpen) + ' <strong>' + esc(hostName(url)) + '</strong> ' + esc(t.enter) + '</p>' + pinHTML(h.pin, t) +
      '<p class="muted small join-link">' + esc(url) + '</p><div class="row"><button type="button" class="btn btn-line" data-act="copylink">Chép link vào phòng</button><button type="button" class="btn btn-primary" data-act="code" id="join-hide">Ẩn mã</button></div><p class="form-msg" id="join-msg" aria-live="polite"></p></div></div>';
    ov.hidden = false; var hb = $('#join-hide', ov); if (hb) hb.focus();
  }
  /* xử lý chung cho nút mã phòng; trả về true nếu lần bấm này đã được xử lý */
  function codeClick(h, e) {
    if (e.target.id === 'join-ov') { codeOverlay(h, false); return true; }
    var b = e.target.closest('button'); if (!b) return false;
    if (b.dataset.act === 'code') { codeOverlay(h); return true; }
    if (b.dataset.act === 'copylink') {
      var msg = $('#join-msg', h.root), say = function (text, ok) { if (msg) { msg.textContent = text; msg.className = 'form-msg ' + (ok ? 'ok' : 'no'); } };
      EOT.copyText(joinUrl(h.pin)).then(function () { say('Đã chép link. Dán vào nhóm lớp để học sinh bấm là vào.', true); }, function () { say('Trình duyệt không cho chép tự động. Thầy cô chép dòng địa chỉ phía trên.', false); });
      return true;
    }
    return false;
  }
  function fullBtn() { return '<button type="button" class="btn btn-quiet btn-sm" data-act="full">Toàn màn hình</button>'; }
  function toggleFull(root) { var st = $('#stage', root); try { if (document.fullscreenElement) document.exitFullscreen(); else if (st && st.requestFullscreen) { var r = st.requestFullscreen(); if (r && r.catch) r.catch(function () {}); } } catch (e) { /* giữ nguyên */ } }
  function lobbyHTML(pin, kind, lang) {
    var url = joinUrl(pin), local = kind === 'local', qr = local ? '' : qrSvg(url), t = L[lang];
    /* chưa nối máy chủ thì không hiện mã QR: quét mã lúc này chỉ đưa học sinh tới một phòng không vào được */
    return '<div class="lobby-join' + (local ? ' is-local' : '') + '">' + (local ? relayOff() : '<div class="qr">' + (qr || '<p class="muted small">Không tạo được mã QR. Dùng địa chỉ và mã phòng bên cạnh.</p>') + '</div>') +
      '<div class="lobby-how">' + (local ? '' : '<p class="lobby-scan">' + esc(t.scan) + '</p>') + '<p class="lobby-url">' + esc(t.orOpen) + ' <strong>' + esc(hostName(url)) + '</strong> ' + esc(t.enter) + '</p>' + pinHTML(pin, t) +
      '<p class="muted small lobby-note">' + esc(transportNote(kind)) + '</p><p class="muted small join-link">' + esc(url) + '</p></div></div>';
  }

  /* ═════════ Đấu trường: màn giáo viên ═════════ */
  /* câu trắc nghiệm: học sinh gửi [số lựa chọn, ms]. Câu điền từ (q.fill): học sinh gửi [-1, ms, [chữ từng chỗ trống]]; đúng hết các chỗ trống mới tính là đúng */
  function ansOk(q, a) { return !!a && (q.fill ? !!a.ok : a.c === q.answer); }
  function readAns(q, a, secs) {
    if (!Array.isArray(a)) return null; var ms = Math.max(0, Math.min(secs * 1000, parseInt(a[1], 10) || 0));
    if (q.fill) {
      if (!Array.isArray(a[2])) return null; var v = q.fill.map(function (_, i) { return clean(a[2][i], 400); }); if (!v.some(Boolean)) return null;
      return { c: -1, ms: ms, v: v, ok: EOT.fillMark(q.fill, v).every(function (r) { return r === 'ok'; }) };
    }
    var c = parseInt(a[0], 10); return c >= 0 && c < q.options.length ? { c: c, ms: ms } : null;
  }
  function wireQ(q) { return q.fill ? { f: EOT.fillShape(q.q), h: q.hint || '' } : { t: q.q, o: q.options }; }
  function keyText(q) { return q.fill ? EOT.fillPlain(q.q, true) : null; }
  function ArenaHost(root, set, hooks) {
    var h = this; this.root = root; this.set = set; this.hooks = hooks || {}; this.pin = newPin(); this.lang = set.subject === 'en' ? 'en' : 'vi';
    this.form = set.game === 'fill' ? 'fill' : 'quiz'; this.forms = set.game === 'pairs' && EOT.canFill(set);   /* bộ Lật thẻ có câu ví dụ: chọn được Trắc nghiệm hoặc Điền từ */
    this.all = EOT.toQuiz(set, this.form); this.opts = { count: Math.min(8, this.all.length), secs: 20, speed: false, names: true, pace: 'live', limit: 0 }; this.fitSecs();
    this.players = {}; this.order = []; this.kicked = {}; this.phase = 'lobby'; this.timers = []; this.net = null; this.kind = 'local'; this.err = ''; this.gameN = 0;
    this.body = hostFrame(root, rich(set.title), '');
    root.onclick = function (e) { h.click(e); }; root.onchange = function (e) { h.change(e); };
    transport().then(function (tp) { h.kind = tp.kind; return tp.host(h.pin, { players: function (list) { h.onPlayers(list); } }); })
      .then(function (net) { if (h.dead) { net.close(); return; } h.net = net; h.sync(); h.render(); }, function (er) { h.err = (er && er.message) || 'Không mở được phòng.'; h.render(); });
    this.render(); EOT.track('arena_open', { g: set.game });
  }
  ArenaHost.prototype.t = function (k) { return L[this.lang][k]; };
  /* gõ trên điện thoại chậm hơn bấm chọn: câu điền từ mặc định 30 giây, có chỗ trống là cả câu thì 60 giây */
  ArenaHost.prototype.secsList = function () { return this.form === 'fill' ? [20, 30, 45, 60, 90] : [10, 20, 30, 45]; };
  ArenaHost.prototype.fitSecs = function () { this.opts.secs = this.form !== 'fill' ? 20 : (this.all.some(function (q) { return q.fill.some(EOT.fillLong); }) ? 60 : 30); };
  ArenaHost.prototype.destroy = function () { this.dead = true; this.timers.forEach(clearInterval); this.timers = []; if (this.net) this.net.close(); document.body.classList.remove('playing'); if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen(); } catch (e) { /* bỏ qua */ } } };
  ArenaHost.prototype.active = function () { var h = this; return this.order.filter(function (id) { return !h.kicked[id]; }); };
  ArenaHost.prototype.onPlayers = function (list) {
    var h = this, changed = false;
    list.forEach(function (p) {
      if (!p || h.kicked[p.id]) return; var s = p.state || {}, nick = clean(s.nick, 16); if (!nick) return;
      var pl = h.players[p.id];
      if (!pl) { if (h.order.length >= MAX_PLAYERS) return; pl = h.players[p.id] = { nick: nick, score: 0, last: 0, ans: [], on: true }; h.order.push(p.id); changed = true; }
      if (pl.nick !== nick) { pl.nick = nick; changed = true; } if (pl.on !== p.on) { pl.on = p.on; changed = true; }
      if (h.phase === 'question' && Array.isArray(s.a)) {
        var got = pl.ans[h.qi] ? null : readAns(h.cur, s.a[h.qi], h.opts.secs);
        if (got) { pl.ans[h.qi] = got; changed = true; }
      }
      if (h.phase === 'run' && Array.isArray(s.a)) {
        for (var i = 0; i < h.qs.length; i++) { var g2 = pl.ans[i] ? null : readAns(h.qs[i], s.a[i], 0); if (g2) { pl.ans[i] = g2; changed = true; } }
      }
    });
    if (!changed) return;
    if (this.phase === 'lobby') { this.paintPlayers(); this.sync(); } else if (this.phase === 'question') { this.paintCount(); if (this.answered() >= this.active().length && this.active().length) this.reveal(); }
    else if (this.phase === 'run') this.paintRun();
  };
  ArenaHost.prototype.answered = function () { var h = this; return this.active().filter(function (id) { return h.players[id].ans[h.qi]; }).length; };
  ArenaHost.prototype.sync = function () {
    if (!this.net) return; var h = this, s = { k: 'arena', ph: this.phase, lang: this.lang, title: clean(this.set.title, 120), names: this.opts.names, n: this.active().length, kicked: Object.keys(this.kicked).slice(-20), pace: this.opts.pace, g: this.gameN };
    if (this.phase === 'run') { s.qn = this.qs.length; s.cv = this.cv; s.left = this.deadline ? Math.max(0, this.deadline - Date.now()) : -1; }
    if (this.phase === 'final' && this.opts.pace === 'self') { s.cv = this.cv; s.keys = this.qs.map(function (q) { return q.fill ? q.fill : q.answer; }); }
    if (this.phase === 'question' || this.phase === 'reveal') { s.qi = this.qi; s.qn = this.qs.length; s.q = wireQ(this.cur); s.secs = this.opts.secs; s.left = Math.max(0, this.deadline - Date.now()); }
    if (this.phase === 'reveal') s.ans = this.cur.fill ? this.cur.fill : this.cur.answer;
    if (this.phase === 'reveal' || this.phase === 'board' || this.phase === 'final') { s.sc = {}; this.ranked().forEach(function (r) { s.sc[r.id] = [r.score, r.rank, h.players[r.id].last]; }); s.qi = this.qi; s.qn = this.qs.length; }
    this.net.setState(s);
  };
  ArenaHost.prototype.ranked = function () {
    var h = this, rows = this.active().map(function (id) { return { id: id, nick: h.players[id].nick, score: h.players[id].score }; }).sort(function (a, b) { return b.score - a.score || a.nick.localeCompare(b.nick); }), rank = 0, prev = null;
    rows.forEach(function (r, i) { if (r.score !== prev) { rank = i + 1; prev = r.score; } r.rank = rank; }); return rows;
  };
  ArenaHost.prototype.tools = function () {
    var el = $('#live-tools', this.root); if (!el) return;
    el.innerHTML = pinChip(this.pin) + '<div class="seg seg-sm" role="group" aria-label="Ngôn ngữ màn chơi"><button type="button" class="seg-b' + (this.lang === 'vi' ? ' on' : '') + '" data-lang="vi" aria-pressed="' + (this.lang === 'vi') + '">VI</button><button type="button" class="seg-b' + (this.lang === 'en' ? ' on' : '') + '" data-lang="en" aria-pressed="' + (this.lang === 'en') + '">EN</button></div>' +
      fullBtn() + '<button type="button" class="btn btn-quiet btn-sm" data-act="exit">Đóng phòng</button>';
  };
  ArenaHost.prototype.render = function () {
    this.tools(); if (this.codeOpen) codeOverlay(this, true); var h = this, t = function (k) { return h.t(k); }, b = this.body, o = this.opts, html = '';
    if (this.err) { b.innerHTML = '<div class="live-msg"><p class="form-msg no">' + esc(this.err) + '</p><button type="button" class="btn btn-line" data-act="exit">Quay lại</button></div>'; return; }
    if (this.phase === 'lobby') {
      var counts = [5, 8, 10].filter(function (n) { return n < h.all.length; }); counts.push(this.all.length);
      html = '<div class="lobby"><div class="lobby-left">' + lobbyHTML(this.pin, this.kind, this.lang) + '</div>' +
        '<div class="lobby-right"><div class="lobby-nova">' + EOT.nova('wave') + '</div><h2 class="lobby-h"><span id="lobby-n">0</span> ' + esc(t('players')) + '</h2><div class="pchips" id="pchips"></div>' +
        '<div class="lobby-opts">' + (this.forms ? '<div class="field" style="flex-basis:100%"><span class="label" id="lb-af">Dạng câu hỏi</span><div class="seg seg-sm" role="group" aria-labelledby="lb-af"><button type="button" class="seg-b' + (this.form === 'quiz' ? ' on' : '') + '" data-form="quiz" aria-pressed="' + (this.form === 'quiz') + '">Trắc nghiệm</button><button type="button" class="seg-b' + (this.form === 'fill' ? ' on' : '') + '" data-form="fill" aria-pressed="' + (this.form === 'fill') + '">Điền từ</button></div></div>' : '') +
        '<div class="field"><span class="label" id="lb-ac">Số câu</span><div class="seg seg-sm" role="group" aria-labelledby="lb-ac">' + counts.map(function (n) { return '<button type="button" class="seg-b' + (o.count === n ? ' on' : '') + '" data-count="' + n + '" aria-pressed="' + (o.count === n) + '">' + n + '</button>'; }).join('') + '</div></div>' +
        '<div class="field" style="flex-basis:100%"><span class="label" id="lb-ap">Cách chơi</span><div class="seg seg-sm" role="group" aria-labelledby="lb-ap"><button type="button" class="seg-b' + (o.pace === 'live' ? ' on' : '') + '" data-pace="live" aria-pressed="' + (o.pace === 'live') + '">Cả lớp cùng trả lời từng câu</button><button type="button" class="seg-b' + (o.pace === 'self' ? ' on' : '') + '" data-pace="self" aria-pressed="' + (o.pace === 'self') + '">Mỗi em tự làm cả bài</button></div></div>' +
        (o.pace === 'self'
          ? '<div class="field"><span class="label" id="lb-al">Thời gian cả bài (phút)</span><div class="seg seg-sm" role="group" aria-labelledby="lb-al">' + [0, 5, 10, 15].map(function (n) { return '<button type="button" class="seg-b' + (o.limit === n ? ' on' : '') + '" data-limit="' + n + '" aria-pressed="' + (o.limit === n) + '">' + (n || 'Không giới hạn') + '</button>'; }).join('') + '</div></div>'
          : '<div class="field"><span class="label" id="lb-as">Giây mỗi câu</span><div class="seg seg-sm" role="group" aria-labelledby="lb-as">' + this.secsList().map(function (n) { return '<button type="button" class="seg-b' + (o.secs === n ? ' on' : '') + '" data-secs="' + n + '" aria-pressed="' + (o.secs === n) + '">' + n + '</button>'; }).join('') + '</div></div>' +
            '<label class="check"><input type="checkbox" id="opt-speed"' + (o.speed ? ' checked' : '') + '><span>Thưởng thêm cho câu trả lời nhanh</span></label>') +
        '<label class="check"><input type="checkbox" id="opt-names"' + (o.names ? ' checked' : '') + '><span>Cho học sinh tự đặt tên (bỏ dấu này thì mỗi em nhận một tên ngẫu nhiên)</span></label></div>' +
        '<div class="row"><button type="button" class="btn btn-primary btn-lg" data-act="start" id="arena-start" disabled>Bắt đầu</button></div></div></div>';
      b.innerHTML = html; this.paintPlayers(); return;
    }
    if (this.phase === 'run') {
      b.innerHTML = '<div class="arun"><div class="arun-top"><h2 id="arun-h"></h2><span class="aq-time" id="aq-time"' + (this.deadline ? '' : ' hidden') + '></span></div><p class="muted">' + esc(t('selfNote')) + '</p>' +
        '<div class="prog-grid" id="prog-grid"></div><div class="row"><button type="button" class="btn btn-primary btn-lg" data-act="collect">Thu bài và xem kết quả</button></div></div>';
      this.paintRun(); return;
    }
    if (this.phase === 'question' || this.phase === 'reveal') {
      var q = this.cur, rev = this.phase === 'reveal', dist = [0, 0, 0, 0];
      if (q.fill) { b.innerHTML = this.fillHTML(q, rev); this.paintCount(); this.paintTime(); return; }
      if (rev) this.active().forEach(function (id) { var a = h.players[id].ans[h.qi]; if (a) dist[a.c]++; });
      html = '<div class="aq"><div class="aq-top"><span class="aq-n">' + esc(t('q')) + ' ' + (this.qi + 1) + esc(t('of')) + this.qs.length + '</span>' +
        '<span class="aq-count" id="aq-count"></span><span class="aq-time" id="aq-time"' + (rev ? ' hidden' : '') + '></span></div>' +
        '<div class="aq-bar"' + (rev ? ' hidden' : '') + '><i id="aq-bar"></i></div><div class="aq-text">' + rich(q.q) + '</div>' +
        '<div class="aq-opts n' + q.options.length + '">' + q.options.map(function (op, i) {
          return '<div class="aopt c' + i + (rev ? (i === q.answer ? ' ok' : ' dim') : '') + '"><span class="aopt-s" aria-hidden="true">' + SHAPES[i] + '</span><span class="aopt-l">' + LET[i] + '</span><span class="aopt-t">' + rich(op) + '</span>' + (rev ? '<span class="aopt-n">' + dist[i] + '</span>' : '') + '</div>';
        }).join('') + '</div><div class="row aq-actions">' + (rev ? '<button type="button" class="btn btn-primary btn-lg" data-act="board">' + esc(t('board')) + '</button>' : '<button type="button" class="btn btn-line" data-act="reveal">Hiện đáp án</button>') + '</div></div>';
      b.innerHTML = html; this.paintCount(); this.paintTime(); return;
    }
    if (this.phase === 'board' || this.phase === 'final') {
      var rows = this.ranked(), fin = this.phase === 'final', top = rows.length ? Math.max(rows[0].score, 1) : 1, last = this.qi >= this.qs.length - 1;
      if (fin) {
        var pod = [rows[1], rows[0], rows[2]], stats = this.qs.map(function (qq, i) { var n = 0, okc = 0; h.active().forEach(function (id) { var a = h.players[id].ans[i]; if (a) { n++; if (ansOk(qq, a)) okc++; } }); return { q: qq, n: n, ok: okc }; })
          .filter(function (s) { return s.n === 0 || s.ok < s.n; }).sort(function (a, b2) { return (a.n ? a.ok / a.n : 0) - (b2.n ? b2.ok / b2.n : 0); });
        html = '<div class="afinal"><div class="afinal-main"><h2 class="finish-h">' + esc(t('final')) + '</h2><div class="podium">' + pod.map(function (r, k) {
          var place = [2, 1, 3][k]; return r ? '<div class="pod p' + place + '">' + (place === 1 ? '<div class="pod-nova">' + EOT.nova('cheer') + '</div>' : '') + '<div class="pod-name">' + esc(r.nick) + '</div><div class="pod-score">' + r.score + '</div><div class="pod-step">' + place + '</div></div>' : '<div class="pod p' + place + ' empty"></div>';
        }).join('') + '</div>' + (rows.length > 3 ? '<ol class="lb lb-rest" start="4">' + rows.slice(3, 10).map(function (r) { return '<li><span class="lb-name">' + esc(r.nick) + '</span><span class="lb-score">' + r.score + '</span></li>'; }).join('') + '</ol>' : '') +
          '<div class="row"><button type="button" class="btn btn-primary" data-act="again">Chơi lại với lớp này</button><button type="button" class="btn btn-line" data-act="csv">Tải bảng điểm</button><button type="button" class="btn btn-quiet" data-act="exit">Đóng phòng</button></div></div>' +
          '<div class="afinal-side"><h2 class="finish-h">' + esc(t('review')) + '</h2>' + (stats.length ? '<ol class="review">' + stats.slice(0, 8).map(function (s) { return '<li><span class="review-item">' + (s.q.fill ? esc(keyText(s.q)) : rich(s.q.q) + ' <span class="arrow">→</span> ' + rich(s.q.options[s.q.answer])) + '</span><span class="review-n">' + s.ok + '/' + s.n + ' ' + esc(t('correctN')) + '</span></li>'; }).join('') + '</ol>' : '<p class="muted">Cả lớp trả lời đúng mọi câu.</p>') + '</div></div>';
      } else {
        html = '<div class="aboard"><h2 class="finish-h">' + esc(t('board')) + '</h2><ol class="lb">' + rows.slice(0, 6).map(function (r, i) {
          return '<li style="--w:' + Math.round(r.score / top * 100) + '%;--i:' + i + '"><span class="lb-rank">' + r.rank + '</span><span class="lb-name">' + esc(r.nick) + '</span><span class="lb-bar"><i></i></span><span class="lb-score">' + r.score + '</span></li>';
        }).join('') + '</ol><div class="row"><button type="button" class="btn btn-primary btn-lg" data-act="next">' + (last ? esc(t('final')) : 'Câu tiếp theo') + '</button></div></div>';
      }
      b.innerHTML = html; if (fin) EOT.confetti(60);
    }
  };
  /* màn chiếu của một câu điền từ. Khi hiện đáp án: tỉ lệ đúng; các câu trả lời sai hay gặp ẩn sẵn, thầy cô bấm mới hiện, không kèm tên */
  ArenaHost.prototype.fillHTML = function (q, rev) {
    var h = this, t = function (k) { return h.t(k); }, many = q.fill.length > 1, n = 0, okN = 0, tally = {}, order = [];
    if (rev) this.active().forEach(function (id) { var a = h.players[id].ans[h.qi]; if (!a) return; n++; if (a.ok) { okN++; return; }
      var text = a.v.filter(Boolean).join(' · ').slice(0, 160), key = EOT.normAns(text); if (!key) return; if (!tally[key]) { tally[key] = { text: text, n: 0 }; order.push(key); } tally[key].n++; });
    var wrongs = order.map(function (k) { return tally[k]; }).sort(function (a, b2) { return b2.n - a.n; }).slice(0, 5);
    var bank = ''; if (this.set.data.bank && !rev) { var seen = {}, words = []; this.qs.forEach(function (x) { (x.fill || []).forEach(function (k) { var w = EOT.fillFirst(k); if (!EOT.fillLong(k) && !seen[w]) { seen[w] = 1; words.push(w); } }); }); words.sort(function (a, b2) { return a.localeCompare(b2); });
      if (words.length) bank = '<div class="fill-bank"><span class="label">Khung từ</span>' + words.map(function (w) { return '<span class="fill-chip">' + esc(w) + '</span>'; }).join('') + '</div>'; }
    return '<div class="aq fillq"><div class="aq-top"><span class="aq-n">' + esc(t('q')) + ' ' + (this.qi + 1) + esc(t('of')) + this.qs.length + '</span><span class="aq-count" id="aq-count"></span><span class="aq-time" id="aq-time"' + (rev ? ' hidden' : '') + '></span></div>' +
      '<div class="aq-bar"' + (rev ? ' hidden' : '') + '><i id="aq-bar"></i></div>' + bank +
      '<div class="aq-text fill-text"><div class="fill-s">' + EOT.fillHTML(q.q, function (i, ans) { return rev ? '<span class="gap done ok' + (EOT.fillLong(ans) ? ' big' : '') + '">' + esc(EOT.fillAlts(ans).join(' / ')) + '</span>' : '<span class="gap blank">' + (many ? '(' + (i + 1) + ')' : '') + '</span>'; }) + '</div></div>' +
      (q.hint && !rev ? '<p class="fill-hint">' + esc(t('hint')) + ': ' + rich(q.hint) + '</p>' : '') +
      (rev ? '<p class="fill-stat" id="fill-stat"><strong>' + okN + '/' + n + '</strong> ' + esc(t('correctN')) + '</p>' + (q.explain ? '<p class="fill-explain">' + rich(q.explain) + '</p>' : '') +
        (this.showWrong ? (wrongs.length ? '<ol class="fill-wrongs" id="fill-wrongs">' + wrongs.map(function (w) { return '<li><span>' + esc(w.text) + '</span><span class="review-n">' + w.n + '</span></li>'; }).join('') + '</ol>' : '<p class="muted" id="fill-wrongs">Không có câu trả lời sai nào.</p>') : '') : '') +
      '<div class="row aq-actions">' + (rev ? '<button type="button" class="btn btn-primary btn-lg" data-act="board">' + esc(t('board')) + '</button>' + (n - okN > 0 ? '<button type="button" class="btn btn-line" data-act="wrongs" aria-pressed="' + !!this.showWrong + '">' + (this.showWrong ? 'Ẩn câu trả lời sai' : 'Xem câu trả lời sai') + '</button>' : '') : '<button type="button" class="btn btn-line" data-act="reveal">Hiện đáp án</button>') + '</div></div>';
  };
  ArenaHost.prototype.paintPlayers = function () {
    var h = this, ids = this.active(), box = $('#pchips', this.root), n = $('#lobby-n', this.root), st = $('#arena-start', this.root); if (!box) return;
    n.textContent = ids.length; if (st) st.disabled = !ids.length || !this.net;
    box.innerHTML = ids.length ? ids.map(function (id, i) { return '<button type="button" class="pchip' + (h.players[id].on ? '' : ' off') + '" data-kick="' + esc(id) + '" style="--i:' + (i % 8) + '" title="Bấm để mời ra khỏi phòng">' + esc(h.players[id].nick) + '</button>'; }).join('') : '<p class="muted">' + esc(this.t('scan')) + '…</p>';
  };
  ArenaHost.prototype.paintCount = function () { var el = $('#aq-count', this.root); if (el) el.textContent = this.answered() + '/' + this.active().length + ' ' + this.t('answered'); };
  ArenaHost.prototype.paintTime = function () {
    var left = Math.max(0, this.deadline - Date.now()), el = $('#aq-time', this.root), bar = $('#aq-bar', this.root);
    if (el) el.textContent = Math.ceil(left / 1000); if (bar) bar.style.width = (left / (this.opts.secs * 1000) * 100).toFixed(1) + '%';
  };
  ArenaHost.prototype.startGame = function () {
    var h = this; EOT.novaFx('start'); this.qs = EOT.shuffle(this.all).slice(0, this.opts.count); this.order.forEach(function (id) { var p = h.players[id]; p.score = 0; p.last = 0; p.ans = []; });
    this.qi = -1; this.gameN++; EOT.track('arena_start', { n: this.active().length, pace: this.opts.pace });
    if (this.opts.pace === 'self') this.runSelf(); else this.ask();
  };
  /* nhịp "mỗi em tự làm": gửi cả bộ câu hỏi (không kèm đáp án) cho điện thoại, theo dõi tiến độ, chấm khi thu bài */
  ArenaHost.prototype.runSelf = function () {
    var h = this, n = 0; this.phase = 'run'; this.cv = Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); this.deadline = this.opts.limit ? Date.now() + this.opts.limit * 60000 : 0;
    if (this.net && this.net.setContent) this.net.setContent(this.cv, this.qs.map(wireQ));
    this.sync(); this.render();
    this.timers.forEach(clearInterval); this.timers = [setInterval(function () { if (h.phase !== 'run') return; h.paintRun(); if (++n % 20 === 0) h.sync(); if (h.deadline && Date.now() >= h.deadline) h.collect(); }, 500)];
  };
  ArenaHost.prototype.paintRun = function () {
    var h = this, ids = this.active(), n = this.qs.length, doneN = 0, grid = $('#prog-grid', this.root), head = $('#arun-h', this.root), tm = $('#aq-time', this.root); if (!grid) return;
    grid.innerHTML = ids.map(function (id) { var p = h.players[id], k = Math.min(n, p.ans.filter(Boolean).length); if (k >= n) doneN++;
      return '<div class="prog' + (k >= n ? ' done' : '') + (p.on ? '' : ' off') + '"><span class="prog-name">' + esc(p.nick) + '</span><span class="prog-n">' + k + '/' + n + '</span><span class="prog-bar"><i style="width:' + Math.round(k / n * 100) + '%"></i></span></div>'; }).join('');
    if (head) head.textContent = doneN + '/' + ids.length + ' ' + this.t('finished');
    if (tm && this.deadline) tm.textContent = mmss(this.deadline - Date.now());
  };
  ArenaHost.prototype.collect = function () {
    if (this.phase !== 'run') return; var h = this; this.timers.forEach(clearInterval); this.timers = [];
    this.active().forEach(function (id) { var p = h.players[id]; p.score = 0; p.last = 0; h.qs.forEach(function (q, i) { if (ansOk(q, p.ans[i])) p.score += 100; }); });
    this.qi = this.qs.length - 1; this.phase = 'final'; this.sync(); this.render(); EOT.track('arena_finish', { n: this.active().length, pace: 'self' });
  };
  ArenaHost.prototype.csv = function () {
    var h = this, cell = function (v) { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    var rows = [['Hạng', 'Tên', 'Điểm', 'Số câu đúng', 'Số câu']].concat(this.ranked().map(function (r) {
      var ok = 0; h.qs.forEach(function (q, i) { if (ansOk(q, h.players[r.id].ans[i])) ok++; }); return [r.rank, r.nick, r.score, ok, h.qs.length]; }));
    var text = '\ufeff' + rows.map(function (r) { return r.map(cell).join(','); }).join('\r\n'), say = EOT.toast || function () {};
    EOT.saveBlob('engonow-teach-bang-diem.csv', new Blob([text], { type: 'text/csv;charset=utf-8' })).then(function () { say('Đã tải bảng điểm.', 'ok'); }, function (er) { say(er && er.code === 'declined' ? 'Thầy cô đã huỷ lưu file.' : 'Chưa lưu được file ở chế độ xem này.', 'no'); });
  };
  ArenaHost.prototype.ask = function () {
    var h = this; this.qi++; this.cur = this.qs[this.qi]; this.phase = 'question'; this.showWrong = false; this.deadline = Date.now() + this.opts.secs * 1000; this.sync(); this.render();
    /* câu điền từ: điện thoại tự gửi phần đang gõ khi sắp hết giờ, nên chờ thêm 1,5 giây cho tin kịp tới */
    var grace = this.cur.fill ? 1500 : 0;
    this.timers.forEach(clearInterval); this.timers = [setInterval(function () { if (h.phase !== 'question') return; h.paintTime(); if (Date.now() >= h.deadline + grace) h.reveal(); }, 200)];
  };
  ArenaHost.prototype.reveal = function () {
    if (this.phase !== 'question') return; var h = this; this.timers.forEach(clearInterval); this.timers = [];
    this.active().forEach(function (id) { var p = h.players[id], a = p.ans[h.qi]; p.last = 0; if (ansOk(h.cur, a)) { p.last = 100 + (h.opts.speed ? Math.round(50 * (1 - a.ms / (h.opts.secs * 1000))) : 0); p.score += p.last; } });
    this.phase = 'reveal'; this.sync(); this.render();
  };
  ArenaHost.prototype.click = function (e) {
    if (codeClick(this, e)) return;
    var b = e.target.closest('button'); if (!b) return; var a = b.dataset.act, h = this;
    if (b.dataset.lang) { this.lang = b.dataset.lang; this.sync(); this.render(); }
    else if (b.dataset.count && this.phase === 'lobby') { this.opts.count = +b.dataset.count; this.render(); }
    else if (b.dataset.secs && this.phase === 'lobby') { this.opts.secs = +b.dataset.secs; this.render(); }
    else if (b.dataset.form && this.phase === 'lobby' && this.forms) { this.form = b.dataset.form === 'fill' ? 'fill' : 'quiz'; this.all = EOT.toQuiz(this.set, this.form); this.opts.count = Math.min(8, this.all.length); this.fitSecs(); this.render(); }
    else if (a === 'wrongs' && this.phase === 'reveal') { this.showWrong = !this.showWrong; this.render(); }
    else if (b.dataset.pace && this.phase === 'lobby') { this.opts.pace = b.dataset.pace === 'self' ? 'self' : 'live'; this.sync(); this.render(); }
    else if (b.dataset.limit !== undefined && this.phase === 'lobby') { this.opts.limit = +b.dataset.limit || 0; this.render(); }
    else if (a === 'collect') this.collect();
    else if (a === 'csv') this.csv();
    else if (b.dataset.kick) { if (b.dataset.sure) { this.kicked[b.dataset.kick] = 1; this.sync(); this.paintPlayers(); } else { b.dataset.sure = '1'; b.classList.add('sure'); b.textContent = 'Mời ra? Bấm lần nữa'; setTimeout(function () { if (h.phase === 'lobby') h.paintPlayers(); }, 3000); } }
    else if (a === 'full') toggleFull(this.root);
    else if (a === 'exit') { if (this.hooks.onExit) this.hooks.onExit(); }
    else if (a === 'start' && this.active().length) this.startGame();
    else if (a === 'reveal') this.reveal();
    else if (a === 'board') { this.phase = 'board'; this.sync(); this.render(); }
    else if (a === 'next') { if (this.qi >= this.qs.length - 1) { this.phase = 'final'; this.sync(); this.render(); EOT.track('arena_finish', { n: this.active().length }); } else this.ask(); }
    else if (a === 'again') { this.phase = 'lobby'; if (this.net && this.net.setContent) this.net.setContent('', null); this.sync(); this.render(); }
  };
  ArenaHost.prototype.change = function (e) {
    if (e.target.id === 'opt-speed') this.opts.speed = e.target.checked; else if (e.target.id === 'opt-names') { this.opts.names = e.target.checked; this.sync(); }
  };

  /* ═════════ Thảo luận: màn giáo viên ═════════ */
  /* bốn kiểu câu hỏi. cap: số ý mỗi em gửi được; max: số ký tự mỗi ý; words: số từ mỗi ý (Đoạn văn tính theo từ, max là trần ký tự để chặn tin quá lớn) */
  var DT = {
    poll: { vi: 'Bình chọn', short: 'Chọn một ý, thanh kết quả chạy trực tiếp', ph: 'Ví dụ: Các em hiểu bài hôm nay đến đâu?', show: 'Hiện kết quả', hide: 'Ẩn kết quả' },
    open: { vi: 'Câu hỏi mở', short: 'Mỗi em gửi tối đa 3 ý ngắn', cap: 3, max: 140, ph: 'Ví dụ: Điều em còn thắc mắc về bài hôm nay là gì?', show: 'Hiện câu trả lời', hide: 'Ẩn câu trả lời', note: 'Mỗi học sinh gửi được tối đa 3 ý, mỗi ý 140 ký tự.' },
    cloud: { vi: 'Đám mây từ', short: 'Từ được gửi nhiều thì hiện càng to', cap: 3, max: 24, ph: 'Ví dụ: Một từ em nghĩ tới khi nghe "environment"?', show: 'Hiện đám mây từ', hide: 'Ẩn đám mây từ', note: 'Mỗi học sinh gửi được tối đa 3 từ hoặc cụm từ ngắn (24 ký tự). Từ nào được gửi nhiều thì hiện càng to. Bấm vào một từ để ẩn từ đó.' },
    passage: { vi: 'Đoạn văn', short: 'Mỗi em viết một đoạn tối đa 300 từ', cap: 1, max: 3000, words: 300, ph: 'Ví dụ: Viết 3 đến 4 câu tóm tắt bài đọc hôm nay.', show: 'Hiện các đoạn văn', hide: 'Ẩn các đoạn văn', note: 'Mỗi học sinh gửi một đoạn văn tối đa 300 từ. Thầy cô chiếu từng bài; tên người viết chỉ hiện khi thầy cô bật cho học sinh tự đặt tên.' }
  };
  function DiscussHost(root, hooks) {
    var h = this; this.root = root; this.hooks = hooks || {}; this.pin = newPin(); this.lang = 'vi'; this.round = 0; this.phase = 'setup'; this.type = 'poll';
    this.draft = { prompt: '', options: 'Đã hiểu rõ\nCần thầy cô giảng lại một phần\nChưa hiểu' }; this.votes = {}; this.msgs = []; this.seen = {}; this.wall = false; this.net = null; this.kind = 'local'; this.err = ''; this.count = 0;
    this.hidW = {}; this.pi = 0; this.present = false; this.names = true; this.hideRes = false; this.resp = {};
    this.body = hostFrame(root, 'Thảo luận', pinChip(this.pin) + '<button type="button" class="btn btn-quiet btn-sm" data-act="present" aria-pressed="false">Trình chiếu</button>' + fullBtn() + '<button type="button" class="btn btn-quiet btn-sm" data-act="exit">Đóng phòng</button>');
    root.onclick = function (e) { h.click(e); }; root.oninput = function (e) { if (e.target.id === 'ds-prompt') h.draft.prompt = e.target.value; else if (e.target.id === 'ds-options') h.draft.options = e.target.value; };
    root.onchange = function (e) { if (e.target.id === 'ds-names') { h.names = e.target.checked; h.sync(); } else if (e.target.id === 'ds-hide') h.hideRes = e.target.checked; };
    transport().then(function (tp) { h.kind = tp.kind; return tp.host(h.pin, { players: function (list) { h.onPlayers(list); } }); })
      .then(function (net) { if (h.dead) { net.close(); return; } h.net = net; h.sync(); h.render(); }, function (er) { h.err = (er && er.message) || 'Không mở được phòng.'; h.render(); });
    this.render(); EOT.track('discuss_open', {});
  }
  DiscussHost.prototype.destroy = function () { this.dead = true; if (this.net) this.net.close(); document.body.classList.remove('playing'); if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen(); } catch (e) { /* bỏ qua */ } } };
  DiscussHost.prototype.sync = function () {
    if (!this.net) return; var s = { k: 'discuss', ph: this.phase, lang: this.lang, r: this.round, n: this.count, names: this.names };
    if (this.phase === 'collect' || this.phase === 'closed') { s.type = this.type; s.prompt = this.prompt; if (this.type === 'poll') s.options = this.options; else { s.cap = DT[this.type].cap; s.max = DT[this.type].max; if (DT[this.type].words) s.words = DT[this.type].words; } }
    this.net.setState(s);
  };
  DiscussHost.prototype.onPlayers = function (list) {
    var h = this, changed = false, n = list.filter(function (p) { return p.on; }).length, moved = n !== this.count; this.count = n;
    if (this.phase === 'collect') list.forEach(function (p) {
      var d = p && p.state && p.state.d; if (!d || parseInt(d.r, 10) !== h.round) return; var nick = clean(p.state.nick, 16);
      /* bình chọn: học sinh đổi được lựa chọn tới khi thầy cô đóng nhận câu trả lời */
      if (h.type === 'poll') { var v = parseInt(d.v, 10); if (v >= 0 && v < h.options.length && h.votes[p.id] !== v) { h.votes[p.id] = v; h.resp[p.id] = 1; changed = true; } }
      else if (Array.isArray(d.m)) d.m.slice(0, DT[h.type].cap).forEach(function (m, k) { var key = p.id + ':' + k, text = cutWords(clean(m, DT[h.type].max), DT[h.type].words); if (text && !h.seen[key] && h.msgs.length < 400) { h.seen[key] = 1; h.resp[p.id] = 1; h.msgs.push({ key: key, text: text, nick: nick, hidden: false, fresh: true }); changed = true; } });
    });
    if (changed) this.paintResults();
    this.paintCount(); if (moved) this.sync();   /* số người trong phòng đổi thì báo lại cho điện thoại */
  };
  DiscussHost.prototype.paintCount = function () {
    var c = $('#ds-count', this.root), r = $('#ds-resp', this.root), got = Object.keys(this.resp).length;
    if (c) c.textContent = this.count; if (r) { countTo($('b', r), got); var of = $('i', r); if (of) of.textContent = Math.max(this.count, got); }
  };
  DiscussHost.prototype.render = function () {
    var h = this, b = this.body;
    if (this.err) { b.innerHTML = '<div class="live-msg"><p class="form-msg no">' + esc(this.err) + '</p><button type="button" class="btn btn-line" data-act="exit">Quay lại</button></div>'; return; }
    if (this.phase === 'setup') {
      b.innerHTML = '<div class="lobby"><div class="lobby-left">' + lobbyHTML(this.pin, this.kind, this.lang) + '</div><div class="lobby-right"><h2 class="lobby-h">Đặt câu hỏi cho cả lớp</h2>' +
        EOT.ddHTML('dt', 'Kiểu câu hỏi', ['poll', 'open', 'cloud', 'passage'].map(function (k) { return [k, DT[k].vi, DT[k].short]; }), h.type, function (v) { return 'data-type="' + v + '"'; }) +
        '<div class="field"><label class="label" for="ds-prompt">Câu hỏi</label><textarea class="input" id="ds-prompt" rows="2" maxlength="240" placeholder="' + esc(DT[this.type].ph) + '">' + esc(this.draft.prompt) + '</textarea></div>' +
        (this.type === 'poll' ? '<div class="field"><label class="label" for="ds-options">Các lựa chọn, mỗi dòng một ý (2 đến 6)</label><textarea class="input" id="ds-options" rows="4">' + esc(this.draft.options) + '</textarea></div>'
          : '<p class="muted small">' + esc(DT[this.type].note) + ' Câu trả lời được giữ kín cho tới khi thầy cô bấm "' + esc(DT[this.type].show) + '", và thầy cô ẩn được từng mục.</p>') +
        '<label class="check"><input type="checkbox" id="ds-names"' + (this.names ? ' checked' : '') + '><span>Cho học sinh tự đặt tên, tên hiện kèm câu trả lời (bỏ dấu này thì mỗi em nhận một tên ngẫu nhiên)</span></label>' +
        (this.type === 'poll' ? '<label class="check"><input type="checkbox" id="ds-hide"' + (this.hideRes ? ' checked' : '') + '><span>Giữ kín kết quả tới khi thầy cô bấm hiện, để học sinh không chọn theo số đông</span></label>' : '') +
        '<p class="form-msg" id="ds-msg" aria-live="polite"></p><div class="row"><button type="button" class="btn btn-primary btn-lg" data-act="open"' + (this.net ? '' : ' disabled') + '>Gửi câu hỏi cho lớp</button></div></div></div>'; return;
    }
    b.innerHTML = '<div class="ds"><div class="ds-main"><p class="eyebrow">' + esc(DT[this.type].vi) + (this.phase === 'closed' ? ' · đã đóng' : '') + '</p><div class="aq-text">' + esc(this.prompt) + '</div><p class="ds-meter" id="ds-resp"><b>0</b>/<i>0</i> <span>đã trả lời</span></p><div id="ds-results"></div>' +
      '<div class="row">' + (this.type !== 'poll' || this.hideRes ? '<button type="button" class="btn btn-primary" data-act="wall">' + esc(this.wall ? DT[this.type].hide : DT[this.type].show) + '</button>' : '') +
      (this.phase === 'collect' ? '<button type="button" class="btn btn-line" data-act="close">Đóng nhận câu trả lời</button>' : '') + '<button type="button" class="btn btn-quiet" data-act="new">Câu hỏi mới</button></div></div>' +
      '<aside class="ds-side">' + (this.kind === 'local' ? '' : '<button type="button" class="qr qr-sm qr-btn" data-act="code" title="Phóng to mã QR" aria-label="Phóng to mã QR">' + qrSvg(joinUrl(this.pin)) + '</button>') + '<p class="pin pin-sm">' + this.pin.split('').map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</p><p class="muted small"><span id="ds-count">' + this.count + '</span> người đang trong phòng</p></aside></div>';
    this.paintResults(); this.paintCount(); if (this.codeOpen) codeOverlay(this, true);
  };
  DiscussHost.prototype.paintResults = function () {
    var h = this, box = $('#ds-results', this.root); if (!box) return;
    if (this.type === 'poll') {
      var counts = this.options.map(function () { return 0; }), total = 0; Object.keys(this.votes).forEach(function (id) { counts[h.votes[id]]++; total++; });
      if (this.hideRes && !this.wall) {
        if (!$('#wall-n', box)) box.innerHTML = '<div class="wall-wait"><div class="wall-n" id="wall-n">0</div><p>lượt chọn đã nhận, đang giữ kín</p></div>';
        countTo($('#wall-n', box), total); return;
      }
      /* dựng khung một lần rồi chỉ đổi bề rộng thanh và con số, để thanh chạy dần thay vì nhảy */
      var ul = $('.poll', box), top = Math.max.apply(null, counts);
      if (!ul || ul.children.length !== this.options.length) {
        box.innerHTML = '<ul class="poll">' + this.options.map(function (o) { return '<li><span class="poll-t">' + esc(o) + '</span><span class="poll-bar"><i style="width:0%"></i></span><span class="poll-n"><b class="poll-c">0</b> · <b class="poll-p">0</b>%</span></li>'; }).join('') + '</ul><p class="muted small"><b id="poll-total">0</b> lượt chọn</p>';
        ul = $('.poll', box); void ul.offsetWidth;
      }
      Array.prototype.forEach.call(ul.children, function (li, i) {
        var pct = total ? Math.round(counts[i] / total * 100) : 0; li.classList.toggle('lead', total > 0 && counts[i] === top);
        $('.poll-bar i', li).style.width = pct + '%'; countTo($('.poll-c', li), counts[i]); countTo($('.poll-p', li), pct);
      });
      countTo($('#poll-total', box), total);
    } else if (this.type === 'cloud' && this.wall) {
      /* gộp các từ giống nhau (không phân biệt hoa thường); cỡ chữ theo số lần được gửi; vị trí giữ nguyên khi có từ mới */
      var groups = {}, keys = [], top = 1;
      this.msgs.forEach(function (m) { var k = m.text.toLocaleLowerCase('vi'); if (h.hidW[k]) return; if (!groups[k]) { groups[k] = { text: m.text, n: 0 }; keys.push(k); } groups[k].n++; if (groups[k].n > top) top = groups[k].n; });
      keys.sort(function (x, y) { return EOT.hash(x) < EOT.hash(y) ? -1 : 1; });
      if (!keys.length) { box.innerHTML = '<p class="muted">Chưa có từ nào.</p>'; return; }
      var cloud = $('#cloud', box), have = {}, prev = null;
      if (!cloud) { box.innerHTML = '<div class="cloud" id="cloud"></div><p class="muted small" id="cloud-n"></p>'; cloud = $('#cloud', box); }
      Array.prototype.slice.call(cloud.children).forEach(function (el) { if (groups[el.dataset.word]) have[el.dataset.word] = el; else cloud.removeChild(el); });
      keys.forEach(function (k) {
        var g = groups[k], lvl = top > 1 ? 1 + Math.round(4 * (g.n - 1) / (top - 1)) : 2, hv = parseInt(EOT.hash(k), 36), el = have[k];
        if (!el) { el = document.createElement('button'); el.type = 'button'; el.dataset.word = k; el.title = 'Bấm để ẩn từ này'; el.style.setProperty('--r', ((hv % 7) - 3) + 'deg'); cloud.insertBefore(el, prev ? prev.nextSibling : cloud.firstChild); }
        el.className = 'cw s' + lvl + ' k' + (hv % 4); el.innerHTML = esc(g.text) + (g.n > 1 ? '<sup>' + g.n + '</sup>' : ''); prev = el;
      });
      $('#cloud-n', box).textContent = this.msgs.length + ' từ đã nhận · ' + keys.length + ' từ khác nhau';
    } else if (this.type === 'passage' && this.wall) {
      var list = this.msgs.filter(function (m) { return !m.hidden; }); if (this.pi >= list.length) this.pi = Math.max(0, list.length - 1);
      var cur = list[this.pi];
      var size = cur ? (cur.text.length > 1300 ? ' xlong' : (cur.text.length > 650 ? ' long' : '')) : '';   /* bài dài thì chữ nhỏ lại để đọc được trên một màn chiếu */
      box.innerHTML = cur ? '<div class="psg"><div class="psg-card' + size + '" id="psg-card">' + esc(cur.text) + (this.names && cur.nick ? '<span class="note-by">' + esc(cur.nick) + '</span>' : '') + '</div><div class="psg-nav"><button type="button" class="btn btn-line" data-act="psg-prev"' + (this.pi ? '' : ' disabled') + '>← Bài trước</button><span class="psg-n" id="psg-n">' + (this.pi + 1) + '/' + list.length + '</span>' +
        '<button type="button" class="btn btn-line" data-act="psg-next"' + (this.pi < list.length - 1 ? '' : ' disabled') + '>Bài sau →</button><button type="button" class="btn btn-quiet btn-sm" data-hide="' + esc(cur.key) + '">Ẩn bài này</button></div></div>' : '<p class="muted">Chưa có đoạn văn nào.</p>';
    } else {
      var shown = this.msgs.filter(function (m) { return !m.hidden; });
      box.innerHTML = this.wall ? (shown.length ? '<div class="wall">' + shown.map(function (m, i) { var fresh = m.fresh; m.fresh = false; return '<div class="note' + (fresh ? ' fresh' : '') + '" style="--r:' + ((i * 37) % 7 - 3) + 'deg"><p>' + esc(m.text) + '</p>' + (h.names && m.nick ? '<span class="note-by">' + esc(m.nick) + '</span>' : '') + '<button type="button" class="note-x" data-hide="' + esc(m.key) + '" aria-label="Ẩn thẻ này">Ẩn</button></div>'; }).join('') + '</div>' : '<p class="muted">Chưa có câu trả lời nào.</p>')
        : '<div class="wall-wait"><div class="wall-n" id="wall-n" data-v="' + this.msgs.length + '">' + this.msgs.length + '</div><p>câu trả lời đã nhận, đang giữ kín</p></div>';
    }
  };
  DiscussHost.prototype.click = function (e) {
    if (codeClick(this, e)) return;
    var b = e.target.closest('button'); if (!b) return; var a = b.dataset.act;
    if (b.dataset.type) { this.type = b.dataset.type; this.render(); }
    else if (b.dataset.hide) { this.msgs.forEach(function (m) { if (m.key === b.dataset.hide) m.hidden = true; }); this.paintResults(); }
    else if (b.dataset.word !== undefined) { this.hidW[b.dataset.word] = 1; this.paintResults(); }
    else if (a === 'psg-prev') { this.pi = Math.max(0, this.pi - 1); this.paintResults(); }
    else if (a === 'psg-next') { this.pi++; this.paintResults(); }
    else if (a === 'present') {
      this.present = !this.present; var st = $('#stage', this.root); if (st) st.classList.toggle('present', this.present); b.setAttribute('aria-pressed', String(this.present));
      if (this.present && !document.fullscreenElement) toggleFull(this.root);
    }
    else if (a === 'full') toggleFull(this.root);
    else if (a === 'exit') { if (this.hooks.onExit) this.hooks.onExit(); }
    else if (a === 'open') {
      var prompt = clean(this.draft.prompt, 240), opts = this.draft.options.split('\n').map(function (x) { return clean(x, 80); }).filter(Boolean).slice(0, 6), msg = $('#ds-msg', this.root);
      if (!prompt) { msg.textContent = 'Thầy cô chưa nhập câu hỏi.'; msg.className = 'form-msg no'; return; }
      if (this.type === 'poll' && opts.length < 2) { msg.textContent = 'Bình chọn cần ít nhất hai lựa chọn.'; msg.className = 'form-msg no'; return; }
      this.round++; this.prompt = prompt; this.options = opts; this.votes = {}; this.msgs = []; this.seen = {}; this.resp = {}; this.hidW = {}; this.pi = 0; this.wall = false; this.phase = 'collect'; this.sync(); this.render(); EOT.track('discuss_ask', { t: this.type });
    }
    else if (a === 'wall') { this.wall = !this.wall; this.render(); }
    else if (a === 'close') { this.phase = 'closed'; this.sync(); this.render(); }
    else if (a === 'new') { this.phase = 'setup'; this.draft.prompt = ''; this.sync(); this.render(); }
  };

  /* ═════════ Màn điện thoại của học sinh ═════════ */
  function Player(root, pin) {
    var p = this; this.root = root; this.pin = /^\d{6}$/.test(pin || '') ? pin : ''; this.auto = autoNick(); this.mine = ''; this.nick = this.auto; this.host = null; this.net = null; this.a = []; this.d = null; this.err = ''; this.waited = false;
    this.sid = newId(); this.content = null; this.runEnd = 0; this.dmax = 140; this.dwords = 0; this.draft = null; this.lockUntil = 0; this.kind = ''; this.renaming = false;
    this.asm = assembler(function (v, all) { p.content = { v: v, qs: all.slice(0, 60) }; if (p.host && p.host.ph === 'run') { p.push(); p.render(); } });
    document.body.classList.add('playing', 'phone');
    root.onclick = function (e) { p.click(e); }; root.onsubmit = function (e) { e.preventDefault(); p.submit(e); };
    root.oninput = function (e) {
      if (e.target.dataset && e.target.dataset.blank !== undefined && p.fkey) { p.fdraft = { k: p.fkey, v: EOT.fillRead(root, 3) }; return; }   /* chữ đang gõ vào chỗ trống: giữ lại khi màn hình vẽ lại */
      if (e.target.id !== 'pl-text') return; p.saveDraft(e.target.value); p.paintLeft(e.target.value);
    };
    this.tick = setInterval(function () { var el = $('#pl-clock', root); if (el && p.runEnd) el.textContent = mmss(p.runEnd - Date.now()); p.fillTick(); }, 500);
    if (this.pin) this.connect(); else this.render();
  }
  /* giữ mã người chơi và câu đã trả lời trong tab này, để lỡ tải lại trang thì vào lại đúng chỗ */
  Player.prototype.restore = function () {
    try { var o = JSON.parse(window.sessionStorage.getItem('eot.live.' + this.pin) || 'null'); if (!o || !okId(o.id) || Date.now() - o.at > 3 * 3600e3) return;
      this.sid = o.id; this.g = o.g; if (clean(o.auto, 16)) this.auto = clean(o.auto, 16); this.mine = clean(o.mine, 16); this.nick = this.mine || this.auto; if (Array.isArray(o.a)) this.a = o.a.slice(0, 60); if (o.d && typeof o.d === 'object') this.d = o.d; if (o.w && typeof o.w === 'object' && typeof o.w.t === 'string') this.draft = { r: o.w.r, t: o.w.t.slice(0, 3000) }; } catch (e) { /* bắt đầu mới */ }
  };
  Player.prototype.keep = function () { try { window.sessionStorage.setItem('eot.live.' + this.pin, JSON.stringify({ id: this.sid, g: this.g, auto: this.auto, mine: this.mine, a: this.a, d: this.d, w: this.draft, at: Date.now() })); } catch (e) { /* không lưu được thì thôi */ } };
  /* phần đang gõ dở ở Thảo luận: giữ lại khi màn hình vẽ lại (thầy cô đổi ngôn ngữ, bật tắt đặt tên, em đổi tên) và khi lỡ tải lại trang */
  Player.prototype.saveDraft = function (v) {
    var p = this, s = this.host; if (!s || s.k !== 'discuss') return;
    this.draft = v ? { r: s.r, t: String(v).slice(0, 3000) } : null;
    clearTimeout(this.dt); this.dt = setTimeout(function () { if (!p.dead) p.keep(); }, 400);
  };
  Player.prototype.paintLeft = function (v) {
    var c = $('#pl-left', this.root); if (!c) return;
    if (!this.dwords) { c.textContent = this.dmax - v.length; return; }
    var n = wordsOf(v), over = n > this.dwords, msg = $('#pl-msg', this.root);
    c.textContent = n; c.parentNode.classList.toggle('over', over); if (msg) msg.textContent = over ? this.t('tooLong').replace('{n}', this.dwords) : '';
  };
  Player.prototype.t = function (k) { return L[(this.host && this.host.lang === 'en') ? 'en' : 'vi'][k]; };
  Player.prototype.destroy = function () { this.dead = true; clearTimeout(this.wt); clearTimeout(this.dt); clearInterval(this.tick); if (this.net) this.net.close(); document.body.classList.remove('playing', 'phone'); };
  Player.prototype.connect = function () {
    var p = this; this.restore();
    if (this._typed !== undefined) { if (this._typed) this.mine = this._typed; this._typed = undefined; this.nick = this.mine || this.auto; }   /* tên vừa gõ ở màn nhập mã */
    this.render();
    this.wt = setTimeout(function () { p.waited = true; if (!p.host) p.render(); }, 6000);
    transport().then(function (tp) { p.kind = tp.kind; if (p.waited && !p.host) p.render(); return tp.join(p.pin, { host: function (s) { p.onHost(s); }, part: function (m) { p.asm(m); } }, { id: p.sid }); }).then(function (net) { if (p.dead) { net.close(); return; } p.net = net; p.push(); }, function (er) { p.err = (er && er.message) || 'Không vào được phòng.'; p.render(); });
  };
  Player.prototype.push = function () {
    if (!this.net) return; var s = { nick: this.nick }, h = this.host; if (this.a.length) s.a = this.a; if (this.d) s.d = this.d;
    if (h && h.k === 'arena' && h.ph === 'run' && h.cv && !(this.content && this.content.v === h.cv)) s.need = h.cv;
    this.net.setState(s); this.keep();
  };
  Player.prototype.onHost = function (s) {
    if (!s || typeof s !== 'object') return; var prev = this.host || {}, first = !this.host;
    this.host = s;
    /* giáo viên tắt "tự đặt tên" thì quay về tên ngẫu nhiên; bật lại thì dùng tên em đã đặt */
    var want = s.names === false ? this.auto : (this.mine || this.auto); if (want !== this.nick) { this.nick = want; if (!first) this.push(); }
    if (first) this.push();
    if (s.k === 'arena') {
      if (s.g !== this.g) { if (this.g !== undefined || s.ph === 'lobby') this.a = []; this.g = s.g; }
      if (s.ph === 'lobby' && prev.ph !== 'lobby') { this.a = []; this.content = null; this.push(); }
      /* s.left chỉ đúng ở lần đầu câu hỏi tới: các lần gửi nhắc lại sau đó mang con số cũ */
      if (s.ph === 'question' && (prev.ph !== 'question' || prev.qi !== s.qi)) { this.shownAt = Date.now(); this.qEnd = s.left >= 0 && !first ? Date.now() + s.left : 0; }
      if (s.ph !== 'question') this.qEnd = 0;
      if (s.ph === 'run' && (prev.ph !== 'run' || prev.cv !== s.cv)) { if (prev.cv && prev.cv !== s.cv) this.a = []; this.push(); }
      if (s.ph === 'run') this.runEnd = s.left >= 0 ? Date.now() + s.left : 0;
    }
    /* sang câu hỏi mới mới xoá câu trả lời cũ; tải lại trang giữa chừng thì giữ nguyên phần đã gửi */
    if (s.k === 'discuss' && this.d && this.d.r !== s.r) { this.d = null; this.keep(); }
    if (s.k === 'discuss' && this.draft && this.draft.r !== s.r) { this.draft = null; this.keep(); }
    if (!s.names) this.renaming = false;
    var key = [s.k, s.ph, s.qi, s.r, s.lang, s.names, (s.kicked || []).length, s.ans, s.cv, s.type].join('|');
    if (key !== this.key) { this.key = key; this.render(); if (s.k === 'arena' && s.ph === 'reveal') this.cheer(); } else this.paintLive();
  };
  Player.prototype.me = function () { var id = this.net ? this.net.id() : ''; return { id: id, sc: (this.host && this.host.sc && this.host.sc[id]) || null, kicked: !!(this.host && Array.isArray(this.host.kicked) && this.host.kicked.indexOf(id) >= 0) }; };
  /* đúng hay sai ở máy học sinh. key là số lựa chọn (trắc nghiệm) hoặc mảng đáp án từng chỗ trống (điền từ) */
  function mineOk(mine, key) { if (!mine) return false; if (Array.isArray(key)) return Array.isArray(mine[2]) && EOT.fillMark(key.slice(0, 3).map(function (k) { return clean(k, 400); }), mine[2]).every(function (r) { return r === 'ok'; }); return mine[0] === key; }
  Player.prototype.cheer = function () { var s = this.host, mine = this.a[s.qi]; if (mineOk(mine, s.ans)) { EOT.confetti(26); } else if (mine) EOT.novaFx('no'); };
  /* câu điền từ đang mở: form gõ, chữ đang gõ được giữ theo khoá fkey */
  Player.prototype.fillFormHTML = function (shape, hint, key, t) {
    this.fkey = key; var vals = this.fdraft && this.fdraft.k === key ? this.fdraft.v : [];
    return '<form id="fill-form" class="idea-form fill-form" novalidate><p class="label">' + esc(t('typeAns')) + '</p><div class="pq-text fill-text">' + EOT.fillInputs(shape, { vals: vals, label: t('blank') }) + '</div>' +
      (hint ? '<p class="fill-hint">' + esc(t('hint')) + ': ' + rich(clean(hint, 120)) + '</p>' : '') + '<p class="form-msg no" id="fill-msg" aria-live="polite"></p><button type="submit" class="btn btn-primary btn-lg">' + esc(t('sendAns')) + '</button></form>';
  };
  Player.prototype.fillSend = function (auto) {
    var s = this.host; if (!s || s.k !== 'arena' || !this.fkey || !$('#fill-form', this.root)) return;
    var vals = EOT.fillRead(this.root, 3), any = vals.some(Boolean);
    if (!any) { if (!auto) { var el = $('.gap-in', this.root); if (el) el.focus(); } return; }
    if (s.ph === 'question' && !this.a[s.qi]) { this.a[s.qi] = [-1, Math.max(0, Date.now() - (this.shownAt || Date.now())), vals]; for (var i = 0; i < this.a.length; i++) if (this.a[i] === undefined) this.a[i] = null; }
    else if (s.ph === 'run' && this.content) { var at = 0, n = Math.min(60, parseInt(s.qn, 10) || this.content.qs.length); while (at < n && this.a[at]) at++; if (at >= n) return; this.a[at] = [-1, 0, vals]; }
    else return;
    this.fdraft = null; this.fkey = ''; this.push(); this.render(); if (!auto) buzz();
  };
  /* cả lớp cùng trả lời: sắp hết giờ mà em chưa bấm gửi thì máy tự gửi phần đang gõ */
  Player.prototype.fillTick = function () {
    var s = this.host, el = $('#pl-qclock', this.root); if (!s || s.k !== 'arena' || s.ph !== 'question' || !this.qEnd) return;
    var left = this.qEnd - Date.now(); if (el) el.textContent = Math.max(0, Math.ceil(left / 1000));
    if (left <= 700 && !this.a[s.qi] && $('#fill-form', this.root)) this.fillSend(true);
  };
  Player.prototype.paintLive = function () { var n = $('#pl-n', this.root); if (n && this.host) n.textContent = this.host.n || 0; };
  Player.prototype.inRoom = function () { var s = this.host; return !!(this.pin && s && s.ph !== 'ended' && !this.me().kicked); };
  Player.prototype.canRename = function () { var s = this.host; return !!(s && s.names && s.ph !== 'ended'); };
  Player.prototype.frame = function (inner, pose) {
    var can = this.canRename(), t = this, nick = can ? '<button type="button" class="phone-nick can" data-act="rename" title="' + esc(this.t('tapName')) + '" aria-label="' + esc(this.t('rename')) + ': ' + esc(this.nick) + '">' + esc(this.nick) + '<span class="phone-nick-e" aria-hidden="true">' + esc(this.t('editShort')) + '</span></button>' : '<span class="phone-nick">' + esc(this.nick) + '</span>';
    this.root.innerHTML = '<section class="phone-page"><header class="phone-top"><img src="assets/logo-engonow.png" alt="ENGONOW" width="108" height="36">' + nick + '</header><nav class="phone-nav"><button type="button" class="phone-leave" data-act="leave">‹ ' + esc(this.t(this.inRoom() ? 'leave' : 'home')) + '</button></nav><div class="phone-body">' +
      (can && this.renaming ? this.nameForm(function (k) { return t.t(k); }) : '') + (pose ? '<div class="phone-nova">' + EOT.nova(pose) + '</div>' : '') + inner + '</div></section>';
  };
  Player.prototype.render = function () {
    var p = this, t = function (k) { return p.t(k); }, s = this.host, me = this.me();
    if (!this.pin) { this.frame('<form class="join-form" id="join-form" novalidate><h1>' + esc(t('joinTitle')) + '</h1><label class="label" for="join-pin">' + esc(t('pin6')) + '</label><input class="input pin-input" id="join-pin" inputmode="numeric" autocomplete="off" maxlength="6" pattern="[0-9]{6}"><label class="label" for="join-name">' + esc(t('nameOpt')) + '</label><input class="input" id="join-name" maxlength="16" autocomplete="off" placeholder="' + esc(this.auto) + '" value="' + esc(this.mine) + '"><p class="muted small">' + esc(t('nameHint')) + '</p><p class="form-msg no" id="join-msg" aria-live="polite"></p><button type="submit" class="btn btn-primary btn-lg">' + esc(t('join')) + '</button></form>', 'wave'); return; }
    if (this.err) { this.frame('<p class="form-msg no">' + esc(this.err) + '</p><button type="button" class="btn btn-line" data-act="repin">' + esc(t('joinTitle')) + '</button>', 'think'); return; }
    if (!s) { this.frame('<h1>' + esc(t('finding')) + ' ' + esc(this.pin) + '…</h1>' + (this.waited ? '<p class="form-msg no" id="pl-notfound">' + esc(t(this.kind === 'local' ? 'noRelay' : 'notFound')) + '</p><button type="button" class="btn btn-line" data-act="repin">' + esc(t('pin6')) + '</button>' : ''), this.waited ? 'think' : 'idle'); return; }
    if (s.ph === 'ended') { this.frame('<h1>' + esc(t('ended')) + '</h1>', 'wave'); return; }
    if (me.kicked) { this.frame('<h1>' + esc(t('removed')) + '</h1>', 'think'); return; }
    if (s.k === 'arena') return this.renderArena(s, me, t);
    if (s.k === 'discuss') return this.renderDiscuss(s, t);
    this.frame('<h1>' + esc(t('waiting')) + '</h1>', 'idle');
  };
  Player.prototype.nameForm = function (t) { return '<form class="name-form" id="name-form"><label class="label" for="pl-name">' + esc(t('name')) + '</label><div class="row"><input class="input" id="pl-name" maxlength="16" autocomplete="off" value="' + esc(this.nick) + '"><button type="submit" class="btn btn-primary">' + esc(t('saveName')) + '</button>' + (this.renaming ? '<button type="button" class="btn btn-quiet" data-act="rename-no">' + esc(t('cancel')) + '</button>' : '') + '</div></form>'; };
  Player.prototype.renderArena = function (s, me, t) {
    var q = s.q || {}, opts = Array.isArray(q.o) ? q.o.slice(0, 4) : [], mine = this.a[s.qi];
    if (s.ph === 'lobby') { this.frame('<p class="eyebrow">' + esc(clean(s.title, 120)) + '</p><h1>' + esc(t('youAre')) + ' <span class="hl">' + esc(this.nick) + '</span></h1>' + (s.names && !this.renaming ? this.nameForm(t) : '') + '<p class="phone-wait">' + esc(t('waiting')) + '<span class="dots"><i></i><i></i><i></i></span></p><p class="muted small"><span id="pl-n">' + (s.n || 0) + '</span> ' + esc(t('players')) + '</p>', 'wave'); return; }
    if (s.ph === 'run') {
      var qs = this.content && this.content.v === s.cv ? this.content.qs : null, n = Math.min(60, parseInt(s.qn, 10) || (qs ? qs.length : 0)), at = 0;
      if (!qs) { this.frame('<h1>' + esc(t('loading')) + '<span class="dots"><i></i><i></i><i></i></span></h1>', 'idle'); return; }
      while (at < n && this.a[at]) at++;
      var clock = this.runEnd ? '<p class="muted small">' + esc(t('timeLeft')) + ': <strong id="pl-clock">' + mmss(this.runEnd - Date.now()) + '</strong></p>' : '';
      if (at >= n) { this.frame('<h1 class="res-ok">' + esc(t('doneAll')) + ' ' + n + '/' + n + '</h1><p class="phone-wait">' + esc(t('waitCollect')) + '<span class="dots"><i></i><i></i><i></i></span></p>' + clock, 'cheer'); return; }
      var q2 = qs[at] || {}, o2 = Array.isArray(q2.o) ? q2.o.slice(0, 4) : [], sh2 = EOT.fillShapeOk(q2.f);
      if (sh2) { this.frame('<p class="eyebrow">' + esc(t('q')) + ' ' + (at + 1) + '/' + n + '</p><div class="pq-prog"><i style="width:' + Math.round(at / n * 100) + '%"></i></div>' + clock + this.fillFormHTML(sh2, q2.h, 'run:' + s.cv + ':' + at, t)); return; }
      this.frame('<p class="eyebrow">' + esc(t('q')) + ' ' + (at + 1) + '/' + n + '</p><div class="pq-prog"><i style="width:' + Math.round(at / n * 100) + '%"></i></div>' + clock + '<div class="pq-text">' + rich(clean(q2.t, 3200)) + '</div><p class="label">' + esc(t('pick')) + '</p><div class="pq-opts">' + o2.map(function (o, i) {
        return '<button type="button" class="aopt c' + i + '" data-pick="' + i + '"><span class="aopt-s" aria-hidden="true">' + SHAPES[i] + '</span><span class="aopt-l">' + LET[i] + '</span><span class="aopt-t">' + rich(clean(o, 160)) + '</span></button>'; }).join('') + '</div>');
      this.lockUntil = Date.now() + 350; return;
    }
    if (s.ph === 'question') {
      var sh = EOT.fillShapeOk(q.f);
      if (sh && mine) { this.frame('<p class="eyebrow">' + esc(t('q')) + ' ' + (s.qi + 1) + '/' + s.qn + '</p><h1>' + esc(t('sentAns')) + '</h1><p class="pq-ans">' + esc((mine[2] || []).filter(Boolean).join(' · ')) + '</p><p class="phone-wait">' + esc(t('waitAll')) + '<span class="dots"><i></i><i></i><i></i></span></p>', 'idle'); return; }
      if (sh) { this.frame('<p class="eyebrow">' + esc(t('q')) + ' ' + (s.qi + 1) + '/' + s.qn + ' · ' + esc(t('secLeft')) + ' <strong id="pl-qclock">' + (this.qEnd ? Math.max(0, Math.ceil((this.qEnd - Date.now()) / 1000)) : '') + '</strong> ' + esc(t('sec')) + '</p>' + this.fillFormHTML(sh, q.h, 'q:' + s.g + ':' + s.qi, t)); return; }
      if (mine) { this.frame('<p class="eyebrow">' + esc(t('q')) + ' ' + (s.qi + 1) + '/' + s.qn + '</p><h1>' + esc(t('picked')) + ' <span class="hl">' + LET[mine[0]] + '</span></h1><p class="phone-wait">' + esc(t('waitAll')) + '<span class="dots"><i></i><i></i><i></i></span></p>', 'idle'); return; }
      this.frame('<p class="eyebrow">' + esc(t('q')) + ' ' + (s.qi + 1) + '/' + s.qn + '</p><div class="pq-text">' + rich(clean(q.t, 3200)) + '</div><p class="label">' + esc(t('pick')) + '</p><div class="pq-opts">' + opts.map(function (o, i) {
        return '<button type="button" class="aopt c' + i + '" data-pick="' + i + '"><span class="aopt-s" aria-hidden="true">' + SHAPES[i] + '</span><span class="aopt-l">' + LET[i] + '</span><span class="aopt-t">' + rich(clean(o, 160)) + '</span></button>'; }).join('') + '</div>'); return;
    }
    if (s.ph === 'reveal') {
      var ok = mineOk(mine, s.ans), sc = me.sc;
      if (Array.isArray(s.ans)) {
        this.frame('<h1 class="' + (ok ? 'res-ok' : 'res-no') + '">' + esc(ok ? t('right') : (mine ? t('wrong') : t('timeUp'))) + (ok && sc ? ' <span class="plus">+' + sc[2] + '</span>' : '') + '</h1>' +
          (ok ? '' : '<p class="pq-ans">' + esc(t('answer')) + ': <strong>' + s.ans.slice(0, 3).map(function (k) { return esc(EOT.fillAlts(clean(k, 400)).join(' / ')); }).join(' · ') + '</strong></p>' + (mine && Array.isArray(mine[2]) ? '<p class="muted">' + esc(t('youTyped')) + ': ' + esc(mine[2].filter(Boolean).join(' · ')) + '</p>' : '<p class="muted">' + esc(t('noAnswer')) + '</p>')) +
          (sc ? '<div class="pl-stats"><div><span>' + esc(t('score')) + '</span><strong>' + sc[0] + '</strong></div><div><span>' + esc(t('rank')) + '</span><strong>' + sc[1] + '</strong></div></div>' : ''), ok ? 'cheer' : 'think'); return;
      }
      this.frame('<h1 class="' + (ok ? 'res-ok' : 'res-no') + '">' + esc(ok ? t('right') : (mine ? t('wrong') : t('timeUp'))) + (ok && sc ? ' <span class="plus">+' + sc[2] + '</span>' : '') + '</h1>' +
        (ok ? '' : '<p class="pq-ans">' + esc(t('answer')) + ': <strong>' + LET[s.ans] + '. ' + rich(clean(opts[s.ans], 160)) + '</strong></p>') + (mine ? '' : '<p class="muted">' + esc(t('noAnswer')) + '</p>') +
        (sc ? '<div class="pl-stats"><div><span>' + esc(t('score')) + '</span><strong>' + sc[0] + '</strong></div><div><span>' + esc(t('rank')) + '</span><strong>' + sc[1] + '</strong></div></div>' : ''), ok ? 'cheer' : 'think'); return;
    }
    var sc2 = me.sc, fin = s.ph === 'final';
    if (fin && s.pace === 'self' && Array.isArray(s.keys) && this.content && this.content.v === s.cv) {
      var p = this, miss = [], okN = 0;
      s.keys.forEach(function (k, i) { var m = p.a[i], qq = p.content.qs[i]; if (mineOk(m, k)) okN++;
        else if (Array.isArray(k)) { var shp = qq && EOT.fillShapeOk(qq.f); if (shp) miss.push('<li>' + shp.p.map(function (part, j) { return rich(part) + (j < k.length ? '<strong class="gap done ok">' + esc(EOT.fillFirst(clean(k[j], 400))) + '</strong>' : ''); }).join('') + (m && Array.isArray(m[2]) ? '<small>' + esc(t('youTyped')) + ': ' + esc(m[2].filter(Boolean).join(' · ')) + '</small>' : '') + '</li>'); }
        else if (qq && Array.isArray(qq.o)) miss.push('<li>' + rich(clean(qq.t, 3200)) + '<small>' + esc(t('answer')) + ': <strong>' + LET[k] + '. ' + rich(clean(qq.o[k], 160)) + '</strong></small></li>'); });
      this.frame('<p class="eyebrow">' + esc(t('final')) + '</p>' + (sc2 ? '<h1>' + esc(t('rank')) + ' <span class="hl">' + sc2[1] + '</span></h1>' : '') +
        '<div class="pl-stats"><div><span>' + esc(t('correctOf')) + '</span><strong>' + okN + '/' + s.keys.length + '</strong></div>' + (sc2 ? '<div><span>' + esc(t('score')) + '</span><strong>' + sc2[0] + '</strong></div>' : '') + '</div>' +
        '<h2>' + esc(t('toReview')) + '</h2>' + (miss.length ? '<ol class="pl-review">' + miss.join('') + '</ol>' : '<p class="omsg ok">' + esc(t('allRight')) + '</p>'), okN === s.keys.length ? 'cheer' : 'wave');
      if (sc2 && sc2[1] <= 3) EOT.confetti(40); return;
    }
    this.frame('<p class="eyebrow">' + esc(fin ? t('final') : t('board')) + '</p>' + (sc2 ? '<h1>' + esc(t('rank')) + ' <span class="hl">' + sc2[1] + '</span></h1><div class="pl-stats"><div><span>' + esc(t('score')) + '</span><strong>' + sc2[0] + '</strong></div></div>' : '<h1>' + esc(t('waiting')) + '</h1>'), fin ? 'cheer' : 'idle');
    if (fin && sc2 && sc2[1] <= 3) EOT.confetti(40);
  };
  Player.prototype.renderDiscuss = function (s, t) {
    var mine = this.d && this.d.r === s.r ? this.d : null, prompt = '<div class="pq-text">' + esc(clean(s.prompt, 240)) + '</div>';
    if (s.ph === 'setup') { this.frame('<h1>' + esc(t('youAre')) + ' <span class="hl">' + esc(this.nick) + '</span></h1>' + (s.names && !this.renaming ? this.nameForm(t) : '') + '<p class="phone-wait">' + esc(t('waiting')) + '<span class="dots"><i></i><i></i><i></i></span></p><p class="muted small"><span id="pl-n">' + (s.n || 0) + '</span> ' + esc(t('players')) + '</p>', 'wave'); return; }
    if (s.type === 'poll') {
      var opts = Array.isArray(s.options) ? s.options.slice(0, 6) : [];
      var has = !!(mine && mine.v !== undefined);
      if (has && s.ph === 'closed') { this.frame(prompt + '<h1 class="res-ok">' + esc(t('voted')) + '</h1><p class="pq-ans"><strong>' + esc(clean(opts[mine.v], 80)) + '</strong></p><p class="muted">' + esc(t('closed')) + '</p>', 'cheer'); return; }
      if (s.ph === 'closed') { this.frame(prompt + '<p class="muted">' + esc(t('closed')) + '</p>', 'idle'); return; }
      this.frame(prompt + (has ? '<p class="omsg ok" id="pl-voted">' + esc(t('change')) + '</p>' : '<p class="label">' + esc(t('vote')) + '</p>') + '<div class="pq-opts poll-opts">' + opts.map(function (o, i) { return '<button type="button" class="aopt c' + (i % 4) + (has ? (mine.v === i ? ' sel' : ' unsel') : '') + '" data-vote="' + i + '"' + (has ? ' aria-pressed="' + (mine.v === i) + '"' : '') + '><span class="aopt-l">' + (i + 1) + '</span><span class="aopt-t">' + esc(clean(o, 80)) + '</span></button>'; }).join('') + '</div>'); return;
    }
    var cap = Math.max(1, Math.min(3, parseInt(s.cap, 10) || 3)), max = Math.max(10, Math.min(3000, parseInt(s.max, 10) || 140)), words = Math.max(0, Math.min(300, parseInt(s.words, 10) || 0)); this.dcap = cap; this.dmax = max; this.dwords = words;
    var old = $('#pl-text', this.root), had = !!old && document.activeElement === old, sel = had ? [old.selectionStart, old.selectionEnd] : null, keepText = this.draft && this.draft.r === s.r ? this.draft.t.slice(0, max) : '';
    var sent = mine && Array.isArray(mine.m) ? mine.m : [], can = cap - sent.length, lab = s.type === 'cloud' ? t('word') : (s.type === 'passage' ? t('passage') : t('yourIdea'));
    var field = s.type === 'cloud' ? '<input class="input" id="pl-text" maxlength="' + max + '" autocomplete="off" autocapitalize="off">' : '<textarea class="input' + (s.type === 'passage' ? ' pl-long' : '') + '" id="pl-text" rows="' + (s.type === 'passage' ? 7 : 3) + '" maxlength="' + max + '"></textarea>';
    this.frame(prompt + (sent.length ? '<ul class="sent">' + sent.map(function (m) { return '<li>' + esc(m) + '</li>'; }).join('') + '</ul>' : '') +
      (s.ph === 'closed' ? '<p class="muted">' + esc(t('closed')) + '</p>' : (can > 0 ? '<form id="idea-form" class="idea-form"><label class="label" for="pl-text">' + esc(lab) + '</label>' + field + '<p class="muted small pl-count">' + (words ? '<span id="pl-left">0</span>/' + words + ' ' + esc(t('words')) : esc(t('left')) + ' <span id="pl-left">' + max + '</span> ' + esc(t('chars'))) + (cap > 1 ? ' · ' + esc(t('moreIdeas')) + ' ' + can + ' ' + esc(t('times')) : '') + '</p><p class="form-msg no" id="pl-msg" aria-live="polite"></p><button type="submit" class="btn btn-primary btn-lg">' + esc(t('send')) + '</button></form>' : '<p class="muted">' + esc(t('sent')) + '.</p>')));
    var box = $('#pl-text', this.root);
    if (box) { if (keepText) box.value = keepText; this.paintLeft(box.value); if (had) { try { box.focus({ preventScroll: true }); box.setSelectionRange(sel[0], sel[1]); } catch (e) { /* không đặt lại được con trỏ thì thôi */ } } }
  };
  Player.prototype.click = function (e) {
    var b = e.target.closest('button'); if (!b) return; var s = this.host;
    if (b.dataset.act === 'leave') {
      /* đang ở trong phòng thì hỏi lại một lần, tránh chạm nhầm giữa lúc chơi */
      if (this.inRoom() && !b.dataset.sure) { var p0 = this; b.dataset.sure = '1'; b.classList.add('sure'); b.textContent = this.t('leaveSure'); setTimeout(function () { if (!p0.dead && b.isConnected) { delete b.dataset.sure; b.classList.remove('sure'); b.textContent = '‹ ' + p0.t('leave'); } }, 3000); return; }
      location.hash = 'home'; return;
    }
    if (b.dataset.act === 'rename') { if (this.canRename()) { this.renaming = !this.renaming; this.render(); var ni = $('#pl-name', this.root); if (ni && this.renaming) { ni.focus(); ni.select(); } } }
    else if (b.dataset.act === 'rename-no') { this.renaming = false; this.render(); }
    else if (b.dataset.act === 'repin') { clearTimeout(this.wt); if (this.net) { this.net.close(); this.net = null; } this.pin = ''; this.host = null; this.err = ''; this.waited = false; this.key = ''; this.render(); }
    else if (b.dataset.pick !== undefined && s && s.ph === 'run') {
      if (Date.now() < this.lockUntil || !this.content) return;   /* chặn chạm đúp rơi vào câu kế tiếp */
      var n = Math.min(60, parseInt(s.qn, 10) || this.content.qs.length), at = 0; while (at < n && this.a[at]) at++;
      if (at < n) { this.a[at] = [+b.dataset.pick, 0]; this.push(); this.render(); }
    }
    else if (b.dataset.pick !== undefined && s && s.ph === 'question' && !this.a[s.qi]) { this.a[s.qi] = [+b.dataset.pick, Math.max(0, Date.now() - (this.shownAt || Date.now()))]; for (var i = 0; i < this.a.length; i++) if (this.a[i] === undefined) this.a[i] = null; this.push(); this.render(); }
    else if (b.dataset.vote !== undefined && s && s.ph === 'collect') { if (this.d && this.d.r === s.r && this.d.v === +b.dataset.vote) return; this.d = { r: s.r, v: +b.dataset.vote }; this.push(); this.render(); buzz(); EOT.sticker(this.t('voted')); }
  };
  Player.prototype.submit = function (e) {
    var id = e.target.id, s = this.host;
    if (id === 'join-form') { var v = ($('#join-pin', this.root).value || '').replace(/\D/g, ''); if (v.length !== 6) { $('#join-msg', this.root).textContent = this.t('pin6'); return; } this._typed = clean($('#join-name', this.root).value, 16); this.pin = v; this.connect(); }
    else if (id === 'name-form') { var n = clean($('#pl-name', this.root).value, 16); if (n && this.canRename()) { this.mine = n; this.nick = n; this.renaming = false; this.push(); this.render(); buzz(); } }
    else if (id === 'fill-form') this.fillSend(false);
    else if (id === 'idea-form' && s && s.ph === 'collect') { var text = clean($('#pl-text', this.root).value, this.dmax || 140); if (!text) return; if (this.dwords && wordsOf(text) > this.dwords) { this.paintLeft(text); return; } var m = this.d && this.d.r === s.r && Array.isArray(this.d.m) ? this.d.m.slice() : []; if (m.length >= (this.dcap || 3)) return; m.push(text); this.d = { r: s.r, m: m }; this.draft = null; clearTimeout(this.dt); this.push(); this.render(); buzz(); EOT.sticker(this.t('sent')); }
  };

  EOT.ArenaHost = ArenaHost; EOT.DiscussHost = DiscussHost; EOT.LivePlayer = Player;
})();
