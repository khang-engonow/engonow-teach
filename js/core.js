/* Engonow Teach — lõi: tiện ích, lưu trữ trên máy, mã chia sẻ, đọc danh sách dán vào. */
(function () {
  'use strict';
  var EOT = window.EOT = window.EOT || {};
  EOT.CONFIG = Object.assign({ env: 'artifact', mode: 'review', siteUrl: 'https://teach.engonow.com/', joinBase: 'https://teach.engonow.com/', relay: null, logEndpoint: '', leadEndpoint: '' }, window.EOT_CONFIG || {});

  /* ── tiện ích ── */
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  /* Chữ thường + công thức giữa $…$. Mọi thứ ngoài công thức đều được escape. */
  function richText(p) { return esc(p).replace(/\n/g, '<br>').replace(/__([^_\s][^_]*?)__/g, '<u class="ul">$1</u>'); }
  function noCtx(s) { return String(s == null ? '' : s).replace(/^\[\[[\s\S]*?\]\]/, ''); }
  /* [[đoạn văn]] ở đầu chuỗi hiện thành khung đọc; __chữ__ là gạch chân; $…$ là công thức */
  function rich(s) {
    s = String(s == null ? '' : s);
    var pre = '', mm = /^\[\[([\s\S]*?)\]\]/.exec(s);
    if (mm) { pre = '<span class="ctx" tabindex="0">' + richText(mm[1]) + '</span>'; s = s.slice(mm[0].length); }
    return pre + s.split(/(\$[^$]+\$)/g).map(function (p) {
      if (p.length > 2 && p.charAt(0) === '$' && p.charAt(p.length - 1) === '$') {
        var tex = p.slice(1, -1);
        if (window.katex) {
          try { return window.katex.renderToString(tex, { throwOnError: false, strict: 'ignore' }); } catch (e) { /* rơi xuống dạng chữ */ }
        }
        return '<code class="tex">' + esc(tex) + '</code>';
      }
      return richText(p);
    }).join('');
  }
  function plain(s) { return noCtx(s).replace(/\$/g, '').replace(/__([^_\s][^_]*?)__/g, '$1'); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function uid() { return 'm' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ── lưu trên máy (localStorage, có dự phòng trong bộ nhớ) ── */
  var mem = {};
  function sget(k, d) {
    try { var v = window.localStorage.getItem(k); return v == null ? (k in mem ? mem[k] : d) : JSON.parse(v); }
    catch (e) { return k in mem ? mem[k] : d; }
  }
  function sset(k, v) {
    mem[k] = v;
    try { window.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; }
  }

  /* ── nhãn ── */
  var SUBJECTS = { en: 'Tiếng Anh', math: 'Toán', sci: 'Khoa học tự nhiên' };
  var GAMES = {
    quiz: { vi: 'Trắc nghiệm', en: 'Multiple choice', hint: 'Mỗi dòng một câu: câu hỏi, các lựa chọn A, B, C, D, rồi chữ cái của đáp án đúng. Thêm một cột Giải thích ở cuối nếu muốn học sinh đọc sau khi nộp bài.', cols: ['Câu hỏi', 'A', 'B', 'C', 'D', 'Đáp án đúng', 'Giải thích (không bắt buộc)'],
      sample: 'Thủ đô của Việt Nam là thành phố nào?\tHà Nội\tHuế\tĐà Nẵng\tCần Thơ\tA\n$2^3 = ?$\t6\t8\t9\t5\tB\nChất nào là acid?\t$\\ce{NaOH}$\t$\\ce{NaCl}$\t$\\ce{HCl}$\t$\\ce{CaO}$\tC' },
    pairs: { vi: 'Lật thẻ ghép cặp', en: 'Matching pairs', hint: 'Mỗi dòng một thẻ: thuật ngữ, rồi nghĩa. Hai cột sau không bắt buộc: định nghĩa tiếng Anh và câu ví dụ tiếng Anh, hiện ở mặt sau thẻ ghi nhớ.', cols: ['Thuật ngữ', 'Nghĩa', 'Định nghĩa tiếng Anh (không bắt buộc)', 'Ví dụ tiếng Anh (không bắt buộc)'],
      sample: 'recycle\ttái chế\tto process used materials so that they can be used again\tWe recycle paper and glass at school.\nhabitat\tmôi trường sống\tthe natural home of a plant or an animal\tThe forest is the natural habitat of many birds.\necosystem\thệ sinh thái\nwaste\trác thải' },
    board: { vi: 'Bảng câu hỏi theo đội', en: 'Team quiz board', hint: 'Mỗi dòng một câu: chủ đề, điểm, câu hỏi, đáp án.', cols: ['Chủ đề', 'Điểm', 'Câu hỏi', 'Đáp án'],
      sample: 'Căn bậc hai\t100\t$\\sqrt{81} = ?$\t$9$\nCăn bậc hai\t200\tRút gọn $\\sqrt{50}$\t$5\\sqrt{2}$\nTam giác\t100\tTổng ba góc của một tam giác?\t$180^\\circ$\nTam giác\t200\tTam giác có hai góc $50^\\circ$ và $60^\\circ$. Góc còn lại?\t$70^\\circ$' },
    sort: { vi: 'Phân loại vào nhóm', en: 'Sort into groups', hint: 'Mỗi dòng một mục: tên nhóm, rồi mục thuộc nhóm đó.', cols: ['Nhóm', 'Mục'],
      sample: 'Kim loại\tIron (Fe)\nKim loại\tCopper (Cu)\nPhi kim\tOxygen (O)\nPhi kim\tSulfur (S)' },
    order: { vi: 'Sắp xếp thứ tự', en: 'Put in order', hint: 'Mỗi dòng một lượt: câu lệnh, rồi các bước theo đúng thứ tự. Khi chơi, các bước được xáo trộn.', cols: ['Câu lệnh', 'Bước 1', 'Bước 2', 'Bước 3 …'],
      sample: 'Xếp các bước giải $2x + 6 = 10$\t$2x + 6 = 10$\t$2x = 4$\t$x = 2$\nPut the words in order.\tDid\tyou\twatch\tthe film\tyesterday?' }
  };

  /* ── kiểm tra và làm sạch một bộ đề ── */
  var LIM = { title: 120, text: 400, opt: 160, explain: 500, quiz: [3, 40], pairs: [3, 40], cats: [2, 6], perCat: [1, 6], groups: [2, 4], sortItems: [4, 60], rounds: [1, 12], steps: [2, 8] };
  function str(v, max) { v = String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim(); return v.length > max ? v.slice(0, max) : v; }
  function between(n, r, what) { if (n < r[0]) throw new Error(what + ': cần ít nhất ' + r[0] + '.'); if (n > r[1]) throw new Error(what + ': tối đa ' + r[1] + '.'); }
  function cleanData(game, d) {
    d = d || {};
    if (game === 'pairs') {
      var pairs = (Array.isArray(d.pairs) ? d.pairs : []).map(function (p) {
        var row = [str(p && p[0], LIM.text), str(p && p[1], LIM.text), str(p && p[2], LIM.text), str(p && p[3], LIM.text)];
        while (row.length > 2 && !row[row.length - 1]) row.pop();   /* thẻ không có định nghĩa, ví dụ thì vẫn là cặp hai vế như trước */
        return row;
      }).filter(function (p) { return p[0] && p[1]; });
      between(pairs.length, LIM.pairs, 'Số cặp');
      return { pairs: pairs };
    }
    if (game === 'board') {
      var cats = (Array.isArray(d.categories) ? d.categories : []).map(function (c) {
        var qs = (Array.isArray(c && c.questions) ? c.questions : []).map(function (q, i) {
          var pts = parseInt(q && q.points, 10); if (!(pts > 0 && pts <= 10000)) pts = (i + 1) * 100;
          return { points: pts, q: str(q && q.q, LIM.text), a: str(q && q.a, LIM.text) };
        }).filter(function (q) { return q.q && q.a; }).slice(0, LIM.perCat[1]);
        qs.sort(function (a, b) { return a.points - b.points; });
        return { name: str(c && c.name, 60), questions: qs };
      }).filter(function (c) { return c.name && c.questions.length; });
      between(cats.length, LIM.cats, 'Số chủ đề');
      return { categories: cats };
    }
    if (game === 'sort') {
      var groups = (Array.isArray(d.groups) ? d.groups : []).map(function (g) {
        return { name: str(g && g.name, 60), items: (Array.isArray(g && g.items) ? g.items : []).map(function (x) { return str(x, LIM.text); }).filter(Boolean) };
      }).filter(function (g) { return g.name && g.items.length; });
      between(groups.length, LIM.groups, 'Số nhóm');
      between(groups.reduce(function (n, g) { return n + g.items.length; }, 0), LIM.sortItems, 'Số mục');
      return { groups: groups };
    }
    if (game === 'order') {
      var rounds = (Array.isArray(d.rounds) ? d.rounds : []).map(function (r) {
        return { prompt: str(r && r.prompt, LIM.text), steps: (Array.isArray(r && r.steps) ? r.steps : []).map(function (x) { return str(x, LIM.text); }).filter(Boolean).slice(0, LIM.steps[1]) };
      }).filter(function (r) { return r.steps.length >= LIM.steps[0]; });
      between(rounds.length, LIM.rounds, 'Số lượt');
      return { rounds: rounds };
    }
    if (game === 'quiz') {
      var qs = (Array.isArray(d.questions) ? d.questions : []).map(function (q) {
        var raw = Array.isArray(q && q.options) ? q.options : [], ans = parseInt(q && q.answer, 10), opts = [], at = -1;
        raw.slice(0, 4).forEach(function (o, i) { var t = str(o, LIM.opt); if (!t) return; if (i === ans) at = opts.length; opts.push(t); });
        var out = { q: str(q && q.q, /^\[\[/.test(String(q && q.q)) ? 4000 : LIM.text), options: opts, answer: at }, ex = str(q && q.explain, LIM.explain);
        if (ex) out.explain = ex; return out;
      }).filter(function (q) { return q.q && q.options.length >= 2 && q.answer >= 0; });
      between(qs.length, LIM.quiz, 'Số câu trắc nghiệm');
      return { questions: qs };
    }
    throw new Error('Loại trò chơi không hợp lệ.');
  }
  function cleanSet(o) {
    if (!o || typeof o !== 'object') throw new Error('Bộ đề không đọc được.');
    var game = String(o.game || '');
    if (!GAMES[game]) throw new Error('Loại trò chơi không hợp lệ.');
    var title = str(o.title, LIM.title); if (!title) throw new Error('Bộ đề chưa có tên.');
    var subject = SUBJECTS[o.subject] ? o.subject : 'en';
    var grade = parseInt(o.grade, 10); if (!(grade >= 1 && grade <= 12)) grade = 6;
    return { id: str(o.id, 40) || uid(), title: title, subject: subject, grade: grade, strand: str(o.strand, 60), game: game, data: cleanData(game, o.data), source: 'mine' };
  }

  /* ── đọc danh sách dán vào (tab từ Excel/Sheets, hoặc dấu | khi gõ tay) ── */
  function isKey(v) { return typeof v === 'string' && v.length === 1 && 'ABCDabcd1234'.indexOf(v) >= 0; }
  function cells(line) { return (line.indexOf('\t') >= 0 ? line.split('\t') : line.split('|')).map(function (c) { return c.trim(); }); }
  function parseText(game, text) {
    var lines = String(text || '').replace(/\r/g, '').split('\n').map(function (l) { return l.trim() ? l : ''; }).filter(Boolean);
    var skipped = [], d;
    function skip(i, why) { skipped.push('Dòng ' + (i + 1) + ': ' + why); }
    if (game === 'quiz') {
      d = { questions: [] };
      lines.forEach(function (l, i) {
        var c = cells(l); while (c.length && !c[c.length - 1]) c.pop();
        if (c.length < 4) return skip(i, 'cần câu hỏi, ít nhất hai lựa chọn và đáp án đúng');
        /* cột cuối là đáp án; nếu sau đáp án còn một cột chữ thì đó là lời giải thích */
        var explain = '';
        if (c.length >= 5 && !isKey(c[c.length - 1]) && isKey(c[c.length - 2]) && c.slice(1, c.length - 2).indexOf(c[c.length - 1]) < 0) explain = c.pop();
        var key = c[c.length - 1], opts = c.slice(1, c.length - 1).slice(0, 4), ans = 'ABCD'.indexOf(key.toUpperCase());
        if (key.length !== 1 || ans < 0) { ans = '1234'.indexOf(key); if (key.length !== 1) ans = opts.indexOf(key); }
        if (!c[0]) return skip(i, 'thiếu câu hỏi');
        if (ans < 0 || ans >= opts.length || !opts[ans]) return skip(i, 'cột cuối phải là A, B, C hoặc D của một lựa chọn có nội dung');
        d.questions.push({ q: c[0], options: opts, answer: ans, explain: explain });
      });
    } else if (game === 'pairs') {
      d = { pairs: [] };
      lines.forEach(function (l, i) { var c = cells(l); if (c.length >= 2 && c[0] && c[1]) d.pairs.push([c[0], c[1], c[2] || '', c[3] || '']); else skip(i, 'cần ít nhất hai cột: thuật ngữ, nghĩa'); });
    } else if (game === 'board') {
      var map = {}, order = [];
      lines.forEach(function (l, i) {
        var c = cells(l), name, pts, q, a;
        if (c.length >= 4) { name = c[0]; pts = parseInt(c[1], 10); q = c[2]; a = c[3]; }
        else if (c.length === 3) { name = c[0]; pts = 0; q = c[1]; a = c[2]; }
        else return skip(i, 'cần bốn cột: chủ đề, điểm, câu hỏi, đáp án');
        if (!name || !q || !a) return skip(i, 'thiếu chủ đề, câu hỏi hoặc đáp án');
        if (!map[name]) { map[name] = []; order.push(name); }
        map[name].push({ points: pts > 0 ? pts : (map[name].length + 1) * 100, q: q, a: a });
      });
      d = { categories: order.map(function (n) { return { name: n, questions: map[n] }; }) };
    } else if (game === 'sort') {
      var gm = {}, go = [];
      lines.forEach(function (l, i) { var c = cells(l); if (c.length >= 2 && c[0] && c[1]) { if (!gm[c[0]]) { gm[c[0]] = []; go.push(c[0]); } gm[c[0]].push(c[1]); } else skip(i, 'cần hai cột: nhóm, mục'); });
      d = { groups: go.map(function (n) { return { name: n, items: gm[n] }; }) };
    } else if (game === 'order') {
      d = { rounds: [] };
      lines.forEach(function (l, i) { var c = cells(l).filter(Boolean); if (c.length >= 3) d.rounds.push({ prompt: c[0], steps: c.slice(1) }); else skip(i, 'cần câu lệnh và ít nhất hai bước'); });
    } else { return { data: null, error: 'Loại trò chơi không hợp lệ.', skipped: [] }; }
    try { return { data: cleanData(game, d), error: '', skipped: skipped }; }
    catch (e) { return { data: null, error: e.message, skipped: skipped }; }
  }
  function toText(game, d) {
    if (game === 'quiz') return d.questions.map(function (q) { var o = q.options.slice(); while (o.length < 4) o.push(''); return [q.q].concat(o, ['ABCD'.charAt(q.answer)], q.explain ? [q.explain] : []).join('\t'); }).join('\n');
    if (game === 'pairs') return d.pairs.map(function (p) { return p.join('\t'); }).join('\n');
    if (game === 'board') return d.categories.map(function (c) { return c.questions.map(function (q) { return [c.name, q.points, q.q, q.a].join('\t'); }).join('\n'); }).join('\n');
    if (game === 'sort') return d.groups.map(function (g) { return g.items.map(function (x) { return g.name + '\t' + x; }).join('\n'); }).join('\n');
    if (game === 'order') return d.rounds.map(function (r) { return [r.prompt].concat(r.steps).join('\t'); }).join('\n');
    return '';
  }
  function countLabel(set) {
    var d = set.data;
    if (set.game === 'quiz') return d.questions.length + ' câu trắc nghiệm';
    if (set.game === 'pairs') return d.pairs.length + ' cặp';
    if (set.game === 'board') return d.categories.reduce(function (n, c) { return n + c.questions.length; }, 0) + ' câu hỏi';
    if (set.game === 'sort') return d.groups.reduce(function (n, g) { return n + g.items.length; }, 0) + ' mục, ' + d.groups.length + ' nhóm';
    if (set.game === 'order') return d.rounds.length + ' lượt';
    return '';
  }

  /* ── chuyển một bộ đề thành câu trắc nghiệm cho Đấu trường ── */
  function canArena(set) { return !!set && (set.game === 'quiz' || (set.game === 'pairs' && set.data.pairs.length >= 3) || set.game === 'sort'); }
  function toQuiz(set) {
    var out = [], d = set.data;
    if (set.game === 'quiz') d.questions.forEach(function (q) { var o = { q: q.q, options: q.options.slice(), answer: q.answer }; if (q.explain) o.explain = q.explain; out.push(o); });
    else if (set.game === 'pairs') d.pairs.forEach(function (p, i) {
      var others = [], seen = {}; seen[p[1]] = 1;
      shuffle(d.pairs.filter(function (_, k) { return k !== i; })).forEach(function (o) { if (!seen[o[1]] && others.length < 3) { seen[o[1]] = 1; others.push(o[1]); } });
      if (others.length < 1) return;
      var opts = shuffle([p[1]].concat(others)), o = { q: p[0], options: opts, answer: opts.indexOf(p[1]) }, more = [p[2], p[3]].filter(Boolean).join(' · ');
      if (more) o.explain = more; out.push(o);
    });
    else if (set.game === 'sort') d.groups.forEach(function (g, gi) { g.items.forEach(function (x) { out.push({ q: x, options: d.groups.map(function (y) { return y.name; }), answer: gi }); }); });
    return out;
  }

  /* ── chuyển một bộ đề thành thẻ ghi nhớ: mặt trước (f) và mặt sau (b) ── */
  function toCards(set) {
    var out = [], d = set.data;
    if (set.game === 'pairs') d.pairs.forEach(function (p) { out.push({ f: p[0], b: p[1], d: p[2] || '', x: p[3] || '' }); });
    else if (set.game === 'quiz') d.questions.forEach(function (q) { out.push({ f: noCtx(q.q), b: q.options[q.answer], d: '', x: '', n: q.explain || '' }); });
    else if (set.game === 'board') d.categories.forEach(function (c) { c.questions.forEach(function (q) { out.push({ f: q.q, b: q.a }); }); });
    else if (set.game === 'sort') d.groups.forEach(function (g) { g.items.forEach(function (x) { out.push({ f: x, b: g.name }); }); });
    else if (set.game === 'order') d.rounds.forEach(function (r) { out.push({ f: r.prompt, b: r.steps.join(' → ') }); });
    return out;
  }
  /* khoá ngắn, ổn định theo nội dung: dùng để nhớ tiến độ học trên máy */
  function hash(s) { var h = 5381, i; s = String(s); for (i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  /* so đáp án gõ tay: bỏ hoa thường, dấu câu, khoảng trắng thừa; "near" khi chỉ lệch dấu thanh */
  function normAns(s) { return String(s == null ? '' : s).normalize('NFC').toLowerCase().replace(/[.,;:!?"'’()\[\]]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function bare(s) { return normAns(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); }
  function matchAns(typed, key) {
    var a = normAns(typed), b = normAns(key); if (!a) return 'no';
    if (a === b) return 'ok';
    /* đáp án có nhiều cách viết, ngăn bằng dấu / hoặc dấu ; */
    var alts = String(key).split(/\s*[\/;]\s*/).map(normAns).filter(Boolean);
    if (alts.length > 1 && alts.indexOf(a) >= 0) return 'ok';
    if (bare(typed) === bare(key) || alts.map(function (x) { return bare(x); }).indexOf(bare(typed)) >= 0) return 'near';
    return 'no';
  }

  /* ── mã chia sẻ: EOT1.<base64url của JSON> ── */
  function b64e(s) {
    var bytes = new TextEncoder().encode(s), bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64d(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '=';
    var bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }
  function encodeSet(set) {
    return 'EOT1.' + b64e(JSON.stringify({ t: set.title, s: set.subject, g: set.grade, k: set.strand || '', m: set.game, d: set.data }));
  }
  function decodeSet(code) {
    code = String(code || '').trim();
    var at = code.indexOf('EOT1.'); if (at < 0) throw new Error('Đây không phải mã bộ đề của Engonow Teach.');
    code = code.slice(at + 5).replace(/[^A-Za-z0-9_-]/g, '');
    if (!code || code.length > 80000) throw new Error('Mã bộ đề bị thiếu hoặc quá dài.');
    var o; try { o = JSON.parse(b64d(code)); } catch (e) { throw new Error('Mã bộ đề bị lỗi, hãy sao chép lại cho đủ.'); }
    return cleanSet({ title: o.t, subject: o.s, grade: o.g, strand: o.k, game: o.m, data: o.d });
  }

  /* ── bộ đề của tôi ── */
  var KEY = 'eot.sets.v1';
  var Mine = {
    all: function () { var a = sget(KEY, []); return Array.isArray(a) ? a : []; },
    get: function (id) { return Mine.all().filter(function (s) { return s.id === id; })[0] || null; },
    save: function (set) {
      var a = Mine.all().filter(function (s) { return s.id !== set.id; });
      set.saved = Date.now(); a.unshift(set); return sset(KEY, a);
    },
    remove: function (id) { return sset(KEY, Mine.all().filter(function (s) { return s.id !== id; })); }
  };

  /* ── đếm ẩn danh: chỉ tên sự kiện, loại game và số đội; không có tên người, không có nội dung bộ đề ── */
  function track(name, props) {
    var c = sget('eot.count.v1', {}); c[name] = (c[name] || 0) + 1; sset('eot.count.v1', c);
    if (EOT.CONFIG.env !== 'web' || !EOT.CONFIG.logEndpoint || !navigator.sendBeacon) return;
    try { navigator.sendBeacon(EOT.CONFIG.logEndpoint, JSON.stringify({ e: name, p: props || {}, w: Math.floor(Date.now() / 6048e5) })); } catch (e) { /* bỏ qua */ }
  }

  /* ── lưu file: artifact dùng năng lực downloads, web dùng thẻ a[download] ── */
  function saveFile(filename, text) {
    if (EOT.CONFIG.env === 'web') {
      try {
        var url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
        var a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
        return Promise.resolve('saved');
      } catch (e) { return Promise.reject(e); }
    }
    if (!(window.claude && typeof window.claude.use === 'function')) return Promise.reject({ code: 'unavailable' });
    return window.claude.use('downloads').then(function (dl) {
      if (!dl) return Promise.reject({ code: 'unavailable' });
      return dl.save({ filename: filename, data: text }).then(function () { return 'saved'; });
    });
  }
  /* lưu một file bất kỳ (chữ hoặc Blob): web dùng a[download], artifact dùng năng lực downloads */
  function saveBlob(filename, data) {
    if (EOT.CONFIG.env === 'web') {
      try {
        var blob = data instanceof Blob ? data : new Blob([data]);
        var url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000); return Promise.resolve('saved');
      } catch (e) { return Promise.reject(e); }
    }
    if (!(window.claude && typeof window.claude.use === 'function')) return Promise.reject({ code: 'unavailable' });
    return window.claude.use('downloads').then(function (dl) { if (!dl) return Promise.reject({ code: 'unavailable' }); return dl.save({ filename: filename, data: data }).then(function () { return 'saved'; }); });
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return Promise.reject(new Error('no clipboard'));
  }

  EOT.esc = esc; EOT.rich = rich; EOT.plain = plain; EOT.shuffle = shuffle; EOT.uid = uid; EOT.$ = $; EOT.$$ = $$;
  EOT.noCtx = noCtx; EOT.subjLabel = function (set) { return SUBJECTS[set.subject] + ' ' + (set.track && set.track !== 'gdpt' ? '· ' + (set.level || '') : set.grade); }; EOT.sget = sget; EOT.sset = sset; EOT.SUBJECTS = SUBJECTS; EOT.GAMES = GAMES;
  EOT.cleanSet = cleanSet; EOT.parseText = parseText; EOT.toText = toText; EOT.countLabel = countLabel;
  EOT.encodeSet = encodeSet; EOT.decodeSet = decodeSet; EOT.Mine = Mine; EOT.track = track; EOT.saveFile = saveFile; EOT.saveBlob = saveBlob; EOT.copyText = copyText; EOT.canArena = canArena; EOT.toQuiz = toQuiz;
  EOT.toCards = toCards; EOT.hash = hash; EOT.matchAns = matchAns; EOT.normAns = normAns;
})();
