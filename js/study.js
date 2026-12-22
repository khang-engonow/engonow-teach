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
      min: 'phút', sec: 'giây', examHint: 'Mỗi câu có một đáp án đúng. Bài không tính giờ; hãy đọc kỹ rồi chọn.', lang: 'Ngôn ngữ', streak: 'Liên tiếp',
      xmode: 'Cách làm bài', xpractice: 'Luyện tập: báo đúng sai ngay', xtest: 'Kiểm tra: xem đáp án sau khi nộp', xpracticeHint: 'Chọn xong mỗi câu là biết đúng sai và xem giải thích ngay. Hợp khi mới học bài.',
      xtestHint: 'Làm như bài thi: đi lại giữa các câu, đổi đáp án, đánh dấu câu cần xem lại. Nộp bài rồi mới xem đáp án và giải thích.', xtimer: 'Tính giờ', xnoTimer: 'Không tính giờ', xprev: 'Câu trước', xnext: 'Câu sau',
      xflagOn: 'Đánh dấu xem lại', xflagOff: 'Bỏ đánh dấu', xsubmit: 'Nộp bài', xdone: 'đã làm', xconfirmAll: 'Bạn đã làm hết các câu. Nộp bài và xem đáp án?', xconfirmLeft: 'Còn {n} câu chưa làm. Nộp bài luôn?', xkeep: 'Làm tiếp',
      xseeAll: 'Xem đáp án', xfWrong: 'Câu sai', xfFlag: 'Đã đánh dấu', xtagOk: 'Đúng', xtagNo: 'Sai', xtagSkip: 'Chưa làm', xtagPart: 'Đúng một phần', fcheck: 'Kiểm tra', fhint: 'Gợi ý', fblank: 'Chỗ trống', fyours: 'Câu đã viết', fnear: 'Gần đúng: kiểm tra lại dấu tiếng Việt rồi bấm Kiểm tra lần nữa.', fkeys: 'Đáp án', xform: 'Dạng câu hỏi', xformQuiz: 'Trắc nghiệm', xformFill: 'Điền từ', fpoints: 'chỗ trống đúng', xkey: 'Đáp án đúng', xkeyMine: 'Bạn chọn đúng', xexplain: 'Giải thích', xpassage: 'Xem bài đọc',
      xtimeUp: 'Hết giờ. Bài được nộp tự động.', xlist: 'Danh sách câu', xleft: 'Thời gian còn lại', xnone: 'Không có câu nào trong mục này.', defn: 'Định nghĩa', example: 'Ví dụ' },
    en: { cards: 'Flashcards', flip: 'Flip', learn: 'Learn', write: 'Write', shuffle: 'Shuffle', swap: 'Swap sides', full: 'Full screen', exit: 'Exit', card: 'Card',
      known: 'I know it', unknown: 'Still learning', tapFlip: 'Tap the card to flip it. On a computer: space to flip, arrow keys to move.', prev: 'Previous card', next: 'Next card',
      deckDone: 'End of the deck', roundDone: 'Round finished', knownOf: 'cards known', again: 'Start over', redo: 'Study the cards I missed', toLearn: 'Switch to Learn', toExam: 'Take the test',
      firstTry: 'cards right first time', missed: 'Cards to review', none: 'No cards left to review.', choose: 'Choose the answer', right: 'Correct', wrong: 'Not yet', answer: 'Answer', go: 'Continue',
      type: 'Type the answer', check: 'Check', near: 'Correct. Mind the accents and spelling:', override: 'I was right', left: 'Left:', noLearn: 'This set has only one answer, so Learn is not available.',
      noWrite: 'The answers in this set are formulas or too long to type.', allKnown: 'You know every card in this set.', saved: 'Your progress is saved on this device.', back: 'This card will come back in a few cards.',
      exam: 'Test', nq: 'Questions', all: 'All', instant: 'Show the answer after each question', start: 'Start the test', q: 'Question', nextQ: 'Next question', seeResult: 'See results', result: 'Results',
      correct: 'correct', time: 'Time', review: 'Questions to review', youChose: 'You chose', noMiss: 'You answered every question correctly.', fix: 'Retry the ones I missed', restart: 'Start over', copy: 'Copy my result',
      copied: 'Result copied. Paste it into a message to your teacher.', noCopy: 'Your browser blocked the copy. Take a screenshot of the result instead.', toCards: 'Review with flashcards', firstScore: 'First score', fixScore: 'Retry round',
      min: 'min', sec: 's', examHint: 'Each question has one correct answer. The test is not timed; read carefully before you choose.', lang: 'Language', streak: 'In a row',
      xmode: 'How to take it', xpractice: 'Practice: feedback after each question', xtest: 'Test: answers after you submit', xpracticeHint: 'You see right or wrong, and the explanation, as soon as you choose. Good for new material.',
      xtestHint: 'Work as in an exam: move between questions, change answers, flag the ones to check. Answers and explanations show after you submit.', xtimer: 'Timer', xnoTimer: 'No timer', xprev: 'Previous', xnext: 'Next',
      xflagOn: 'Flag for review', xflagOff: 'Remove flag', xsubmit: 'Submit', xdone: 'answered', xconfirmAll: 'You have answered every question. Submit and see the answers?', xconfirmLeft: '{n} questions are still blank. Submit anyway?', xkeep: 'Keep working',
      xseeAll: 'Answer review', xfWrong: 'Wrong', xfFlag: 'Flagged', xtagOk: 'Correct', xtagNo: 'Wrong', xtagSkip: 'Blank', xtagPart: 'Partly correct', fcheck: 'Check', fhint: 'Hint', fblank: 'Blank', fyours: 'Your sentence', fnear: 'Almost: check the Vietnamese accents, then click Check again.', fkeys: 'Answer', xform: 'Question type', xformQuiz: 'Multiple choice', xformFill: 'Fill in the blanks', fpoints: 'blanks correct', xkey: 'Correct answer', xkeyMine: 'Your answer, correct', xexplain: 'Explanation', xpassage: 'Show the passage',
      xtimeUp: "Time's up. Your test was submitted automatically.", xlist: 'Question list', xleft: 'Time left', xnone: 'Nothing in this view.', defn: 'Definition', example: 'Example' }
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
  /* đọc to bằng giọng có sẵn của máy (giai đoạn 1): chỉ cho bộ đề tiếng Anh, chỉ đọc mặt không có chữ tiếng Việt */
  var VN = /[\u0102\u0103\u0110\u0111\u0128\u0129\u0168\u0169\u01A0\u01A1\u01AF\u01B0\u1EA0-\u1EF9\u00C0-\u00C3\u00C8-\u00CA\u00CC\u00CD\u00D2-\u00D5\u00D9\u00DA\u00DD\u00E0-\u00E3\u00E8-\u00EA\u00EC\u00ED\u00F2-\u00F5\u00F9\u00FA\u00FD]/;
  function sayText(set, c) {
    if (!set || set.subject !== 'en' || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance !== 'function') return '';
    var cand = [c.f, c.b], i, p;
    for (i = 0; i < cand.length; i++) { p = EOT.plain(cand[i] || '').replace(/_{2,}/g, ' ').trim(); if (p && p.length <= 200 && /[A-Za-z]{2}/.test(p) && !VN.test(p) && p.indexOf('$') < 0) return p; }
    return '';
  }
  function say(text) {
    try {
      var sy = window.speechSynthesis; sy.cancel(); var u = new window.SpeechSynthesisUtterance(text), en = (sy.getVoices() || []).filter(function (v) { return /^en[-_]/i.test(v.lang); });
      var v = en.filter(function (x) { return /^en[-_]GB/i.test(x.lang); })[0] || en[0];   /* ưu tiên giọng Anh; máy không có thì dùng giọng tiếng Anh đầu tiên */
      u.lang = v ? v.lang : 'en-GB'; if (v) u.voice = v; u.rate = .92; sy.speak(u);
    } catch (e) {}
  }
  function hush() { try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {} }
  var SAY_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function sizeCls(text) { var n = EOT.plain(text).length; return n > 110 ? ' xlong' : (n > 44 ? ' long' : ''); }

  /* ═════════ Thẻ ghi nhớ ═════════ */
  function Study(root, set, hooks) {
    var s = this; this.root = root; this.set = set; this.hooks = hooks || {}; this.lang = set.subject === 'en' ? 'en' : 'vi'; this.timers = [];
    this.cards = EOT.toCards(set).map(function (c) { return { f: c.f, b: c.b, d: c.d || '', x: c.x || '', n: c.n || '', id: EOT.hash(c.f + '|' + c.b) }; });
    this.skey = EOT.hash(set.title + '|' + this.cards.map(function (c) { return c.id; }).join(','));
    var saved = EOT.sget(KEY, {})[this.skey]; this.known = (saved && saved.k) || {};
    this.swap = false; this.shuf = false; this.celebrated = false;
    this.body = frame(root, 'cards', rich(set.title));
    root.onclick = function (e) { s.click(e); }; root.onsubmit = function (e) { e.preventDefault(); if (e.target.id === 'wr-form') s.checkWrite(); };
    document.addEventListener('keydown', this._key = function (e) { s.key(e); });
    this.offSwipe = EOT.cardSwipe(root, '#fcard', function (direction) {
      if (s.mode === 'flip' && !s.over && s.i + direction >= 0 && s.i + direction < s.deck.length) s.step(direction);
    });
    this.begin('flip'); EOT.track('study_open', { g: set.game });
  }
  Study.prototype.t = function (k) { return T[this.lang][k] || T.vi[k] || k; };
  Study.prototype.later = function (fn, ms) { var id = setTimeout(fn, REDUCED ? Math.min(ms, 200) : ms); this.timers.push(id); };
  Study.prototype.destroy = function () { hush(); this.dead = true; this.timers.forEach(clearTimeout); document.removeEventListener('keydown', this._key); if (this.offSwipe) this.offSwipe(); leave(); };
  Study.prototype.q = function (c) { return this.swap ? c.b : c.f; };
  Study.prototype.a = function (c) { return this.swap ? c.f : c.b; };
  /* phần thêm ở mặt sau thẻ: định nghĩa tiếng Anh, câu ví dụ (gạch chân thuật ngữ nếu có trong câu), ghi chú */
  function markTerm(ex, term) {
    if (!term || term.length > 60 || /[$_\[\]]/.test(term + ex)) return ex;
    try { return ex.replace(new RegExp('(^|[^A-Za-z])(' + term.replace(/[.*+?^${}()|\\]/g, '\\$&') + ')(?![A-Za-z])', 'i'), '$1__$2__'); } catch (e) { return ex; }
  }
  Study.prototype.extra = function (c) {
    var h = '';
    if (c.d) h += '<span class="fc-def"><span class="fc-k">' + esc(this.t('defn')) + '</span>' + rich(c.d) + '</span>';
    if (c.x) h += '<span class="fc-ex"><span class="fc-k">' + esc(this.t('example')) + '</span>' + rich(markTerm(c.x, c.f)) + '</span>';
    if (c.n) h += '<span class="fc-def fc-note">' + rich(c.n) + '</span>';
    return h;
  };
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
    if (mode === 'flip') { this.repeated = new Set(); this.deck = this.shuf ? shuffle(pool) : pool.slice(); this.i = 0; this.up = false; }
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
    $('#st-prog', this.root).innerHTML = '<div class="study-bar" role="progressbar" aria-label="' + (this.lang === 'en' ? 'Progress' : 'Tiến độ') + '" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + k + '"><i style="width:' + (n ? Math.round(k / n * 100) : 0) + '%"></i></div>' +
      '<p class="study-count"><span id="st-pos">' + esc(label) + '</span><span><strong id="st-known">' + k + '</strong>/' + n + ' ' + esc(this.t('knownOf')) + '</span></p>';
  };
  Study.prototype.render = function () {
    var s = this, t = function (k) { return s.t(k); }, b = this.body, c, html;
    this.tools(); this.prog();
    if (this.over) return this.renderDone();
    if (this.mode === 'flip') {
      c = this.cards[this.deck[this.i]]; var isKnown = !!this.known[c.id];
      b.innerHTML = '<div class="fc"><button type="button" class="fcard' + (this.up ? ' up' : '') + '" id="fcard" aria-label="' + esc((this.up ? this.a(c) : this.q(c)) + '. ' + t('flip')) + '" aria-pressed="' + this.up + '"><span class="fcard-in">' +
          '<span class="fcard-face fcard-f' + sizeCls(this.q(c)) + '">' + rich(this.q(c)) + '</span><span class="fcard-face fcard-b' + (this.extra(c) ? ' has-more long' : sizeCls(this.a(c))) + '">' + (this.extra(c) ? '<span class="fc-stack"><span class="fc-mean">' + rich(this.a(c)) + '</span>' + this.extra(c) + '</span>' : rich(this.a(c))) + '</span></span>' +
          (isKnown ? '<span class="fcard-tag">' + esc(t('known')) + '</span>' : '') + '</button>' +
        (sayText(this.set, c) ? '<button type="button" class="btn btn-quiet fc-say" id="fc-say" data-act="say" title="' + esc(this.lang === 'en' ? 'Key: L' : 'Phím tắt: L') + '">' + SAY_ICON + '<span>' + esc(this.lang === 'en' ? 'Listen' : 'Nghe đọc') + '</span></button>' : '') +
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
        '<div class="lq-fb" aria-live="polite">' + (done ? (ok ? '<p class="omsg ok">' + esc(t('right')) + '</p>' : '<p class="omsg no">' + esc(t('wrong')) + '. ' + esc(t('answer')) + ': ' + rich(this.opts[this.ansAt]) + '</p><p class="muted small">' + esc(t('back')) + '</p>') + (this.extra(c) ? '<p class="lq-more">' + this.extra(c) + '</p>' : '') : '') + '</div>' +
        '<div class="row lq-actions">' + (done && !ok ? '<button type="button" class="btn btn-primary btn-lg" data-act="go" id="st-go">' + esc(t('go')) + '</button>' : '') + '</div></div>';
      b.innerHTML = html; var g1 = $('#st-go', b); if (g1) g1.focus(); return;
    }
    var r = this.res, key = this.a(c);
    html = '<div class="aq lq wr' + (r ? ' settled' : '') + '"><div class="aq-text' + sizeCls(this.q(c)) + '">' + rich(this.q(c)) + '</div>' +
      '<form id="wr-form" class="wr-form" autocomplete="off"><label class="label" for="wr-in">' + esc(t('type')) + '</label><div class="wr-row"><input class="input wr-in' + (r ? (r === 'no' ? ' is-no' : ' is-ok') : '') + '" id="wr-in" maxlength="80" autocapitalize="off" autocorrect="off" spellcheck="false" value="' + esc(this.typed) + '"' + (r ? ' readonly' : '') + '>' +
        (r ? '' : '<button type="submit" class="btn btn-primary btn-lg">' + esc(t('check')) + '</button>') + '</div></form>' +
      '<div class="lq-fb" aria-live="polite">' + (r === 'ok' ? '<p class="omsg ok">' + esc(t('right')) + '</p>' : r === 'near' ? '<p class="omsg ok">' + esc(t('near')) + ' <strong>' + esc(key) + '</strong></p>'
        : r === 'no' ? '<p class="omsg no">' + esc(t('wrong')) + '. ' + esc(t('answer')) + ': <strong>' + esc(key) + '</strong></p><p class="muted small">' + esc(t('back')) + '</p>' : '') + (r && this.extra(c) ? '<p class="lq-more">' + this.extra(c) + '</p>' : '') + '</div>' +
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
  Study.prototype.flipCard = function () {
    if (this.over || this.mode !== 'flip') return;
    this.up = !this.up;
    var el = $('#fcard', this.root);
    if (el) {
      el.classList.toggle('up', this.up);
      el.setAttribute('aria-pressed', String(this.up));
      el.setAttribute('aria-label', (this.up ? $('.fcard-b',el) : $('.fcard-f',el)).textContent + '. ' + this.t('flip'));
    }
  };
  Study.prototype.step = function (d, markAs) {
    hush();
    if (this.over || this.mode !== 'flip') return;
    if (markAs !== undefined) {
      var id = this.deck[this.i];
      this.mark(id, markAs);
      if (!markAs && !this.repeated.has(id) && this.deck.indexOf(id, this.i+1) < 0) {
        this.deck.splice(this.i + 3, 0, id);
        this.repeated.add(id);
      }
    }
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
    else if (a === 'say') { var sc = this.cards[this.deck[this.i]], st = sc && sayText(this.set, sc); if (st) say(st); }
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
      else if (e.key === 'l' || e.key === 'L') { var kc = this.cards[this.deck[this.i]], kt = kc && sayText(this.set, kc); if (kt) say(kt); }
      else if ((e.key === ' ' || e.key === 'Enter') && tag !== 'BUTTON' && tag !== 'A') { e.preventDefault(); this.flipCard(); }
    } else if (this.mode === 'learn' && !this.over && this.picked < 0) {
      var k = '1234'.indexOf(e.key); if (k < 0) k = 'abcd'.indexOf(String(e.key).toLowerCase()); if (k >= 0) this.pick(k);
    }
  };

  /* ═════════ Bài kiểm tra tự làm ═════════
     Hai cách làm bài. "practice": báo đúng sai ngay sau mỗi câu. "test": không báo ngay, đi lại giữa các câu, đổi đáp án,
     đánh dấu câu cần xem lại, nộp bài rồi mới xem đáp án (có thể tính giờ). Sau khi nộp, cả hai đều có màn xem lại mọi câu. */
  var LIMITS = [0, 10, 15, 30, 45];
  /* bài test tính giờ do giáo viên đặt (link #test-<phút>-<số câu>-<mã bộ>) */
  var TX = {
    vi: { fixed: 'Bài test tính giờ', qn: 'câu', r1: 'Đồng hồ chạy khi em bấm Bắt đầu và không dừng lại, kể cả khi em tải lại trang.', r2: 'Em đi lại giữa các câu và đổi đáp án được cho tới lúc nộp.', r3: 'Hết giờ, bài tự nộp với những câu em đã trả lời.', r4: 'Nộp rồi em mới xem điểm, đáp án và giải thích.', last: 'Còn 1 phút.', timed: 'bài test tính giờ', ran: 'hết giờ, bài tự nộp' },
    en: { fixed: 'Timed test', qn: 'questions', r1: 'The clock starts when you tap Start and does not stop, even if you reload the page.', r2: 'You can move between questions and change answers until you submit.', r3: 'When the time is up, the test is submitted with the answers you have given.', r4: 'Your score, the answers and the explanations show after you submit.', last: '1 minute left.', timed: 'timed test', ran: 'time ran out, auto-submitted' }
  };
  /* câu trắc nghiệm: đáp án là số thứ tự lựa chọn, 1 điểm. Câu điền từ (q.fill): đáp án là mảng chữ đã gõ, mỗi chỗ trống 1 điểm */
  function qPts(q) { return q.fill ? q.fill.length : 1; }
  function qRes(q, a) { return EOT.fillMark(q.fill, Array.isArray(a) ? a : []).map(function (r) { return r === 'ok' ? 'ok' : 'no'; }); }
  function qGot(q, a) { return q.fill ? qRes(q, a).filter(function (r) { return r === 'ok'; }).length : (a === q.answer ? 1 : 0); }
  function qDone(q, a) { return q.fill ? Array.isArray(a) && a.some(Boolean) : a >= 0; }
  function qRight(q, a) { return qGot(q, a) === qPts(q); }
  function Exam(root, set, hooks) {
    var x = this; this.root = root; this.set = set; this.hooks = hooks || {}; this.lang = set.subject === 'en' ? 'en' : 'vi';
    this.form = set.game === 'fill' ? 'fill' : 'quiz'; this.forms = set.game === 'pairs' && EOT.canFill(set);   /* bộ Lật thẻ có câu ví dụ: chọn được Trắc nghiệm hoặc Điền từ */
    this.all = EOT.toQuiz(set, this.form); this.count = Math.min(10, this.all.length); this.mode = 'practice'; this.limit = 0; this.phase = 'setup'; this.firstScore = null; this.filter = 'all';
    var fx = this.hooks.fixed;
    if (fx && fx.limit > 0) { this.fixed = { limit: fx.limit, count: fx.count > 0 ? Math.min(fx.count, this.all.length) : this.all.length }; this.mode = 'test'; this.limit = this.fixed.limit; this.count = this.fixed.count; this.pkey = 'eot.test.' + EOT.hash((set.id || '') + '|' + set.title + '|' + this.all.length + '|' + fx.limit + '|' + (fx.count || 0)); }
    this.body = frame(root, 'exam', rich(set.title));
    root.onclick = function (e) { x.click(e); };
    root.onsubmit = function (e) { if (e.target && e.target.id === 'ex-fill') { e.preventDefault(); x.checkFill(); } };
    /* bài kiểm tra không báo ngay: chữ gõ vào chỗ trống được giữ theo từng câu */
    root.oninput = function (e) { if (x.phase !== 'run' || x.run !== 'test' || !e.target.dataset || e.target.dataset.blank === undefined) return; var q = x.qs[x.i]; if (!q.fill) return; x.ans[x.i] = EOT.fillRead(x.body, q.fill.length); x.confirm = false; x.paintCount(); x.persist(); };
    document.addEventListener('keydown', this._key = function (e) { x.key(e); });
    this.tick = setInterval(function () { x.onTick(); }, 500);
    var lv = document.createElement('p'); lv.id = 'ex-live'; lv.className = 'sr-only'; lv.setAttribute('aria-live', 'polite'); root.appendChild(lv);
    if (this.fixed && this.restore()) return;
    this.render();
  }
  Exam.prototype.t = function (k) { return T[this.lang][k] || T.vi[k] || k; };
  Exam.prototype.tx = function (k) { return (TX[this.lang] || TX.vi)[k]; };
  /* bài test tính giờ: giữ câu, đáp án và hạn nộp trong thẻ trình duyệt, để tải lại trang không được thêm giờ và không mất bài */
  Exam.prototype.persist = function () { if (!this.pkey || this.phase !== 'run' || this.fixing || !this.deadline) return; try { sessionStorage.setItem(this.pkey, JSON.stringify({ qs: this.qs, i: this.i, ans: this.ans, flag: this.flag, t0: this.t0, deadline: this.deadline })); } catch (e) {} };
  Exam.prototype.forget = function () { if (this.pkey) { try { sessionStorage.removeItem(this.pkey); } catch (e) {} } };
  Exam.prototype.restore = function () {
    var o = null; try { o = JSON.parse(sessionStorage.getItem(this.pkey) || 'null'); } catch (e) { o = null; }
    if (!o || !Array.isArray(o.qs) || !o.qs.length || !(o.deadline > 0)) return false;
    this.fixing = false; this.qs = o.qs; this.i = Math.min(Math.max(0, o.i | 0), o.qs.length - 1);
    this.ans = (Array.isArray(o.ans) ? o.ans : []).map(function (a) { return a === null ? undefined : a; });   /* chỗ chưa trả lời: JSON ghi null, mà null >= 0 là đúng */
    this.flag = o.flag || {}; this.picked = -1; this.fres = null; this.fnear = false; this.fnote = ''; this.confirm = false; this.timeUp = false; this.warned = false; this.run = 'test'; this.t0 = o.t0 || Date.now(); this.deadline = o.deadline; this.phase = 'run';
    if (Date.now() >= this.deadline) { this.timeUp = true; this.finish(); } else this.render();
    return true;
  };
  Exam.prototype.destroy = function () { this.dead = true; clearInterval(this.tick); document.removeEventListener('keydown', this._key); this.root.onsubmit = null; this.root.oninput = null; leave(); };
  Exam.prototype.dur = function (ms) { var s = Math.max(1, Math.round(ms / 1000)), m = Math.floor(s / 60); return (m ? m + ' ' + this.t('min') + ' ' : '') + (s % 60) + ' ' + this.t('sec'); };
  Exam.prototype.clock = function () { var s = Math.max(0, Math.ceil((this.deadline - Date.now()) / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  Exam.prototype.start = function (only) {
    if (!only) EOT.novaFx('start');
    this.fixing = !!only; this.qs = only || shuffle(this.all).slice(0, this.count); this.i = 0; this.ans = []; this.flag = {}; this.picked = -1; this.fres = null; this.fnear = false; this.fnote = ''; this.confirm = false; this.timeUp = false; this.warned = false;
    this.run = only ? 'practice' : this.mode;   /* lượt sửa câu sai luôn báo đúng sai ngay */
    this.t0 = Date.now(); this.deadline = (!only && this.run === 'test' && this.limit) ? this.t0 + this.limit * 60000 : 0; this.phase = 'run'; this.render();
    if (!only) EOT.track('exam_start', { g: this.set.game, n: this.qs.length, m: this.run });
  };
  Exam.prototype.score = function () { var x = this; return this.qs.reduce(function (n, q, i) { return n + qGot(q, x.ans[i]); }, 0); };
  Exam.prototype.total = function () { return this.qs.reduce(function (n, q) { return n + qPts(q); }, 0); };
  Exam.prototype.answeredN = function () { var n = 0, i; for (i = 0; i < this.qs.length; i++) if (qDone(this.qs[i], this.ans[i])) n++; return n; };
  Exam.prototype.paintCount = function () {
    var el = $('#xt-count', this.root), got = this.answeredN(), n = this.qs.length, bar = $('#st-prog .study-bar i', this.root), cell = $('.xt-cell.cur', this.root);
    if (el) el.textContent = got + '/' + n + ' ' + this.t('xdone'); if (bar) bar.style.width = Math.round(got / n * 100) + '%'; if (cell) cell.classList.toggle('done', qDone(this.qs[this.i], this.ans[this.i]));
  };
  /* luyện tập, câu điền từ: chấm ngay; chỉ lệch dấu tiếng Việt thì được gõ lại một lần */
  Exam.prototype.checkFill = function () {
    var q = this.qs[this.i]; if (this.phase !== 'run' || this.run !== 'practice' || !q.fill || this.fres) return;
    var vals = EOT.fillRead(this.body, q.fill.length), el;
    if (!vals.some(Boolean)) { el = $('.gap-in', this.body); if (el) el.focus(); return; }
    var res = EOT.fillMark(q.fill, vals); this.ans[this.i] = vals;
    if (res.indexOf('near') >= 0 && !this.fnear) { this.fnear = true; this.fnote = this.t('fnear'); this.render(); el = $('[data-blank="' + res.indexOf('near') + '"]', this.body); if (el) el.focus(); return; }
    this.fres = qRes(q, vals); this.fnote = '';
    if (qRight(q, vals)) EOT.sticker(praise(this.lang, 0)); else EOT.novaFx('no'); this.render();
  };
  Exam.prototype.onTick = function () {
    if (this.dead || this.phase !== 'run' || !this.deadline) return;
    var el = $('#ex-clock', this.root); if (el) { el.textContent = this.clock(); el.classList.toggle('low', this.deadline - Date.now() < 60000); }
    if (!this.warned && this.limit > 1 && this.deadline - Date.now() < 60000) { this.warned = true; var lv = $('#ex-live', this.root); if (lv) lv.textContent = this.tx('last'); }
    if (Date.now() >= this.deadline) { this.timeUp = true; this.finish(); }
  };
  Exam.prototype.finish = function () {
    var x = this; this.ms = Date.now() - this.t0; if (this.timeUp && this.deadline) this.ms = this.deadline - this.t0; this.phase = 'done'; this.confirm = false; var sc = this.score(), n = this.total();
    if (!this.fixing) this.forget();
    if (!this.fixing) {
      this.firstScore = { sc: sc, n: n, ms: this.ms, up: this.timeUp }; this.filter = 'all';
      this.sheet = this.qs.map(function (q, i) { return { q: q, mine: qDone(q, x.ans[i]) ? x.ans[i] : (q.fill ? [] : -1), flag: !!x.flag[i] }; });
      EOT.track('exam_finish', { n: n, m: this.run });   /* không gửi điểm: trang Dữ liệu cam kết kết quả bài kiểm tra chỉ nằm trên máy người học */
    }
    Array.prototype.forEach.call(document.querySelectorAll('.stk'), function (el) { if (el.parentNode) el.parentNode.removeChild(el); });   /* nhãn khen của câu cuối không che màn kết quả */
    this.render(); if (!this.fixing && sc / n >= .8) EOT.confetti(sc === n ? 70 : 40);
  };
  Exam.prototype.wrong = function () { var x = this; return this.qs.map(function (q, i) { return { q: q, mine: x.ans[i] }; }).filter(function (r) { return !qRight(r.q, r.mine); }); };
  Exam.prototype.tools = function () {
    $('#st-tools', this.root).innerHTML = langSeg(this.lang, this.t('lang')) + '<button type="button" class="btn btn-quiet btn-sm" data-act="full">' + esc(this.t('full')) + '</button><button type="button" class="btn btn-quiet btn-sm" data-act="exit">' + esc(this.t('exit')) + '</button>';
  };
  Exam.prototype.optsHTML = function (q, state) {
    /* state(k) trả về lớp CSS của lựa chọn k và có khoá nút hay không */
    return '<div class="aq-opts n' + q.options.length + '">' + q.options.map(function (o, k) {
      var st = state(k);
      return '<button type="button" class="aopt c' + k + st.cls + '" data-pick="' + k + '"' + (st.off ? ' disabled' : '') + (st.on !== undefined ? ' aria-pressed="' + st.on + '"' : '') + '><span class="aopt-s" aria-hidden="true">' + SHAPES[k] + '</span><span class="aopt-l">' + LET[k] + '</span><span class="aopt-t">' + rich(o) + '</span></button>'; }).join('') + '</div>';
  };
  Exam.prototype.render = function () {
    this.persist();
    var x = this, t = function (k) { return x.t(k); }, b = this.body, pr = $('#st-prog', this.root); this.tools();
    /* sang câu khác hoặc sang màn khác thì đưa khung về đầu, để trên điện thoại luôn thấy câu hỏi trước các lựa chọn */
    var at = this.phase + ':' + (this.phase === 'run' ? this.i : ''); if (at !== this._at) { this._at = at; b.scrollTop = 0; }
    if (this.phase === 'setup') {
      var counts = [5, 10, 20].filter(function (n) { return n < x.all.length; }); counts.push(this.all.length); pr.innerHTML = '';
      if (this.fixed) {
        b.innerHTML = '<div class="exam-setup exam-fixed"><div class="exam-nova">' + EOT.nova('wave') + '</div><p class="eyebrow">' + esc(this.tx('fixed')) + ' · ' + esc(EOT.subjLabel(this.set)) + '</p><h1 class="setup-title">' + rich(this.set.title) + '</h1>' +
          '<p class="xf-facts"><strong>' + this.fixed.limit + ' ' + esc(t('min')) + '</strong><span>' + this.fixed.count + ' ' + esc(this.tx('qn')) + '</span></p>' +
          '<ul class="xf-rules" id="ex-rules">' + ['r1', 'r2', 'r3', 'r4'].map(function (k) { return '<li>' + esc(x.tx(k)) + '</li>'; }).join('') + '</ul>' +
          '<div class="row"><button type="button" class="btn btn-primary btn-lg" data-act="start" id="ex-start">' + esc(t('start')) + '</button></div></div>';
        return;
      }
      b.innerHTML = '<div class="exam-setup"><div class="exam-nova">' + EOT.nova('wave') + '</div><p class="eyebrow">' + esc(t('exam')) + ' · ' + esc(EOT.subjLabel(this.set)) + '</p><h1 class="setup-title">' + rich(this.set.title) + '</h1>' +
        '<div class="field"><span class="label" id="lb-exm">' + esc(t('xmode')) + '</span><div class="seg seg-wrap" role="group" aria-labelledby="lb-exm">' + [['practice', t('xpractice')], ['test', t('xtest')]].map(function (m) { return '<button type="button" class="seg-b' + (x.mode === m[0] ? ' on' : '') + '" data-xmode="' + m[0] + '" aria-pressed="' + (x.mode === m[0]) + '">' + esc(m[1]) + '</button>'; }).join('') + '</div></div>' +
        '<p class="muted" id="ex-hint">' + esc(t(this.mode === 'test' ? 'xtestHint' : 'xpracticeHint')) + '</p>' +
        (this.forms ? '<div class="field"><span class="label" id="lb-exf">' + esc(t('xform')) + '</span><div class="seg seg-wrap" role="group" aria-labelledby="lb-exf">' + [['quiz', t('xformQuiz')], ['fill', t('xformFill')]].map(function (m) { return '<button type="button" class="seg-b' + (x.form === m[0] ? ' on' : '') + '" data-xform="' + m[0] + '" aria-pressed="' + (x.form === m[0]) + '">' + esc(m[1]) + '</button>'; }).join('') + '</div></div>' : '') +
        '<div class="field"><span class="label" id="lb-exn">' + esc(t('nq')) + '</span><div class="seg" role="group" aria-labelledby="lb-exn">' + counts.map(function (n) { return '<button type="button" class="seg-b' + (x.count === n ? ' on' : '') + '" data-count="' + n + '" aria-pressed="' + (x.count === n) + '">' + (n === x.all.length ? esc(t('all')) + ' (' + n + ')' : n) + '</button>'; }).join('') + '</div></div>' +
        (this.mode === 'test' ? '<div class="field"><span class="label" id="lb-ext">' + esc(t('xtimer')) + '</span><div class="seg seg-wrap" role="group" aria-labelledby="lb-ext">' + LIMITS.map(function (n) { return '<button type="button" class="seg-b' + (x.limit === n ? ' on' : '') + '" data-limit="' + n + '" aria-pressed="' + (x.limit === n) + '">' + (n ? n + ' ' + esc(t('min')) : esc(t('xnoTimer'))) + '</button>'; }).join('') + '</div></div>' : '') +
        '<div class="row"><button type="button" class="btn btn-primary btn-lg" data-act="start" id="ex-start">' + esc(t('start')) + '</button></div></div>';
      return;
    }
    if (this.phase === 'run' && this.run === 'practice') {
      var q = this.qs[this.i], done = q.fill ? !!this.fres : this.picked >= 0, last = this.i === this.qs.length - 1, n = this.qs.length;
      pr.innerHTML = '<div class="study-bar" role="progressbar" aria-label="' + (this.lang === 'en' ? 'Progress' : 'Tiến độ') + '" aria-valuemin="0" aria-valuemax="' + n + '" aria-valuenow="' + this.i + '"><i style="width:' + Math.round(this.i / n * 100) + '%"></i></div>';
      if (q.fill) {
        var okAll = done && qRight(q, this.ans[this.i]);
        b.innerHTML = '<form class="aq lq fillq' + (done ? ' settled' : '') + '" id="ex-fill" novalidate><div class="aq-top"><span class="aq-n">' + esc(t('q')) + ' ' + (this.i + 1) + '/' + n + '</span></div>' +
          '<div class="aq-text fill-text">' + EOT.fillForm(q.q, { vals: this.ans[this.i], res: this.fres, label: t('fblank'), yours: t('fyours') }) + '</div>' +
          (q.hint ? '<p class="fill-hint">' + esc(t('fhint')) + ': ' + rich(q.hint) + '</p>' : '') +
          '<div class="lq-fb" aria-live="polite">' + (done ? '<p class="omsg ' + (okAll ? 'ok">' + esc(t('right')) : 'no">' + esc(t('wrong')) + '. ' + esc(t('fkeys')) + ': ' + q.fill.map(function (k) { return esc(EOT.fillAlts(k).join(' / ')); }).join(' · ')) + '</p>' +
            (q.explain ? '<p class="lq-explain"><strong>' + esc(t('xexplain')) + ':</strong> ' + rich(q.explain) + '</p>' : '') : (this.fnote ? '<p class="omsg no">' + esc(this.fnote) + '</p>' : '')) + '</div>' +
          '<div class="row lq-actions">' + (done ? '<button type="button" class="btn btn-primary btn-lg" data-act="next" id="ex-next">' + esc(last ? t('seeResult') : t('nextQ')) + '</button>' : '<button type="submit" class="btn btn-primary btn-lg" id="ex-check">' + esc(t('fcheck')) + '</button>') + '</div></form>';
        var fo = $(done ? '#ex-next' : '.gap-in', b); if (fo && !this.fnote) fo.focus({ preventScroll: true }); return;
      }
      b.innerHTML = '<div class="aq lq' + (done ? ' settled' : '') + '"><div class="aq-top"><span class="aq-n">' + esc(t('q')) + ' ' + (this.i + 1) + '/' + n + '</span></div><div class="aq-text' + sizeCls(q.q) + '">' + rich(q.q) + '</div>' +
        this.optsHTML(q, function (k) { return { cls: done ? (k === q.answer ? ' ok' : (k === x.picked ? ' bad' : ' dim')) : '', off: done }; }) +
        '<div class="lq-fb" aria-live="polite">' + (done ? (this.picked === q.answer ? '<p class="omsg ok">' + esc(t('right')) + '</p>' : '<p class="omsg no">' + esc(t('wrong')) + '. ' + esc(t('answer')) + ': ' + LET[q.answer] + '. ' + rich(q.options[q.answer]) + '</p>') +
          (q.explain ? '<p class="lq-explain"><strong>' + esc(t('xexplain')) + ':</strong> ' + rich(q.explain) + '</p>' : '') : '') + '</div>' +
        '<div class="row lq-actions">' + (done ? '<button type="button" class="btn btn-primary btn-lg" data-act="next" id="ex-next">' + esc(last ? t('seeResult') : t('nextQ')) + '</button>' : '') + '</div></div>';
      var nx = $('#ex-next', b); if (nx) nx.focus(); return;
    }
    if (this.phase === 'run') {
      var q2 = this.qs[this.i], n2 = this.qs.length, mine = !q2.fill && this.ans[this.i] >= 0 ? this.ans[this.i] : -1, got = this.answeredN(), left = n2 - got;
      pr.innerHTML = '<div class="study-bar" role="progressbar" aria-label="' + (this.lang === 'en' ? 'Progress' : 'Tiến độ') + '" aria-valuemin="0" aria-valuemax="' + n2 + '" aria-valuenow="' + got + '"><i style="width:' + Math.round(got / n2 * 100) + '%"></i></div>';
      b.innerHTML = '<div class="aq lq xt settled"><div class="aq-top"><span class="aq-n">' + esc(t('q')) + ' ' + (this.i + 1) + '/' + n2 + '</span><span class="xt-count" id="xt-count">' + got + '/' + n2 + ' ' + esc(t('xdone')) + '</span>' +
          (this.deadline ? '<span class="aq-time xt-clock" id="ex-clock" aria-label="' + esc(t('xleft')) + '">' + this.clock() + '</span>' : '') + '</div>' +
        (q2.fill ? '<div class="aq-text fill-text">' + EOT.fillForm(q2.q, { vals: this.ans[this.i], label: t('fblank') }) + '</div>' + (q2.hint ? '<p class="fill-hint">' + esc(t('fhint')) + ': ' + rich(q2.hint) + '</p>' : '')
          : '<div class="aq-text' + sizeCls(q2.q) + '">' + rich(q2.q) + '</div>' +
        this.optsHTML(q2, function (k) { return { cls: mine < 0 ? '' : (k === mine ? ' sel' : ' unsel'), on: k === mine }; })) +
        '<div class="row xt-nav"><button type="button" class="btn btn-line" data-act="prev"' + (this.i ? '' : ' disabled') + '>← ' + esc(t('xprev')) + '</button>' +
          '<button type="button" class="btn btn-quiet xt-flag' + (this.flag[this.i] ? ' on' : '') + '" data-act="flag" aria-pressed="' + !!this.flag[this.i] + '">' + esc(t(this.flag[this.i] ? 'xflagOff' : 'xflagOn')) + '</button>' +
          '<button type="button" class="btn btn-line" data-act="fwd"' + (this.i < n2 - 1 ? '' : ' disabled') + '>' + esc(t('xnext')) + ' →</button>' +
          '<button type="button" class="btn btn-primary" data-act="submit" id="ex-submit">' + esc(t('xsubmit')) + '</button></div>' +
        (this.confirm ? '<div class="xt-confirm" role="alertdialog" aria-live="assertive"><p>' + esc(left ? t('xconfirmLeft').replace('{n}', left) : t('xconfirmAll')) + '</p><div class="row"><button type="button" class="btn btn-primary" data-act="submit-yes" id="ex-yes">' + esc(t('xsubmit')) + '</button><button type="button" class="btn btn-line" data-act="submit-no">' + esc(t('xkeep')) + '</button></div></div>' : '') +
        '<div class="xt-grid" role="group" aria-label="' + esc(t('xlist')) + '">' + this.qs.map(function (_, k) {
          return '<button type="button" class="xt-cell' + (k === x.i ? ' cur' : '') + (qDone(x.qs[k], x.ans[k]) ? ' done' : '') + (x.flag[k] ? ' flag' : '') + '" data-goto="' + k + '"' + (k === x.i ? ' aria-current="true"' : '') + '>' + (k + 1) + '</button>'; }).join('') + '</div></div>';
      var yes = $('#ex-yes', b); if (yes) yes.focus(); return;
    }
    var sc = this.score(), tot = this.total(), fs = this.firstScore, sheet = this.sheet || [], pct = Math.round(fs.sc / fs.n * 100);
    var nWrong = sheet.filter(function (r) { return !qRight(r.q, r.mine); }).length, nFlag = sheet.filter(function (r) { return r.flag; }).length;
    if (this.filter === 'flag' && !nFlag) this.filter = 'all';
    var rows = sheet.map(function (r, i) { return { r: r, i: i }; }).filter(function (o) { return x.filter === 'all' || (x.filter === 'wrong' ? !qRight(o.r.q, o.r.mine) : o.r.flag); });
    pr.innerHTML = '<div class="study-bar"><i style="width:100%"></i></div>';
    b.innerHTML = '<div class="finish study-done exam-done"><div class="finish-col"><div class="finish-nova">' + EOT.nova(pct >= 80 ? 'cheer' : (pct >= 50 ? 'wave' : 'think')) + '</div><h2 class="finish-h">' + esc(t('result')) + '</h2>' +
        '<p class="big-score" id="ex-score"><strong>' + fs.sc + '</strong><span>/' + fs.n + '</span> <small>' + esc(t(fs.n !== sheet.length ? 'fpoints' : 'correct')) + ' · ' + pct + '%</small></p>' +
        '<p class="muted">' + esc(t('time')) + ': ' + esc(this.dur(fs.ms)) + '</p>' + (this.timeUp && !this.fixing ? '<p class="omsg no" id="ex-timeup">' + esc(t('xtimeUp')) + '</p>' : '') +
        (this.fixing ? '<p class="omsg ' + (sc === tot ? 'ok' : 'no') + '" id="ex-fix">' + esc(t('fixScore')) + ': ' + sc + '/' + tot + '</p>' : '') +
        '<div class="row">' + (this.wrong().length ? '<button type="button" class="btn btn-primary" data-act="fix">' + esc(t('fix')) + ' (' + this.wrong().length + ')</button>' : '') +
          '<button type="button" class="btn btn-line" data-act="restart">' + esc(t('restart')) + '</button><button type="button" class="btn btn-line" data-act="copy">' + esc(t('copy')) + '</button>' +
          (this.hooks.onStudy ? '<button type="button" class="btn btn-quiet" data-act="cards">' + esc(t('toCards')) + '</button>' : '') + '</div><p class="form-msg" id="ex-msg" aria-live="polite"></p></div>' +
      '<div class="finish-col"><h2 class="finish-h">' + esc(t('xseeAll')) + '</h2>' +
        '<div class="seg seg-sm seg-wrap" role="group" aria-label="' + esc(t('xseeAll')) + '">' + [['all', t('all') + ' (' + sheet.length + ')', true], ['wrong', t('xfWrong') + ' (' + nWrong + ')', true], ['flag', t('xfFlag') + ' (' + nFlag + ')', nFlag > 0]].filter(function (f) { return f[2]; }).map(function (f) {
          return '<button type="button" class="seg-b' + (x.filter === f[0] ? ' on' : '') + '" data-filter="' + f[0] + '" aria-pressed="' + (x.filter === f[0]) + '">' + esc(f[1]) + '</button>'; }).join('') + '</div>' +
        (rows.length ? '<ol class="rv" id="ex-review">' + rows.map(function (o) { return x.reviewItem(o.r, o.i); }).join('') + '</ol>' : '<p class="muted" id="ex-none">' + esc(t(this.filter === 'wrong' ? 'noMiss' : 'xnone')) + '</p>') + '</div></div>';
  };
  Exam.prototype.reviewItem = function (r, i) {
    var x = this, t = function (k) { return x.t(k); }, q = r.q;
    if (q.fill) {
      var fr = qRes(q, r.mine), fg = qGot(q, r.mine), fok = fg === fr.length, fskip = !qDone(q, r.mine);
      return '<li class="rv-item ' + (fok ? 'ok' : (fskip ? 'skip' : 'no')) + '" value="' + (i + 1) + '"><div class="rv-head"><span class="rv-no">' + esc(t('q')) + ' ' + (i + 1) + '</span><span class="rv-tag">' + esc(fok ? t('xtagOk') : (fskip ? t('xtagSkip') : (fg ? t('xtagPart') + ' ' + fg + '/' + fr.length : t('xtagNo')))) + '</span>' + (r.flag ? '<span class="rv-flag">' + esc(t('xfFlag')) + '</span>' : '') + '</div>' +
        '<div class="rv-q fill-text">' + EOT.fillForm(q.q, { vals: r.mine, res: fr, yours: t('fyours') }) + '</div>' +
        (q.explain ? '<p class="rv-ex"><strong>' + esc(t('xexplain')) + ':</strong> ' + rich(q.explain) + '</p>' : '') + '</li>';
    }
    var ok = r.mine === q.answer, skip = r.mine < 0, ctx = /^\[\[([\s\S]*?)\]\]/.exec(q.q);
    return '<li class="rv-item ' + (ok ? 'ok' : (skip ? 'skip' : 'no')) + '" value="' + (i + 1) + '"><div class="rv-head"><span class="rv-no">' + esc(t('q')) + ' ' + (i + 1) + '</span><span class="rv-tag">' + esc(t(ok ? 'xtagOk' : (skip ? 'xtagSkip' : 'xtagNo'))) + '</span>' + (r.flag ? '<span class="rv-flag">' + esc(t('xfFlag')) + '</span>' : '') + '</div>' +
      (ctx ? '<details class="rv-ctx"><summary>' + esc(t('xpassage')) + '</summary>' + rich('[[' + ctx[1] + ']]') + '</details>' : '') +
      '<div class="rv-q">' + rich(EOT.noCtx(q.q)) + '</div><ul class="rv-opts">' + q.options.map(function (o, k) {
        var key = k === q.answer, mine = k === r.mine;
        return '<li class="' + (key ? 'key' : (mine ? 'mine' : '')) + '"><span class="rv-l">' + LET[k] + '</span><span class="rv-t">' + rich(o) + '</span>' + (key ? '<span class="rv-mark">' + esc(t(mine ? 'xkeyMine' : 'xkey')) + '</span>' : (mine ? '<span class="rv-mark">' + esc(t('youChose')) + '</span>' : '')) + '</li>'; }).join('') + '</ul>' +
      (q.explain ? '<p class="rv-ex"><strong>' + esc(t('xexplain')) + ':</strong> ' + rich(q.explain) + '</p>' : '') + '</li>';
  };
  Exam.prototype.go = function (k) { if (k < 0 || k >= this.qs.length) return; this.i = k; this.confirm = false; this.render(); };
  Exam.prototype.pick = function (k) {
    if (this.phase !== 'run' || this.qs[this.i].fill || !(k >= 0 && k < this.qs[this.i].options.length)) return;
    if (this.run === 'practice') {
      if (this.picked >= 0) return; this.picked = k; this.ans[this.i] = k;
      if (k === this.qs[this.i].answer) EOT.sticker(praise(this.lang, 0)); else EOT.novaFx('no'); this.render(); return;
    }
    this.ans[this.i] = this.ans[this.i] === k ? -1 : k; this.confirm = false; this.render();   /* bấm lại lựa chọn đang chọn thì bỏ chọn */
  };
  Exam.prototype.click = function (e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return; var a = b.dataset.act, x = this;
    if (b.dataset.lang) { this.lang = b.dataset.lang; this.render(); }
    else if (b.dataset.count && this.phase === 'setup') { this.count = +b.dataset.count; this.render(); }
    else if (b.dataset.xmode && this.phase === 'setup') { this.mode = b.dataset.xmode === 'test' ? 'test' : 'practice'; this.render(); }
    else if (b.dataset.limit !== undefined && this.phase === 'setup') { this.limit = +b.dataset.limit || 0; this.render(); }
    else if (b.dataset.xform && this.phase === 'setup' && this.forms) { this.form = b.dataset.xform === 'fill' ? 'fill' : 'quiz'; this.all = EOT.toQuiz(this.set, this.form); this.count = Math.min(10, this.all.length); this.render(); }
    else if (b.dataset.filter && this.phase === 'done') { this.filter = b.dataset.filter; this.render(); }
    else if (b.dataset.goto !== undefined && this.phase === 'run') this.go(+b.dataset.goto);
    else if (a === 'start') this.start();
    else if (b.dataset.pick !== undefined) this.pick(+b.dataset.pick);
    else if (a === 'next') this.nextQ();
    else if (a === 'prev') this.go(this.i - 1);
    else if (a === 'fwd') this.go(this.i + 1);
    else if (a === 'flag' && this.phase === 'run') { if (this.flag[this.i]) delete this.flag[this.i]; else this.flag[this.i] = 1; this.render(); }
    else if (a === 'submit' && this.phase === 'run') { this.confirm = true; this.render(); }
    else if (a === 'submit-no') { this.confirm = false; this.render(); }
    else if (a === 'submit-yes' && this.phase === 'run') this.finish();
    else if (a === 'fix') { var w = this.wrong().map(function (r) { return r.q; }); if (w.length) this.start(w); }
    else if (a === 'restart') { this.firstScore = null; this.sheet = null; this.phase = 'setup'; this.render(); }
    else if (a === 'cards') { if (this.hooks.onStudy) this.hooks.onStudy(this.set); }
    else if (a === 'copy') {
      var fs = this.firstScore, text = 'Engonow Teach · ' + EOT.plain(this.set.title) + ' · ' + fs.sc + '/' + fs.n + ' ' + this.t(fs.n !== (this.sheet || []).length ? 'fpoints' : 'correct') + ' (' + Math.round(fs.sc / fs.n * 100) + '%) · ' + this.dur(fs.ms) + (this.fixed ? ' · ' + this.tx('timed') + ' ' + this.fixed.limit + ' ' + this.t('min') + (fs.up ? ' · ' + this.tx('ran') : '') : '') + ' · ' + new Date().toLocaleDateString('vi-VN');
      EOT.copyText(text).then(function () { var m = $('#ex-msg', x.root); if (m) { m.textContent = x.t('copied'); m.className = 'form-msg ok'; } }, function () { var m = $('#ex-msg', x.root); if (m) { m.textContent = x.t('noCopy'); m.className = 'form-msg no'; } });
    }
    else if (a === 'full') toggleFull(this.root);
    else if (a === 'exit') { if (this.hooks.onExit) this.hooks.onExit(); }
  };
  Exam.prototype.key = function (e) {
    var tag = e.target && e.target.tagName;
    /* đang gõ vào chỗ trống: phím chữ, số, mũi tên là của ô gõ. Trong khung gõ cả câu, Ctrl+Enter là Kiểm tra */
    if (tag === 'TEXTAREA' && e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !this.dead && this.phase === 'run') { e.preventDefault(); this.checkFill(); return; }
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (this.dead || this.phase !== 'run' || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = '1234'.indexOf(e.key); if (k < 0) k = 'abcd'.indexOf(String(e.key).toLowerCase());
    if (k >= 0) { e.preventDefault(); this.pick(k); }
    else if (this.run === 'test' && e.key === 'ArrowLeft') this.go(this.i - 1);
    else if (this.run === 'test' && e.key === 'ArrowRight') this.go(this.i + 1);
  };
  Exam.prototype.nextQ = function () { this.i++; this.picked = -1; this.fres = null; this.fnear = false; this.fnote = ''; if (this.i >= this.qs.length) this.finish(); else this.render(); };

  EOT.Study = Study; EOT.Exam = Exam;
})();
