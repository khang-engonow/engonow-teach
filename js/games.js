/* Engonow Teach — màn chơi: thiết lập đội, bốn trò chơi theo bộ đề, màn kết quả và rà lại. */
(function () {
  'use strict';
  var EOT = window.EOT, esc = EOT.esc, rich = EOT.rich, shuffle = EOT.shuffle;
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var T = {
    vi: {
      team: 'Đội', teams: 'Số đội', names: 'Tên đội', lang: 'Ngôn ngữ màn chơi', start: 'Bắt đầu chơi', back: 'Quay lại',
      pairsN: 'Số cặp thẻ', turn: 'Lượt của', full: 'Toàn màn hình', unfull: 'Thu nhỏ', end: 'Kết thúc', pts: 'điểm',
      flipHint: 'Đội đang lượt gọi số hai thẻ. Lật trúng một cặp được 1 điểm.',
      boardHint: 'Đội đang lượt chọn một ô. Trả lời đúng được số điểm ghi trên ô.',
      sortHint: 'Đội đang lượt chọn nhóm cho thẻ. Bấm vào nhóm, hoặc kéo thẻ thả vào nhóm.',
      orderHint: 'Bấm lần lượt các thẻ theo đúng thứ tự. Đúng ngay lần đầu được 2 điểm, lần hai được 1 điểm.',
      quizHint: 'Đội đang lượt chọn một đáp án. Trả lời đúng được 1 điểm.', qlabel: 'Câu', nextQ: 'Câu tiếp theo',
      reveal: 'Hiện đáp án', answer: 'Đáp án', right: 'Đúng', wrong: 'Chưa đúng', close: 'Đóng', plus: 'cộng',
      left: 'Còn', items: 'mục', retryLater: 'chưa đúng nhóm, sẽ quay lại sau.', placed: 'vào đúng nhóm',
      round: 'Lượt', check: 'Kiểm tra', reset: 'Xếp lại', next: 'Lượt tiếp theo', seeResult: 'Xem kết quả',
      yourOrder: 'Thứ tự của đội', pool: 'Các thẻ', emptyOrder: 'Bấm vào thẻ bên dưới để xếp vào đây.',
      tryAgain: 'Chưa đúng. Các thẻ viền đậm đang sai vị trí, xếp lại một lần nữa.', correctOrder: 'Thứ tự đúng', wellDone: 'Chính xác.',
      result: 'Kết quả', review: 'Rà lại cùng cả lớp', reviewNone: 'Cả lớp không sai mục nào trong lượt chơi này.',
      reviewLead: 'Những mục dưới đây có ít nhất một đội trả lời chưa đúng.', again: 'Chơi lại', other: 'Chọn bộ đề khác',
      byLib: 'Bộ đề do Đội ngũ học thuật Engonow biên soạn.', byMine: 'Bộ đề do giáo viên tự soạn trên Engonow Teach.',
      card: 'Thẻ', times: 'lần',
      fillHint: 'Đội đang lượt gõ đáp án vào chỗ trống rồi bấm Kiểm tra. Mỗi chỗ trống đúng được 1 điểm. Trả lời miệng thì bấm Hiện đáp án.',
      blank: 'Chỗ trống', hint: 'Gợi ý', bank: 'Khung từ', yours: 'Câu đã viết', nearMsg: 'Gần đúng: kiểm tra lại dấu tiếng Việt rồi bấm Kiểm tra lần nữa.'
    },
    en: {
      team: 'Team', teams: 'Number of teams', names: 'Team names', lang: 'Game screen language', start: 'Start the game', back: 'Back',
      pairsN: 'Number of pairs', turn: 'Turn:', full: 'Full screen', unfull: 'Exit full screen', end: 'Finish', pts: 'pts',
      flipHint: 'The team in turn calls two card numbers. A matching pair scores 1 point.',
      boardHint: 'The team in turn picks a square. A correct answer scores the points on it.',
      sortHint: 'The team in turn picks a group for the card. Click a group, or drag the card onto it.',
      orderHint: 'Click the cards in the right order. Right first time scores 2 points, second time 1 point.',
      quizHint: 'The team in turn picks an answer. A correct answer scores 1 point.', qlabel: 'Question', nextQ: 'Next question',
      reveal: 'Show answer', answer: 'Answer', right: 'Correct', wrong: 'Not yet', close: 'Close', plus: 'add',
      left: 'Left:', items: 'items', retryLater: 'is in a different group. It will come back later.', placed: 'is in the right group',
      round: 'Round', check: 'Check', reset: 'Start over', next: 'Next round', seeResult: 'See results',
      yourOrder: "The team's order", pool: 'Cards', emptyOrder: 'Click a card below to place it here.',
      tryAgain: 'Not yet. Cards with a heavy outline are in the wrong place. Try once more.', correctOrder: 'Correct order', wellDone: 'Correct.',
      result: 'Results', review: 'Review together', reviewNone: 'No mistakes in this game.',
      reviewLead: 'At least one team missed each item below.', again: 'Play again', other: 'Choose another set',
      byLib: 'Set written by the Engonow academic team.', byMine: 'Set written by the teacher on Engonow Teach.',
      card: 'Card', times: 'times',
      fillHint: 'The team in turn types the answers and clicks Check. Each correct blank scores 1 point. For spoken answers, click Show answer.',
      blank: 'Blank', hint: 'Hint', bank: 'Word box', yours: 'Your sentence', nearMsg: 'Almost: check the Vietnamese accents, then click Check again.'
    }
  };

  /* ═════════ Phiên chơi ═════════ */
  function Play(root, set, hooks) {
    this.root = root; this.set = set; this.hooks = hooks || {};
    this.lang = set.subject === 'en' ? 'en' : 'vi';
    this.count = Math.min(6, Math.max(2, parseInt(EOT.sget('eot.teams', 2), 10) || 2));
    this.custom = {};
    this.pairCount = set.game === 'pairs' ? Math.min(8, set.data.pairs.length) : 0;
    this.timers = [];
    this.renderSetup();
  }
  Play.prototype.t = function (k) { return T[this.lang][k] || T.vi[k] || k; };
  Play.prototype.teamName = function (i) { return this.custom[i] || (this.t('team') + ' ' + LETTERS[i]); };
  Play.prototype.later = function (fn, ms) { var id = setTimeout(fn, REDUCED ? Math.min(ms, 250) : ms); this.timers.push(id); return id; };
  Play.prototype.destroy = function () { this.timers.forEach(clearTimeout); this.timers = []; if (this._fs) { document.removeEventListener('fullscreenchange', this._fs); this._fs = null; } document.body.classList.remove('playing'); if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen(); } catch (e) { /* bỏ qua */ } } };

  Play.prototype.renderSetup = function () {
    var p = this, set = this.set, g = EOT.GAMES[set.game];
    document.body.classList.remove('playing');
    var pairOpts = '';
    if (set.game === 'pairs') {
      var max = set.data.pairs.length, opts = [6, 8, 10].filter(function (n) { return n <= max; });
      if (!opts.length) opts = [max];
      if (opts.indexOf(p.pairCount) < 0) p.pairCount = opts[opts.length - 1];
      pairOpts = '<div class="field"><span class="label" id="lb-pairs">' + esc(p.t('pairsN')) + '</span><div class="seg" role="group" aria-labelledby="lb-pairs">' +
        opts.map(function (n) { return '<button type="button" class="seg-b' + (n === p.pairCount ? ' on' : '') + '" data-pairs="' + n + '" aria-pressed="' + (n === p.pairCount) + '">' + n + '</button>'; }).join('') + '</div></div>';
    }
    var names = '';
    for (var i = 0; i < p.count; i++) {
      names += '<label class="tname"><span class="chip chip-' + i + '" aria-hidden="true">' + LETTERS[i] + '</span><input type="text" id="team-name-' + i + '" maxlength="24" data-team="' + i + '" value="' + esc(p.teamName(i)) + '" aria-label="' + esc(p.t('team') + ' ' + LETTERS[i]) + '"></label>';
    }
    this.root.innerHTML =
      '<section class="setup wrap"><div class="setup-nova">' + EOT.nova('wave') + '</div>' +
        '<p class="eyebrow">' + esc(g[p.lang === 'en' ? 'en' : 'vi']) + ' · ' + esc(EOT.subjLabel(set)) + '</p>' +
        '<h1 class="setup-title">' + rich(set.title) + '</h1>' +
        '<p class="muted">' + esc(EOT.countLabel(set)) + '</p>' +
        '<div class="setup-grid">' +
          '<div class="field"><span class="label" id="lb-teams">' + esc(p.t('teams')) + '</span><div class="seg" role="group" aria-labelledby="lb-teams">' +
            [2, 3, 4, 5, 6].map(function (n) { return '<button type="button" class="seg-b' + (n === p.count ? ' on' : '') + '" data-count="' + n + '" aria-pressed="' + (n === p.count) + '">' + n + '</button>'; }).join('') + '</div></div>' +
          '<div class="field"><span class="label" id="lb-lang">' + esc(p.t('lang')) + '</span><div class="seg" role="group" aria-labelledby="lb-lang">' +
            '<button type="button" class="seg-b' + (p.lang === 'vi' ? ' on' : '') + '" data-lang="vi" aria-pressed="' + (p.lang === 'vi') + '">Tiếng Việt</button>' +
            '<button type="button" class="seg-b' + (p.lang === 'en' ? ' on' : '') + '" data-lang="en" aria-pressed="' + (p.lang === 'en') + '">English</button></div></div>' +
          pairOpts +
        '</div>' +
        '<div class="field"><span class="label">' + esc(p.t('names')) + '</span><div class="tnames">' + names + '</div></div>' +
        '<div class="row"><button type="button" class="btn btn-primary btn-lg" id="play-start">' + esc(p.t('start')) + '</button>' +
        '<button type="button" class="btn btn-quiet" id="play-back">' + esc(p.t('back')) + '</button></div>' +
      '</section>';
    this.root.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.count) { p.count = +b.dataset.count; EOT.sset('eot.teams', p.count); p.renderSetup(); }
      else if (b.dataset.lang) { p.lang = b.dataset.lang; p.renderSetup(); }
      else if (b.dataset.pairs) { p.pairCount = +b.dataset.pairs; p.renderSetup(); }
      else if (b.id === 'play-start') { p.start(); }
      else if (b.id === 'play-back') { if (p.hooks.onExit) p.hooks.onExit(); }
    };
    this.root.oninput = function (e) {
      var i = e.target && e.target.dataset ? e.target.dataset.team : undefined; if (i === undefined) return;
      var v = e.target.value.trim(); if (v) p.custom[i] = v.slice(0, 24); else delete p.custom[i];
    };
  };

  Play.prototype.start = function () {
    var p = this; EOT.novaFx('start');
    this.timers.forEach(clearTimeout); this.timers = [];
    this.teams = []; for (var i = 0; i < this.count; i++) this.teams.push({ score: 0 });
    this.turn = 0; this.misses = {}; this.missOrder = []; this.over = false; this._celebrated = false;
    var Impl = { pairs: Pairs, board: Board, sort: Sort, order: Order, quiz: Quiz, fill: Fill }[this.set.game];
    this.game = new Impl(this);
    document.body.classList.add('playing');
    this.root.onclick = null; this.root.oninput = null;
    this.root.innerHTML =
      '<section class="stage" id="stage">' +
        '<header class="stage-top"><div class="stage-title" id="stage-title"></div><div class="stage-tools" id="stage-tools"></div></header>' +
        '<div class="scorebar" id="scorebar" aria-live="polite"></div>' +
        '<p class="stage-hint" id="stage-hint"></p>' +
        '<div class="stage-body" id="stage-body"></div>' +
        '<div class="stage-mark"><img src="assets/logo-engonow.png" alt="ENGONOW" width="120" height="40"></div>' +
      '</section>';
    this.stage = EOT.$('#stage', this.root); this.body = EOT.$('#stage-body', this.root);
    EOT.$('#stage-tools', this.root).onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.lang) { p.lang = b.dataset.lang; p.paintChrome(); if (p.over) p.renderFinish(); else p.game.render(); }
      else if (b.id === 'tool-full') { p.toggleFull(); }
      else if (b.id === 'tool-end') { p.finish(); }
    };
    if (this._fs) document.removeEventListener('fullscreenchange', this._fs);
    document.addEventListener('fullscreenchange', this._fs = function () { if (p.stage && document.body.contains(p.stage)) p.paintChrome(); });
    this.paintChrome(); this.game.render();
    EOT.track('game_start', { g: this.set.game, n: this.count });
    window.scrollTo(0, 0);
  };
  Play.prototype.toggleFull = function () {
    try {
      if (document.fullscreenElement) { document.exitFullscreen(); }
      else if (this.stage.requestFullscreen) { var r = this.stage.requestFullscreen(); if (r && r.catch) r.catch(function () {}); }
    } catch (e) { /* trình duyệt từ chối: giữ nguyên */ }
  };
  Play.prototype.paintChrome = function () {
    var p = this, hintKey = { pairs: 'flipHint', board: 'boardHint', sort: 'sortHint', order: 'orderHint', quiz: 'quizHint', fill: 'fillHint' }[this.set.game];
    EOT.$('#stage-title', this.root).innerHTML = rich(this.set.title);
    EOT.$('#stage-tools', this.root).innerHTML =
      '<div class="seg seg-sm" role="group" aria-label="' + esc(p.t('lang')) + '">' +
        '<button type="button" class="seg-b' + (p.lang === 'vi' ? ' on' : '') + '" data-lang="vi" aria-pressed="' + (p.lang === 'vi') + '">VI</button>' +
        '<button type="button" class="seg-b' + (p.lang === 'en' ? ' on' : '') + '" data-lang="en" aria-pressed="' + (p.lang === 'en') + '">EN</button></div>' +
      '<button type="button" class="btn btn-quiet btn-sm" id="tool-full">' + esc(document.fullscreenElement ? p.t('unfull') : p.t('full')) + '</button>' +
      (p.over ? '' : '<button type="button" class="btn btn-quiet btn-sm" id="tool-end">' + esc(p.t('end')) + '</button>');
    EOT.$('#stage-hint', this.root).textContent = p.over ? '' : p.t(hintKey);
    this.paintScores();
  };
  Play.prototype.paintScores = function (bump) {
    var p = this, el = EOT.$('#scorebar', this.root); if (!el) return;
    el.innerHTML = this.teams.map(function (tm, i) {
      var on = !p.over && i === p.turn;
      return '<div class="team' + (on ? ' on' : '') + (bump === i ? ' bump' : '') + '"><span class="chip chip-' + i + '" aria-hidden="true">' + LETTERS[i] + '</span>' +
        '<span class="team-name">' + esc(p.teamName(i)) + (on ? '<span class="sr"> (' + esc(p.t('turn')) + ')</span>' : '') + '</span><span class="team-score">' + tm.score + '</span></div>';
    }).join('');
  };
  Play.prototype.award = function (pts) { this.teams[this.turn].score += pts; this.paintScores(this.turn); EOT.sticker('+' + pts, 'hot'); };
  Play.prototype.nextTurn = function () { this.turn = (this.turn + 1) % this.teams.length; this.paintScores(); };
  Play.prototype.miss = function (key, html) { EOT.novaFx('no'); if (!this.misses[key]) { this.misses[key] = { html: html, n: 0 }; this.missOrder.push(key); } this.misses[key].n++; };
  Play.prototype.finish = function () {
    if (this.over) return; this.over = true;
    this.timers.forEach(clearTimeout); this.timers = [];
    EOT.track('game_finish', { g: this.set.game, n: this.count });
    if (this.stage) this.stage.classList.add('over');
    this.paintChrome(); this.renderFinish();
  };
  Play.prototype.renderFinish = function () {
    var p = this, rows = this.teams.map(function (tm, i) { return { i: i, score: tm.score }; }).sort(function (a, b) { return b.score - a.score || a.i - b.i; });
    var top = rows.length ? rows[0].score : 0, rank = 0, prev = null;
    var table = rows.map(function (r, k) {
      if (r.score !== prev) { rank = k + 1; prev = r.score; }
      var win = r.score === top && top > 0;
      return '<li class="rank' + (win ? ' win' : '') + '"><span class="rank-n">' + rank + '</span><span class="chip chip-' + r.i + '" aria-hidden="true">' + LETTERS[r.i] + '</span>' +
        '<span class="rank-name">' + esc(p.teamName(r.i)) + (win ? ' <span class="star" aria-hidden="true">★</span>' : '') + '</span><span class="rank-score">' + r.score + ' <small>' + esc(p.t('pts')) + '</small></span></li>';
    }).join('');
    var keys = this.missOrder.slice().sort(function (a, b) { return p.misses[b].n - p.misses[a].n; });
    var review = keys.length
      ? '<p class="muted">' + esc(p.t('reviewLead')) + '</p><ol class="review">' + keys.map(function (k) { var m = p.misses[k]; return '<li><span class="review-item">' + m.html + '</span>' + (m.n > 1 ? '<span class="review-n">' + m.n + ' ' + esc(p.t('times')) + '</span>' : '') + '</li>'; }).join('') + '</ol>'
      : '<p class="muted">' + esc(p.t('reviewNone')) + '</p>';
    this.body.innerHTML =
      '<div class="finish">' +
        '<div class="finish-col"><div class="finish-nova">' + EOT.nova(top > 0 ? 'cheer' : 'idle') + '</div><h2 class="finish-h">' + esc(p.t('result')) + '</h2><ol class="ranks">' + table + '</ol>' +
          '<div class="row"><button type="button" class="btn btn-primary" id="fin-again">' + esc(p.t('again')) + '</button><button type="button" class="btn btn-quiet" id="fin-other">' + esc(p.t('other')) + '</button></div></div>' +
        '<div class="finish-col"><h2 class="finish-h">' + esc(p.t('review')) + '</h2>' + review + '</div>' +
        '<div class="finish-brand"><img src="assets/logo-engonow.png" alt="ENGONOW — Enlighten Your Goal Now" width="150" height="50"><span>' + esc(p.set.source === 'library' ? p.t('byLib') : p.t('byMine')) + '</span></div>' +
      '</div>';
    if (top > 0 && !this._celebrated) { this._celebrated = true; EOT.confetti(60); }
    this.body.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'fin-again') { p.body.onclick = null; p.start(); }
      else if (b.id === 'fin-other') { if (p.hooks.onExit) p.hooks.onExit(); }
    };
  };

  /* ═════════ 1. Lật thẻ ghép cặp ═════════ */
  function Pairs(play) {
    this.play = play;
    var chosen = shuffle(play.set.data.pairs).slice(0, play.pairCount), cards = [];
    chosen.forEach(function (pr, i) { cards.push({ pair: i, text: pr[0] }); cards.push({ pair: i, text: pr[1] }); });
    this.pairs = chosen; this.cards = shuffle(cards); this.open = []; this.lock = false; this.done = 0;
  }
  Pairs.prototype.render = function () {
    var g = this, p = this.play, n = this.cards.length, cols = n <= 12 ? 4 : (n <= 16 ? 4 : 5);
    p.body.innerHTML = '<div class="pairs" style="--cols:' + cols + '">' + this.cards.map(function (c, i) {
      var len = EOT.plain(c.text).length, size = len > 40 ? ' xlong' : (len > 16 ? ' long' : '');
      return '<button type="button" class="pcard' + (c.up || c.done ? ' up' : '') + (c.done ? ' done' : '') + size + '" data-i="' + i + '" aria-label="' + esc(p.t('card') + ' ' + (i + 1)) + '">' +
        '<span class="pcard-in"><span class="pcard-back">' + (i + 1) + '</span><span class="pcard-front">' + rich(c.text) + '</span></span></button>';
    }).join('') + '</div>';
    p.body.onclick = function (e) { var b = e.target.closest('.pcard'); if (b) g.flip(+b.dataset.i); };
  };
  Pairs.prototype.sync = function () {
    var g = this; EOT.$$('.pcard', this.play.body).forEach(function (el) {
      var c = g.cards[+el.dataset.i]; if (!c) return;
      el.classList.toggle('up', !!(c.up || c.done)); el.classList.toggle('done', !!c.done);
    });
  };
  Pairs.prototype.flip = function (i) {
    var g = this, p = this.play, c = this.cards[i];
    if (this.lock || p.over || !c || c.up || c.done) return;
    c.up = true; this.open.push(i); this.sync();
    if (this.open.length < 2) return;
    this.lock = true;
    var a = this.cards[this.open[0]], b = this.cards[this.open[1]];
    if (a.pair === b.pair) {
      p.later(function () {
        a.done = b.done = true; g.done++; g.open = []; g.lock = false; g.sync();
        p.award(1); p.nextTurn();
        if (g.done === g.pairs.length) p.later(function () { p.finish(); }, 900);
      }, 650);
    } else {
      [a.pair, b.pair].forEach(function (k) { var pr = g.pairs[k]; p.miss('pair:' + pr[0] + '|' + pr[1], rich(pr[0]) + ' <span class="arrow">↔</span> ' + rich(pr[1])); });
      EOT.novaFx('no'); p.later(function () { a.up = b.up = false; g.open = []; g.lock = false; g.sync(); p.nextTurn(); }, 1700);
    }
  };

  /* ═════════ 2. Bảng câu hỏi theo đội ═════════ */
  function Board(play) {
    this.play = play;
    this.cats = play.set.data.categories.map(function (c) { return { name: c.name, qs: c.questions.map(function (q) { return { points: q.points, q: q.q, a: q.a, used: '' }; }) }; });
    this.active = null;
  }
  Board.prototype.left = function () { return this.cats.reduce(function (n, c) { return n + c.qs.filter(function (q) { return !q.used; }).length; }, 0); };
  Board.prototype.render = function () {
    var g = this, p = this.play, rows = Math.max.apply(null, this.cats.map(function (c) { return c.qs.length; })), html = '';
    html += '<div class="board" style="--cols:' + this.cats.length + '">';
    this.cats.forEach(function (c) { html += '<div class="bhead">' + rich(c.name) + '</div>'; });
    for (var r = 0; r < rows; r++) {
      this.cats.forEach(function (c, ci) {
        var q = c.qs[r];
        if (!q) { html += '<div class="bcell empty"></div>'; return; }
        if (q.used) html += '<div class="bcell used ' + q.used + '"><span aria-hidden="true">' + (q.used === 'ok' ? '✓' : '–') + '</span><span class="sr">' + esc(q.used === 'ok' ? p.t('right') : p.t('wrong')) + '</span></div>';
        else html += '<button type="button" class="bcell" data-c="' + ci + '" data-q="' + r + '" aria-label="' + esc(EOT.plain(c.name) + ' ' + q.points) + '">' + q.points + '</button>';
      });
    }
    html += '</div>';
    if (this.active) {
      var a = this.active, cat = this.cats[a.c], q = cat.qs[a.q];
      html += '<div class="qwrap" role="dialog" aria-modal="true" aria-labelledby="q-text"><div class="qcard">' +
        '<p class="eyebrow">' + rich(cat.name) + ' · ' + q.points + ' ' + esc(p.t('pts')) + '</p>' +
        '<div class="qtext" id="q-text">' + rich(q.q) + '</div>' +
        (a.shown ? '<div class="qans"><span class="label">' + esc(p.t('answer')) + '</span><div class="qans-text">' + rich(q.a) + '</div></div>' +
            '<div class="row"><button type="button" class="btn btn-ok btn-lg" id="q-right">' + esc(p.t('right')) + ': ' + esc(p.t('plus')) + ' ' + q.points + ' · ' + esc(p.teamName(p.turn)) + '</button>' +
            '<button type="button" class="btn btn-line btn-lg" id="q-wrong">' + esc(p.t('wrong')) + '</button></div>'
          : '<div class="row"><button type="button" class="btn btn-primary btn-lg" id="q-reveal">' + esc(p.t('reveal')) + '</button>' +
            '<button type="button" class="btn btn-quiet" id="q-close">' + esc(p.t('close')) + '</button></div>') +
        '</div></div>';
    }
    p.body.innerHTML = html;
    p.body.onclick = function (e) {
      var b = e.target.closest('button'); if (!b || p.over) return;
      if (b.dataset.c !== undefined) { g.active = { c: +b.dataset.c, q: +b.dataset.q, shown: false }; g.render(); var f = EOT.$('#q-reveal', p.body); if (f) f.focus(); }
      else if (b.id === 'q-reveal') { g.active.shown = true; g.render(); var r2 = EOT.$('#q-right', p.body); if (r2) r2.focus(); }
      else if (b.id === 'q-close') { g.active = null; g.render(); }
      else if (b.id === 'q-right' || b.id === 'q-wrong') { g.resolve(b.id === 'q-right'); }
    };
  };
  Board.prototype.resolve = function (ok) {
    var p = this.play, a = this.active; if (!a) return;
    var cat = this.cats[a.c], q = cat.qs[a.q];
    q.used = ok ? 'ok' : 'no';
    if (ok) p.award(q.points); else p.miss('q:' + a.c + ':' + a.q, rich(q.q) + ' <span class="arrow">→</span> ' + rich(q.a));
    this.active = null; p.nextTurn(); this.render();
    if (!this.left()) p.later(function () { p.finish(); }, 800);
  };

  /* ═════════ 3. Phân loại vào nhóm ═════════ */
  function Sort(play) {
    this.play = play; var items = [];
    play.set.data.groups.forEach(function (gr, gi) { gr.items.forEach(function (x) { items.push({ text: x, g: gi }); }); });
    this.queue = shuffle(items).slice(0, 18);
    this.bins = play.set.data.groups.map(function (gr) { return { name: gr.name, placed: [] }; });
    this.flash = null; this.note = ''; this.total = this.queue.length;
  }
  Sort.prototype.render = function () {
    var g = this, p = this.play, cur = this.queue[0];
    var html = '<div class="sort">' +
      '<div class="sort-top">' + (cur ? '<div class="scard" id="scard" tabindex="-1">' + rich(cur.text) + '</div>' : '') +
        '<p class="sort-meta">' + esc(p.t('left')) + ' ' + this.queue.length + '/' + this.total + ' ' + esc(p.t('items')) + '</p>' +
        '<p class="sort-note' + (this.flash ? (this.flash.ok ? ' ok' : ' no') : '') + '" aria-live="polite">' + this.note + '</p></div>' +
      '<div class="bins" style="--cols:' + this.bins.length + '">' + this.bins.map(function (b, i) {
        var fl = g.flash && g.flash.bin === i ? (g.flash.ok ? ' ok' : ' no') : '';
        return '<button type="button" class="bin' + fl + '" data-bin="' + i + '"><span class="bin-name">' + rich(b.name) + '</span><span class="bin-items">' +
          b.placed.map(function (x) { return '<span class="pill">' + rich(x) + '</span>'; }).join('') + '</span></button>';
      }).join('') + '</div></div>';
    p.body.innerHTML = html;
    p.body.onclick = function (e) { var b = e.target.closest('.bin'); if (b && !g.dragged) g.choose(+b.dataset.bin); };
    this.bindDrag();
  };
  Sort.prototype.bindDrag = function () {
    var g = this, p = this.play, card = EOT.$('#scard', p.body); if (!card) return;
    var sx = 0, sy = 0, on = false;
    card.onpointerdown = function (e) { if (p.over) return; on = true; sx = e.clientX; sy = e.clientY; g.dragged = false; try { card.setPointerCapture(e.pointerId); } catch (er) { /* bỏ qua */ } card.classList.add('drag'); };
    card.onpointermove = function (e) {
      if (!on) return; var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) + Math.abs(dy) > 6) g.dragged = true;
      card.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      card.style.pointerEvents = 'none'; var el = document.elementFromPoint(e.clientX, e.clientY); card.style.pointerEvents = '';
      var bin = el && el.closest ? el.closest('.bin') : null;
      EOT.$$('.bin', p.body).forEach(function (b) { b.classList.toggle('over', b === bin); });
    };
    card.onpointerup = card.onpointercancel = function (e) {
      if (!on) return; on = false; card.classList.remove('drag');
      card.style.pointerEvents = 'none'; var el = document.elementFromPoint(e.clientX, e.clientY); card.style.pointerEvents = '';
      var bin = el && el.closest ? el.closest('.bin') : null; card.style.transform = '';
      EOT.$$('.bin', p.body).forEach(function (b) { b.classList.remove('over'); });
      if (g.dragged && bin) g.choose(+bin.dataset.bin);
      setTimeout(function () { g.dragged = false; }, 0);
    };
  };
  Sort.prototype.choose = function (bi) {
    var g = this, p = this.play, cur = this.queue[0]; if (!cur || p.over) return;
    var ok = cur.g === bi;
    if (ok) { this.bins[bi].placed.push(cur.text); this.queue.shift(); p.award(1); this.note = rich(cur.text) + ' ' + esc(p.t('placed')) + ' ' + rich(this.bins[bi].name) + '.'; }
    else { p.miss('sort:' + cur.text, rich(cur.text) + ' <span class="arrow">→</span> ' + rich(this.bins[cur.g].name)); this.queue.push(this.queue.shift()); this.note = rich(cur.text) + ' ' + esc(p.t('retryLater')); }
    var fl = this.flash = { bin: bi, ok: ok }; if (!ok) EOT.novaFx('no');
    p.nextTurn(); this.render();
    p.later(function () { if (g.flash === fl) { g.flash = null; if (!p.over) g.render(); } }, 900);
    if (!this.queue.length) p.later(function () { p.finish(); }, 1000);
  };

  /* ═════════ 4. Sắp xếp thứ tự ═════════ */
  function Order(play) {
    this.play = play; this.rounds = play.set.data.rounds; this.r = 0; this.init();
  }
  Order.prototype.init = function () {
    var steps = this.rounds[this.r].steps, idx = steps.map(function (_, i) { return i; }), pool = shuffle(idx), tries = 0;
    function same(a) { return a.every(function (v, i) { return steps[v] === steps[i]; }); }
    while (same(pool) && tries++ < 12) pool = shuffle(idx);
    this.pool = pool; this.ans = []; this.attempts = 0; this.state = 'play'; this.marks = null;
    this.rowLayout = steps.every(function (s) { return s.indexOf('$') < 0 && s.length <= 24; });
  };
  Order.prototype.render = function () {
    var g = this, p = this.play, rd = this.rounds[this.r], steps = rd.steps, last = this.r === this.rounds.length - 1;
    function tile(i, where, k) {
      var cls = 'otile' + (g.marks && where === 'ans' ? (g.marks[k] ? ' good' : ' bad') : '') + (g.state !== 'play' ? ' fixed' : '');
      return '<button type="button" class="' + cls + '" data-from="' + where + '" data-k="' + k + '"' + (g.state !== 'play' ? ' disabled' : '') + '>' +
        (where === 'ans' && !g.rowLayout ? '<span class="otile-n">' + (k + 1) + '</span>' : '') + '<span class="otile-t">' + rich(steps[i]) + '</span></button>';
    }
    var msg = '';
    if (this.state === 'right') msg = '<p class="omsg ok">' + esc(p.t('wellDone')) + '</p>';
    else if (this.state === 'reveal') msg = '<p class="omsg no">' + esc(p.t('correctOrder')) + '</p>';
    else if (this.marks) msg = '<p class="omsg no">' + esc(p.t('tryAgain')) + '</p>';
    var actions = this.state === 'play'
      ? '<button type="button" class="btn btn-primary btn-lg" id="o-check"' + (this.pool.length ? ' disabled' : '') + '>' + esc(p.t('check')) + '</button><button type="button" class="btn btn-quiet" id="o-reset">' + esc(p.t('reset')) + '</button>'
      : '<button type="button" class="btn btn-primary btn-lg" id="o-next">' + esc(last ? p.t('seeResult') : p.t('next')) + '</button>';
    p.body.innerHTML = '<div class="order' + (this.rowLayout ? ' is-row' : ' is-col') + '">' +
      '<p class="eyebrow">' + esc(p.t('round')) + ' ' + (this.r + 1) + '/' + this.rounds.length + '</p>' +
      '<div class="oprompt">' + rich(rd.prompt) + '</div>' +
      '<div class="ozone"><span class="label">' + esc(p.t('yourOrder')) + '</span><div class="oline" id="o-ans">' +
        (this.ans.length ? this.ans.map(function (i, k) { return tile(i, 'ans', k); }).join('') : '<span class="oempty">' + esc(p.t('emptyOrder')) + '</span>') + '</div></div>' +
      (this.pool.length ? '<div class="ozone"><span class="label">' + esc(p.t('pool')) + '</span><div class="oline" id="o-pool">' + this.pool.map(function (i, k) { return tile(i, 'pool', k); }).join('') + '</div></div>' : '') +
      '<div aria-live="polite">' + msg + '</div><div class="row">' + actions + '</div></div>';
    p.body.onclick = function (e) {
      var b = e.target.closest('button'); if (!b || p.over) return;
      if (b.dataset.from && g.state === 'play') {
        var k = +b.dataset.k;
        if (b.dataset.from === 'pool') g.ans.push(g.pool.splice(k, 1)[0]); else g.pool.push(g.ans.splice(k, 1)[0]);
        g.marks = null; g.render();
      } else if (b.id === 'o-reset') { g.pool = g.pool.concat(g.ans); g.ans = []; g.marks = null; g.render(); }
      else if (b.id === 'o-check') { g.check(); }
      else if (b.id === 'o-next') { p.nextTurn(); g.r++; if (g.r >= g.rounds.length) p.finish(); else { g.init(); g.render(); } }
    };
  };
  Order.prototype.check = function () {
    var p = this.play, rd = this.rounds[this.r], steps = rd.steps;
    if (this.pool.length) return;
    var marks = this.ans.map(function (v, i) { return steps[v] === steps[i]; }), ok = marks.every(Boolean);
    if (ok) { this.state = 'right'; this.marks = marks; p.award(this.attempts === 0 ? 2 : 1); }
    else {
      this.attempts++;
      p.miss('order:' + this.r, rich(rd.prompt) + ' <span class="arrow">→</span> ' + steps.map(rich).join(this.rowLayout ? ' ' : ' <span class="arrow">›</span> '));
      EOT.novaFx('no'); if (this.attempts >= 2) { this.state = 'reveal'; this.ans = steps.map(function (_, i) { return i; }); this.marks = null; }
      else this.marks = marks;
    }
    this.render();
  };

  /* ═════════ 5. Trắc nghiệm theo đội ═════════ */
  var QSHAPES = ['◆', '●', '▲', '■'], QLET = ['A', 'B', 'C', 'D'];
  function Quiz(play) { this.play = play; this.qs = shuffle(play.set.data.questions).slice(0, 12); this.i = 0; this.picked = -1; }
  Quiz.prototype.render = function () {
    var g = this, p = this.play, q = this.qs[this.i], done = this.picked >= 0, last = this.i === this.qs.length - 1;
    p.body.innerHTML = '<div class="aq"><div class="aq-top"><span class="aq-n">' + esc(p.t('qlabel')) + ' ' + (this.i + 1) + '/' + this.qs.length + '</span></div><div class="aq-text">' + rich(q.q) + '</div>' +
      '<div class="aq-opts n' + q.options.length + '">' + q.options.map(function (op, k) {
        var cls = done ? (k === q.answer ? ' ok' : (k === g.picked ? ' bad' : ' dim')) : '';
        return '<button type="button" class="aopt c' + k + cls + '" data-pick="' + k + '"' + (done ? ' disabled' : '') + '><span class="aopt-s" aria-hidden="true">' + QSHAPES[k] + '</span><span class="aopt-l">' + QLET[k] + '</span><span class="aopt-t">' + rich(op) + '</span></button>';
      }).join('') + '</div><div aria-live="polite">' + (done ? '<p class="omsg ' + (this.picked === q.answer ? 'ok">' + esc(p.t('wellDone')) : 'no">' + esc(p.t('wrong')) + '. ' + esc(p.t('answer')) + ': ' + QLET[q.answer]) + '</p>' : '') + '</div>' +
      '<div class="row aq-actions">' + (done ? '<button type="button" class="btn btn-primary btn-lg" id="qz-next">' + esc(last ? p.t('seeResult') : p.t('nextQ')) + '</button>' : '') + '</div></div>';
    p.body.onclick = function (e) {
      var b = e.target.closest('button'); if (!b || p.over) return;
      if (b.dataset.pick !== undefined && g.picked < 0) {
        g.picked = +b.dataset.pick;
        if (g.picked === q.answer) p.award(1); else p.miss('quiz:' + q.q, rich(q.q) + ' <span class="arrow">→</span> ' + rich(q.options[q.answer]));
        g.render(); var nx = EOT.$('#qz-next', p.body); if (nx) nx.focus();
      } else if (b.id === 'qz-next') { p.nextTurn(); g.i++; g.picked = -1; if (g.i >= g.qs.length) p.finish(); else g.render(); }
    };
  };

  /* ═════════ 6. Điền từ ═════════ */
  /* Đội đang lượt gõ đáp án trên máy chiếu rồi bấm Kiểm tra, hoặc nói đáp án: thầy cô bấm Hiện đáp án rồi chấm Đúng / Chưa đúng.
     Mỗi chỗ trống đúng được 1 điểm. Thiếu dấu tiếng Việt thì được gõ lại một lần. */
  function Fill(play) {
    this.play = play; this.qs = shuffle(EOT.toFill(play.set)).slice(0, 12); this.i = 0; this.res = null; this.vals = []; this.nearUsed = false; this.oral = false; this.note = '';
    var seen = {}, bank = [];
    if (play.set.data.bank) this.qs.forEach(function (it) { EOT.fillParts(it.text).blanks.forEach(function (b) { var a = EOT.fillFirst(b); if (!EOT.fillLong(b) && !seen[a]) { seen[a] = 1; bank.push(a); } }); });
    this.bank = shuffle(bank);
  }
  Fill.prototype.render = function () {
    var g = this, p = this.play, it = this.qs[this.i], blanks = EOT.fillParts(it.text).blanks, done = !!this.res, last = this.i === this.qs.length - 1;
    var allOk = done && this.res.every(function (r) { return r === 'ok'; });
    var bank = this.bank.length ? '<div class="fill-bank" aria-label="' + esc(p.t('bank')) + '"><span class="label">' + esc(p.t('bank')) + '</span>' + this.bank.map(function (w) { return '<span class="fill-chip">' + esc(w) + '</span>'; }).join('') + '</div>' : '';
    p.body.innerHTML = '<form class="aq fillq" id="fl-form" novalidate><div class="aq-top"><span class="aq-n">' + esc(p.t('qlabel')) + ' ' + (this.i + 1) + '/' + this.qs.length + '</span></div>' + bank +
      '<div class="aq-text fill-text">' + EOT.fillForm(it.text, { vals: this.vals, res: this.res, label: p.t('blank'), yours: p.t('yours'), disabled: this.oral }) + '</div>' +
      (it.hint ? '<p class="fill-hint">' + esc(p.t('hint')) + ': ' + rich(it.hint) + '</p>' : '') +
      '<div aria-live="polite">' + (done ? '<p class="omsg ' + (allOk ? 'ok">' + esc(p.t('wellDone')) : 'no">' + esc(p.t('wrong')) + '.') + '</p>' + (it.explain ? '<p class="fill-explain">' + rich(it.explain) + '</p>' : '') : (this.note ? '<p class="omsg no">' + esc(this.note) + '</p>' : '')) + '</div>' +
      '<div class="row aq-actions">' + (done ? '<button type="button" class="btn btn-primary btn-lg" id="fl-next">' + esc(last ? p.t('seeResult') : p.t('nextQ')) + '</button>'
        : (this.oral ? '<span class="fill-key">' + esc(p.t('answer')) + ': <b>' + blanks.map(function (b) { return esc(EOT.fillAlts(b).join(' / ')); }).join(' · ') + '</b></span><button type="button" class="btn btn-primary btn-lg" id="fl-right">' + esc(p.t('right')) + '</button><button type="button" class="btn btn-line btn-lg" id="fl-wrong">' + esc(p.t('wrong')) + '</button>'
          : '<button type="submit" class="btn btn-primary btn-lg" id="fl-check">' + esc(p.t('check')) + '</button><button type="button" class="btn btn-quiet" id="fl-reveal">' + esc(p.t('reveal')) + '</button>')) + '</div></form>';
    function settle(res) {
      g.res = res; g.note = ''; var n = res.filter(function (r) { return r === 'ok'; }).length;
      if (n) p.award(n);
      if (n < res.length) p.miss('fill:' + it.text, esc(EOT.fillPlain(it.text, true)));
      g.render(); var nx = EOT.$('#fl-next', p.body); if (nx) nx.focus();
    }
    p.body.onsubmit = function (e) {
      e.preventDefault(); if (p.over || g.res || g.oral) return;
      g.vals = EOT.fillRead(p.body, blanks.length);
      if (!g.vals.some(Boolean)) { var f = EOT.$('.gap-in', p.body); if (f) f.focus(); return; }
      var res = EOT.fillMark(blanks, g.vals);
      if (res.indexOf('near') >= 0 && !g.nearUsed) { g.nearUsed = true; g.note = p.t('nearMsg'); g.render(); var el = EOT.$('[data-blank="' + res.indexOf('near') + '"]', p.body); if (el) el.focus(); return; }
      settle(res.map(function (r) { return r === 'ok' ? 'ok' : 'no'; }));
    };
    /* Enter trong ô gõ một dòng là Kiểm tra; trong khung gõ cả câu thì Ctrl+Enter */
    p.body.onkeydown = function (e) { if (e.key === 'Enter' && e.target && e.target.tagName === 'TEXTAREA' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); var b = EOT.$('#fl-check', p.body); if (b) b.click(); } };
    p.body.onclick = function (e) {
      var b = e.target.closest('button'); if (!b || p.over) return;
      if (b.id === 'fl-reveal' && !g.res) { g.vals = EOT.fillRead(p.body, blanks.length); g.oral = true; g.note = ''; g.render(); var r = EOT.$('#fl-right', p.body); if (r) r.focus(); }
      else if ((b.id === 'fl-right' || b.id === 'fl-wrong') && g.oral && !g.res) { g.vals = []; settle(blanks.map(function () { return b.id === 'fl-right' ? 'ok' : 'no'; })); }
      else if (b.id === 'fl-next') { p.nextTurn(); g.i++; g.res = null; g.vals = []; g.nearUsed = false; g.oral = false; g.note = ''; if (g.i >= g.qs.length) p.finish(); else { g.render(); var f = EOT.$('.gap-in', p.body); if (f) f.focus(); } }
    };
  };

  /* ═════════ 7. Vòng quay chọn đội, chọn số ═════════ */
  function Wheel(root) {
    this.root = root; this.mode = 'teams'; this.n = 4; this.max = 40; this.custom = ''; this.drop = false;
    this.angle = 0; this.spinning = false; this.result = ''; this.entries = []; this.rebuild(); this.render();
  }
  Wheel.prototype.rebuild = function () {
    var e = [], i;
    if (this.mode === 'teams') for (i = 0; i < this.n; i++) e.push('Đội ' + LETTERS[i]);
    else if (this.mode === 'numbers') for (i = 1; i <= this.max; i++) e.push(String(i));
    else e = this.custom.split('\n').map(function (s) { return s.trim().slice(0, 40); }).filter(Boolean).slice(0, 60);
    this.entries = e; this.result = '';
  };
  Wheel.prototype.render = function () {
    var w = this, modes = [['teams', 'Chọn đội'], ['numbers', 'Chọn số thứ tự'], ['custom', 'Danh sách riêng']];
    this.root.innerHTML = '<section class="wrap wheel-page">' +
      '<div class="wheel-side"><p class="eyebrow">Công cụ lớp học</p><h1>Vòng quay</h1>' +
        '<p class="lead">Quay để chọn đội đi trước, hoặc chọn một số thứ tự trong lớp.</p>' +
        '<div class="field"><span class="label" id="lb-wmode">Quay để</span><div class="seg" role="group" aria-labelledby="lb-wmode">' + modes.map(function (m) { return '<button type="button" class="seg-b' + (w.mode === m[0] ? ' on' : '') + '" data-mode="' + m[0] + '" aria-pressed="' + (w.mode === m[0]) + '">' + m[1] + '</button>'; }).join('') + '</div></div>' +
        (this.mode === 'teams' ? '<div class="field"><span class="label" id="lb-wn">Số đội</span><div class="seg" role="group" aria-labelledby="lb-wn">' + [2, 3, 4, 5, 6].map(function (n) { return '<button type="button" class="seg-b' + (w.n === n ? ' on' : '') + '" data-n="' + n + '" aria-pressed="' + (w.n === n) + '">' + n + '</button>'; }).join('') + '</div></div>' : '') +
        (this.mode === 'numbers' ? '<div class="field"><label class="label" for="wheel-max">Sĩ số lớp (2 đến 60)</label><input type="number" id="wheel-max" class="input input-sm" min="2" max="60" value="' + this.max + '"></div>' : '') +
        (this.mode === 'custom' ? '<div class="field"><label class="label" for="wheel-list">Mỗi dòng một mục (tối đa 60)</label><textarea id="wheel-list" class="input" rows="6" placeholder="Tổ 1&#10;Tổ 2&#10;Tổ 3">' + esc(this.custom) + '</textarea><p class="muted small">Danh sách này chỉ nằm trong trang đang mở. Trang không lưu và không gửi đi đâu.</p></div>' : '') +
        '<label class="check"><input type="checkbox" id="wheel-drop"' + (this.drop ? ' checked' : '') + '><span>Bỏ mục vừa trúng khỏi vòng quay</span></label>' +
        '<div class="row"><button type="button" class="btn btn-primary btn-lg" id="wheel-spin"' + (this.entries.length < 2 ? ' disabled' : '') + '>Quay</button><button type="button" class="btn btn-quiet" id="wheel-reset">Đặt lại</button></div>' +
        '<p class="wheel-result" id="wheel-result" aria-live="polite">' + (this.result ? esc(this.result) : '') + '</p>' +
        '<p class="muted small" id="wheel-need"' + (this.entries.length < 2 ? '' : ' hidden') + '>Cần ít nhất hai mục để quay.</p>' +
      '</div>' +
      '<div class="wheel-box"><div class="wheel-pin" aria-hidden="true"></div><canvas id="wheel-canvas" width="720" height="720" role="img" aria-label="Vòng quay có ' + this.entries.length + ' mục"></canvas></div>' +
    '</section>';
    this.canvas = EOT.$('#wheel-canvas', this.root); this.draw();
    this.root.onclick = function (e) {
      var b = e.target.closest('button'); if (!b || w.spinning) return;
      if (b.dataset.mode) { w.mode = b.dataset.mode; w.rebuild(); w.render(); }
      else if (b.dataset.n) { w.n = +b.dataset.n; w.rebuild(); w.render(); }
      else if (b.id === 'wheel-spin') { w.spin(); }
      else if (b.id === 'wheel-reset') { w.rebuild(); w.angle = 0; w.render(); }
    };
    this.root.oninput = function (e) {
      if (w.spinning) return;
      if (e.target.id === 'wheel-max') { w.max = Math.min(60, Math.max(2, parseInt(e.target.value, 10) || 2)); w.rebuild(); w.refresh(); }
      else if (e.target.id === 'wheel-list') { w.custom = e.target.value; w.rebuild(); w.refresh(); }
    };
    this.root.onchange = function (e) { if (e.target.id === 'wheel-drop') w.drop = e.target.checked; };
  };
  /* cập nhật vòng quay mà không dựng lại cả trang, để ô đang gõ không mất con trỏ */
  Wheel.prototype.refresh = function () {
    this.angle = 0; this.draw();
    var n = this.entries.length, spin = EOT.$('#wheel-spin', this.root), need = EOT.$('#wheel-need', this.root), out = EOT.$('#wheel-result', this.root);
    if (spin) spin.disabled = n < 2; if (need) need.hidden = n >= 2; if (out) out.textContent = '';
    if (this.canvas) this.canvas.setAttribute('aria-label', 'Vòng quay có ' + n + ' mục');
  };
  Wheel.prototype.draw = function () {
    var c = this.canvas; if (!c || !c.getContext) return;
    var ctx = c.getContext('2d'), n = this.entries.length, R = c.width / 2, r = R - 14, i;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.save(); ctx.translate(R, R); ctx.rotate(this.angle);
    if (!n) { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = '#FFF7F2'; ctx.fill(); }
    var arc = n ? Math.PI * 2 / n : 0, fills = ['#FFFFFF', '#FFF7F2', '#F6E3E0'];
    for (i = 0; i < n; i++) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, i * arc, (i + 1) * arc); ctx.closePath();
      ctx.fillStyle = (n % 2 === 1 && i === n - 1) ? fills[2] : fills[i % 2]; ctx.fill();
      ctx.strokeStyle = '#BA3638'; ctx.lineWidth = n > 30 ? 1 : 2; ctx.stroke();
    }
    ctx.fillStyle = '#1F2937'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    var fs = n <= 8 ? 40 : (n <= 16 ? 30 : (n <= 30 ? 22 : 15));
    ctx.font = '700 ' + fs + 'px "Be Vietnam Pro", Arial, sans-serif';
    for (i = 0; i < n; i++) {
      ctx.save(); ctx.rotate(i * arc + arc / 2);
      var label = this.entries[i]; if (label.length > 16) label = label.slice(0, 15) + '…';
      ctx.fillText(label, r - 22, 0); ctx.restore();
    }
    ctx.restore();
    ctx.beginPath(); ctx.arc(R, R, r, 0, Math.PI * 2); ctx.strokeStyle = '#BA3638'; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(R, R, 34, 0, Math.PI * 2); ctx.fillStyle = '#BA3638'; ctx.fill();
  };
  Wheel.prototype.spin = function () {
    var w = this, n = this.entries.length; if (n < 2 || this.spinning) return;
    var pick = Math.floor(Math.random() * n), arc = Math.PI * 2 / n;
    /* kim ở đỉnh (−90°): mục pick dừng dưới kim khi angle = −90° − (pick + ½)·arc */
    var target = -Math.PI / 2 - (pick + 0.5) * arc, turns = Math.PI * 2 * 5;
    var from = this.angle % (Math.PI * 2), to = target - turns; while (to > from - turns) to -= Math.PI * 2;
    var done = function () {
      w.angle = target; w.spinning = false; w.result = w.entries[pick]; w.draw();
      var out = EOT.$('#wheel-result', w.root); if (out) out.textContent = w.result;
      EOT.track('wheel_spin', { n: n });
      if (w.drop && n > 2) { w.entries.splice(pick, 1); setTimeout(function () { if (!w.spinning) { var keep = w.result; w.angle = 0; w.render(); w.result = keep; var o2 = EOT.$('#wheel-result', w.root); if (o2) o2.textContent = keep; } }, 1400); }
    };
    this.result = ''; var outEl = EOT.$('#wheel-result', this.root); if (outEl) outEl.textContent = '';
    if (REDUCED) { done(); return; }
    this.spinning = true; var t0 = null, dur = 4200;
    function step(ts) {
      if (!document.body.contains(w.canvas)) { w.spinning = false; return; }
      if (t0 === null) t0 = ts; var k = Math.min(1, (ts - t0) / dur), ease = 1 - Math.pow(1 - k, 4);
      w.angle = from + (to - from) * ease; w.draw();
      if (k < 1) requestAnimationFrame(step); else done();
    }
    requestAnimationFrame(step);
  };

  EOT.Play = Play; EOT.Wheel = Wheel; EOT.LETTERS = LETTERS;
})();
