/* Engonow Teach — chơi trực tiếp: Đấu trường (trắc nghiệm, học sinh quét mã QR) và Thảo luận (bình chọn, câu hỏi mở).
   Hai phía chỉ trao đổi "trạng thái hiện tại": giáo viên phát trạng thái phòng, mỗi người chơi phát trạng thái của mình.
   Cách này chịu được mất gói tin và dùng chung cho mọi đường truyền (cùng máy, phòng claude.ai, máy chủ chuyển tin). */
(function () {
  'use strict';
  var EOT = window.EOT, esc = EOT.esc, rich = EOT.rich, $ = EOT.$, $$ = EOT.$$;
  var SHAPES = ['◆', '●', '▲', '■'], LET = ['A', 'B', 'C', 'D'], MAX_PLAYERS = 60;
  var L = {
    vi: { rvTitle: 'Xem lại bài của em', rvMap: 'Sơ đồ bài làm', rvAll: 'Tất cả', rvWrong: 'Câu sai', rvOk: 'Đúng', rvNo: 'Sai', rvSkip: 'Bỏ trống', rvKey: 'Đáp án đúng', rvMine: 'Em chọn', rvKeyMine: 'Em chọn · đúng', rvWhy: 'Giải thích', rvPassage: 'Đoạn văn',
      rvWait: 'Đang tải phần xem lại', rvHow: 'Chạm một ô số để tới câu đó.', rvNoWrong: 'Em không sai câu nào.', rvLost: 'Máy này không còn giữ câu trả lời của em ở lượt này, nên phần dưới chỉ hiện đáp án và giải thích.',
      rvClosed: 'Phần xem lại vẫn ở trên máy em cho tới khi em đóng thẻ này.', rvGone: 'Phòng đã đóng.',
      q: 'Câu', of: '/', answered: 'đã trả lời', scan: 'Quét mã để vào', orOpen: 'hoặc mở', enter: 'rồi nhập mã', code: 'Mã phòng', players: 'người chơi', waiting: 'Chờ thầy cô bắt đầu',
      youAre: 'Bạn là', pick: 'Chọn đáp án', picked: 'Đã chọn', waitAll: 'Chờ cả lớp trả lời', right: 'Chính xác', wrong: 'Chưa đúng', answer: 'Đáp án', score: 'Điểm', rank: 'Hạng',
      board: 'Bảng xếp hạng', final: 'Kết quả chung cuộc', timeUp: 'Hết giờ', noAnswer: 'Bạn chưa kịp trả lời câu này', ended: 'Phòng đã đóng. Cảm ơn bạn đã tham gia.',
      removed: 'Thầy cô đã mời bạn ra khỏi phòng.', vote: 'Chọn một ý', voted: 'Đã ghi nhận lựa chọn của bạn', send: 'Gửi', sent: 'Đã gửi', typeAns: 'Điền vào chỗ trống', sendAns: 'Gửi câu trả lời', sentAns: 'Đã gửi câu trả lời', youTyped: 'Em đã gõ', blank: 'Chỗ trống', hint: 'Gợi ý', secLeft: 'Còn', sec: 'giây', yourIdea: 'Ý kiến của bạn', left: 'Còn', chars: 'ký tự', words: 'từ', tooLong: 'Bài đang dài hơn {n} từ. Em rút gọn rồi gửi nhé.',
      moreIdeas: 'Bạn còn gửi được', times: 'lần', closed: 'Thầy cô đã đóng nhận câu trả lời.', joinTitle: 'Vào phòng', pin6: 'Nhập mã phòng gồm 6 chữ số', join: 'Vào phòng', finding: 'Đang tìm phòng',
      notFound: 'Chưa thấy phòng này. Kiểm tra lại mã phòng, hoặc chờ thầy cô mở phòng.', name: 'Tên hiển thị', saveName: 'Lưu tên', review: 'Rà lại cùng cả lớp', correctN: 'đúng', ideas: 'ý kiến', votes: 'lượt chọn', collecting: 'Đang thu câu trả lời', get: 'Sẵn sàng',
      loading: 'Đang tải câu hỏi', doneAll: 'Bạn đã làm xong', waitCollect: 'Chờ thầy cô thu bài', correctOf: 'Số câu đúng', toReview: 'Câu cần xem lại', allRight: 'Bạn trả lời đúng mọi câu.', timeLeft: 'Còn lại',
      finished: 'em đã làm xong', selfNote: 'Mỗi em làm theo tốc độ của mình. Điểm và đáp án hiện sau khi thầy cô thu bài.', word: 'Một từ hoặc cụm từ ngắn', passage: 'Đoạn văn của bạn',
      noRelay: 'Trang này chưa nối máy chủ chuyển tin nên điện thoại chưa vào được phòng. Em báo thầy cô giúp nhé.', rename: 'Đổi tên', editShort: 'đổi', nameOpt: 'Tên hiển thị (không bắt buộc)', nameHint: 'Để trống thì em nhận một tên ngẫu nhiên.', home: 'Về trang chủ', leave: 'Thoát phòng', leaveSure: 'Thoát thật? Bấm lần nữa', tapName: 'Chạm vào tên để đổi', change: 'Đã ghi nhận. Chạm ý khác nếu em muốn đổi.', cancel: 'Thôi',
      onScreen: 'Ý của em đã lên màn chiếu', sending: 'Đang gửi lên màn chiếu', classGot: 'bạn đã trả lời', typingN: 'bạn đang viết', classRes: 'Kết quả của lớp', agree: 'Tán thành', agreed: 'Đã tán thành', agreeLeft: 'Em còn {n} lượt tán thành.', yours: 'của em',
      react: 'Gửi phản ứng lên màn chiếu', rx0: 'Hay', rx1: 'Đồng ý', rx2: 'Em chưa rõ', psgShown: 'Thầy cô đang chiếu các đoạn văn trên màn hình.', noIdeas: 'Chưa có ý nào được hiện.',
      goal: 'Mục tiêu của lớp', goalWon: 'Lớp cùng thắng', goalMiss: 'Chưa tới mốc', goalTry: 'Chơi lại để vượt mốc nhé.', improved: 'Tiến bộ nhất', half1: 'nửa đầu', half2: 'nửa sau', nextQ: 'Câu tiếp theo', classNow: 'Cả lớp đang đúng', classEnd: 'Cả lớp đúng', mark: 'mốc', goalLobby: 'Cả lớp cùng đúng từ {n}% trở lên là thắng.' },
    en: { rvTitle: 'Review your answers', rvMap: 'Answer map', rvAll: 'All', rvWrong: 'Wrong', rvOk: 'Correct', rvNo: 'Wrong', rvSkip: 'Blank', rvKey: 'Correct answer', rvMine: 'You chose', rvKeyMine: 'Your choice · correct', rvWhy: 'Explanation', rvPassage: 'Passage',
      rvWait: 'Loading your review', rvHow: 'Tap a number to go to that question.', rvNoWrong: 'You got none wrong.', rvLost: 'This phone no longer has your answers for this round, so only the answers and explanations are shown below.',
      rvClosed: 'Your review stays on this phone until you close this tab.', rvGone: 'The room is closed.',
      q: 'Question', of: '/', answered: 'answered', scan: 'Scan to join', orOpen: 'or open', enter: 'and enter the code', code: 'Room code', players: 'players', waiting: 'Waiting for the teacher to start',
      youAre: 'You are', pick: 'Choose an answer', picked: 'You chose', waitAll: 'Waiting for the class', right: 'Correct', wrong: 'Not yet', answer: 'Answer', score: 'Score', rank: 'Rank',
      board: 'Leaderboard', final: 'Final results', timeUp: "Time's up", noAnswer: 'You did not answer this one in time', ended: 'The room is closed. Thanks for joining.',
      removed: 'The teacher removed you from the room.', vote: 'Choose one', voted: 'Your choice is in', send: 'Send', sent: 'Sent', typeAns: 'Fill in the blanks', sendAns: 'Send my answer', sentAns: 'Answer sent', youTyped: 'You typed', blank: 'Blank', hint: 'Hint', secLeft: 'Time left:', sec: 's', yourIdea: 'Your idea', left: 'Left:', chars: 'characters', words: 'words', tooLong: 'Your text is over {n} words. Shorten it, then send.',
      moreIdeas: 'You can send', times: 'more', closed: 'The teacher has closed this question.', joinTitle: 'Join a room', pin6: 'Enter the 6-digit room code', join: 'Join', finding: 'Looking for the room',
      notFound: 'Room not found yet. Check the code, or wait for the teacher to open it.', name: 'Display name', saveName: 'Save name', review: 'Review together', correctN: 'correct', ideas: 'ideas', votes: 'votes', collecting: 'Collecting answers', get: 'Get ready',
      loading: 'Loading the questions', doneAll: 'You have finished', waitCollect: 'Waiting for the teacher to collect', correctOf: 'Correct answers', toReview: 'Questions to review', allRight: 'You answered every question correctly.', timeLeft: 'Time left',
      finished: 'finished', selfNote: 'Everyone works at their own pace. Scores and answers show after the teacher collects.', word: 'One word or a short phrase', passage: 'Your paragraph',
      noRelay: 'This site is not connected to the relay server yet, so phones cannot join. Please tell your teacher.', rename: 'Change name', editShort: 'edit', nameOpt: 'Display name (optional)', nameHint: 'Leave it blank to get a random name.', home: 'Back to home', leave: 'Leave room', leaveSure: 'Leave? Tap again', tapName: 'Tap your name to change it', change: 'Got it. Tap another option to change your choice.', cancel: 'Cancel',
      onScreen: 'Your answer is on the screen', sending: 'Sending to the screen', classGot: 'classmates have answered', typingN: 'writing now', classRes: 'Class results', agree: 'Agree', agreed: 'Agreed', agreeLeft: 'You have {n} votes left.', yours: 'yours',
      react: 'Send a reaction to the screen', rx0: 'Nice', rx1: 'Agree', rx2: 'Not clear yet', psgShown: 'Your teacher is showing the paragraphs on the screen.', noIdeas: 'No ideas are showing yet.',
      goal: 'Class goal', goalWon: 'The class wins together', goalMiss: 'Not at the goal yet', goalTry: 'Play again to beat it.', improved: 'Most improved', half1: 'first half', half2: 'second half', nextQ: 'Next question', classNow: 'The class so far', classEnd: 'The class got', mark: 'goal', goalLobby: 'The class wins together at {n}% correct or more.' }
  };
  function clean(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u001F\u007F-\u009F​-‏‪-‮⁦-⁩]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
  /* đếm và cắt theo số từ: một từ là một cụm chữ cách nhau bằng khoảng trắng (dùng cho kiểu Đoạn văn) */
  function wordsOf(v) { var s = clean(v, 1e5); return s ? s.split(' ').length : 0; }
  /* cắt theo số từ mà vẫn giữ xuống dòng (23/12/2026) */
  function cutWords(v, n) { if (!(n > 0)) return v; v = String(v); var re = /\S+/g, m, k = 0, end = 0; while ((m = re.exec(v))) { if (++k > n) return v.slice(0, end); end = re.lastIndex; } return v; }
  /* câu trả lời dài (Câu hỏi mở, Đoạn văn) giữ xuống dòng: bỏ ký tự điều khiển, gom khoảng trắng trong từng dòng, nhiều nhất một dòng trống giữa hai đoạn (23/12/2026) */
  function cleanText(v, max) { return String(v == null ? '' : v).replace(/\r\n?|[\u2028\u2029]/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, ' ').replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max); }
  function newPin() { return String(Math.floor(100000 + Math.random() * 900000)); }
  var ANIMALS = ['Cáo', 'Sóc', 'Mèo', 'Gấu', 'Thỏ', 'Hổ', 'Cú', 'Voi', 'Nai', 'Rái Cá', 'Cá Heo', 'Chim Én'], TRAITS = ['Nhanh', 'Vui', 'Sáng', 'Bền', 'Khéo', 'Chăm', 'Vững', 'Tinh', 'Giỏi', 'Hăng'];
  function autoNick() { return ANIMALS[Math.floor(Math.random() * ANIMALS.length)] + ' ' + TRAITS[Math.floor(Math.random() * TRAITS.length)] + ' ' + Math.floor(10 + Math.random() * 90); }
  function joinUrl(pin, key) { return String(EOT.CONFIG.joinBase || EOT.CONFIG.siteUrl) + '#join-' + pin + (key ? '.' + key : ''); }
  /* ── chữ ký phòng (09/12/2026) ──
     Kênh phát tin là kênh công khai: ai biết mã 6 số cũng phát được tin giả danh giáo viên. Máy giáo viên vì vậy tạo một cặp khoá
     ECDSA P-256 cho mỗi phòng, ký mọi tin phát xuống, và đặt khoá công khai vào link và mã QR (#join-<mã>.<khoá>).
     Điện thoại vào bằng mã QR hoặc link sẽ bỏ mọi tin không có chữ ký đúng và mọi tin cũ phát lại (số thứ tự _q).
     Em tự gõ mã 6 số thì không có khoá nên không được bảo vệ. Chữ ký không che nội dung: kênh gửi lên vẫn là kênh công khai. */
  var SUBTLE = window.crypto && window.crypto.subtle, EC = { name: 'ECDSA', namedCurve: 'P-256' }, ECS = { name: 'ECDSA', hash: 'SHA-256' };
  var KEY_RE = /^[A-Za-z0-9_-]{40,200}$/;
  function b64u(buf) { var b = new Uint8Array(buf), t = '', i; for (i = 0; i < b.length; i++) t += String.fromCharCode(b[i]); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(t) { t = String(t).replace(/-/g, '+').replace(/_/g, '/'); while (t.length % 4) t += '='; var bin = atob(t), u = new Uint8Array(bin.length), i; for (i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  /* trả về { pub, sign(text) } hoặc null khi trình duyệt không có Web Crypto (trang không chạy trên https) */
  function roomKey() {
    if (!SUBTLE || !window.TextEncoder) return Promise.resolve(null);
    try {
      return SUBTLE.generateKey(EC, false, ['sign', 'verify']).then(function (kp) {
        return SUBTLE.exportKey('raw', kp.publicKey).then(function (raw) {
          var enc = new TextEncoder();
          return { pub: b64u(raw), sign: function (text) { return SUBTLE.sign(ECS, kp.privateKey, enc.encode(text)).then(b64u); } };
        });
      }).catch(function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }
  /* trả về hàm kiểm (text, chữ ký) hoặc null khi khoá hỏng hay trình duyệt không kiểm được: lúc đó điện thoại nhận tin như em gõ mã */
  function roomVerifier(key) {
    if (!SUBTLE || !window.TextEncoder || !KEY_RE.test(key || '')) return Promise.resolve(null);
    try {
      return SUBTLE.importKey('raw', unb64u(key), EC, false, ['verify']).then(function (k) {
        var enc = new TextEncoder();
        return function (text, sig) { return SUBTLE.verify(ECS, k, unb64u(sig), enc.encode(text)); };
      }).catch(function () { return null; });
    } catch (e) { return Promise.resolve(null); }
  }
  function kick(el, cls) { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  /* âm báo ngắn trên màn chiếu, chỉ kêu khi thầy cô bật; không dùng file âm thanh */
  var AC = null;
  function tone(freq, at, dur) {
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      var o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (at || 0), d = dur || 0.16;
      o.type = 'sine'; o.frequency.value = freq; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + 0.03);
    } catch (e) { /* máy không phát được âm thì thôi */ }
  }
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
  /* chỉ rung khi người dùng đã chạm vào trang: trình duyệt chặn (và báo lỗi) lệnh rung trước lần chạm đầu, ví dụ ngay sau khi tải lại trang */
  function buzz() { if (REDUCED) return; try { if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return; if (navigator.vibrate) navigator.vibrate(25); } catch (e) { /* máy không rung thì thôi */ } }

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
  function newId() { return 'p' + Array.from(crypto.getRandomValues(new Uint32Array(3)), function (n) { return n.toString(36); }).join(''); }
  function okId(id) { return typeof id === 'string' && /^[A-Za-z0-9_-]{4,40}$/.test(id) && id !== '__proto__'; }   /* mã người chơi làm khoá của object: chặn tên đặc biệt */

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
        return Promise.resolve({ setState: function (s) { state = s; push(); }, setContent: function (v, list, lazy) { content = list ? { v: v, p: splitParts(list, 2800) } : null; if (!lazy) pushParts(); },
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
          return { setState: function (s) { state = s; push(); }, setContent: function (v, list, lazy) { content = list ? { v: v, p: splitParts(list, 2800) } : null; if (!lazy) pushParts(); },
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
    var clientP = null, LIB = cfg.lib || new URL('js/vendor/supabase-2.120.0.js', document.baseURI).href;   /* bản 2.120.0 nằm trong repo: không phụ thuộc CDN lúc mở phòng */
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
        ch.subscribe(function (status, err) {
          if (status === 'SUBSCRIBED') { if (first) { first = false; clearTimeout(to); res(ch); } else if (again) again(); }
          else if ((status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') && first) {
            first = false; clearTimeout(to);
            /* gói máy chủ có trần số kết nối cùng lúc; chạm trần thì máy chủ từ chối kênh kèm lý do too_many_... */
            var full = /too_many|quota|limit/i.test(String((err && err.message) || ''));
            rej(new Error(full ? 'Phòng đang đầy: máy chủ chuyển tin đã chạm số người kết nối cùng lúc. Thử lại sau một hai phút.' : 'Không nối được máy chủ chuyển tin. Kiểm tra mạng rồi thử lại.'));
          }
        });
      });
    }
    function opt() { return { config: { broadcast: { self: false, ack: false } } }; }
    return {
      kind: 'relay',
      host: function (pin, on, opts) {
        return client().then(function (sb) {
          var down = sb.channel('eot-' + pin + '-d', opt()), up = sb.channel('eot-' + pin + '-u', opt()), state = null, players = {}, alive = true, content = null, lastParts = 0;
          var signer = opts && typeof opts.sign === 'function' ? opts.sign : null, seq = 0, tail = Promise.resolve();
          function raw(ev, payload) { try { var r = down.send({ type: 'broadcast', event: ev, payload: payload }); if (r && r.catch) r.catch(function () {}); } catch (e) { /* bỏ qua, lần phát sau sẽ bù */ } }
          /* có khoá phòng thì tin đi dưới dạng { j: chuỗi JSON, g: chữ ký }; ký lần lượt để giữ đúng thứ tự phát */
          function send(ev, payload) {
            if (!signer) { raw(ev, payload); return; }
            var j = JSON.stringify(payload);
            tail = tail.then(function () { return signer(j); }).then(function (g) { raw(ev, { j: j, g: g }); }, function () { /* không ký được thì bỏ tin này, lần phát sau sẽ bù */ });
          }
          function push() { if (alive && state) { var st = {}, k; for (k in state) st[k] = state[k]; st._q = ++seq; send('h', st); } }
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
            return { setState: function (s) { state = s; push(); }, setContent: function (v, list, lazy) { content = list ? { v: v, p: splitParts(list, 12000) } : null; if (!lazy) pushParts(); },
              close: function () { if (!alive) return; send('h', { ph: 'ended', _q: ++seq }); alive = false; clearInterval(iv); setTimeout(function () { try { sb.removeChannel(down); sb.removeChannel(up); } catch (e) { /* bỏ qua */ } }, 600); } };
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
          /* có khoá trong link: chỉ nhận tin có chữ ký đúng, và với trạng thái phòng thì chỉ nhận tin mới hơn tin đã nhận */
          var verP = roomVerifier(opts && opts.key), lastQ = 0, inq = Promise.resolve();
          function parse(j) { try { return JSON.parse(j); } catch (e) { return null; } }
          function take(m, cb, ordered) {
            inq = inq.then(function () { return verP; }).then(function (ver) {
              if (!m || typeof m !== 'object' || !alive) return;
              var signed = typeof m.j === 'string' && typeof m.g === 'string';
              if (!ver) { cb(signed ? parse(m.j) : m); return; }
              if (!signed) return;
              return ver(m.j, m.g).then(function (ok) {
                if (!ok) return; var o = parse(m.j); if (!o || typeof o !== 'object') return;
                if (ordered) { var q = parseInt(o._q, 10) || 0; if (q <= lastQ) return; lastQ = q; }
                cb(o);
              });
            }).catch(function () { /* tin hỏng: bỏ */ });
          }
          down.on('broadcast', { event: 'h' }, function (m) { take(m && m.payload, function (o) { on.host(o); }, true); });
          down.on('broadcast', { event: 'c' }, function (m) { take(m && m.payload, function (o) { if (on.part) on.part(o); }, false); });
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

  /* mở phòng: trên máy chủ chuyển tin thì tạo khoá phòng trước, để mọi tin phát xuống đều có chữ ký */
  function openRoom(h) {
    return transport().then(function (tp) {
      h.kind = tp.kind; var on = { players: function (list) { h.onPlayers(list); } };
      if (tp.kind !== 'relay') return tp.host(h.pin, on);
      return roomKey().then(function (k) { if (k && !h.dead) h.rkey = k.pub; return tp.host(h.pin, on, { sign: k ? k.sign : null }); });
    });
  }

  /* 23/12/2026: máy giáo viên đang mở phòng thì trình duyệt hỏi lại trước khi đóng hoặc tải lại thẻ, vì bài của lớp chỉ nằm trong trang này */
  window.addEventListener('beforeunload', function (e) { if (document.querySelector('.stage.live')) { e.preventDefault(); e.returnValue = ''; } });

  /* ═════════ Khung chung cho màn giáo viên ═════════ */
  function hostFrame(root, title, toolsHTML) {
    document.body.classList.add('playing');
    root.innerHTML = '<section class="stage live" id="stage"><header class="stage-top"><h1 class="stage-title">' + title + '</h1><div class="stage-tools" id="live-tools">' + toolsHTML + '</div></header><div class="stage-body" id="stage-body"></div>' +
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
    var url = joinUrl(h.pin), t = L[h.lang] || L.vi, qr = h.kind === 'local' ? '' : qrSvg(joinUrl(h.pin, h.rkey));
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
      EOT.copyText(joinUrl(h.pin, h.rkey)).then(function () { say('Đã chép link. Dán vào nhóm lớp để học sinh bấm là vào.', true); }, function () { say('Trình duyệt không cho chép tự động. Thầy cô chép dòng địa chỉ phía trên.', false); });
      return true;
    }
    return false;
  }
  function fullBtn() { return '<button type="button" class="btn btn-quiet btn-sm" data-act="full">Toàn màn hình</button>'; }
  function toggleFull(root) { var st = $('#stage', root); try { if (document.fullscreenElement) document.exitFullscreen(); else if (st && st.requestFullscreen) { var r = st.requestFullscreen(); if (r && r.catch) r.catch(function () {}); } } catch (e) { /* giữ nguyên */ } }
  function lobbyHTML(pin, kind, lang, key) {
    var url = joinUrl(pin), local = kind === 'local', qr = local ? '' : qrSvg(joinUrl(pin, key)), t = L[lang];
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
  /* Q6.3: Xoá sạch bộ nhớ phiên khi đóng phòng để khớp tuyệt đối trang Dữ liệu */
  function clearRoomSession(pin) {
    if (!/^\d{6}$/.test(pin)) return;
    try { sessionStorage.removeItem('eot.live.' + pin); } catch (_) {}
  }
  EOT.clearRoomSession = clearRoomSession;

  /* Ngữ cảnh nội bộ dùng chung cho live-arena.js và live-discuss.js */
  window._EOT_LIVE_CTX = {
    EOT: EOT, esc: esc, rich: rich, $: $, $$: $$, SHAPES: SHAPES, LET: LET, MAX_PLAYERS: MAX_PLAYERS, L: L,
    clean: clean, cleanText: cleanText, wordsOf: wordsOf, cutWords: cutWords, newPin: newPin, autoNick: autoNick, joinUrl: joinUrl,
    KEY_RE: KEY_RE, roomKey: roomKey, roomVerifier: roomVerifier, kick: kick, tone: tone, mmss: mmss,
    qrSvg: qrSvg, REDUCED: REDUCED, countTo: countTo, buzz: buzz, splitParts: splitParts, assembler: assembler,
    newId: newId, okId: okId, transport: transport, transportNote: transportNote, openRoom: openRoom,
    hostFrame: hostFrame, pinChip: pinChip, relayOff: relayOff, pinHTML: pinHTML, hostName: hostName,
    codeOverlay: codeOverlay, codeClick: codeClick, fullBtn: fullBtn, toggleFull: toggleFull,
    lobbyHTML: lobbyHTML, ansOk: ansOk, readAns: readAns, wireQ: wireQ, keyText: keyText,
    clearRoomSession: clearRoomSession
  };
})();
