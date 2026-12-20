/* Engonow Teach — NOVA, cáo dẫn đường của Engonow, vẽ bằng vector để chuyển động được.
   Theo mô tả của Engonow: lông đỏ cam, điểm nhấn xanh chuyển sắc, đuôi cong lên thành mũi tên phát sáng,
   tai nghe có kính che một mắt, giáp ngực hình chữ V. Bốn tư thế: idle, wave, cheer, think. */
(function () {
  'use strict';
  var EOT = window.EOT, seq = 0;
  var INK = '#1F2937', DARK = '#5B2317', CREAM = '#FFF1E6', NAVY = '#1E2A4A';
  /* NOVA chính thức: sáu tư thế 3D dựng trong Canva của Engonow từ thiết kế NOVA gốc (assets/nova).
     Hàm novaSvg bên dưới là bản vẽ tay cũ, giữ lại để dùng khi cần hình véc-tơ. */
  var POSES = { wave: 1, cheer: 1, think: 1, win: 1, run: 1, point: 1 };
  function nova(pose, label) {
    pose = POSES[pose] ? pose : 'wave';
    return '<img class="nova nova-img" src="' + EOT.asset('assets/nova/' + pose + '.webp') + '" width="320" height="320" decoding="async" alt="' + (label ? EOT.esc(label) : '') + '"' + (label ? '' : ' aria-hidden="true"') + '>';
  }
  try { ['cheer', 'think', 'wave', 'win'].forEach(function (p) { var im = new Image(); im.src = EOT.asset('assets/nova/' + p + '.webp'); }); } catch (e) { /* tải trước không được thì hình vẫn tải khi cần */ }
  function novaSvg(pose, label) {
    pose = pose || 'idle'; var id = 'nv' + (++seq), fur = 'url(#' + id + 'f)', blue = 'url(#' + id + 'b)';
    var o = ' stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"';
    var mouth = pose === 'cheer'
      ? '<path d="M88 118 Q100 136 112 118 Z" fill="#7A1F20"' + o + '/><path d="M94 125 Q100 131 106 125" fill="#FF8A8A"/>'
      : (pose === 'think' ? '<path d="M92 123 Q100 120 108 124" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>'
        : '<path d="M89 119 Q100 131 111 119" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>');
    var eyeL = pose === 'cheer'
      ? '<path d="M66 94 Q76 82 86 94" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>'
      : '<g class="nv-eye"><ellipse cx="76" cy="92" rx="8.5" ry="11.5" fill="' + INK + '"/><circle cx="' + (pose === 'think' ? 78 : 79) + '" cy="' + (pose === 'think' ? 85 : 87) + '" r="3.4" fill="#fff"/></g>';
    var eyeR = pose === 'cheer'
      ? '<path d="M116 94 Q126 82 136 94" fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/>'
      : '<g class="nv-eye"><ellipse cx="126" cy="92" rx="8.5" ry="11.5" fill="' + INK + '"/><circle cx="' + (pose === 'think' ? 128 : 129) + '" cy="' + (pose === 'think' ? 85 : 87) + '" r="3.4" fill="#fff"/></g>';
    var sparks = pose === 'cheer'
      ? '<g class="nv-sparks" fill="#C9A24B" stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"><path d="M12 40 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z"/><path d="M176 18 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z"/><path d="M22 150 l3 6 6 3 -6 3 -3 6 -3 -6 -6 -3 6 -3z"/></g>'
      : (pose === 'think' ? '<g class="nv-sparks"><circle cx="14" cy="34" r="15" fill="#fff"' + o + '/><text x="14" y="42" text-anchor="middle" font-family="Lora, Georgia, serif" font-weight="700" font-size="22" fill="#BA3638">?</text><circle cx="34" cy="56" r="4.5" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/></g>' : '');
    return '<svg class="nova nova-' + pose + '" viewBox="-12 0 244 220" role="img" aria-label="' + (label || 'NOVA, linh vật của Engonow') + '">' +
      '<defs><linearGradient id="' + id + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7F4A"/><stop offset="1" stop-color="#E4472A"/></linearGradient>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#67DBF7"/><stop offset="1" stop-color="#2D6FE0"/></linearGradient></defs>' +
      '<ellipse class="nv-shadow" cx="100" cy="209" rx="48" ry="7" fill="' + INK + '" opacity=".13"/>' +
      '<g class="nv-all">' +
        /* đuôi: cong lên, đầu mũi tên xanh */
        '<g class="nv-tail"><path d="M118 186 C178 204 226 164 206 110" fill="none" stroke="' + INK + '" stroke-width="28" stroke-linecap="round"/>' +
          '<path d="M118 186 C178 204 226 164 206 110" fill="none" stroke="' + fur + '" stroke-width="22" stroke-linecap="round"/>' +
          '<path d="M210 130 C210 122 209 116 206 108" fill="none" stroke="' + CREAM + '" stroke-width="22"/>' +
          '<path class="nv-arrow" d="M176 108 L203 56 L230 104 Z" fill="' + blue + '"' + o + '/></g>' +
        /* chân */
        '<ellipse cx="84" cy="201" rx="14" ry="8.5" fill="' + DARK + '"' + o + '/><ellipse cx="116" cy="201" rx="14" ry="8.5" fill="' + DARK + '"' + o + '/>' +
        /* thân, bụng, giáp ngực chữ V */
        '<ellipse cx="100" cy="170" rx="35" ry="33" fill="' + fur + '"' + o + '/>' +
        '<ellipse cx="100" cy="180" rx="20" ry="19" fill="' + CREAM + '"/>' +
        '<path d="M76 148 L100 180 L124 148 L113 146 L100 164 L87 146 Z" fill="' + blue + '"' + o + '/>' +
        /* tay */
        '<g class="nv-arm nv-arm-l"><ellipse cx="66" cy="172" rx="9" ry="17" fill="' + fur + '"' + o + ' transform="rotate(20 66 172)"/><circle cx="60" cy="186" r="7.5" fill="' + DARK + '"' + o + '/></g>' +
        '<g class="nv-arm nv-arm-r"><ellipse cx="134" cy="172" rx="9" ry="17" fill="' + fur + '"' + o + ' transform="rotate(-20 134 172)"/><circle cx="140" cy="186" r="7.5" fill="' + DARK + '"' + o + '/></g>' +
        /* đầu */
        '<g class="nv-head">' +
          '<path d="M54 66 L42 12 L88 44 Z" fill="' + fur + '"' + o + '/><path d="M57 54 L52 28 L74 44 Z" fill="' + DARK + '"/>' +
          '<path d="M146 66 L158 12 L112 44 Z" fill="' + fur + '"' + o + '/><path d="M143 54 L148 28 L126 44 Z" fill="' + DARK + '"/>' +
          '<path d="M100 34 C146 34 166 62 166 92 C166 104 178 110 182 120 C162 134 136 142 100 142 C64 142 38 134 18 120 C22 110 34 104 34 92 C34 62 54 34 100 34 Z" fill="' + fur + '"' + o + '/>' +
          '<path d="M100 98 C118 98 132 106 156 124 C140 134 122 139 100 139 C78 139 60 134 44 124 C68 106 82 98 100 98 Z" fill="' + CREAM + '"/>' +
          '<circle cx="58" cy="112" r="7" fill="#FF9E80" opacity=".55"/><circle cx="142" cy="112" r="7" fill="#FF9E80" opacity=".55"/>' +
          eyeL + eyeR +
          '<ellipse cx="100" cy="111" rx="6.5" ry="4.8" fill="' + INK + '"/>' + mouth +
          /* tai nghe và kính che một mắt */
          '<path d="M40 76 C52 26 148 26 160 76" fill="none" stroke="' + NAVY + '" stroke-width="8" stroke-linecap="round"/>' +
          '<rect x="26" y="68" width="18" height="34" rx="8" fill="' + NAVY + '"/><rect x="156" y="68" width="18" height="34" rx="8" fill="' + NAVY + '"/><circle class="nv-led" cx="165" cy="78" r="3.2" fill="#67DBF7"/>' +
          '<rect class="nv-visor" x="108" y="75" width="50" height="33" rx="11" fill="' + blue + '" fill-opacity=".5" stroke="' + NAVY + '" stroke-width="4"/>' +
          '<path d="M116 83 L128 83" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>' +
        '</g>' + sparks +
      '</g></svg>';
  }

  /* pháo giấy kiểu thẻ dán: viền mực, ba hình, rơi một lần rồi tự dọn */
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function confetti(n) {
    novaFx((n || 46) >= 40 ? 'win' : 'ok', '', true);
    if (REDUCED) return;
    var host = document.fullscreenElement || document.body, box = document.createElement('div'); box.className = 'fx'; box.setAttribute('aria-hidden', 'true');
    var cols = ['#BA3638', '#FFF7F2', '#C9A24B', '#8E2728', '#1F2937', '#F6E3E0'],   /* vàng chỉ dùng cho thành tích; xanh chỉ dành cho NOVA */ i, el, html = '';
    for (i = 0; i < (n || 46); i++) {
      html += '<i class="cf s' + (i % 3) + '" style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + cols[i % cols.length] + ';--dx:' + ((Math.random() - .5) * 220).toFixed(0) + 'px;--rot:' + (Math.random() * 720 - 360).toFixed(0) + 'deg;animation-delay:' + (Math.random() * .35).toFixed(2) + 's;animation-duration:' + (1.5 + Math.random() * 1.1).toFixed(2) + 's"></i>';
    }
    box.innerHTML = html; host.appendChild(box); el = box;
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 3200);
  }
  /* nhãn khen hiện giữa màn hình rồi tự biến mất */
  function sticker(text, kind) {
    novaFx('ok', '', true);
    if (REDUCED) return;
    var host = document.fullscreenElement || document.body, el = document.createElement('div');
    el.className = 'stk' + (kind ? ' ' + kind : ''); el.setAttribute('aria-hidden', 'true'); el.textContent = text;
    el.style.setProperty('--r', (Math.random() * 10 - 5).toFixed(1) + 'deg'); host.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1300);
  }
  /* NOVA phản hồi: nhảy lên khi đúng, ló ra động viên khi sai, vẫy khi bắt đầu, ăn mừng khi về đích.
     Chỉ chạy khi người học vừa làm một việc; không có vòng lặp chờ. */
  var SAY = { ok: ['Chuẩn!', 'Tuyệt!', 'Đỉnh!', 'Yes!', 'Nice!'], no: ['Thử lại nhé', 'Gần đúng rồi', 'Câu sau nhé', 'Bình tĩnh nào'], start: ['Bắt đầu nào!', 'Vào bài thôi!', 'Sẵn sàng chưa?'], win: ['Xuất sắc!', 'Về đích!', 'Quá đỉnh!'] };
  var streak = 0, lastFx = 0, lastKind = '', fxEl = null, fxT = 0;
  function novaFx(kind, text, mute) {
    if (!SAY[kind]) return;
    var now = Date.now();
    if (kind === 'ok') streak++; else if (kind === 'no') streak = 0;
    if (kind !== 'win' && (now - lastFx < 600 || (lastKind === 'win' && now - lastFx < 2600))) return;
    if (kind === 'win' && lastKind === 'win' && now - lastFx < 2600) return;
    lastFx = now; lastKind = kind;
    if (fxEl && fxEl.parentNode) fxEl.parentNode.removeChild(fxEl); clearTimeout(fxT);
    var host = document.fullscreenElement || document.body, el = document.createElement('div');
    var hot = kind === 'ok' && streak >= 3, say = text || (hot ? streak + ' câu liền!' : (mute ? '' : SAY[kind][Math.floor(Math.random() * SAY[kind].length)]));
    var pose = kind === 'no' ? 'think' : (kind === 'start' ? 'wave' : (kind === 'win' ? 'win' : 'cheer')), sp = '', i, n = kind === 'win' ? 10 : (kind === 'ok' ? (hot ? 7 : 4) : 0), ang, dist;
    for (i = 0; i < n; i++) { ang = (-150 + i * (120 / Math.max(1, n - 1))) * Math.PI / 180; dist = (kind === 'win' ? 150 : 74) + Math.random() * 40; sp += '<i class="nvx-sp" style="--x:' + Math.round(Math.cos(ang) * dist) + 'px;--y:' + Math.round(Math.sin(ang) * dist) + 'px;animation-delay:' + (.2 + i * .04).toFixed(2) + 's">✦</i>'; }
    el.className = 'nvx nvx-' + kind + (hot ? ' hot' : '') + (REDUCED ? ' still' : ''); el.setAttribute('aria-hidden', 'true');
    el.innerHTML = (say ? '<span class="nvx-say">' + EOT.esc(say) + '</span>' : '') + '<span class="nvx-body">' + nova(pose) + '</span>' + sp;
    host.appendChild(el); fxEl = el;
    fxT = setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); if (fxEl === el) fxEl = null; }, kind === 'win' ? 2650 : (kind === 'start' ? 1950 : 1400));
  }
  try { document.documentElement.style.setProperty('--nova-head', 'url("' + new URL(EOT.asset('assets/nova/run.webp'), document.baseURI).href + '")'); } catch (e) { /* không có hình thì thanh tiến độ vẫn chạy */ }
  EOT.nova = nova; EOT.confetti = confetti; EOT.sticker = sticker; EOT.novaFx = novaFx; EOT.novaSvg = novaSvg;
})();