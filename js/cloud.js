/* Engonow Teach · kho bộ đề chung của giáo viên (Supabase)
   Quyết định của CEO 23/12/2026 (Q17–Q20): giáo viên đăng nhập bằng Google, admin duyệt danh sách email;
   chủ bộ đề sửa và xoá, giáo viên khác dùng và chép về, admin xoá được mọi bộ, thùng rác 30 ngày.
   Quyền do máy chủ quyết định (luật phân quyền theo dòng trong supabase/migrations); mã ở đây chỉ vẽ giao diện.
   Học sinh không đăng nhập. Thư viện đăng nhập chỉ được tải khi giáo viên bấm Đăng nhập hoặc đã đăng nhập từ trước. */
(function () {
  'use strict';
  var EOT = window.EOT, esc = EOT.esc, LIB = 'js/vendor/supabase-2.120.0.js', SKEY = 'eot.teach.auth', BACK = 'eot.cloud.back';
  /* cờ `cloud`: bật cho mọi người bằng `flags: { cloud: true }` trong js/config.js; bật riêng một máy bằng ?flag=cloud (tắt: ?flag=off) */
  function flagOn(n) {
    var cfg = !!(((EOT.CONFIG || {}).flags || {})[n]);
    try { var m = /[?&]flag=([a-z,]+)/.exec(location.search); if (m && m[1] === 'off') localStorage.removeItem('eot.flag.' + n); else if (m && m[1].split(',').indexOf(n) >= 0) localStorage.setItem('eot.flag.' + n, '1'); return cfg || localStorage.getItem('eot.flag.' + n) === '1'; } catch (e) { return cfg; }
  }
  var relay = (EOT.CONFIG || {}).relay, on = !!(relay && relay.type === 'supabase' && relay.url && relay.key) && flagOn('cloud');
  var st = { phase: on ? 'out' : 'off', user: null, role: '', sets: [], tab: 'live', busy: '', armed: '', pick: '', focus: '' }, clientP = null, box = null, hooks = {};

  function loadLib() {
    return new Promise(function (ok, no) {
      if (window.supabase && window.supabase.createClient) return ok();
      var s = document.createElement('script'); s.src = LIB; s.onload = function () { ok(); }; s.onerror = function () { no(new Error('network')); }; document.head.appendChild(s);
    });
  }
  function client() {
    if (!clientP) clientP = loadLib().then(function () {
      /* PKCE: mã trả về nằm ở ?code=, không đụng tới phần # mà trang dùng để chuyển màn */
      return window.supabase.createClient(relay.url, relay.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: SKEY } });
    });
    return clientP;
  }
  function say(msg, kind) { var t = hooks.toast || EOT.toast; if (t) t(msg, kind || 'ok'); }
  function friendly(e) {
    var m = String((e && e.message) || e || '');
    if (/row-level security|permission denied|42501/i.test(m)) return 'Tài khoản này không có quyền làm việc đó.';
    if (/failed to fetch|networkerror|network/i.test(m)) return 'Không nối được máy chủ. Thầy cô kiểm tra mạng rồi thử lại.';
    return 'Chưa làm được: ' + (m || 'lỗi không rõ') + '.';
  }
  function fail(e) { st.busy = ''; paint(); say(friendly(e), 'no'); }
  function q(p) { return Promise.resolve(p).then(function (r) { if (r && r.error) throw r.error; return r ? r.data : null; }); }

  function load() {
    return client().then(function (c) { return q(c.from('sets').select('id,title,subject,grade,game,owner,owner_email,updated_at,deleted_at').order('updated_at', { ascending: false }).limit(300)); })
      .then(function (rows) { st.sets = rows || []; st.busy = ''; paint(); });
  }
  function refresh() {
    return client().then(function (c) {
      return c.auth.getSession().then(function (r) {
        var u = r && r.data && r.data.session && r.data.session.user;
        st.user = u ? { id: u.id, email: String(u.email || '').toLowerCase() } : null;
        if (!st.user) { st.phase = 'out'; st.role = ''; st.sets = []; paint(); return null; }
        return q(c.from('teachers').select('email,role').eq('email', st.user.email).maybeSingle()).then(function (row) {
          st.role = row ? row.role : ''; st.phase = row ? 'in' : 'guest';
          if (!row) { st.sets = []; paint(); return null; }
          return load();
        });
      });
    });
  }
  function init() {
    if (!on) return;
    var ret = /[?&](code|error|error_description)=/.test(location.search), has = false, errd = /[?&]error_description=([^&]+)/.exec(location.search);
    try { has = !!localStorage.getItem(SKEY); } catch (e) { has = false; }
    if (!ret && !has) return;
    st.phase = 'wait';
    client().then(function (c) { return c.auth.getSession(); }).then(function () {
      if (ret) {
        var back = ''; try { back = sessionStorage.getItem(BACK) || ''; sessionStorage.removeItem(BACK); } catch (e) { back = ''; }
        history.replaceState(null, '', location.pathname + (back || '#mysets')); window.dispatchEvent(new Event('hashchange'));
      }
      if (errd) say('Đăng nhập chưa xong: ' + decodeURIComponent(errd[1].replace(/\+/g, ' ')), 'no');
      return refresh();
    }).catch(function (e) { st.phase = 'out'; paint(); say(friendly(e), 'no'); });
  }
  function signIn() {
    st.busy = 'in'; paint(); try { sessionStorage.setItem(BACK, '#mysets'); } catch (e) { /* không lưu được thì quay về trang đầu */ }
    client().then(function (c) { return c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.href.split(/[?#]/)[0], queryParams: { prompt: 'select_account' } } }); })
      .then(function (r) { if (r && r.error) throw r.error; st.busy = ''; paint(); }).catch(fail);
  }
  function signOut() {
    client().then(function (c) { return c.auth.signOut(); }).then(function () { st.user = null; st.role = ''; st.sets = []; st.phase = 'out'; st.focus = '#cloud-in'; paint(); say('Đã đăng xuất.'); }).catch(fail);
  }

  /* bộ đề trên máy → dòng trên kho: giữ nguyên bộ đề trong cột data; chủ bộ đề do máy chủ ghi, trang không gửi */
  function upload(localId) {
    var s = EOT.Mine.get(localId); if (!s || !st.user) return;
    var body = {}; Object.keys(s).forEach(function (k) { if (['id', 'saved', 'cloudId', 'cloudOwner', 'source'].indexOf(k) < 0) body[k] = s[k]; });
    if (JSON.stringify(body).length > 180000) { say('Bộ đề này lớn quá nên chưa đưa lên kho chung được.', 'no'); return; }
    var mineRow = !!s.cloudId && s.cloudOwner === st.user.id && st.sets.some(function (r) { return r.id === s.cloudId && !r.deleted_at; });
    var row = { title: String(s.title || '').slice(0, 120), subject: String(s.subject || 'en').slice(0, 20), grade: parseInt(s.grade, 10) || null, strand: s.strand ? String(s.strand).slice(0, 60) : null, game: s.game, data: body };
    st.busy = 'up'; paint();
    client().then(function (c) { return q(mineRow ? c.from('sets').update(row).eq('id', s.cloudId).select('id') : c.from('sets').insert(row).select('id')); }).then(function (rows) {
      var id = rows && rows[0] && rows[0].id; if (!id) throw new Error('row-level security');
      s.cloudId = id; s.cloudOwner = st.user.id; EOT.Mine.save(s); st.pick = s.id; st.focus = '#cloud-up';
      say(mineRow ? 'Đã cập nhật bộ đề trên kho chung.' : 'Đã đưa bộ đề lên kho chung.'); return load();
    }).catch(fail);
  }
  function copyDown(id) {
    st.busy = id; paint();
    client().then(function (c) { return q(c.from('sets').select('id,owner,data').eq('id', id).maybeSingle()); }).then(function (row) {
      if (!row) throw new Error('không còn thấy bộ đề này trên kho');
      var s = EOT.cleanSet(row.data || {}); s.id = EOT.uid(); s.cloudId = row.id; s.cloudOwner = row.owner; EOT.Mine.save(s);
      st.busy = ''; say('Đã chép về máy. Bộ đề nằm trong danh sách phía trên.'); if (hooks.localChanged) hooks.localChanged(); else paint();
    }).catch(fail);
  }
  function patch(id, body, okMsg) {
    st.busy = id; paint();
    client().then(function (c) { return q(c.from('sets').update(body).eq('id', id).select('id')); })
      .then(function (rows) { if (!rows || !rows.length) throw new Error('row-level security'); st.focus = '[data-cloud-tab="' + st.tab + '"]'; say(okMsg); return load(); }).catch(fail);
  }
  function purge(id) {
    st.busy = id; paint();
    client().then(function (c) { return q(c.from('sets').delete().eq('id', id).select('id')); })
      .then(function (rows) { if (!rows || !rows.length) throw new Error('row-level security'); st.armed = ''; st.focus = '[data-cloud-tab="bin"]'; say('Đã xoá hẳn bộ đề.'); return load(); }).catch(fail);
  }

  function when(t) { var d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString('vi-VN'); }
  function btn(cls, attr, id, label, title) { return '<button type="button" class="btn ' + cls + ' btn-sm" ' + attr + '="' + esc(id) + '" aria-label="' + esc(label + ': ' + title) + '"' + (st.busy ? ' disabled' : '') + '>' + esc(label) + '</button>'; }
  function html() {
    var h = '<h2 id="cloud-h">Kho chung của giáo viên Engonow</h2>';
    if (st.phase === 'off') return h + '<p class="muted">Kho chung chưa bật trên bản này.</p>';
    if (st.phase === 'wait') return h + '<p class="muted" role="status">Đang kiểm tra đăng nhập…</p>';
    if (st.phase === 'out') return h + '<p class="muted">Bộ đề đưa lên kho chung thì giáo viên Engonow nào cũng dùng và chép về được. Chỉ người đưa lên và admin mới sửa hoặc xoá được. Kho dành cho giáo viên có tên trong danh sách của Engonow; học sinh không cần đăng nhập.</p>' +
      '<div class="row"><button type="button" class="btn btn-primary" id="cloud-in"' + (st.busy ? ' disabled' : '') + '>Đăng nhập bằng Google</button></div>';
    var acct = '<p class="cloud-acct"><span>' + esc(st.user.email) + (st.role ? ' · ' + (st.role === 'admin' ? 'admin' : 'giáo viên') : '') + '</span><button type="button" class="btn btn-quiet btn-sm" id="cloud-out">Đăng xuất</button></p>';
    if (st.phase === 'guest') return h + acct + '<p class="draft-note" id="cloud-guest">Tài khoản này chưa có trong danh sách giáo viên của Engonow, hoặc phiên này không đăng nhập bằng Google. Thầy cô nhờ admin thêm email này, rồi đăng nhập lại.</p>';
    var live = st.sets.filter(function (r) { return !r.deleted_at; }), bin = st.sets.filter(function (r) { return r.deleted_at; }), rows = st.tab === 'bin' ? bin : live, admin = st.role === 'admin', mine = EOT.Mine.all();
    if (mine.length && !mine.some(function (s) { return s.id === st.pick; })) st.pick = mine[0].id;
    h += acct + (mine.length
      ? '<div class="cloud-up"><label class="label" for="cloud-pick">Đưa một bộ đề trên máy này lên kho chung</label><div class="row"><select class="input" id="cloud-pick">' + mine.map(function (s) { return '<option value="' + esc(s.id) + '"' + (s.id === st.pick ? ' selected' : '') + '>' + esc(EOT.plain(s.title)) + '</option>'; }).join('') + '</select>' +
        '<button type="button" class="btn btn-primary" id="cloud-up"' + (st.busy ? ' disabled' : '') + '>Đưa lên</button></div><p class="muted small">Bộ nào thầy cô đã đưa lên rồi thì bấm lần nữa là cập nhật bản trên kho.</p></div>'
      : '<p class="muted small">Máy này chưa có bộ đề nào để đưa lên. Thầy cô soạn một bộ, hoặc chép một bộ từ kho về.</p>');
    h += '<div class="seg seg-sm" role="group" aria-label="Xem kho chung">' + [['live', 'Đang dùng (' + live.length + ')'], ['bin', 'Thùng rác (' + bin.length + ')']].map(function (t) { return '<button type="button" class="seg-b' + (st.tab === t[0] ? ' on' : '') + '" data-cloud-tab="' + t[0] + '" aria-pressed="' + (st.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>';
    h += rows.length ? '<ul class="cloud-list">' + rows.map(function (r) {
      var own = r.owner === st.user.id, can = own || admin, title = EOT.plain(r.title), g = EOT.GAMES[r.game];
      return '<li class="cloud-row"><div class="cloud-main"><strong>' + esc(title) + '</strong><span class="muted small">' + esc(g ? g.vi : r.game) + ' · ' + (own ? 'của tôi' : esc(r.owner_email)) + ' · ' + esc(when(r.updated_at)) + '</span></div><div class="cloud-acts">' +
        (st.tab === 'live' ? btn('btn-line', 'data-cloud-copy', r.id, 'Chép về máy', title) + (can ? btn('btn-quiet', 'data-cloud-trash', r.id, 'Đưa vào thùng rác', title) : '')
          : (can ? btn('btn-line', 'data-cloud-restore', r.id, 'Khôi phục', title) : '') + (admin ? btn('btn-quiet', 'data-cloud-purge', r.id, st.armed === r.id ? 'Bấm lần nữa để xoá hẳn' : 'Xoá hẳn', title) : '')) + '</div></li>';
    }).join('') + '</ul>' : '<p class="empty">' + (st.tab === 'bin' ? 'Thùng rác trống. Bộ đề nằm ở đây 30 ngày rồi tự xoá hẳn.' : 'Kho chung chưa có bộ đề nào.') + '</p>';
    return h;
  }
  function paint() {
    if (!box || !document.body.contains(box)) return;
    box.innerHTML = html();
    if (st.focus) { var f = box.querySelector(st.focus); st.focus = ''; if (f) { try { f.focus({ preventScroll: true }); } catch (e) { f.focus(); } } }
  }
  function click(e) {
    var b = e.target.closest('button'); if (!b || b.disabled) return; var d = b.dataset;
    if (b.id === 'cloud-in') signIn();
    else if (b.id === 'cloud-out') signOut();
    else if (b.id === 'cloud-up') { var p = box.querySelector('#cloud-pick'); if (p && p.value) upload(p.value); }
    else if (d.cloudTab) { st.tab = d.cloudTab; st.armed = ''; st.focus = '[data-cloud-tab="' + st.tab + '"]'; paint(); }
    else if (d.cloudCopy) copyDown(d.cloudCopy);
    else if (d.cloudTrash) patch(d.cloudTrash, { deleted_at: new Date().toISOString() }, 'Đã đưa vào thùng rác. Bộ đề nằm đó 30 ngày, khôi phục được.');
    else if (d.cloudRestore) patch(d.cloudRestore, { deleted_at: null }, 'Đã khôi phục bộ đề.');
    else if (d.cloudPurge) { if (st.armed === d.cloudPurge) purge(d.cloudPurge); else { st.armed = d.cloudPurge; st.focus = '[data-cloud-purge="' + d.cloudPurge + '"]'; paint(); } }
  }
  EOT.Cloud = {
    mount: function (el, h) {
      box = el; hooks = h || {}; if (!box) return;
      if (st.phase === 'off') { box.hidden = true; return; }
      box.onclick = click; box.onchange = function (e) { if (e.target && e.target.id === 'cloud-pick') st.pick = e.target.value; };
      paint(); if (st.phase === 'in') load().catch(fail);
    },
    state: function () { return { phase: st.phase, role: st.role, email: st.user ? st.user.email : '' }; }
  };
  init();
})();
