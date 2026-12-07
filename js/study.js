/* Engonow Teach — tự học: thẻ ghi nhớ (Lật thẻ, Học, Gõ đáp án) và bài kiểm tra trắc nghiệm tự làm.
   Không cần tài khoản. Tiến độ thẻ lưu trong trình duyệt của người học; không gửi đi đâu. */
(function () {
  'use strict';
  var EOT = window.EOT, esc = EOT.esc, rich = EOT.rich, $ = EOT.$, shuffle = EOT.shuffle;
  var SHAPES = ['◆', '●', '▲', '■'], LET = ['A', 'B', 'C', 'D'], KEY = 'eot.study.v1';
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PRAISE = { vi: ['Chuẩn rồi', 'Đỉnh', 'Nhớ tốt lắm', 'Quá mượt'], en: ['Nailed it', 'Spot on', 'Big brain', 'Smooth'] };
  var T = {
    vi: { cards: 'Thẻ ghi nhớ', flip: 'Lật thẻ', learn: 'Học', write: 'Gõ đáp án', shuffle: 'Trộn thẻ', swap: 'Đổi mặt', full: 'Toàn màn hình', exit: 'Thoát', card: 'Thẻ',
      known: 'Đã thuộc', unknown: 'Chưa thuộc', tapFlip: 'Bấm vào thẻ để lật. Trên máy tính: phím cách để lật, phím mũi tên để chuyển thẻ.', prev: 'Thẻ trước', next: 'Thẻ sau',
      deckDone: 'Hết bộ thẻ', roundDone: 'Xong lượt này', knownOf: 'thẻ đã thuộc', again: 'Học lại từ đầu', redo: 'Học lại thẻ chưa thuộc', toLearn: 'Chuyển sang Học', toExam: 'Làm bài kiểm tra',
      firstTry: 'thẻ đúng ngay lần đầu', missed: 'Thẻ cần ôn thêm', none: 'Không còn thẻ nào cần ôn thêm.', choose: 'Chọn đáp án', right: 'Chính xác', wrong: 'Chưa đúng', answer: 'Đáp án', go: 'Tiếp tục',
      type: 'Gõ đáp án', check: 'Kiểm tra', near: 'Đúng rồi. Chú ý dấu và chính tả:', override: 'Tôi trả lời đúng', left: 'Còn', noLearn: 'Bộ này chỉ có một đáp án nên không dùng được chế độ Học.',
      noWrite: 'Đáp án của bộ này là công thức hoặc quá dài nên không gõ được.', allKnown: 'Bạn đã thuộc cả bộ thẻ.', saved: 'Tiến độ được lưu trên máy này.', back: 'Thẻ này sẽ quay lại sau vài thẻ nữa.',
      exam: 'Bài kiểm tra', nq: 'Số câu', all: 'Tất cả', instant: 'Hiện đáp án ngay sau mỗi câu', start: 'Bắt đầu làm bài', q: 'Câu', nextQ: 'Câu tiếp theo', seeResult: 'Xem kết quả', result: 'Kết quả',
      correct: 'câu đúng', time: 'Thời gian', review: 'Câu cần xem lại', youChose: 'Bạn chọn', noMiss: 'Bạn trả lời đúng mọi câu.', fix: 'Làm lại câu sai', restart: 'Làm lại từ đầu', copy: 'Sao chép kết quả',
      copied: 'Đã sao chép kết quả. Dán vào tin nhắn để gửi cho thầy cô.', noCopy: 'Trình duyệt không cho sao chép tự động. Bạn chụp màn hình kết quả thay thế.', toCards: 'Ôn bằng thẻ ghi nhớ', firstScore: 'Điểm lần đầu', fixScore: 'Lượt sửa câu sai',
      min: 'phút', sec: 'giây', examHint: 'Mỗi câu có một đáp án đúng. Bài không tính giờ; hãy đọc kỹ rồi chọn.', lang: 'Ngôn ngữ', streak: 'Liên tiếp' },
    en: { cards: 'Flashcards', flip: 'Flip', learn: 'Learn', write: 'Write', shuffle: 'Shuffle', swap: 'Swap sides', full: 'Full screen', exit: 'Exit', card: 'Card',
      known: 'I know it', unknown: 'Still learning', tapFlip: 'Tap the card to flip it. On a computer: space to flip, arrow keys to move.', prev: 'Previous card', next: 'Next card',
      deckDone: 'End of the deck', roundDone: 'Round finished', knownOf: 'cards known', again: 'Start over', redo: 'Study the cards I missed', toLearn: 'Switch to Learn', toExam: 'Take the test',
      firstTry: 'cards right first time', missed: 'Cards to review', none: 'No cards left to review.', choose: 'Choose the answer', right: 'Correct', wrong: 'Not yet', answer: 'Answer', go: 'Continue',
      type: 'Type the answer', check: 'Check', near: 'Correct. Mind the accents and spelling:', override: 'I was right', left: 'Left:', noLearn: 'This set has only one answer, so Learn is not available.',
      noWrite: 'The answers in this set are formulas or too long to type.', allKnown: 'You know every card in this set.', saved: 'Your progress is saved on this device.', back: 'This card will come back in a few cards.',
      exam: 'Test', nq: 'Questions', all: 'All', instant: 'Show the answer after each question', start: 'Start the test', q: 'Question', nextQ: 'Next question', seeResult: 'See results', result: 'Results',
      correct: 'correct', time: 'Time', review: 'Questions to review', youChose: 'You chose', noMiss: 'You answered every question correctly.', fix: 'Retry the ones I missed', restart: 'Start over', copy: 'Copy my result',
      copied: 'Result copied. Paste it into a message to your teacher.', noCopy: 'Your browser blocked the copy. Take a screenshot of the result instead.', toCards: 'Review with flashcards', firstScore: 'First score', fixScore: 'Retry round',
      min: 'min', sec: 's', examHint: 'Each question has one correct answer. The test is not timed; read carefully before you choose.', lang: 'Language', streak: 'In a row' }
  };
  function praise(lang, streak) { if (streak >= 3) return (lang === 'en' ? 'On fire ×' : 'Cháy quá ×') + streak; var p = PRAISE[lang] || PRAISE.vi; return p[Math.floor(Math.random() * p.length)]; }
  function frame(root, cls, title) {
    document.body.classList.add('playing');
    root.innerHTML = '<section class="stage study ' + cls + '" id="stage"><header class="stage-top"><div class="stage-title">' + title + '</div><div class="stage-tools" id="st-tools"></div></header>' +
      '<div class="study-prog" id="st-prog"></div><div class="stage-body" id="stage-body"></div><div class="stage-mark"><img src="assets/logo-engonow.png" alt="ENGONOW" width="120" height="40"></div></section>';
    return $('#stage-body', root);
  }
  function toggleFull(root) { var st = $('#stage', root); try { if (document.fullscreenElement) document.exitFullscreen(); else if (st && st.requestFullscreen) { var r = st.requestFullscreen(); if (r && r.catch) r.catch(function () {}); } } catch (e) { /* giữ nguyên */ } }
  function leave() { document.body.classList.remove('playing'); if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen(); } catch (e) { /* bỏ qua */ } } }
  function langSeg(lang, label) {
    return '<div class="seg seg-sm" role="group" aria-label="' + esc(label) + '"><button type="button" class="seg-b' + (lang === 'vi' ? ' on' : '') + '" data-lang="vi" aria-pressed="' + (lang === 'vi') + '">VI</button><button type="button" class="seg-b' + (lang === 'en' ? ' on' : '') + '" data-lang="en" aria-pressed="' + (lang === 'en') + '">EN</button></div>';
  }
  function sizeCls(text) { var n = EOT.plain(text).length; return n > 110 ? ' xlong' : (n > 44 ? ' long' : ''); }

  /* ═════════ Thẻ ghi nhớ ═════════ */
  function Study(root, set, hooks) {
    var s = this; this.root = root; this.set = set; this.hooks = hooks || {}; this.lang = set.subject === 'en' ? 'en' : 'vi'; this.timers = [];
    this.cards = EOT.toCards(set).map(function (c) { return { f: c.f, b: c.b, id: EOT.hash(c.f + '|' + c.b) }; });
    this.skey = EOT.hash(set.title + '|' + this.cards.map(function (c) { return c.id; }).join(','));
    var saved = EOT.sget(KEY, {})[this.skey]; this.known = (saved && saved.k) || {};
    this.swap = false; this.shuf = false; this.celebrated = false;
    this.body = frame(root, 'cards', rich(set.title));
    root.onclick = function (e) { s.click(e); }; root.onsubmit = function (e) { e.preventDefault(); if (e.target.id === 'wr-form') s.checkWrite(); };
    document.addEventListener('keydown', this._key = function (e) { s.key(e); });
    this.begin('flip'); EOT.track('study_open', { g: set.game });
  }
  Study.prototype.t = function (k) { return T[this.lang][k] || T.vi[k] || k; };
  Study.prototype.later = function (fn, ms) { var id = setTimeout(fn, REDUCED ? Math.min(ms, 200) : ms); this.timers.push(id); };
  Study.prototype.destroy = function () { this.dead = true; this.timers.forEach(clearTimeout); document.removeEventListener('keydown', this._key); leave(); };
  Study.prototype.q = function (c) { return this.swap ? c.b : c.f; };
  Study.prototype.a = function (c) { return this.swap ? c.f : c.b; };
  Study.prototype.idx = function () { return this.cards.map(function (_, i) { return i; }); };
  Study.prototype.unknown = function (pool) { var s = this; return (pool || this.idx()).filter(function (i) { return !s.known[s.cards[i].id]; }); };
  Study.prototype.knownN = function () { return this.cards.length - this.unknown().length; };
  Study.prototype.typeable = function (i) { var a = this.a(this.cards[i]); return a.indexOf('$') < 0 && a.length <= 60; };
  Study.prototype.canLearn = function () { var s = this, seen = {}; this.cards.forEach(function (c) { seen[EOT.normAns(s.a(c)) || s.a(c)] = 1; }); return Object.keys(seen).length >= 2; };
  Study.prototype.canWrite = function () { var s = this; return this.idx().some(function (i) { return s.typeable(i); }); };
  Study.prototype.mark = function (i, yes) { var id = this.cards[i].id; if (yes) this.known[id] = 1; else delete this.known[id]; this.save(); };
  Study.prototype.save = function () {
    var all = EOT.sget(KEY, {}); if (!all || typeof all !== 'object') all = {};
    all[this.skey] = { k: this.known, at: Date.now() };
    var keys = Object.keys(all); if (keys.length > 60) keys.sort(function (x, y) { return (all[x].at || 0) - (all[y].at || 0); }).slice(0, keys.length - 60).forEach(function (k) { delete all[k]; });
    EOT.sset(KEY, all);
  };
  Study.prototype.begin = function (mode, only) {
    var s = this; this.timers.forEach(clearTimeout); this.timers = [];
    if (mode === 'learn' && !this.canLearn()) mode = 'flip'; if (mode === 'write' && !this.canWrite()) mode = 'flip';
    this.mode = mode; this.over = false; this.streak = 0; this.missed = {}; this.first = 0;
    var pool = only && only.length ? only : this.idx();
    if (mode === 'flip') { this.deck = this.shuf ? shuffle(pool) : pool.slice(); this.i = 0; this.up = false; }
    else {
      var q = this.unknown(pool); if (!q.length) q = pool.slice();
      if (mode === 'write') q = q.filter(function (i) { return s.typeable(i); });
      if (!q.length) q = this.idx().filter(function (i) { return mode !== 'write' || s.typeable(i); });
      this.queue = shuffle(q); this.total = this.queue.length; this.doneN = 0; this.advance();
    }
    this.render();
  };
  Study.prototype.advance = function () {
    var s = this; this.picked = -1; this.res = null; this.typed = '';
    if (!this.queue.length) { this.over = true; return; }
    this.cur = this.queue.shift();
    if (this.mode === 'learn') {
      var ans = this.a(this.cards[this.cur]), seen = {}, others = []; seen[EOT.normAns(ans) || ans] = 1;
      shuffle(this.cards).forEach(function (o) { var t = s.a(o), k = EOT.normAns(t) || t; if (!seen[k] && others.length < 3) { seen[k] = 1; others.push(t); } });
      this.opts = shuffle([ans].concat(others)); this.ansAt = this.opts.indexOf(ans);
    }
  };
  Study.prototype.requeue = function () { this.queue.splice(Math.min(3, this.queue.length), 0, this.cur); };
  Study.prototype.settle = function (ok) {
    /* ok: trả lời đúng thẻ đang hỏi. Thẻ sai quay lại sau vài thẻ; thẻ đúng ngay lần đầu được ghi là đã thuộc. */
    if (ok) { this.streak++; this.doneN++; if (!this.missed[this.cur]) { this.first++; this.mark(this.cur, true); } EOT.sticker(praise(this.lang, this.streak), this.streak >= 3 ? 'hot' : ''); }
    else { EOT.novaFx('no'); this.streak = 0; this.missed[this.cur] = 1; this.mark(this.cur, false); this.requeue(); }
  };
  Study.prototype.tools = function () {
    var t = this, T2 = function (k) { return t.t(k); }, modes = [['flip', T2('flip'), true], ['learn', T2('learn'), this.canLearn()], ['write', T2('write'), this.canWrite()]];
    $('#st-tools', this.root).innerHTML = '<div class="seg seg-sm" role="group" aria-label="' + esc(T2('cards')) + '">' + modes.map(function (m) {
        return '<button type="button" class="seg-b' + (t.mode === m[0] ? ' on' : '') + '" data-mode="' + m[0] + '" aria-pressed="' + (t.mode === m[0]) + '"' + (m[2] ? '' : ' disabled title="' + esc(T2(m[0] === 'learn' ? 'noLearn' : 'noWrite')) + '"') + '>' + esc(m[1]) + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="btn btn-quiet btn-sm" data-act="shuffle" aria-pressed="' + this.shuf + '">' + esc(T2('shuffle')) + '</button>' +
      '<button type="button" class="btn btn-quiet btn-sm" data-act="swap" aria-pressed="' + this.swap + '">' + esc(T2('swap')) + '</button>' + langSeg(this.lang, T2('lang')) +
      '<button type="button" class="btn btn-quiet btn-sm" data-act="full">' + esc(T2('full')) + '</button><button type="button" class="btn btn-quiet btn-sm" data-act="exit">' + esc(T2('exit')) + '</button>';
  };
  Study.prototype.prog = function () {
    var n = this.cards.length, k = this.knownN(), label;
    if (this.mode === 'flip') label = this.over ? '' : this.t('card') + ' ' + (this.i + 1) + '/' + this.deck.length;
    else label = this.over ? '' : this.t('left') + ' ' + (this.queue.length + 1);
    $('#st-prog', this.root).innerHTML = '<div class="study-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + k + '"><i style="width:' + (n ? Math.round(k / n * 100) : 0) + '%"></i></div>' +
      '<p class="study-count"><span id="st-pos">' + esc(label) + '</span><span><strong id="st-known">' + k + '</strong>/' + n + ' ' + esc(this.t('knownOf')) + '</span></p>';
  };
  Study.prototype.render = function () {
    var s = this, t = function (k) { return s.t(k); }, b = this.body, c, html;
    this.tools(); this.prog();
    if (this.over) return this.renderDone();
    if (this.mode === 'flip') {
      c = this.cards[this.deck[this.i]]; var isKnown = !!this.known[c.id];
      b.innerHTML = '<div class="fc"><button type="button" class="fcard' + (this.up ? ' up' : '') + '" id="fcard" aria-label="' + esc(t('flip')) + '"><span class="fcard-in">' +
          '<span class="fcard-face fcard-f' + sizeCls(this.q(c)) + '">' + rich(this.q(c)) + '</span><span class="fcard-face fcard-b' + sizeCls(this.a(c)) + '">' + rich(this.a(c)) + '</span></span>' +
          (isKnown ? '<span class="fcard-tag">' + esc(t('known')) + '</span>' : '') + '</button>' +
        '<p class="muted small fc-hint">' + esc(t('tapFlip')) + '</p>' +
        '<div class="fc-actions"><button type="button" class="btn btn-quiet fc-nav" data-act="prev" aria-label="' + esc(t('prev')) + '"' + (this.i ? '' : ' disabled') + '>←</button>' +
          '<button type="button" class="btn btn-line btn-lg" data-act="no">' + esc(t('unknown')) + '</button><button type="button" class="btn btn-ok btn-lg" data-act="yes">' + esc(t('known')) + '</button>' +
          '<button type="button" class="btn btn-quiet fc-nav" data-act="next" aria-label="' + esc(t('next')) + '">→</button></div></div>';
      return;
    }
    c = this.cards[this.cur];
    if (this.mode === 'learn') {
      var done = this.picked >= 0, ok = this.picked === this.ansAt;
      html = '<div class="aq lq' + (done ? ' settled' : '') + '"><div class="aq-text' + sizeCls(this.q(c)) + '">' + rich(this.q(c)) + '</div><p class="label">' + esc(t('choose')) + '</p><div class="aq-opts n' + this.opts.length + '">' + this.opts.map(function (o, k) {
        var cls = done ? (k === s.ansAt ? ' ok' : (k === s.picked ? ' bad' : ' dim')) : '';
        return '<button type="button" class="aopt c' + k + cls + '" data-pick="' + k + '"' + (done ? ' disabled' : '') + '><span class="aopt-s" aria-hidden="true">' + SHAPES[k] + '</span><span class="aopt-l">' + LET[k] + '</span><span class="aopt-t">' + rich(o) + '</span></button>'; }).join('') + '</div>' +
        '<div class="lq-fb" aria-live="polite">' + (done ? (ok ? '<p class="omsg ok">' + esc(t('right')) + '</p>' : '<p class="omsg no">' + esc(t('wrong')) + '. ' + esc(t('answer')) + ': ' + rich(this.opts[this.ansAt]) + '</p><p class="muted small">' + esc(t('back')) + '</p>') : '') + '</div>' +
        '<div class="row lq-actions">' + (done && !ok ? '<button type="button" class="btn btn-primary btn-lg" data-act="go" id="st-go">' + esc(t('go')) + '</button>' : '') + '</div></div>';
      b.innerHTML = html; var g1 = $('#st-go', b); if (g1) g1.focus(); return;
    }
    var r = this.res, key = this.a(c);
    html = '<div class="aq lq wr' + (r ? ' settled' : '') + '"><div class="aq-text' + sizeCls(this.q(c)) + '">' + rich(this.q(c)) + '</div>' +
      '<form id="wr-form" class="wr-form" autocomplete="off"><label class="label" for="wr-in">' + esc(t('type')) + '</label><div class="wr-row"><input class="input wr-in' + (r ? (r === 'no' ? ' is-no' : ' is-ok') : '') + '" id="wr-in" maxlength="80" autocapitalize="off" autocorrect="off" spellcheck="false" value="' + esc(this.typed) + '"' + (r ? ' readonly' : '') + '>' +
        (r ? '' : '<button type="submit" class="btn btn-primary btn-lg">' + esc(t('check')) + '</button>') + '</div></form>' +
      '<div class="lq-fb" aria-live="polite">' + (r === 'ok' ? '<p class="omsg ok">' + esc(t('right')) + '</p>' : r === 'near' ? '<p class="omsg ok">' + esc(t('near')) + ' <strong>' + esc(key) + '</strong></p>'
        : r === 'no' ? '<p class="omsg no">' + esc(t('wrong')) + '. ' + esc(t('answer')) + ': <strong>' + esc(key) + '</strong></p><p class="muted small">' + esc(t('back')) + '</p>' : '') + '</div>' +
      '<div class="row lq-actions">' + (r === 'near' || r === 'no' ? '<button type="button" class="btn btn-primary btn-lg" data-act="go" id="st-go">' + esc(t('go')) + '</button>' : '') +
        (r === 'no' ? '<button type="button" class="btn btn-quiet" data-act="override">' + esc(t('override')) + '</button>' : '') + '</div></div>';
    b.innerHTML = html; var foc = $(r ? '#st-go' : '#wr-in', b); if (foc) foc.focus();
  };
  Study.prototype.renderDone = function () {
    var s = this, t = function (k) { return s.t(k); }, n = this.cards.length, k = this.knownN(), unk = this.unknown(), all = !unk.length, flip = this.mode === 'flip';
    var missed = flip ? unk : Object.keys(this.missed).map(Number);
    var list = missed.length ? '<ol class="review">' + missed.slice(0, 12).map(function (i) { var c = s.cards[i]; return '<li><span class="review-item">' + rich(s.q(c)) + ' <span class="arrow">→</span> ' + rich(s.a(c)) + '</span></li>'; }).join('') + '</ol>' +
      (missed.length > 12 ? '<p class="muted small">+ ' + (missed.length - 12) + '</p>' : '') : '<p class="muted">' + esc(t('none')) + '</p>';
    this.body.innerHTML = '<div class="finish study-done"><div class="finish-col"><div class="finish-nova">' + EOT.nova(all ? 'cheer' : 'wave') + '</div><h2 class="finish-h">' + esc(flip ? t('deckDone') : t('roundDone')) + '</h2>' +
        '<p class="big-score"><strong>' + k + '</strong><span>/' + n + '</span> <small>' + esc(t('knownOf')) + '</small></p>' +
        (flip ? '' : '<p class="muted">' + this.first + '/' + this.total + ' ' + esc(t('firstTry')) + '</p>') + (all ? '<p class="omsg ok">' + esc(t('allKnown')) + '</p>' : '') +
        '<div class="row">' + (unk.length ? '<button type="button" class="btn btn-primary" data-act="redo">' + esc(t('redo')) + ' (' + unk.length + ')</button>' : '') +
          '<button type="button" class="btn btn-line" data-act="again">' + esc(t('again')) + '</button>' +
          (flip && this.canLearn() ? '<button type="button" class="btn btn-line" data-mode="learn">' + esc(t('toLearn')) + '</button>' : '') +
          (EOT.canArena(this.set) && this.hooks.onExam ? '<button type="button" class="btn btn-line" data-act="exam">' + esc(t('toExam')) + '</button>' : '') + '</div>' +
        '<p class="muted small">' + esc(t('saved')) + '</p></div>' +
      '<div class="finish-col"><h2 class="finish-h">' + esc(t('missed')) + '</h2>' + list + '</div></div>';
    if (all && !this.celebrated) { this.celebrated = true; EOT.confetti(50); }
    EOT.track('study_round', { m: this.mode });
  };
  Study.prototype.flipCard = function () { if (this.over || this.mode !== 'flip') return; this.up = !this.up; var el = $('#fcard', this.root); if (el) el.classList.toggle('up', this.up); };
  Study.prototype.step = function (d, markAs) {
    if (this.over || this.mode !== 'flip') return;
    if (markAs !== undefined) this.mark(this.deck[this.i], markAs);
    var ni = this.i + d; if (ni < 0) return;
    if (ni >= this.deck.length) { this.over = true; this.render(); return; }
    this.i = ni; this.up = false; this.render(); var el = $('#fcard', this.root); if (el) el.focus({ preventScroll: true });
  };
  Study.prototype.pick = function (k) {
    if (this.mode !== 'learn' || this.over || this.picked >= 0 || !(k >= 0 && k < this.opts.length)) return; var s = this;
    this.picked = k; var ok = k === this.ansAt; this.settle(ok); this.render();
    if (ok) this.later(function () { if (s.dead || s.mode !== 'learn') return; s.advance(); s.render(); }, 750);
  };
  Study.prototype.checkWrite = function () {
    if (this.mode !== 'write' || this.over || this.res) return; var s = this, el = $('#wr-in', this.root), v = el ? el.value : '';
    if (!EOT.normAns(v)) { if (el) el.focus(); return; }
    this.typed = v; this.res = EOT.matchAns(v, this.a(this.cards[this.cur])); this.settle(this.res !== 'no'); this.render();
    if (this.res === 'ok') this.later(function () { if (s.dead || s.mode !== 'write') return; s.advance(); s.render(); }, 750);
  };
  Study.prototype.click = function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return; var a = b.dataset.act;
    if (b.id === 'fcard') this.flipCard();
    else if (b.dataset.lang) { this.lang = b.dataset.lang; this.render(); }
    else if (b.dataset.mode) this.begin(b.dataset.mode);
    else if (b.dataset.pick !== undefined) this.pick(+b.dataset.pick);
    else if (a === 'yes') this.step(1, true); else if (a === 'no') this.step(1, false);
    else if (a === 'prev') this.step(-1); else if (a === 'next') this.step(1);
    else if (a === 'go') { this.advance(); this.render(); }
    else if (a === 'override') { var q = this.queue, at = q.indexOf(this.cur); if (at >= 0) q.splice(at, 1); delete this.missed[this.cur]; this.doneN++; this.mark(this.cur, true); this.advance(); this.render(); }
    else if (a === 'shuffle') { this.shuf = !this.shuf; this.begin(this.mode); }
    else if (a === 'swap') { this.swap = !this.swap; this.begin(this.mode); }
    else if (a === 'redo') this.begin(this.mode, this.unknown());
    else if (a === 'again') { if (this.mode !== 'flip') { this.known = {}; this.save(); } this.begin(this.mode); }
    else if (a === 'exam') { if (this.hooks.onExam) this.hooks.onExam(this.set); }
    else if (a === 'full') toggleFull(this.root);
    else if (a === 'exit') { if (this.hooks.onExit) this.hooks.onExit(); }
  };
  Study.prototype.key = function (e) {
    if (this.dead || e.ctrlKey || e.metaKey || e.altKey) return; var tg = e.target, tag = tg && tg.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (this.mode === 'flip' && !this.over) {
      if (e.key === 'ArrowRight') { e.preventDefault(); this.step(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); this.step(-1); }
      else if (e.key === '1') this.step(1, false); else if (e.key === '2') this.step(1, true);
      else if ((e.key === ' ' || e.key === 'Enter') && tag !== 'BUTTON' && tag !== 'A') { e.preventDefault(); this.flipCard(); }
    } else if (this.mode === 'learn' && !this.over && this.picked < 0) {
      var k = '1234'.indexOf(e.key); if (k < 0) k = 'abcd'.indexOf(String(e.key).toLowerCase()); if (k >= 0) this.pick(k);
    }
  };

  /* ═════════ Bài kiểm tra tự làm ═════════ */
  function Exam(root, set, hooks) {
    var x = this; this.root = root; this.set = set; this.hooks = hooks || {}; this.lang = set.subject === 'en' ? 'en' : 'vi';
    this.all = EOT.toQuiz(set); this.count = Math.min(10, this.all.length); this.instant = true; this.phase = 'setup'; this.firstScore = null;
    this.body = frame(root, 'exam', rich(set.title));
    root.onclick = function (e) { x.click(e); }; root.onchange = function (e) { if (e.target.id === 'ex-instant') x.instant = e.target.checked; };
    this.render();
  }
  Exam.prototype.t = function (k) { return T[this.lang][k] || T.vi[k] || k; };
  Exam.prototype.destroy = function () { this.dead = true; leave(); };
  Exam.prototype.dur = function (ms) { var s = Math.max(1, Math.round(ms / 1000)), m = Math.floor(s / 60); return (m ? m + ' ' + this.t('min') + ' ' : '') + (s % 60) + ' ' + this.t('sec'); };
  Exam.prototype.start = function (only) {
    if (!only) EOT.novaFx('start'); this.fixing = !!only; this.qs = only || shuffle(this.all).slice(0, this.count); this.i = 0; this.ans = []; this.picked = -1; this.t0 = Date.now(); this.phase = 'run'; this.render();
    if (!only) EOT.track('exam_start', { g: this.set.game, n: this.qs.length });
  };
  Exam.prototype.score = function () { var x = this; return this.qs.filter(function (q, i) { return x.ans[i] === q.answer; }).length; };
  Exam.prototype.finish = function () {
    this.ms = Date.now() - this.t0; this.phase = 'done'; var sc = this.score(), n = this.qs.length;
    if (!this.fixing) { this.firstScore = { sc: sc, n: n, ms: this.ms }; this.firstWrong = this.wrong(); EOT.track('exam_finish', { n: n, p: Math.round(sc / n * 10) }); }
    Array.prototype.forEach.call(document.querySelectorAll('.stk'), function (el) { if (el.parentNode) el.parentNode.removeChild(el); });   /* nhãn khen của câu cuối không che màn kết quả */
    this.render(); if (!this.fixing && sc / n >= .8) EOT.confetti(sc === n ? 70 : 40);
  };
  Exam.prototype.wrong = function () { var x = this; return this.qs.map(function (q, i) { return { q: q, mine: x.ans[i] }; }).filter(function (r) { return r.mine !== r.q.answer; }); };
  Exam.prototype.tools = function () {
    $('#st-tools', this.root).innerHTML = langSeg(this.lang, this.t('lang')) + '<button type="button" class="btn btn-quiet btn-sm" data-act="full">' + esc(this.t('full')) + '</button><button type="button" class="btn btn-quiet btn-sm" data-act="exit">' + esc(this.t('exit')) + '</button>';
  };
  Exam.prototype.render = function () {
    var x = this, t = function (k) { return x.t(k); }, b = this.body, pr = $('#st-prog', this.root); this.tools();
    if (this.phase === 'setup') {
      var counts = [5, 10, 20].filter(function (n) { return n < x.all.length; }); counts.push(this.all.length); pr.innerHTML = '';
      b.innerHTML = '<div class="exam-setup"><div class="exam-nova">' + EOT.nova('wave') + '</div><p class="eyebrow">' + esc(t('exam')) + ' · ' + esc(EOT.subjLabel(this.set)) + '</p><h1 class="setup-title">' + rich(this.set.title) + '</h1>' +
        '<p class="muted">' + esc(t('examHint')) + '</p>' +
        '<div class="field"><span class="label" id="lb-exn">' + esc(t('nq')) + '</span><div class="seg" role="group" aria-labelledby="lb-exn">' + counts.map(function (n) { return '<button type="button" class="seg-b' + (x.count === n ? ' on' : '') + '" data-count="' + n + '" aria-pressed="' + (x.count === n) + '">' + (n === x.all.length ? esc(t('all')) + ' (' + n + ')' : n) + '</button>'; }).join('') + '</div></div>' +
        '<label class="check"><input type="checkbox" id="ex-instant"' + (this.instant ? ' checked' : '') + '><span>' + esc(t('instant')) + '</span></label>' +
        '<div class="row"><button type="button" class="btn btn-primary btn-lg" data-act="start" id="ex-start">' + esc(t('start')) + '</button></div></div>';
      return;
    }
    if (this.phase === 'run') {
      var q = this.qs[this.i], done = this.picked >= 0, last = this.i === this.qs.length - 1, n = this.qs.length;
      pr.innerHTML = '<div class="study-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + this.i + '"><i style="width:' + Math.round(this.i / n * 100) + '%"></i></div>';
      b.innerHTML = '<div class="aq lq' + (done ? ' settled' : '') + '"><div class="aq-top"><span class="aq-n">' + esc(t('q')) + ' ' + (this.i + 1) + '/' + n + '</span></div><div class="aq-text' + sizeCls(q.q) + '">' + rich(q.q) + '</div>' +
        '<div class="aq-opts n' + q.options.length + '">' + q.options.map(function (o, k) {
          var cls = done ? (k === q.answer ? ' ok' : (k === x.picked ? ' bad' : ' dim')) : '';
          return '<button type="button" class="aopt c' + k + cls + '" data-pick="' + k + '"' + (done ? ' disabled' : '') + '><span class="aopt-s" aria-hidden="true">' + SHAPES[k] + '</span><span class="aopt-l">' + LET[k] + '</span><span class="aopt-t">' + rich(o) + '</span></button>'; }).join('') + '</div>' +
        '<div class="lq-fb" aria-live="polite">' + (done ? (this.picked === q.answer ? '<p class="omsg ok">' + esc(t('right')) + '</p>' : '<p class="omsg no">' + esc(t('wrong')) + '. ' + esc(t('answer')) + ': ' + LET[q.answer] + '. ' + rich(q.options[q.answer]) + '</p>') : '') + '</div>' +
        '<div class="row lq-actions">' + (done ? '<button type="button" class="btn btn-primary btn-lg" data-act="next" id="ex-next">' + esc(last ? t('seeResult') : t('nextQ')) + '</button>' : '') + '</div></div>';
      var nx = $('#ex-next', b); if (nx) nx.focus(); return;
    }
    var sc = this.score(), tot = this.qs.length, fs = this.firstScore, wr = this.firstWrong || [], pct = Math.round(fs.sc / fs.n * 100);
    pr.innerHTML = '<div class="study-bar"><i style="width:100%"></i></div>';
    b.innerHTML = '<div class="finish study-done"><div class="finish-col"><div class="finish-nova">' + EOT.nova(pct >= 80 ? 'cheer' : (pct >= 50 ? 'wave' : 'think')) + '</div><h2 class="finish-h">' + esc(t('result')) + '</h2>' +
        '<p class="big-score" id="ex-score"><strong>' + fs.sc + '</strong><span>/' + fs.n + '</span> <small>' + esc(t('correct')) + ' · ' + pct + '%</small></p>' +
        '<p class="muted">' + esc(t('time')) + ': ' + esc(this.dur(fs.ms)) + '</p>' + (this.fixing ? '<p class="omsg ' + (sc === tot ? 'ok' : 'no') + '" id="ex-fix">' + esc(t('fixScore')) + ': ' + sc + '/' + tot + '</p>' : '') +
        '<div class="row">' + (this.wrong().length ? '<button type="button" class="btn btn-primary" data-act="fix">' + esc(t('fix')) + ' (' + this.wrong().length + ')</button>' : '') +
          '<button type="button" class="btn btn-line" data-act="restart">' + esc(t('restart')) + '</button><button type="button" class="btn btn-line" data-act="copy">' + esc(t('copy')) + '</button>' +
          (this.hooks.onStudy ? '<button type="button" class="btn btn-quiet" data-act="cards">' + esc(t('toCards')) + '</button>' : '') + '</div><p class="form-msg" id="ex-msg" aria-live="polite"></p></div>' +
      '<div class="finish-col"><h2 class="finish-h">' + esc(t('review')) + '</h2>' + (wr.length ? '<ol class="review">' + wr.map(function (r) {
          return '<li><span class="review-item">' + rich(r.q.q) + ' <span class="arrow">→</span> ' + rich(r.q.options[r.q.answer]) + '</span>' + (r.mine >= 0 ? '<span class="review-n">' + esc(t('youChose')) + ': ' + rich(r.q.options[r.mine]) + '</span>' : '') + '</li>'; }).join('') + '</ol>'
        : '<p class="muted">' + esc(t('noMiss')) + '</p>') + '</div></div>';
  };
  Exam.prototype.click = function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return; var a = b.dataset.act, x = this;
    if (b.dataset.lang) { this.lang = b.dataset.lang; this.render(); }
    else if (b.dataset.count && this.phase === 'setup') { this.count = +b.dataset.count; this.render(); }
    else if (a === 'start') this.start();
    else if (b.dataset.pick !== undefined && this.phase === 'run' && this.picked < 0) {
      this.picked = +b.dataset.pick; this.ans[this.i] = this.picked;
      if (this.instant) { if (this.picked === this.qs[this.i].answer) EOT.sticker(praise(this.lang, 0)); else EOT.novaFx('no'); this.render(); } else this.nextQ();
    }
    else if (a === 'next') this.nextQ();
    else if (a === 'fix') { var w = this.wrong().map(function (r) { return r.q; }); if (w.length) this.start(w); }
    else if (a === 'restart') { this.firstScore = null; this.start(); }
    else if (a === 'cards') { if (this.hooks.onStudy) this.hooks.onStudy(this.set); }
    else if (a === 'copy') {
      var fs = this.firstScore, text = 'Engonow Teach · ' + EOT.plain(this.set.title) + ' · ' + fs.sc + '/' + fs.n + ' ' + this.t('correct') + ' (' + Math.round(fs.sc / fs.n * 100) + '%) · ' + this.dur(fs.ms) + ' · ' + new Date().toLocaleDateString('vi-VN');
      EOT.copyText(text).then(function () { var m = $('#ex-msg', x.root); if (m) { m.textContent = x.t('copied'); m.className = 'form-msg ok'; } }, function () { var m = $('#ex-msg', x.root); if (m) { m.textContent = x.t('noCopy'); m.className = 'form-msg no'; } });
    }
    else if (a === 'full') toggleFull(this.root);
    else if (a === 'exit') { if (this.hooks.onExit) this.hooks.onExit(); }
  };
  Exam.prototype.nextQ = function () { this.i++; this.picked = -1; if (this.i >= this.qs.length) this.finish(); else this.render(); };

  EOT.Study = Study; EOT.Exam = Exam;
})();
