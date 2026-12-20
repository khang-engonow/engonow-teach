/* Shared input and scaffolding for both teaching surfaces. */
(function (E) {
  'use strict';
  E.asset = function(path){ return (window.EOT_INLINE_ASSETS||{})[path] || path; };
  E.cardSwipe = function (root, target, step) {
    var start;
    function down(e) {
      start = e.target.closest(target) && e.touches.length === 1 ? e.touches[0] : null;
    }
    function up(e) {
      var a=start, b=e.changedTouches[0]; start=null;
      if (!a || !b || b.identifier !== a.identifier || e.touches.length) return;
      var dx=b.clientX-a.clientX, dy=b.clientY-a.clientY;
      if (Math.abs(dx)>=48 && Math.abs(dx)>Math.abs(dy)*1.4) step(dx<0?1:-1);
    }
    function cancel(){ start=null; }
    var handlers={touchstart:down,touchend:up,touchcancel:cancel};
    Object.keys(handlers).forEach(function (k) {root.addEventListener(k,handlers[k],{passive:true});});
    return function () {
      Object.keys(handlers).forEach(function (k) {root.removeEventListener(k,handlers[k]);});
    };
  };
  E.cue = function (q) {
    var t = q.q || '';
    if (/\bevery day\b/i.test(t) && /\bshe\b/i.test(t)) return 'Chú ý “She” và “every day”. Chủ ngữ này cần dạng động từ nào ở hiện tại đơn?';
    if (/\byet\b/i.test(t) && q.fill) return 'Tìm trợ động từ theo chủ ngữ, rồi kiểm tra dạng phân từ của động từ chính.';
    if (q.hint) return q.hint;
    return q.fill ? 'Đọc cả câu và kiểm tra từng chỗ trống trước khi trả lời.' : 'Tìm chi tiết quyết định trong đề. Em có thể loại phương án nào trước?';
  };
})(window.EOT);
