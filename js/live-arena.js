/* Engonow Teach — Mô-đun 2/3: Đấu trường (Lớp cùng thắng, Class Streak, Smart Review). */
(function () {
  'use strict';
  var C = window._EOT_LIVE_CTX;
  var EOT = C.EOT, esc = C.esc, rich = C.rich, $ = C.$, $$ = C.$$, SHAPES = C.SHAPES, LET = C.LET, MAX_PLAYERS = C.MAX_PLAYERS, L = C.L;
  var clean = C.clean, newPin = C.newPin, autoNick = C.autoNick, joinUrl = C.joinUrl, roomKey = C.roomKey, kick = C.kick, tone = C.tone, mmss = C.mmss;
  var qrSvg = C.qrSvg, REDUCED = C.REDUCED, countTo = C.countTo, buzz = C.buzz, newId = C.newId, okId = C.okId, transport = C.transport, transportNote = C.transportNote;
  var openRoom = C.openRoom, hostFrame = C.hostFrame, pinChip = C.pinChip, relayOff = C.relayOff, pinHTML = C.pinHTML, hostName = C.hostName;
  var codeOverlay = C.codeOverlay, codeClick = C.codeClick, fullBtn = C.fullBtn, toggleFull = C.toggleFull, lobbyHTML = C.lobbyHTML;
  var ansOk = C.ansOk, readAns = C.readAns, wireQ = C.wireQ, keyText = C.keyText, clearRoomSession = C.clearRoomSession;

  function ArenaHost(root, set, hooks) {
    var h = this; this.root = root; this.set = set; this.hooks = hooks || {}; this.pin = newPin(); this.lang = set.subject === 'en' ? 'en' : 'vi';
    this.form = set.game === 'fill' ? 'fill' : 'quiz'; this.forms = set.game === 'pairs' && EOT.canFill(set);   /* bộ Lật thẻ có câu ví dụ: chọn được Trắc nghiệm hoặc Điền từ */
    this.all = EOT.toQuiz(set, this.form); this.opts = { count: Math.min(8, this.all.length), secs: 20, speed: false, names: true, pace: 'live', limit: 0, goal: 70, review: true }; this.tal = []; this.fitSecs();
    this.players = {}; this.order = []; this.kicked = {}; this.phase = 'lobby'; this.timers = []; this.net = null; this.kind = 'local'; this.err = ''; this.gameN = 0;
    this.body = hostFrame(root, rich(set.title), '');
    root.onclick = function (e) { h.click(e); }; root.onchange = function (e) { h.change(e); };
    openRoom(h)
      .then(function (net) { if (h.dead) { net.close(); return; } h.net = net; h.sync(); h.render(); }, function (er) { h.err = (er && er.message) || 'Không mở được phòng.'; h.render(); });
    this.render(); EOT.track('arena_open', { g: set.game });
  }
  ArenaHost.prototype.t = function (k) { return L[this.lang][k]; };
  /* gõ trên điện thoại chậm hơn bấm chọn: câu điền từ mặc định 30 giây, có chỗ trống là cả câu thì 60 giây */
  ArenaHost.prototype.secsList = function () { return this.form === 'fill' ? [20, 30, 45, 60, 90] : [10, 20, 30, 45]; };
  ArenaHost.prototype.fitSecs = function () { this.opts.secs = this.form !== 'fill' ? 20 : (this.all.some(function (q) { return q.fill.some(EOT.fillLong); }) ? 60 : 30); };
  ArenaHost.prototype.destroy = function () { clearRoomSession(this.pin); if(this.closeReview)this.closeReview(); this.closeRv(true); var sm = document.getElementById('eot-smart-modal'); if (sm) sm.remove(); this.dead = true; this.timers.forEach(clearInterval); this.timers = []; if (this.net) this.net.close(); document.body.classList.remove('playing'); if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen(); } catch (e) { /* bỏ qua */ } } };
  ArenaHost.prototype.active = function () { var h = this; return this.order.filter(function (id) { return !h.kicked[id]; }); };
  ArenaHost.prototype.onPlayers = function (list) {
    var h = this, changed = false;
    list.forEach(function (p) {
      if (!p || h.kicked[p.id]) return; var s = p.state || {}, nick = clean(s.nick, 16); if (!nick) return;
      var pl = h.players[p.id];
      if (!pl) { if (h.order.length >= MAX_PLAYERS) return; pl = h.players[p.id] = { nick: nick, score: 0, last: 0, ans: [], on: true }; h.order.push(p.id); changed = true; }
      if (pl.nick !== nick) { pl.nick = nick; changed = true; } if (pl.on !== p.on) { pl.on = p.on; changed = true; }
      /* điện thoại gửi kèm số ván (s.g): câu trả lời của ván trước, còn nằm trong tin cuối của một em đã rời phòng, không được tính cho ván mới. Điện thoại chưa tải bản mới thì chưa gửi s.g và vẫn được nhận. */
      var fresh = s.g === undefined || s.g === h.gameN;
      if (fresh && h.phase === 'question' && Array.isArray(s.a)) {
        var got = pl.ans[h.qi] ? null : readAns(h.cur, s.a[h.qi], h.opts.secs);
        if (got) { pl.ans[h.qi] = got; changed = true; }
      }
      if (fresh && h.phase === 'run' && Array.isArray(s.a)) {
        for (var i = 0; i < h.qs.length; i++) { var g2 = pl.ans[i] ? null : readAns(h.qs[i], s.a[i], 0); if (g2) { pl.ans[i] = g2; changed = true; } }
      }
    });
    if (!changed) return;
    if (this.phase === 'lobby') { this.paintPlayers(); this.sync(); } else if (this.phase === 'question') { this.paintCount(); if (this.answered() >= this.active().length && this.active().length) this.reveal(); }
    else if (this.phase === 'run') this.paintRun();
  };
  ArenaHost.prototype.answered = function () { var h = this; return this.active().filter(function (id) { return h.players[id].ans[h.qi]; }).length; };
  ArenaHost.prototype.sync = function () {
    if (!this.net) return; var h = this, s = { k: 'arena', ph: this.phase, lang: this.lang, title: clean(this.set.title, 120), names: this.opts.names, n: this.active().length, kicked: Object.keys(this.kicked).slice(-20), pace: this.opts.pace, g: this.gameN, goal: this.opts.goal };
    if (this.phase === 'run') { s.qn = this.qs.length; s.cv = this.cv; s.left = this.deadline ? Math.max(0, this.deadline - Date.now()) : -1; }
    if (this.phase === 'final' && this.opts.pace === 'self') { s.cv = this.cv; if (this.opts.review) s.keys = this.qs.map(function (q) { return q.fill ? q.fill : q.answer; }); }
    if (this.phase === 'final' && this.opts.review && this.rv) s.rv = this.rv;
    if (this.phase === 'question' || this.phase === 'reveal') { s.qi = this.qi; s.qn = this.qs.length; s.q = wireQ(this.cur); s.secs = this.opts.secs; s.left = Math.max(0, this.deadline - Date.now()); }
    if (this.phase === 'reveal') s.ans = this.cur.fill ? this.cur.fill : this.cur.answer;
    if (this.phase === 'reveal' || this.phase === 'board' || this.phase === 'final') { s.sc = {}; this.ranked().forEach(function (r) { var pl = h.players[r.id]; s.sc[r.id] = [r.score, r.rank, pl.last]; if (h.phase === 'final') s.sc[r.id].push(h.qs.filter(function (q, i) { return ansOk(q, pl.ans[i]); }).length); }); s.qi = this.qi; s.qn = this.qs.length; var g = this.goalNow(); s.gl = [g.ok, g.den]; if (this.phase === 'final') s.up = this.improved().map(function (r) { return r.id; }); }
    this.net.setState(s);
  };
  ArenaHost.prototype.ranked = function () {
    var h = this, rows = this.active().map(function (id) { return { id: id, nick: h.players[id].nick, score: h.players[id].score }; }).sort(function (a, b) { return b.score - a.score || a.nick.localeCompare(b.nick); }), rank = 0, prev = null;
    rows.forEach(function (r, i) { if (r.score !== prev) { rank = i + 1; prev = r.score; } r.rank = rank; }); return rows;
  };
  /* ═ Mục tiêu chung của lớp (09/12/2026) ═
     Mỗi câu ghi [số em đúng, số em được tính]. Em đang nối mạng mà không trả lời tính là chưa đúng, để không ai được lợi khi bỏ câu;
     em rớt mạng và không trả lời thì không tính vào câu đó. Tỉ lệ làm tròn tới phần trăm và so với mốc bằng chính số đã làm tròn, để màn chiếu không ghi 70% mà lại báo chưa đạt. */
  ArenaHost.prototype.tallyQ = function (i) {
    var h=this, ok=0, den=0, blank=0, absent=0;
    this.active().forEach(function (id) {
      var p=h.players[id], a=p.ans[i];
      if (!a && !p.on) { absent++; return; }
      den++;
      if (!a) blank++;
      if (ansOk(h.qs[i],a)) ok++;
    });
    this.tal[i]=[ok,den,blank,absent];
    this.streak=0; this.bestStreak=0;
    this.tal.forEach(function (r) {
      h.streak = r[1] && Math.round(100*r[0]/r[1]) >= h.opts.goal ? h.streak+1 : 0;
      h.bestStreak=Math.max(h.bestStreak,h.streak);
    });
  };
  /* ═ Xem lại sau trận (23/12/2026) ═
     Hết trận, nếu ô "xem lại" đang bật, màn giáo viên gửi cho điện thoại một gói gồm câu hỏi, đáp án và giải thích.
     Bài làm của từng em không đi kèm: điện thoại tự ghép với câu trả lời đang giữ trên máy. */
  ArenaHost.prototype.sendReview = function (keep) {
    if (!keep || !this.rv) this.rv = 'r' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
    if (!this.opts.review || !this.net || !this.net.setContent) return;
    this.net.setContent(this.rv, this.qs.map(function (q) { var o = q.fill ? { f: EOT.fillShape(q.q), h: q.hint || '', k: q.fill } : { t: q.q, o: q.options, k: q.answer }; if (q.explain) o.x = q.explain; return o; }));
  };
  ArenaHost.prototype.rvStat = function (r) { return (r.n ? r.ok + '/' + r.n + ' đúng' : 'Chưa có dữ liệu') + (r.blank ? ' · ' + r.blank + ' bỏ trống' : '') + (r.absent ? ' · ' + r.absent + ' mất kết nối' : ''); };
  /* mọi câu của trận theo thứ tự đang chọn: thứ tự trong bài, khó nhất trước, dễ nhất trước (độ khó = tỉ lệ đúng của lớp; câu chưa có dữ liệu xếp cuối) */
  ArenaHost.prototype.rvOrder = function () {
    var h = this, m = this.rvSort, rows = this.qs.map(function (q, i) { var r = h.tal[i] || [0, 0, 0, 0]; return { q: q, index: i, ok: r[0], n: r[1], blank: r[2], absent: r[3], pct: r[1] ? Math.round(100 * r[0] / r[1]) : -1 }; });
    if (m === 'hard' || m === 'easy') rows.sort(function (a, b) { if ((a.pct < 0) !== (b.pct < 0)) return a.pct < 0 ? 1 : -1; var d = a.n && b.n ? a.ok / a.n - b.ok / b.n : 0; return (m === 'hard' ? d : -d) || a.index - b.index; });
    return rows;
  };
  ArenaHost.prototype.gridHTML = function () {
    var h = this, m = this.rvSort || 'order', goal = this.opts.goal;
    return '<div class="rvbar"><span class="label" id="lb-rvs">Sắp xếp câu</span><div class="seg seg-sm seg-wrap" role="group" aria-labelledby="lb-rvs">' + [['order', 'Thứ tự trong bài'], ['hard', 'Khó nhất trước'], ['easy', 'Dễ nhất trước']].map(function (x) {
      return '<button type="button" class="seg-b' + (m === x[0] ? ' on' : '') + '" data-rvsort="' + x[0] + '" aria-pressed="' + (m === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="rvgrid" id="rvgrid">' + this.rvOrder().map(function (r) {
        var lv = r.pct < 0 ? 'na' : (r.pct >= goal ? 'hi' : (r.pct < 60 ? 'lo' : 'mid'));
        return '<button type="button" class="rvq ' + lv + '" data-rvq="' + r.index + '" title="' + esc(h.rvStat(r)) + '"><span class="rvq-n"><span class="sr-only">Câu </span>' + (r.index + 1) + '</span><span class="rvq-p">' + (r.pct < 0 ? '–' : r.pct + '%') + '<span class="sr-only">. ' + esc(h.rvStat(r)) + '. Bấm để chiếu câu này</span></span><span class="rvq-bar" aria-hidden="true"><i style="width:' + Math.max(0, r.pct) + '%"></i></span></button>';
      }).join('') + '</div><p class="muted small">Mỗi ô là một câu, kèm tỉ lệ đúng của lớp. Bấm một ô để chiếu câu hỏi, đáp án và giải thích; trong bảng chiếu, phím ← → sang câu trước, câu sau.</p>';
  };
  /* bảng chiếu một câu: câu hỏi, số em chọn từng phương án (không kèm tên), đáp án, giải thích. Nằm trong khung phòng để còn thấy khi bật toàn màn hình. */
  ArenaHost.prototype.openRv = function (index) {
    var h = this; this.closeRv(true); this.rvAt = index;
    var back = document.createElement('div'); back.className = 'arv-back'; back.id = 'arena-rv'; this.root.appendChild(back);
    this.rvKey = function (ev) {
      if (ev.key === 'Escape') { ev.preventDefault(); h.closeRv(); }
      else if (ev.key === 'ArrowRight') { ev.preventDefault(); h.stepRv(1); }
      else if (ev.key === 'ArrowLeft') { ev.preventDefault(); h.stepRv(-1); }
      else if (ev.key === 'Tab') { var fs = $$('#arena-rv button:not([disabled])', h.root), at = fs.indexOf(document.activeElement); if (!fs.length) return; ev.preventDefault(); fs[(at + (ev.shiftKey ? -1 : 1) + fs.length) % fs.length].focus(); }
    };
    document.addEventListener('keydown', this.rvKey); this.paintRv();
  };
  ArenaHost.prototype.closeRv = function (quiet) {
    var back = $('#arena-rv', this.root); if (this.rvKey) { document.removeEventListener('keydown', this.rvKey); this.rvKey = null; }
    if (!back) return; back.remove();
    if (!quiet) { var cell = $('#rvgrid [data-rvq="' + this.rvAt + '"]', this.root); if (cell) cell.focus(); }
  };
  ArenaHost.prototype.stepRv = function (d) {
    var h = this, order = this.rvOrder(), at = order.findIndex(function (r) { return r.index === h.rvAt; }), to = Math.max(0, Math.min(order.length - 1, at + d));
    if (to !== at) { this.rvAt = order[to].index; this.paintRv(); }
  };
  ArenaHost.prototype.paintRv = function () {
    var back = $('#arena-rv', this.root); if (!back) return;
    var h = this, order = this.rvOrder(), at = Math.max(0, order.findIndex(function (r) { return r.index === h.rvAt; })), r = order[at], q = r.q, body;
    if (q.fill) {
      var tally = {}, keys = [];
      this.active().forEach(function (id) { var a = h.players[id].ans[r.index]; if (!a || a.ok) return; var text = a.v.filter(Boolean).join(' · ').slice(0, 160), k = EOT.normAns(text); if (!k) return; if (!tally[k]) { tally[k] = { text: text, n: 0 }; keys.push(k); } tally[k].n++; });
      var wrongs = keys.map(function (k) { return tally[k]; }).sort(function (a, b2) { return b2.n - a.n; }).slice(0, 5);
      body = '<div class="arv-q fill-text"><div class="fill-s">' + EOT.fillHTML(q.q, function (i, ans) { return '<span class="gap done ok' + (EOT.fillLong(ans) ? ' big' : '') + '">' + esc(EOT.fillAlts(ans).join(' / ')) + '</span>'; }) + '</div></div>' +
        (wrongs.length ? '<p class="label">Câu trả lời sai hay gặp (không kèm tên)</p><ol class="fill-wrongs">' + wrongs.map(function (w) { return '<li><span>' + esc(w.text) + '</span><span class="review-n">' + w.n + '</span></li>'; }).join('') + '</ol>' : '');
    } else {
      var dist = q.options.map(function () { return 0; }); this.active().forEach(function (id) { var a = h.players[id].ans[r.index]; if (a && a.c >= 0 && a.c < dist.length) dist[a.c]++; });
      body = '<div class="arv-q">' + rich(q.q) + '</div><ul class="arv-opts">' + q.options.map(function (op, i) {
        var key = i === q.answer;
        return '<li class="arv-opt' + (key ? ' key' : '') + '"><span class="rv-l">' + LET[i] + '</span><span class="arv-t">' + rich(op) + '</span>' + (key ? '<span class="rv-mark">' + esc(h.t('rvKey')) + '</span>' : '') + '<span class="arv-n" title="Số em chọn">' + dist[i] + '<span class="sr-only"> em chọn</span></span></li>';
      }).join('') + '</ul>';
    }
    back.innerHTML = '<div class="arv-card" role="dialog" aria-modal="true" aria-labelledby="arv-h" tabindex="-1"><div class="arv-head"><h3 id="arv-h"><span class="arv-no">' + esc(this.t('q')) + ' ' + (r.index + 1) + '</span><span class="arv-stat">' + esc(this.rvStat(r)) + '</span></h3><button type="button" class="btn btn-quiet btn-sm" data-act="rv-close">Đóng</button></div>' +
      body + (q.explain ? '<p class="fill-explain arv-explain"><strong>' + esc(this.t('rvWhy')) + ':</strong> ' + rich(q.explain) + '</p>' : '') +
      '<div class="row arv-nav"><button type="button" class="btn btn-line" data-act="rv-prev"' + (at ? '' : ' disabled') + '>← Câu trước</button><span class="muted small" id="arv-pos">' + (at + 1) + '/' + order.length + '</span><button type="button" class="btn btn-primary" data-act="rv-next"' + (at < order.length - 1 ? '' : ' disabled') + '>Câu sau →</button></div></div>';
    var card = $('.arv-card', back); if (card) card.focus();
  };
  ArenaHost.prototype.practice = function (subset) {
    if(!this.original){
      var byId={}, h=this;
      this.order.forEach(function(id){
        var p=h.players[id];
        byId[id]={ans:p.ans,score:p.score,last:p.last};
      });
      this.original={byId:byId,qs:this.qs,tal:this.tal,qi:this.qi,streak:this.streak,bestStreak:this.bestStreak,
        cv:this.cv,goal:this.goalNow(),rows:this.ranked(),rv:this.rv};
    }
    this.qs=subset; this.tal=[]; this.qi=-1; this.streak=this.bestStreak=0; this.gameN++;
    this.order.forEach(id=>Object.assign(this.players[id],{score:0,last:0,ans:[]}));
    if(this.opts.pace==='self') this.runSelf(); else this.ask();
  };
  ArenaHost.prototype.restoreFirst = function(){
    var first=this.original;
    if(!first)return;
    this.order.forEach(id=>Object.assign(this.players[id],first.byId[id] || {ans:[],score:0,last:0}));
    this.qs=first.qs; this.tal=first.tal; this.qi=first.qi; this.cv=first.cv;
    this.streak=first.streak; this.bestStreak=first.bestStreak;
    this.rv=first.rv; this.original=null; this.phase='final'; this.gameN++; this.sendReview(true); this.sync(); this.render();
  };
  ArenaHost.prototype.goalNow = function () {
    var ok = 0, den = 0; this.tal.forEach(function (r) { if (r) { ok += r[0]; den += r[1]; } });
    var pct = den ? Math.round(ok / den * 100) : 0; return { ok: ok, den: den, pct: pct, goal: this.opts.goal, won: den > 0 && pct >= this.opts.goal };
  };
  /* số câu của nửa đầu; trận dưới 4 câu thì không chia nửa, không có bảng giữa trận và không có mục Tiến bộ nhất */
  ArenaHost.prototype.half = function () { return this.qs && this.qs.length >= 4 ? Math.ceil(this.qs.length / 2) : 0; };
  ArenaHost.prototype.isMid = function () { return this.opts.pace === 'live' && this.half() > 0 && this.qi + 1 === this.half(); };
  ArenaHost.prototype.isLast = function () { return this.qi >= this.qs.length - 1; };
  /* tối đa 3 em có tỉ lệ đúng ở nửa sau cao hơn nửa đầu, xếp theo mức tăng */
  ArenaHost.prototype.improved = function () {
    var h = this, n1 = this.half(), n = this.qs.length, n2 = n - n1; if (!n1) return [];
    return this.active().map(function (id) {
      var p = h.players[id], o1 = 0, o2 = 0; h.qs.forEach(function (q, i) { if (ansOk(q, p.ans[i])) { if (i < n1) o1++; else o2++; } });
      return { id: id, nick: p.nick, o1: o1, n1: n1, o2: o2, n2: n2, d: o2 / n2 - o1 / n1 };
    }).filter(function (r) { return r.d > 0; }).sort(function (a, b) { return b.d - a.d || a.nick.localeCompare(b.nick); }).slice(0, 3);
  };
  ArenaHost.prototype.goalHTML = function (fin) {
    var g = this.goalNow(), h = this, t = function (k) { return h.t(k); };
    return '<div class="goal' + (fin ? (g.won ? ' won' : ' miss') : (g.pct >= g.goal ? ' ahead' : '')) + '" id="goal"><div class="goal-top"><span class="goal-h">' + esc(t('goal')) + ' ' + g.goal + '%</span>' +
      (this.streak ? '<span class="class-streak">★ Chuỗi '+this.streak+'</span>' : '') + '<span class="goal-v">' + esc(fin ? t('classEnd') : t('classNow')) + ' <strong id="goal-pct">' + g.pct + '%</strong> <span class="goal-c">(<span id="goal-n">' + g.ok + '/' + g.den + '</span>)</span></span></div>' +
      '<div class="goal-track" role="img" aria-label="' + esc(t('goal')) + ' ' + g.goal + '%: ' + g.pct + '%"><i id="goal-bar" style="width:' + Math.min(100, g.pct) + '%"></i><b class="goal-mark" style="left:' + g.goal + '%"></b></div>' +
      (fin ? '<p class="goal-msg">' + (g.won ? '<span class="goal-star" aria-hidden="true">★</span> ' + esc(t('goalWon')) : esc(t('goalMiss')) + ' ' + g.goal + '%. ' + esc(t('goalTry'))) + '</p>' : '') + '</div>';
  };
  /* nút chính của màn đáp án: bảng xếp hạng chỉ hiện ở giữa trận; các câu khác đi thẳng tới câu kế, câu cuối đi tới kết quả */
  ArenaHost.prototype.revBtn = function () {
    return this.isMid() ? '<button type="button" class="btn btn-primary btn-lg" data-act="board">' + esc(this.t('board')) + '</button>'
      : '<button type="button" class="btn btn-primary btn-lg" data-act="next">' + esc(this.isLast() ? this.t('final') : this.t('nextQ')) + '</button>';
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
      html = '<div class="lobby"><div class="lobby-left">' + lobbyHTML(this.pin, this.kind, this.lang, this.rkey) + '</div>' +
        '<div class="lobby-right"><div class="lobby-nova">' + EOT.nova('wave') + '</div><h2 class="lobby-h"><span id="lobby-n">0</span> ' + esc(t('players')) + '</h2><div class="pchips" id="pchips"></div>' +
        '<div class="lobby-opts">' + (this.forms ? '<div class="field" style="flex-basis:100%"><span class="label" id="lb-af">Dạng câu hỏi</span><div class="seg seg-sm" role="group" aria-labelledby="lb-af"><button type="button" class="seg-b' + (this.form === 'quiz' ? ' on' : '') + '" data-form="quiz" aria-pressed="' + (this.form === 'quiz') + '">Trắc nghiệm</button><button type="button" class="seg-b' + (this.form === 'fill' ? ' on' : '') + '" data-form="fill" aria-pressed="' + (this.form === 'fill') + '">Điền từ</button></div></div>' : '') +
        '<div class="field"><span class="label" id="lb-ac">Số câu</span><div class="seg seg-sm" role="group" aria-labelledby="lb-ac">' + counts.map(function (n) { return '<button type="button" class="seg-b' + (o.count === n ? ' on' : '') + '" data-count="' + n + '" aria-pressed="' + (o.count === n) + '">' + n + '</button>'; }).join('') + '</div></div>' +
        '<div class="field" style="flex-basis:100%"><span class="label" id="lb-ap">Cách chơi</span><div class="seg seg-sm" role="group" aria-labelledby="lb-ap"><button type="button" class="seg-b' + (o.pace === 'live' ? ' on' : '') + '" data-pace="live" aria-pressed="' + (o.pace === 'live') + '">Cả lớp cùng trả lời từng câu</button><button type="button" class="seg-b' + (o.pace === 'self' ? ' on' : '') + '" data-pace="self" aria-pressed="' + (o.pace === 'self') + '">Mỗi em tự làm cả bài</button></div></div>' +
        (o.pace === 'self'
          ? '<div class="field"><span class="label" id="lb-al">Thời gian cả bài (phút)</span><div class="seg seg-sm" role="group" aria-labelledby="lb-al">' + [0, 5, 10, 15].map(function (n) { return '<button type="button" class="seg-b' + (o.limit === n ? ' on' : '') + '" data-limit="' + n + '" aria-pressed="' + (o.limit === n) + '">' + (n || 'Không giới hạn') + '</button>'; }).join('') + '</div></div>'
          : '<div class="field"><span class="label" id="lb-as">Giây mỗi câu</span><div class="seg seg-sm" role="group" aria-labelledby="lb-as">' + this.secsList().map(function (n) { return '<button type="button" class="seg-b' + (o.secs === n ? ' on' : '') + '" data-secs="' + n + '" aria-pressed="' + (o.secs === n) + '">' + n + '</button>'; }).join('') + '</div></div>' +
            '<label class="check"><input type="checkbox" id="opt-speed"' + (o.speed ? ' checked' : '') + '><span>Thưởng thêm cho câu trả lời nhanh</span></label>') +
        '<div class="field" style="flex-basis:100%"><span class="label" id="lb-ag">Mục tiêu của lớp (tỉ lệ câu đúng của cả lớp)</span><div class="seg seg-sm" role="group" aria-labelledby="lb-ag">' + [60, 70, 80].map(function (n) { return '<button type="button" class="seg-b' + (o.goal === n ? ' on' : '') + '" data-goal="' + n + '" aria-pressed="' + (o.goal === n) + '">' + n + '%</button>'; }).join('') + '</div></div>' +
        '<label class="check"><input type="checkbox" id="opt-names"' + (o.names ? ' checked' : '') + '><span>Cho học sinh tự đặt tên (bỏ dấu này thì mỗi em nhận một tên ngẫu nhiên)</span></label>' +
        '<label class="check"><input type="checkbox" id="opt-review"' + (o.review ? ' checked' : '') + '><span>Cho học sinh xem lại đáp án và giải thích sau trận (bỏ dấu này khi dùng bộ đề làm bài kiểm tra thật)</span></label></div>' +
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
        }).join('') + '</div>' + (rev && q.explain ? '<p class="fill-explain aq-explain" id="aq-explain">' + rich(q.explain) + '</p>' : '') + (rev ? this.goalHTML(false) : '') + '<div class="row aq-actions">' + (rev ? this.revBtn() : '<button type="button" class="btn btn-line" data-act="reveal">Hiện đáp án</button>') + '</div></div>';
      b.innerHTML = html; this.paintCount(); this.paintTime(); return;
    }
    if (this.phase === 'board' || this.phase === 'final') {
      var rows = this.ranked(), fin = this.phase === 'final', top = rows.length ? Math.max(rows[0].score, 1) : 1, last = this.qi >= this.qs.length - 1;
      if (fin) {
        var pod = [rows[1], rows[0], rows[2]], stats = this.qs.map(function (q, i) {
          var r=h.tal[i]||[0,0,0,0];
          return {q:q, index:i, n:r[1], ok:r[0], blank:r[2], absent:r[3]};
        }).filter(s=>!s.n || s.ok<s.n || s.absent).sort((a,b)=>(a.n?a.ok/a.n:2)-(b.n?b.ok/b.n:2));
        this.recover=stats.find(s=>s.n && Math.round(100*s.ok/s.n)<h.opts.goal);
        var ups = this.improved();
        html = '<div class="afinal">' + this.goalHTML(true) + '<div class="afinal-main"><h2 class="finish-h">' + esc(t('final')) + '</h2><div class="podium">' + pod.map(function (r, k) {
          var place = [2, 1, 3][k]; return r ? '<div class="pod p' + place + '">' + (place === 1 ? '<div class="pod-nova">' + EOT.nova('cheer') + '</div>' : '') + '<div class="pod-name">' + esc(r.nick) + '</div><div class="pod-score">' + r.score + '</div><div class="pod-step">' + place + '</div></div>' : '<div class="pod p' + place + ' empty"></div>';
        }).join('') + '</div>' + (rows.length > 3 ? '<ol class="lb lb-rest" start="4">' + rows.slice(3, 10).map(function (r) { return '<li><span class="lb-rank">' + r.rank + '</span><span class="lb-name">' + esc(r.nick) + '</span><span class="lb-score">' + r.score + '</span></li>'; }).join('') + '</ol>' : '') +
          (ups.length ? '<div class="lb-up"><h3 class="lb-up-h"><span aria-hidden="true">✦</span> ' + esc(t('improved')) + '</h3><ol id="lb-up">' + ups.map(function (r) { return '<li><span class="lb-name">' + esc(r.nick) + '</span><span class="lb-up-n">' + esc(t('half1')) + ' ' + r.o1 + '/' + r.n1 + ' <span class="arrow">→</span> ' + esc(t('half2')) + ' ' + r.o2 + '/' + r.n2 + '</span></li>'; }).join('') + '</ol></div>' : '') +
          (this.original ? '<p>Đang luyện lại · Lần đầu '+this.original.goal.ok+'/'+this.original.goal.den+' đúng</p><button type="button" class="btn btn-line" data-act="restore-first">Xem kết quả lần đầu</button>' : (this.recover ? '<button class="btn btn-primary" data-act="recover">Gỡ một câu khó</button>' : '')) +
          '<div class="row afinal-acts"><button type="button" class="btn btn-primary" data-act="again">Chơi lại với lớp này</button><button type="button" class="btn btn-line" data-act="csv">Tải điểm lần đầu</button><button type="button" class="btn btn-quiet" data-act="exit">Đóng phòng</button></div></div>' +
          '<div class="afinal-side"><h2 class="finish-h">' + esc(t('review')) + '</h2>' + (function(){ var m3 = stats.filter(function(s){ return s.n > 0 && Math.round(100*s.ok/s.n) < 60; }).slice(0, 3); h._missedTop3 = m3; return m3.length ? '<div class="smart-review-bar" id="smart-review-bar"><button type="button" class="btn btn-primary btn-sm" data-act="teach-missed">Giảng lại ' + m3.length + ' câu sai nhiều</button><button type="button" class="btn-gold" data-act="replay-missed">Chơi lại các câu sai</button></div>' : ''; })() + '<div id="rvside">' + this.gridHTML() + '</div>' + '</div></div>';
      } else {
        var shown = rows.slice(0, 10);
        html = '<div class="aboard"><h2 class="finish-h">' + esc(t('board')) + '</h2>' + this.goalHTML(false) + '<ol class="lb' + (shown.length > 5 ? ' lb-two' : '') + '">' + shown.map(function (r, i) {
          return '<li style="--w:' + Math.round(r.score / top * 100) + '%;--i:' + i + '"><span class="lb-rank">' + r.rank + '</span><span class="lb-name">' + esc(r.nick) + '</span><span class="lb-bar"><i></i></span><span class="lb-score">' + r.score + '</span></li>';
        }).join('') + '</ol><div class="row"><button type="button" class="btn btn-primary btn-lg" data-act="next">' + esc(last ? t('final') : t('nextQ')) + '</button></div></div>';
      }
      b.innerHTML = html; if (fin && this.goalNow().won) { EOT.confetti(60); EOT.novaFx('win', this.t('goalWon')); }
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
      (rev ? '<p class="fill-stat" id="fill-stat"><strong>' + okN + '/' + n + '</strong> ' + esc(t('correctN')) + '</p>' + (q.explain ? '<p class="fill-explain" id="aq-explain">' + rich(q.explain) + '</p>' : '') +
        (this.showWrong ? (wrongs.length ? '<ol class="fill-wrongs" id="fill-wrongs">' + wrongs.map(function (w) { return '<li><span>' + esc(w.text) + '</span><span class="review-n">' + w.n + '</span></li>'; }).join('') + '</ol>' : '<p class="muted" id="fill-wrongs">Không có câu trả lời sai nào.</p>') : '') : '') +
      (rev ? this.goalHTML(false) : '') + '<div class="row aq-actions">' + (rev ? this.revBtn() + (n - okN > 0 ? '<button type="button" class="btn btn-line" data-act="wrongs" aria-pressed="' + !!this.showWrong + '">' + (this.showWrong ? 'Ẩn câu trả lời sai' : 'Xem câu trả lời sai') + '</button>' : '') : '<button type="button" class="btn btn-line" data-act="reveal">Hiện đáp án</button>') + '</div></div>';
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
    this.original=null; this.rvSort='order'; this.rv=''; this.tal = []; this.streak=this.bestStreak=0; this.qi = -1; this.gameN++; EOT.track('arena_start', { n: this.active().length, pace: this.opts.pace });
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
    this.qs.forEach(function (q, i) { h.tallyQ(i); });
    this.qi = this.qs.length - 1; this.phase = 'final'; this.sendReview(); this.sync(); this.render(); EOT.track('arena_finish', { n: this.active().length, pace: 'self' });
  };
  ArenaHost.prototype.csv = function () {
    var h = this, cell = function (v) { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };
    /* mỗi câu một cột: 1 là đúng, 0 là sai, để trống là không trả lời */
    var qs0 = this.original ? this.original.qs : this.qs;
    var rows = [['Hạng', 'Tên', 'Điểm', 'Số câu đúng', 'Số câu'].concat(qs0.map(function (_, i) { return 'Câu ' + (i + 1); }))].concat((this.original ? this.original.rows : this.ranked()).map(function (r) {
      var first=h.original, qs=first?first.qs:h.qs, answers=(first?first.byId:h.players)[r.id].ans;
      return [r.rank,r.nick,r.score,qs.filter((q,i)=>ansOk(q,answers[i])).length,qs.length].concat(qs.map(function (q, i) { return ansOk(q, answers[i]) ? 1 : (answers[i] ? 0 : ''); })); }));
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
    this.tallyQ(this.qi); this.phase = 'reveal'; this.sync(); this.render();
  };
  ArenaHost.prototype.click = function (e) {
    if (codeClick(this, e)) return;
    if (e.target.id === 'arena-rv') { this.closeRv(); return; }   /* bấm ra ngoài bảng chiếu thì đóng */
    var b = e.target.closest('button'); if (!b) return; var a = b.dataset.act, h = this;
    if (a === 'rv-close') { this.closeRv(); return; } if (a === 'rv-prev') { this.stepRv(-1); return; } if (a === 'rv-next') { this.stepRv(1); return; }
    if (b.dataset.rvq !== undefined && this.phase === 'final') { this.openRv(parseInt(b.dataset.rvq, 10) || 0); return; }
    if (b.dataset.rvsort && this.phase === 'final') { this.rvSort = b.dataset.rvsort === 'hard' || b.dataset.rvsort === 'easy' ? b.dataset.rvsort : 'order'; var side = $('#rvside', this.root); if (side) { side.innerHTML = this.gridHTML(); var again = $('[data-rvsort="' + this.rvSort + '"]', side); if (again) again.focus(); } return; }
    if (b.dataset.lang) { this.lang = b.dataset.lang; this.sync(); this.render(); }
    else if (b.dataset.count && this.phase === 'lobby') { this.opts.count = +b.dataset.count; this.render(); }
    else if (b.dataset.secs && this.phase === 'lobby') { this.opts.secs = +b.dataset.secs; this.render(); }
    else if (b.dataset.form && this.phase === 'lobby' && this.forms) { this.form = b.dataset.form === 'fill' ? 'fill' : 'quiz'; this.all = EOT.toQuiz(this.set, this.form); this.opts.count = Math.min(8, this.all.length); this.fitSecs(); this.render(); }
    else if (a === 'wrongs' && this.phase === 'reveal') { this.showWrong = !this.showWrong; this.render(); }
    else if (b.dataset.goal && this.phase === 'lobby') { var gv = +b.dataset.goal; if (gv === 60 || gv === 70 || gv === 80) { this.opts.goal = gv; this.sync(); this.render(); } }
    else if (b.dataset.pace && this.phase === 'lobby') { this.opts.pace = b.dataset.pace === 'self' ? 'self' : 'live'; this.sync(); this.render(); }
    else if (b.dataset.limit !== undefined && this.phase === 'lobby') { this.opts.limit = +b.dataset.limit || 0; this.render(); }
    else if (a === 'collect') this.collect();
    else if (a === 'csv') this.csv();
    else if (b.dataset.kick) { if (b.dataset.sure) { this.kicked[b.dataset.kick] = 1; this.sync(); this.paintPlayers(); } else { b.dataset.sure = '1'; b.classList.add('sure'); b.textContent = 'Mời ra? Bấm lần nữa'; setTimeout(function () { if (h.phase === 'lobby') h.paintPlayers(); }, 3000); } }
    else if (a === 'full') toggleFull(this.root);
    else if (a === 'exit') { if (this.hooks.onExit) this.hooks.onExit(); }
    else if (a === 'start' && this.active().length) this.startGame();
    else if (a === 'reveal') this.reveal();
    else if (a === 'board' && this.phase === 'reveal') { this.phase = 'board'; this.sync(); this.render(); }
    else if (a === 'next' && (this.phase === 'reveal' || this.phase === 'board')) { if (this.qi >= this.qs.length - 1) { this.phase = 'final'; this.sendReview(); this.sync(); this.render(); EOT.track('arena_finish', { n: this.active().length }); } else this.ask(); }
    else if (a === 'teach-missed' && this._missedTop3 && this._missedTop3.length) {
      var oldM = document.getElementById('eot-smart-modal'); if (oldM) oldM.remove();
      var mb = document.createElement('div'); mb.className = 'eot-modal-back'; mb.id = 'eot-smart-modal';
      mb.innerHTML = '<div class="eot-modal-card" role="dialog" aria-modal="true"><div class="eot-modal-head"><h3 style="margin:0">Ôn cùng lớp · Câu cần xem lại (&lt;60%)</h3><button type="button" class="btn btn-quiet btn-sm" id="eot-smart-close">Đóng</button></div>' +
        this._missedTop3.map(function (s) {
          var question=s.q.fill?esc(EOT.fillPlain(s.q.q,false)):rich(s.q.q);
          var answer=s.q.fill?EOT.fillParts(s.q.q).parts.map(function(part,i){
            return rich(part)+(i<s.q.fill.length?'<mark>'+esc(EOT.fillFirst(s.q.fill[i]))+'</mark>':'');
          }).join(''):rich(s.q.options[s.q.answer]);
          return '<section class="eot-modal-item"><strong>Câu '+(s.index+1)+' · '+s.ok+'/'+s.n+' đúng</strong><p>'+question+'</p>'+
            '<details><summary>Gợi ý</summary><p>'+esc(EOT.cue(s.q))+'</p></details>'+
            '<details><summary>Mở đáp án</summary><p>'+answer+'</p>'+(s.q.explain?rich(s.q.explain):'')+'</details></section>';
        }).join('') + '</div>';
      var prevFocus = document.activeElement;
      function closeSm() { h.closeReview=null; document.removeEventListener('keydown', onEsc); mb.remove(); if (prevFocus && prevFocus.focus) prevFocus.focus(); }
      function onEsc(ev) { if (ev.key === 'Escape') closeSm(); }
      this.closeReview=closeSm;
      mb.onclick = function (ev) { if (ev.target === mb || ev.target.id === 'eot-smart-close') closeSm(); };
      document.addEventListener('keydown', onEsc);
      document.body.appendChild(mb);
      var cbtn = document.getElementById('eot-smart-close'); if (cbtn) cbtn.focus();
    }
    else if(a==='restore-first' && this.phase==='final') this.restoreFirst();
    else if(a==='recover' && this.phase==='final' && this.recover) this.practice([this.recover.q]);
    else if(a==='replay-missed' && this.phase==='final' && this._missedTop3.length) this.practice(this._missedTop3.map(s=>s.q));
    else if (a === 'again') { this.original=null; this.rv=''; this.phase = 'lobby'; if (this.net && this.net.setContent) this.net.setContent('', null); this.sync(); this.render(); }
  };
  ArenaHost.prototype.change = function (e) {
    if (e.target.id === 'opt-speed') this.opts.speed = e.target.checked; else if (e.target.id === 'opt-names') { this.opts.names = e.target.checked; this.sync(); } else if (e.target.id === 'opt-review') this.opts.review = e.target.checked;
  };


  EOT.ArenaHost = ArenaHost;
})();
