/* Engonow Teach Studio 4 · class controller */
(function () {
  'use strict';

  /* ───────────── UTILITIES ───────────── */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function countWords(s) {
    var t = String(s || '').trim();
    return t ? t.split(/\s+/).length : 0;
  }
  function genPin() {
    var n = Math.floor(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
    return String(n);
  }
  const L=window.StudioLesson, renderRich=EOT.rich;
  const state={
    activeTab:'arena',role:'teacher',pin:genPin(),roomOpen:false,connecting:false,
    currentSet:EOT_LIBRARY.find(s=>s.game==='quiz'),libSubject:'all',libTrack:'all',libQuery:'',
    siteBaseUrl:'',cardIndex:0,cardFlipped:false,teamsEnabled:false,teamCount:3,wallFilter:'all',
    wallPrompts: [
      'Write a short paragraph (120–250 words) explaining whether smartphones should be allowed in high-school classrooms. Give at least one concrete example.',
      'Viết một đoạn văn ngắn (150–250 từ) đề xuất 2 hành động thiết thực giúp giảm rác thải nhựa tại trường học của em.',
      'IELTS Task 2 Body Paragraph (120–200 words): Discuss the main benefit of lifelong learning in a fast-changing job market.',
      'Khoa học tự nhiên: Giải thích ngắn gọn vì sao bảo vệ hệ sinh thái rừng ngập mặn giúp giảm tác động của biến đổi khí hậu.'
    ],
    wallPrompt: 'Write a short paragraph (120–250 words) explaining whether smartphones should be allowed in high-school classrooms. Give at least one concrete example.',
  };
  const TRACKS=window.EOT_TRACKS||[], LIBRARY=window.EOT_LIBRARY;
  const uid=window._EOT_LIVE_CTX.newId;
  let channelKey='',kind='',ticket=0, wallTimer,bubbleTimer;
  let lastTurn='', lastQuestion='', lastAnswer='', draftMap=new Map(), voted=new Set(), myPosts=new Map();
  let current,firstRun,exercise,spot,recall,known;
  let attempts=[];
  const room=TeachingRoom({
    save:()=>({lastTurn,lastAnswer,attempts,voted:[...voted],mine:[...myPosts.keys()]}),
    restore:p=>{
      if(!Array.isArray(p.voted)||!Array.isArray(p.mine)||!Array.isArray(p.attempts))return;
      voted=new Set(p.voted);myPosts=new Map(p.mine.map(id=>[id,true]));
      lastTurn=p.lastTurn;lastAnswer=p.lastAnswer;attempts=p.attempts;
    },
    ready:function(type,key) {
      state.expand=type==='relay'&&state.role==='teacher';
      state.connecting=false; state.roomOpen=true;kind=type;channelKey=key;
      updateRoomUI();
      if(state.role==='student' && !state.remote) $('#student-live-area').textContent='Đã kết nối. Đang chờ giáo viên mở hoạt động…';
      else if(state.role==='teacher') renderArena();
    },
    arena:publicArena,prompt:()=>state.wallPrompt,visible:published,accept:acceptCommand,
    attendance:function(id,on){
      if(!state.participants[id]) state.participants[id]={team:Object.keys(state.participants).length};
      state.participants[id].on=on;
      paintProgress();
    },
    visibleChanged:function(items){
      state.passages=items;
      if(state.remote)paintWall(true);
    },
    receive:function(msg){state.remote=msg.arena;state.wallPrompt=msg.prompt;renderStudentView();},
    ended:function(message){disconnect();toast(message);},
    waiting:function(){toast('Đang chờ kết nối lại. Vui lòng giữ trang này mở.');}
  });
  /* ───────────── TOAST & NOVA ───────────── */
  var toastTimer = null;
  function toast(msg) {
    var el = $('#studio-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 2600);
  }

  const UI=EOT.NovaUI;
  function novaStage(){
    const tab=state.activeTab, phase=state.phase;
    const dock=$('.nova-dock');
    const anchor=tab==='arena'?$('#panel-arena'):$('#panel-'+tab+' .stage-bar');
    if(dock.parentElement!==anchor)anchor.prepend(dock);
    document.body.dataset.activity=tab;
    document.body.dataset.phase=phase;
    const goal=state.questionStats.at(-1)?.pct>=70;
    const mood=tab==='library'?'think':tab==='wall'?'point':phase==='summary'?'cheer':
      phase==='reveal'?(goal?'win':'point'):phase==='question'?(state.cue?'think':'run'):'wave';
    setNova(mood);
  }
  function studentNova(mood,text){
    const panel=$('#nu-student');
    if(panel.dataset.pose===mood&&panel.dataset.text===text)return;
    panel.dataset.pose=mood;panel.dataset.text=text;
    panel.innerHTML=UI.pose(mood)+'<b>'+esc(text)+'</b>';
  }
  function setNova(mood, message) {
    var img = $('#nova-img');
    var bubble = $('#nova-bubble');
    var assets = window.EOT_STUDIO_ASSETS && window.EOT_STUDIO_ASSETS.nova || {};
    if(img && img.dataset.pose!==mood){
      img.dataset.pose=mood;
      img.src=assets[mood]||EOT.asset('assets/nova/'+mood+'.webp');
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches && img.animate)
        img.animate([{transform:'translateY(8px) scale(.94)'},{transform:'translateY(-4px) scale(1.02)'},{transform:'none'}],{duration:320,easing:'ease-out'});
    }
    if (bubble && message) {
      bubble.textContent=message; bubble.hidden=false; clearTimeout(bubbleTimer);
      bubbleTimer=setTimeout(()=>{bubble.hidden=true;},3600);
    }
  }

  /* ───────────── WEB AUDIO (OFF BY DEFAULT) ───────────── */
  var audioCtx = null;
  var soundEnabled = false;
  function playTone(type) {
    if (!soundEnabled || state.role==='student') return;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      var now = audioCtx.currentTime;
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      if (type === 'click') {
        osc.type = 'sine'; osc.frequency.setValueAtTime(520, now);
        gain.gain.setValueAtTime(0.06, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.start(now); osc.stop(now + 0.08);
      } else if (type === 'correct') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.08);
        gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        osc.start(now); osc.stop(now + 0.25);
      } else if (type === 'goal') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.09);
        osc.frequency.setValueAtTime(783.99, now + 0.18);
        osc.frequency.setValueAtTime(1046.5, now + 0.27);
        gain.gain.setValueAtTime(0.09, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now); osc.stop(now + 0.52);
      }
    } catch (e) {}
  }

  /* ───────────── CONFETTI (rAF-CANCELING, BRAND PALETTE) ───────────── */
  var confettiRaf = null;
  function burstConfetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var canvas = $('#confetti-canvas');
    if (!canvas) return;
    if (confettiRaf) cancelAnimationFrame(confettiRaf);
    var ctx = canvas.getContext('2d');
    var w = canvas.width = window.innerWidth;
    var h = canvas.height = window.innerHeight;
    var colors = ['#C9A24B', '#BA3638', '#8E2728', '#F6E3E0', '#E2C06B'];
    var parts = [];
    for (var i = 0; i < 72; i++) {
      parts.push({
        x: w * (0.2 + Math.random() * 0.6),
        y: h * 0.22 + (Math.random() * 40 - 20),
        vx: (Math.random() - 0.5) * 9,
        vy: -Math.random() * 7 - 2,
        size: 6 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length],
        alpha: 1
      });
    }
    var frames = 0;
    function step() {
      frames++;
      ctx.clearRect(0, 0, w, h);
      var alive = false;
      for (var j = 0; j < parts.length; j++) {
        var p = parts[j];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24;
        p.rot += p.vrot;
        if (frames > 60) p.alpha -= 0.025;
        if (p.alpha > 0 && p.y < h + 20) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
          ctx.restore();
        }
      }
      if (alive && frames < 120) {
        confettiRaf = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, w, h);
        confettiRaf = null;
      }
    }
    confettiRaf = requestAnimationFrame(step);
  }

  function stopEffects(){
    cancelAnimationFrame(confettiRaf);
    const c=$('#confetti-canvas');
    c.getContext('2d').clearRect(0,0,c.width,c.height);
    $('#nova-bubble').hidden=true;
  }
  var DEMO_PASSAGES = [
    {
      id: 'demo-p1', author: 'Minh Anh (Nhóm 1)',
      text: 'In my view, smartphones should be permitted in high-school classrooms only during structured learning activities. Rather than acting purely as a distraction, a phone can turn a passive lecture into an interactive workshop where every student answers live quizzes, checks academic collocations, and compares ideas instantly. For example, in our English writing lessons, scanning a QR code lets quiet students share full paragraphs anonymously without feeling nervous about speaking in front of forty classmates. Of course, clear ground rules are essential: phones must stay face down during teacher explanations and be put away during tests.',
      status: 'pending', votes: 7, votedByMe: false,
      comments: [
        { id: 'c1', author: 'Cô Lan', isTeacher: true, tag: '✦ Ý hay', text: 'Lập luận cân bằng, ví dụ lớp học rất sát thực tế và dùng tốt cụm "structured learning activities".', status: 'visible' },
        { id: 'c2', author: 'Gia Huy', isTeacher: false, tag: '▸ Gợi ý từ vựng', text: 'Có thể thay "stay face down" bằng "remain unused" để văn phong học thuật hơn.', status: 'visible' }
      ]
    },
    {
      id: 'demo-p2', author: 'Tuấn Kiệt (Nhóm 2)',
      text: 'Allowing smartphones in class often creates more problems than benefits for teenage learners. Even when students intend to look up a vocabulary item, incoming social-media notifications quickly pull their attention away from the lesson. Research in cognitive psychology consistently shows that switching between tasks reduces deep memory retention. In my own class, whenever phones are kept in a designated box at the start of the period, group discussions become noticeably louder, faster, and more focused. Therefore, schools should provide shared tablets for digital tasks instead of relying on personal phones.',
      status: 'pending', votes: 9, votedByMe: false,
      comments: [
        { id: 'c3', author: 'Bảo Ngọc', isTeacher: false, tag: '✦ Ý hay', text: 'Giải pháp thay thế bằng máy tính bảng dùng chung ở câu kết rất thuyết phục.', status: 'visible' }
      ]
    },
    {
      id: 'demo-p3', author: 'Khánh Linh (Nhóm 1)',
      text: 'I believe smartphones are a practical bridge between classroom theory and real-world inquiry. In science and geography lessons, students can photograph plant specimens, measure sound levels, or verify live climate data within seconds. However, equal access remains a concern because not every family can afford a modern device. A fair policy would encourage pair work so two students share one screen, combining digital speed with face-to-face collaboration.',
      status: 'pending', votes: 6, votedByMe: false,
      comments: [
        { id: 'c4', author: 'Cô Lan', isTeacher: true, tag: '◆ Cần làm rõ', text: 'Ý công bằng thiết bị rất đáng khen! Em thêm 1 câu nói rõ giáo viên sẽ hỗ trợ nhóm không có máy thế nào nhé.', status: 'visible' }
      ]
    },
    {
      id: 'demo-p4', author: 'Đức Thịnh (Nhóm 3)',
      text: 'Smartphones should not be banned completely because students need guided practice in digital self-control before entering university. If schools forbid devices entirely, teenagers never learn how to silence notifications, evaluate online sources, or take concise digital notes responsibly. Teaching digital etiquette inside a supervised classroom prepares young people for modern workplaces far better than a strict prohibition ever could.',
      status: 'pending', votes: 5, votedByMe: false,
      comments: []
    },
    {
      id: 'demo-p5', author: 'Phương Thảo (Nhóm 2)',
      text: 'From a teacher management perspective, unrestricted smartphone use makes it difficult to tell whether a student is reading an academic passage or messaging friends. Still, short five-minute interactive checkpoints—such as peer commenting on sample essays—keep energy high and give immediate feedback. A traffic-free "green-light / red-light" classroom signal from the teacher can balance both needs cleanly.',
      status: 'pending', votes: 4, votedByMe: false,
      comments: []
    },
    {
      id: 'demo-p6', author: 'Hoàng Nam (Nhóm 3)',
      text: 'When used for collaborative peer review, smartphones help students learn by reading multiple viewpoints at once. Instead of waiting a week for written marks, learners can read six classmates’ paragraphs side by side, spot strong topic sentences, and leave constructive suggestions on word choice. This immediate feedback loop builds writing confidence much faster than solo homework.',
      status: 'pending', votes: 8, votedByMe: false,
      comments: [
        { id: 'c5', author: 'Minh Anh', isTeacher: false, tag: '✦ Ý hay', text: 'Đúng trải nghiệm lớp mình đang làm luôn! Cụm "immediate feedback loop" dùng rất đắt.', status: 'visible' }
      ]

    }
  ];
  function renderQRInto(el, text) {
    if (!el) return;
    if (window.qrcode) {
      try {
        var qr = window.qrcode(0, 'M');
        qr.addData(text);
        qr.make();
        el.innerHTML = qr.createSvgTag({ scalable: true, margin: 1 });
        return;
      } catch (e) {}
    }
    el.innerHTML = '<div style="text-align:center;font-weight:700;color:var(--deep);font-size:13px;padding:6px">PIN<br><span style="font-size:18px;letter-spacing:0.1em">' + esc(state.pin) + '</span></div>';
  }

  function positionPill() {
    var nav = $('#pill-nav');
    var indicator = $('#pill-indicator');
    var active = nav ? nav.querySelector('.pill-tab[aria-selected="true"]') : null;
    if (!nav || !indicator || !active) return;
    indicator.style.width = active.offsetWidth + 'px';
    indicator.style.transform = 'translateX(' + (active.offsetLeft - 4) + 'px)';
  }

  function switchTab(tabId) {
    state.activeTab = tabId;novaStage();
    $$('.pill-tab').forEach(function (btn) {
      var on = btn.getAttribute('data-tab') === tabId;
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $$('.tab-panel').forEach(function (p) {
      p.classList.toggle('is-active', p.id === 'panel-' + tabId);
    });
    positionPill();

    stopEffects();
    updateRoomUI();
    playTone('click');
    room.emit();
  }
  function resetArena(){
    clearTimeout(bubbleTimer);
    (state.demoTimers||[]).forEach(clearTimeout);
    state.demoTimers=[];state.questions=L.questions(state.currentSet);
    state.phase='lobby';state.qIndex=0;state.questionStats=[];state.answers=Object.create(null);
    state.streak=state.best=0;state.teamScores=[0,0,0,0];state.turn='';state.cue=false;
    state.retry=false;current=exercise=firstRun=null;
    stopEffects();
  }
  function resetSession(){
    state.expand=false;resetArena();clearTimeout(wallTimer);clearTimeout(toastTimer);$('#studio-toast').classList.remove('is-show');
    state.participants=Object.create(null);
    state.passages=[];state.remote=null;state.demoMode=false;state.wallAutoShow=false;
    state.wallPrompt=state.wallPrompts[0];state.wallFilter='all';
    $('#wall-prompt-preset').selectedIndex=0;$('#wall-prompt-input').value=state.wallPrompt;
    $('#chk-wall-autoshow').checked=false;$('#chk-arena-demo').checked=false;
    $('[data-wall-filter="all"]').click();
    attempts=[];lastTurn=lastAnswer=lastQuestion='';voted.clear();draftMap.clear();myPosts.clear();
    closeSpotlight();$('#spotlight-body').replaceChildren();
    $('#student-live-area').replaceChildren();
    $('#wall-grid').replaceChildren();
    $('#student-join-form').hidden=false;
    $('#student-modal').classList.remove('is-open');
    $('#student-name-input').value='';$('#student-pin-input').value='';
    $('#top').inert=false; $('.studio-head').inert=false;
    channelKey=kind='';state.connecting=false;state.roomOpen=false;state.role='teacher';
    $('#spotlight-title').textContent='Góp ý';$('#student-title').textContent='Vào phòng lớp học';
    paintWall(false);renderArena();updateRoomUI();
  }
  function disconnect(){
    ticket++;room.close();resetSession();const prev=state.pin;do{state.pin=genPin();}while(prev===state.pin);updateRoomUI();
  }
  async function connectRoom(pin,as){
    const token=++ticket;
    const nick=$('#student-name-input').value.trim();
    room.close();resetSession();
    state.pin=pin;state.role=as;state.connecting=true;
    if(as==='student'){
      openStudentModal(pin);$('#student-name-input').value=nick;
      $('#student-join-form').hidden=true;
      $('#student-title').textContent='Phòng '+pin;
      $('#student-live-area').textContent='Đang kết nối…';
    }
    updateRoomUI();
    try {
      const q=new URLSearchParams(location.search);
      await room.open(pin,as,q.get('join')===pin?q.get('key')||'':'');
    } catch(e) {
      if(token!==ticket)return;
      disconnect();toast('Chưa kết nối được. Hãy kiểm tra mạng rồi mở lại phòng.');
    }
  }
  function getJoinUrl(){
    let url;
    if(!EOT.CONFIG.relay)return '';
    try {
      url=new URL(state.siteBaseUrl||location.href);
      if(!/^https?:$/.test(url.protocol)||url.username||url.password)return '';
    } catch(_){return '';}
    url.search='';url.hash='';url.searchParams.set('join',state.pin);
    if(channelKey)url.searchParams.set('key',channelKey);
    return url.href;
  }
  function updateRoomUI(){
    const live=state.roomOpen, local=!EOT.CONFIG.relay, disabled=live||state.connecting;
    document.body.classList.toggle('nu-live',live);document.body.classList.toggle('nu-local',local);
    const link=getJoinUrl();
    $$('[data-pin-display]').forEach(el=>el.textContent=state.pin.slice(0,3)+' '+state.pin.slice(3));
    $$('[data-qr-box]').forEach(el=>{
      if(!link){el.textContent='Cùng máy';delete el.dataset.url;}
      else if(el.dataset.url!==link){renderQRInto(el,link);el.dataset.url=link;}
    });
    $$('[data-room-status]').forEach(el=>el.textContent=state.connecting?'Đang kết nối…':live?(local?'Phòng cùng máy':'Phòng trực tuyến'):(state.demoMode?'Mô phỏng · 18 lượt mẫu':'Chưa mở phòng'));
    $$('[data-open-room-btn]').forEach(el=>{
      el.disabled=state.connecting;
      el.textContent=live?'Đóng phòng':local?'Mở phòng cùng máy':'Mở phòng trực tuyến';
    });
    $$('[data-copy-link-btn]').forEach(el=>{el.textContent=local?'Chép mã':'Chép liên kết';});
    $$('[data-site-url-input]').forEach(el=>el.hidden=local);
    $$('[data-new-pin-btn],#btn-open-student').forEach(el=>el.disabled=state.connecting);
    $('#btn-open-student').textContent=live?'Mã phòng · '+state.pin:'Vào phòng';
    $('#btn-open-student').disabled=state.connecting;
    $$('#chk-arena-demo,#btn-wall-sim-one,#btn-wall-demo-load').forEach(el=>el.disabled=disabled);
    $('#btn-wall-show-all').disabled=false;
    $$('.room-strip').forEach(el=>el.classList.toggle('compact',live && !state.expand));
    $('#room-note').hidden=live&&!state.expand;
    $('#room-note').textContent=local?'Thử hai vai bằng hai thẻ trình duyệt trên cùng máy. Nhập mã phòng ở thẻ thứ hai.':'Học viên quét mã hoặc nhập mã phòng trên trang Studio.';
  }

  function publicArena(){
    const visible=state.activeTab==='arena';
    const a={tab:state.activeTab,phase:state.phase,turn:state.turn,index:state.qIndex,total:state.questions.length};
    if(visible && current && ['question','reveal'].includes(state.phase)){
      a.question=L.publicQuestion(current);
      if(state.cue)a.cue=EOT.cue(current);
      if(state.phase==='reveal'){a.answer=L.answer(current);a.explain=current.explain;a.key=current.fill||current.answer;}
    }
    return a;
  }
  function startArena(subset){
    state.expand=false;updateRoomUI();
    const original=firstRun || (state.phase==='summary'?{stats:state.questionStats,teams:state.teamScores,best:state.best}:null);
    resetArena();
    if(subset){firstRun=original;state.questions=subset;state.retry=true;}
    if(!state.questions.length)return toast('Bộ đề chưa có câu phù hợp.');
    startQuestion();
  }
  function startQuestion(){
    stopEffects();
    state.turn=uid();state.answers=Object.create(null);state.phase='question';state.cue=false;
    current=state.questions[state.qIndex];
    renderArena();room.emit();
    if(state.demoMode)simulateClassAnswers(current);
  }
  function simulateClassAnswers(q){
    for(let i=0;i<18;i++){
      const id='sample-'+i;
      state.participants[id]={on:true,team:i};
      const turn=state.turn;
      state.demoTimers.push(setTimeout(()=>{
        if(turn!==state.turn||state.phase!=='question'||!state.demoMode||state.roomOpen)return;
        const ok=i<(state.qIndex%3===1?9:14);
        const choice=q.fill?q.fill.map(k=>ok?EOT.fillFirst(k):'…'):(ok?q.answer:(q.answer+1)%q.options.length);
        state.answers[id]=L.grade(q,choice);paintProgress();
      },150+i*120));
    }
    paintProgress();
  }
  function tally(){
    const ids=Object.keys(state.participants).filter(id=>state.participants[id].on||state.answers[id]);
    const valid=ids.filter(id=>state.answers[id]), correct=valid.filter(id=>state.answers[id].correct);
    return {total:ids.length,submitted:valid.length,correct:correct.length,pct:ids.length?Math.round(100*correct.length/ids.length):null};
  }
  function combined(stats){
    const n=stats.reduce((a,b)=>a+b.total,0),ok=stats.reduce((a,b)=>a+b.correct,0);
    return n?Math.round(100*ok/n)+'%':'Chưa có lượt tính điểm';
  }
  function paintProgress(){
    const el=$('#live-count');if(!el||state.role!=='teacher')return;
    const t=state.phase==='reveal'?state.questionStats.at(-1):tally();
    const closed=state.phase==='reveal'&&t.pct!==null;
    el.closest('.goal-panel').classList.toggle('nu-empty',!t.total && state.phase==='lobby');
    const pct=closed?t.pct:t.total?100*t.submitted/t.total:0;
    el.textContent=t.submitted+' / '+t.total+' đã trả lời'+(closed?' · '+t.pct+'% đúng':'');
    const bar=$('#energy');
    bar.style.transform='scaleX('+pct/100+')';
    bar.classList.toggle('is-achieved',closed&&t.pct>=70);
    const lamps=$('.lamps-row');
    while(lamps.children.length<t.total)lamps.append(document.createElement('i'));
    while(lamps.children.length>t.total)lamps.lastChild.remove();
    Array.from(lamps.children).forEach((e,i)=>{e.className='lamp'+(i<t.submitted?' is-answered':'');});
  }
  function revealQuestion(){
    if(state.phase!=='question')return;
    state.demoTimers.forEach(clearTimeout);state.demoTimers=[];
    const stat={...tally(),q:current,index:state.qIndex};
    state.questionStats.push(stat);state.phase='reveal';
    if(stat.pct>=70){
      state.best=Math.max(state.best,++state.streak);
      if(!state.retry){burstConfetti();playTone('goal');setNova('win','Lớp đạt mục tiêu câu này. Hãy giải thích cách làm.');}
    } else state.streak=0;
    if(state.teamsEnabled && !state.retry)Object.entries(state.answers).forEach(([id,a])=>{
      if(a.correct)state.teamScores[state.participants[id].team%state.teamCount]+=10;
    });
    renderArena();room.emit();
  }
  function nextQuestionOrFinish(){
    if(state.phase!=='reveal')return;
    if(state.qIndex+1<state.questions.length){state.qIndex++;startQuestion();return;}
    stopEffects();state.phase='summary';current=null;renderArena();room.emit();
  }
  function optionsHTML(options,ans){
    return '<div class="opts-grid">'+options.map((o,i)=>
      '<button type="button" class="opt-btn '+(i===ans?'is-correct':'')+'" data-opt-idx="'+i+'" '+(ans!=null?'disabled':'')+'><span class="opt-key">'+String.fromCharCode(65+i)+'</span><span>'+renderRich(o)+'</span></button>').join('')+'</div>';
  }
  function renderArena(){
    const host=$('#arena-stage-root'), live=state.phase==='question',rev=state.phase==='reveal';
    $('#chk-arena-teams').disabled=live||rev;$('#sel-team-count').disabled=live||rev||!state.teamsEnabled;
    const heading=state.demoMode?'Mô phỏng · 18 người học':state.retry?'Luyện lại · Giữ điểm lần đầu':'Mục tiêu chung · 70%';
    let out='<div class="goal-panel"><div class="goal-head"><strong>'+heading+'</strong><span id="live-count" role="status"></span>'+
      (state.streak?'<span class="badge badge-gold">★ Chuỗi '+state.streak+'</span>':'')+'</div><div class="goal-track"><div id="energy" class="goal-fill"></div></div><div class="lamps-row" aria-hidden="true"></div></div>';
    if(state.teamsEnabled)out+='<div class="teams-grid">'+state.teamScores.slice(0,state.teamCount).map((s,i)=>'<div class="team-card">Đội '+(i+1)+' · '+(firstRun?firstRun.teams[i]:s)+' điểm</div>').join('')+'</div>';
    const c=current;
    if(live||rev){
      out+='<div class="q-stage"><div class="q-top"><span class="badge badge-cream">Câu '+(state.qIndex+1)+' / '+state.questions.length+'</span><div class="tools">'+
        (live?'<button class="btn btn-secondary" id="btn-hint">Gợi ý</button><button class="btn btn-primary" id="btn-reveal-q">Chốt đáp án</button>':'<button class="btn btn-primary" id="btn-next-q">'+(state.qIndex+1===state.questions.length?'Tổng kết':'Câu tiếp theo')+'</button>')+'</div></div>'+
        '<h2 class="q-prompt">'+renderRich(L.prompt(c))+'</h2><p class="q-explain" id="teacher-cue" hidden></p>';
      if(!c.fill)out+=optionsHTML(c.options,rev?c.answer:null);
      else if(live)out+='<form id="teacher-sample" class="tools">'+c.fill.map((_,i)=>'<input class="text-input" '+(i?'':'id="teacher-fill-input"')+' data-blank="'+i+'" aria-label="Ô mẫu '+(i+1)+'" placeholder="Ô '+(i+1)+'" maxlength="400">').join('')+'<button class="btn btn-secondary" id="btn-check-fill">Kiểm tra mẫu</button></form>';
      if(rev){
        const t=state.questionStats.at(-1);
        out+='<div class="q-explain"><b>Đáp án</b> · '+renderRich(L.answer(c))+(c.explain?'<p>'+renderRich(c.explain)+'</p>':'')+'<p>'+t.correct+' đúng · '+(t.submitted-t.correct)+' chưa đúng · '+(t.total-t.submitted)+' chưa nộp · '+Object.values(state.answers).filter(a=>!a.correct&&a.second?.correct).length+' tự sửa đúng</p></div>';
      }
      out+='</div>';
    } else if(state.phase==='summary'){
      const stats=state.questionStats, top=stats.filter(s=>s.total&&s.pct<60).sort((a,b)=>a.pct-b.pct).slice(0,3);
      const low=stats.filter(s=>s.total&&s.pct<70).sort((a,b)=>a.pct-b.pct)[0];
      out='<div class="q-stage"><h2>'+(firstRun?'Lần đầu '+combined(firstRun.stats)+' · Luyện lại ':'Kết quả lớp · ')+combined(stats)+'</h2><p>Chuỗi tốt nhất của lượt này · '+state.best+'</p>'+
        '<div class="tools"><button id="btn-restart-arena" class="btn btn-secondary">Chơi lại cả bộ</button><button id="btn-pick-another-set" class="btn btn-secondary">Đổi bộ đề</button>'+
        (firstRun?'<button id="original" class="btn btn-secondary">Kết quả lần đầu</button>':low?'<button id="recover" class="btn btn-primary">Gỡ một câu khó</button>':'')+'</div>'+
        '<h3>Ôn cùng lớp · tối đa 3 câu dưới 60%</h3>'+
        (top.length?'<button id="btn-replay-wrong" class="btn btn-primary">Luyện lại '+top.length+' câu</button>':'<p>Chưa có câu cần ôn theo tiêu chí này.</p>')+
        top.map(t=>'<section class="review-item"><b>Câu '+(t.index+1)+' · '+t.correct+'/'+t.total+' đúng</b><p>'+renderRich(L.prompt(t.q))+'</p><details><summary>Gợi ý</summary>'+esc(EOT.cue(t.q))+'</details><details><summary>Mở đáp án</summary>'+renderRich(L.answer(t.q))+'<p>'+renderRich(t.q.explain)+'</p></details></section>').join('')+'</div>';
      exercise={top,low};
    }else out+='<div class="q-stage intro"><span class="badge badge-cream">'+state.questions.length+' câu · '+(state.roomOpen?'Phòng đã mở':'Sẵn sàng trình chiếu')+'</span><h2 class="q-prompt">'+esc(state.currentSet.title)+'</h2><p>Cho lớp suy nghĩ, nhận câu trả lời rồi mở gợi ý khi cần.</p><div class="tools"><button class="btn btn-primary" id="btn-start-arena">'+UI.icon('play')+'Bắt đầu làm bài</button><button class="btn btn-secondary" id="btn-pick-another-set">Chọn bộ đề khác</button></div></div>';
    host.innerHTML=out;novaStage();paintProgress();
    host.onsubmit=e=>{
      e.preventDefault();
      const grade=L.grade(c,EOT.fillRead(host,c.fill.length));
      toast(!grade?'Cần điền đủ '+c.fill.length+' ô.':grade.correct?'Chính xác!':'Xem lại ô '+grade.marks.map((m,i)=>m==='ok'?null:i+1).filter(Boolean).join(', '));
    };
    host.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      switch(b.id){
        case 'btn-start-arena':case 'btn-restart-arena':startArena();break;
        case 'btn-pick-another-set':switchTab('library');break;
        case 'btn-hint':
          state.cue=true;$('#teacher-cue').hidden=false;$('#teacher-cue').textContent=EOT.cue(c);
          setNova('think','Đọc lại chi tiết quan trọng rồi thử lần nữa.');room.emit();break;
        case 'btn-reveal-q':revealQuestion();break;
        case 'btn-next-q':nextQuestionOrFinish();break;
        case 'recover':startArena([exercise.low.q]);break;
        case 'btn-replay-wrong':startArena(exercise.top.map(t=>t.q));break;
        case 'original':
          state.questionStats=firstRun.stats;state.teamScores=firstRun.teams;state.best=firstRun.best;firstRun=null;
          state.retry=false;renderArena();room.emit();break;
        default:if(b.hasAttribute('data-opt-idx')){ $$('[data-opt-idx]',host).forEach(el=>el.classList.toggle('is-selected',b===el));playTone('click'); }
      }
    };
  }


  const tags=['Ý hay','Cần làm rõ','Gợi ý từ vựng','Sửa cách diễn đạt'];
  function published(){
    return state.passages.filter(p=>p.status==='visible').map(p=>({
      id:p.id,rev:p.rev,label:p.label,text:p.text,previous:p.previous,votes:p.votes,
      comments:p.comments.filter(c=>c.status==='visible').map(c=>({id:c.id,teacher:c.teacher,text:c.text,tag:c.tag}))
    }));
  }
  function article(text,owner) {
    const id=uid();
    return {id,owner,rev:1,text,label:'Bài '+String(state.passages.length+1).padStart(2,'0'),
      votes:0,voters:new Set(),comments:[],status:state.wallAutoShow?'visible':'pending'};
  }
  function acceptCommand(who,c){
    const text=typeof c.text==='string'?c.text.trim():'';
    if(c.type==='answer'){
      if(state.phase!=='question'||state.turn!==c.turn || state.activeTab!=='arena')return {error:'Câu này đã đóng.'};
      const a=L.grade(current,c.value);
      if(!a)return {error:'Em hãy điền đủ các ô.'};
      const first=state.answers[who];
      if(!first&&!c.again)state.answers[who]=a;
      else if(first && state.cue && c.again && !first.second)first.second=a;
      else return {error:'Lượt này đã ghi nhận.'};
      paintProgress();return {};
    }
    let p=state.passages.find(x=>x.id===c.target);
    if(c.type==='passage'){
      if(!text||countWords(text)>300||text.length>12000)return {error:'Giới hạn 300 từ và 12.000 ký tự. Bài vẫn được giữ.'};
      if(c.target){
        if(!p || p.owner!==who || p.status!=='visible')return {error:'Bài này chưa sẵn sàng chỉnh sửa.'};
        if(p.revision)return {error:'Bản sửa trước đang chờ duyệt. Hãy giữ lại bản viết này.'};
        if(state.wallAutoShow){p.previous=p.text;p.text=text;p.rev++;}
        else p.revision=text;
      } else {
        if(state.passages.length>=60)return {error:'Tường đã đủ 60 bài. Em hãy giữ lại bản viết.'};
        p=article(text,who);state.passages.unshift(p);
      }
    }else if(c.type==='comment'){
      if(!p||p.status!=='visible'||!text||text.length>140||p.comments.length>=40)return {error:'Không thể thêm góp ý. Kiểm tra lại độ dài và trạng thái bài.'};
      p.comments.push({id:uid(),tag:tags.includes(c.tag)?c.tag:tags[0],text,teacher:who==='teacher',status:who==='teacher'||state.wallAutoShow?'visible':'pending'});
      p.rev++;
    }else if(c.type==='vote'){
      if(!p||p.status!=='visible')return {error:'Bài chưa được duyệt.'};
      if(!p.voters.has(who)){p.voters.add(who);p.votes++;}
    }else return;
    paintWall(false);
    return {changed:p.id,target:p.id};
  }
  function send(data,callback){
    if(state.role==='student')room.submit(data,callback);
    else {
      const result=acceptCommand('teacher',data);
      callback(result);room.publish(result.changed);
    }
  }
  function paintWall(phone){
    const grid=$(phone?'#phone-posts':'#wall-grid');
    if(!grid)return;
    const filter=phone?'visible':state.wallFilter;
    let rows=phone?state.passages:state.passages.filter(p=>filter==='pending'?(p.status==='pending'||p.revision||p.comments.some(c=>c.status==='pending')):filter==='all'?p.status!=='hidden':p.status==='visible');
    if(filter==='top')rows.sort((a,b)=>b.votes-a.votes);
    if(!phone){
        const pending=state.passages.reduce((n,p)=>n+Number(p.status==='pending')+Number(!!p.revision)+p.comments.filter(c=>c.status==='pending').length,0);
      $('#wall-stats').textContent=state.passages.filter(p=>p.status==='visible').length+' bài trên tường · '+pending+' mục chờ duyệt';
    }
    const keep=new Set(rows.map(p=>p.id));
    for(const node of Array.from(grid.children))if(!keep.has(node.dataset.pid))node.remove();
    if(!rows.length)grid.innerHTML='<p class="surface-cream">Chưa có bài trong mục này.</p>';
    rows.forEach((p,i)=>{
      if(!window._EOT_LIVE_CTX.okId(p.id))return;
      let el=Array.from(grid.children).find(node=>node.dataset.pid===p.id);
      if(!el){
        el=document.createElement('article');el.className='passage-card';el.dataset.pid=p.id;
      }
      if(grid.children[i]!==el)grid.insertBefore(el,grid.children[i]||null);
      const hidden=p.status==='pending', canEdit=phone&&myPosts.has(p.id);
      const key=[p.rev,hidden,canEdit,!!p.revision,p.comments.length].join('|');
      if(el.dataset.key!==key){
        el.dataset.key=key;
        const comments=p.comments.filter(c=>phone||c.status==='visible');
        const queued=phone?0:p.comments.filter(c=>c.status==='pending').length;
        el.innerHTML='<div class="passage-head"><b>'+esc(p.label)+'</b><span class="badge">'+countWords(p.text)+' từ</span></div>'+
        '<div class="passage-body">'+(hidden?'Chờ giáo viên duyệt':esc(p.text))+'</div>'+
        (p.revision?'<p>Có bản sửa chờ duyệt</p>':'')+
        (comments.length?'<p class="comment-preview">'+esc(comments.at(-1).text)+'</p>':'')+
        '<div class="tools">'+(!hidden?'<button class="btn btn-ghost" data-'+(phone?'st':'wall')+'-vote="'+p.id+'"></button>':'')+
        '<button class="btn btn-secondary" data-'+(phone?'st':'wall')+'-open="'+p.id+'">'+(hidden?'Xem trước':'Góp ý · '+comments.length)+(queued?' (chờ '+queued+')':'')+'</button>'+
        (phone?(canEdit?'<button class="btn btn-secondary" data-revise>Sửa bài</button>':''):(hidden?'<button class="btn btn-primary" data-wall-approve="'+p.id+'">Duyệt bài</button>':'')+
          '<button class="btn btn-ghost" data-wall-hide="'+p.id+'">Ẩn</button>')+'</div>';
      }
      const vb=$('[data-st-vote],[data-wall-vote]',el);
      if(vb){vb.disabled=voted.has(p.id);const label='★ Hay · '+p.votes;if(vb.textContent!==label)vb.textContent=label;}
    });
    grid.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      const target=b.closest('article').dataset.pid;
      const p=state.passages.find(item=>item.id===target);
      if(!p)return;
      if(b.dataset.stVote||b.dataset.wallVote){
        if(voted.has(target))return;
        b.disabled=true;
        send({type:'vote',target},ack=>{
          if(ack.error){toast(ack.error);b.disabled=false;return;}
          voted.add(target);paintWall(phone);
        });
      }else if(b.dataset.stOpen||b.dataset.wallOpen)openSpotlight(p,b);
      else if(phone && b.hasAttribute('data-revise')){
        const box=$('#st-passage-input');
        if(box.readOnly || box.value.trim())return toast('Gửi xong bản đang viết trước khi sửa bài.');
        box.dataset.target=p.id;box.value=p.text;box.oninput();box.focus();$('#st-send-passage').textContent='Nộp bản sửa';
      }else if(!phone){
        p.status=b.dataset.wallApprove?'visible':'hidden';p.rev++;paintWall(false);room.publish(p.id);
      }
    };
    if(spot)updateSpot();
  }
  function closeSpotlight(){
    $('#spotlight-modal').classList.remove('is-open');
    $('#student-modal').inert=false;
    if(state.role==='teacher'){$('#top').inert=false;$('.studio-head').inert=false;}
    if(spot){spot.trigger.focus({preventScroll:true});spot=null;}
    $('#spotlight-body').replaceChildren();
  }
  function openSpotlight(p,trigger){
    const body=$('#spotlight-body');
    spot={id:p.id,trigger};
    $('#spotlight-title').textContent=p.label+' · Nhận xét và chỉnh sửa';
    body.innerHTML='<div id="spot-content"></div><form class="comment-form" id="spot-comment-form"><div class="tools">'+
      tags.map((tag,i)=>'<button type="button" class="chip" data-comment-tag="'+i+'">'+tag+'</button>').join('')+
      '</div><div class="tools"><input class="text-input" id="spot-comment-input" aria-label="Nhận xét" maxlength="140" placeholder="Nêu một chi tiết cụ thể cần giữ hoặc sửa" required><button class="btn btn-primary">Gửi góp ý</button></div><div role="status" id="spot-status"></div></form>';
    const input=$('#spot-comment-input');
    const draft=draftMap.get(p.id)||{tag:0,text:''};
    draftMap.set(p.id,draft);
    input.value=draft.text;input.oninput=()=>{draft.text=input.value;};
    const chips=$$('[data-comment-tag]',body);
    chips.forEach((b,i)=>b.onclick=()=>{draft.tag=i;chips.forEach(el=>el.classList.toggle('is-active',el===b));});
    chips[draft.tag].click();
    const form=$('#spot-comment-form');
    form.onsubmit=e=>{
      e.preventDefault();
      if(!input.value.trim())return;
      const text=input.value, button=$('button.btn-primary',form);
      button.disabled=true;
      send({type:'comment',target:p.id,tag:tags[draft.tag],text},ack=>{
        button.disabled=false;
        if(!ack.error && draft.text===text){draft.text='';input.value='';}
        $('#spot-status',form).textContent=ack.error||'Đã nhận góp ý.';
      });
    };
    $('#student-modal').inert=true;$('#top').inert=true;$('.studio-head').inert=true;
    $('#spotlight-modal').classList.add('is-open');
    updateSpot();$('#spotlight-close').focus();
  }
  function updateSpot(){
    const p=state.passages.find(x=>x.id===spot.id);
    if(!p||p.status==='hidden'){closeSpotlight();return;}
    const host=$('#spot-content'), teacher=state.role==='teacher';
    const version=[p.id,p.rev,p.revision,p.status].join('/');
    if(host.dataset.version===version)return;
    host.dataset.version=version;
    const view=t=>'<div class="spotlight-text">'+esc(t)+'</div>';
    $('#spot-comment-form').hidden=p.status==='pending';
    host.innerHTML=(p.previous?'<details><summary>Đối chiếu bản trước</summary>'+view(p.previous)+'</details>':'')+view(p.text)+
      (teacher&&p.status==='pending'?'<button class="btn btn-primary" data-publish>Duyệt bài</button>':'')+
      (teacher&&p.revision?'<h3>Bản sửa chờ duyệt</h3>'+view(p.revision)+'<button class="btn btn-primary" data-revision>Duyệt bản sửa</button><button class="btn btn-secondary" data-discard>Bỏ bản sửa</button>':'')+
      p.comments.filter(c=>c.status!=='hidden').map(c=>'<div class="feedback"><b>'+esc(c.teacher?'Giáo viên':'Bạn học')+' · '+esc(c.tag)+'</b><p>'+esc(c.text)+'</p>'+
        (teacher?(c.status==='pending'?'<button class="btn btn-primary" data-approve-comment="'+c.id+'">Duyệt góp ý</button>':'')+'<button class="btn btn-ghost" data-hide-comment="'+c.id+'">Ẩn góp ý</button>':'')+'</div>').join('');
    host.onclick=e=>{
      const b=e.target.closest('button');if(!teacher||!b)return;
      if(b.hasAttribute('data-publish'))p.status='visible';
      else if(b.hasAttribute('data-revision')){p.previous=p.text;p.text=p.revision;delete p.revision;}
      else if(b.hasAttribute('data-discard'))delete p.revision;
      else {
        const c=p.comments.find(c=>c.id===(b.dataset.approveComment||b.dataset.hideComment));if(!c)return;
        c.status=b.dataset.approveComment?'visible':'hidden';
      }
      p.rev++;paintWall(false);room.publish(p.id);
    };
  }

  /* 23/12/2026: giáo viên đang giữ bài của lớp thì hỏi lại trước khi đóng hoặc tải lại thẻ */
  window.addEventListener('beforeunload',e=>{
    if(state.role==='teacher'&&state.roomOpen&&(state.passages.length||Object.keys(state.answers||{}).length)){e.preventDefault();e.returnValue='';}
  });
  function openStudentModal(pin){
    studentNova('wave','Sẵn sàng vào lớp?');
    $('#student-title').textContent='Vào phòng lớp học';
    $('#student-modal').classList.add('is-open');
    $('#top').inert=true;$('.studio-head').inert=true;
    $('#student-pin-input').value=pin||'';
    $('#student-pin-input').focus();
  }
  function exitStudentView(){
    if(state.role==='student')disconnect();
    $('#student-modal').classList.remove('is-open');
    if(new URLSearchParams(location.search).has('join'))history.replaceState(null,'',location.pathname);
    $('#top').inert=false;$('.studio-head').inert=false;
    $('#btn-open-student').focus();
  }
  function renderStudentView(){
    const a=state.remote,body=$('#student-live-area');
    if(!$('#phone-round')){
      body.innerHTML='<section id="phone-round"></section><section id="phone-wall"><p id="phone-prompt"></p>'+
        '<label for="st-passage-input"><b>Viết đoạn văn</b> · tối đa 300 từ</label>'+
        '<textarea id="st-passage-input" class="textarea-input" rows="6" placeholder="Viết ý của em tại đây…"></textarea>'+
        '<div class="tools"><span id="st-word-count" class="badge">0 / 300 từ</span><button class="btn btn-primary" id="st-send-passage">Gửi bài</button></div>'+
        '<p id="sent-status" role="status"></p><div id="phone-posts"></div></section>';
      const box=$('#st-passage-input'),btn=$('#st-send-passage'),status=$('#sent-status'),draftKey='eot.studio.draft.'+state.pin;
      let received=false;
      box.oninput=()=>{
        received=false;
        $('#st-word-count').textContent=countWords(box.value)+' / 300 từ';
        if(!box.readOnly)status.textContent='';
        try{ if(box.value)sessionStorage.setItem(draftKey,box.value); else sessionStorage.removeItem(draftKey); }catch(_){}
      };
      try{ const kept=sessionStorage.getItem(draftKey); if(kept&&!box.value){box.value=kept;box.oninput();} }catch(_){}
      btn.onclick=()=>{
        const text=box.value.trim(),target=box.dataset.target||'';
        // A delayed receipt can clear the draft just before the retry click.
        if(received && !text)return;
        if(!text||countWords(text)>300||text.length>12000){
          status.textContent='Em viết từ 1 đến 300 từ, tối đa 12.000 ký tự. Nội dung đang được giữ.';return;
        }
        btn.disabled=true;box.readOnly=true;status.textContent='Đang gửi bài…';
        send({type:'passage',text,target},ack=>{
          btn.disabled=false;box.readOnly=!!ack.timeout;
          if(!ack.error){
            myPosts.set(ack.target,true);box.value='';delete box.dataset.target;box.oninput();
            received=true;paintWall(true);btn.textContent='Gửi bài';
          }else btn.textContent='Gửi lại';
          status.textContent=ack.error||'Giáo viên đã nhận bài.';
        });
      };
    }
    const revealed=a.phase==='reveal';
    studentNova(a.tab==='wall'?'point':a.tab==='library'?'think':revealed?'cheer':a.cue?'think':a.phase==='question'?'run':'wave',
       a.tab==='wall'?'Chia sẻ ý tưởng':a.tab==='library'?'Ôn cùng lớp':revealed?'Cùng xem lại nhé!':a.cue?'Thử một cách khác':a.phase==='question'?'Đến lượt em!':'Sẵn sàng rồi!');
    $('#student-title').textContent='Phòng '+state.pin+' · '+(a.tab==='wall'?'Viết và góp ý':a.tab==='library'?'Ôn thẻ':'Làm bài');
    $('#phone-prompt').textContent=state.wallPrompt;
    $('#phone-wall').hidden=a.tab!=='wall';$('#phone-round').hidden=a.tab==='wall';
    if(a.tab!=='wall'&&spot)closeSpotlight();
    if(a.phase==='lobby'||a.phase==='summary'){
      attempts=[];lastTurn=lastAnswer='';room.cancelAnswer('');
    }
    const area=$('#phone-round');
    if(a.tab!=='arena'||!a.question){
      if(a.tab!=='wall')area.textContent=a.tab==='library'?'Theo dõi thẻ trên màn chiếu.':a.phase==='summary'?'Đã kết thúc lượt. Hãy xem phần ôn cùng lớp.':'Em đã vào phòng. Chờ giáo viên bắt đầu.';
      if(a.tab!=='wall')lastQuestion='';
      return;
    }
    if(lastTurn!==a.turn){attempts=[];lastAnswer='';lastTurn=a.turn;room.cancelAnswer(a.turn);}
    const key=[a.turn,a.phase,!!a.cue,lastAnswer].join('.');
    if(lastQuestion===key)return;
    lastQuestion=key;
    const q=a.question,again=lastAnswer==='first'&&!!a.cue;
    const canAnswer=a.phase==='question'&&(!lastAnswer||again);
    const before=$('[data-blank]',area)&&area.dataset.turn===a.turn&&!lastAnswer?EOT.fillRead(area,q.shape.lg.length):again&&Array.isArray(attempts[0])?attempts[0]:[];
    function response(){
      if(a.phase!=='reveal')return '';
      if(!attempts.length)return '<p>Em chưa có câu trả lời được xác nhận.</p>';
      return attempts.map((value,i)=>{
        let description;
        if(q.kind==='fill'){
          const marks=EOT.fillMark(a.key,value);
          description=value.map((v,j)=>'<div>Ô '+(j+1)+' · '+esc(v)+' · '+(marks[j]==='ok'?'Đúng':marks[j]==='near'?'Kiểm tra dấu':'Xem lại')+'</div>').join('');
        }else description=renderRich(q.opts[value])+' · '+(value===a.key?'Đúng':'Xem lại');
        return '<div class="feedback"><b>'+(i?'Sau gợi ý':'Lần đầu')+'</b>'+description+'</div>';
      }).join('');
    }
    area.dataset.turn=a.turn;
    area.innerHTML='<p class="badge">Câu '+(Number(a.index)+1)+' / '+Number(a.total)+'</p>'+
      (a.cue?'<p class="q-explain">'+esc(a.cue)+'</p>':'')+
      (again?'<p>Em thử lại nhé. Lần đầu vẫn được giữ.</p>':'')+
      (canAnswer&&q.kind==='fill'?'<form id="phone-fill">'+EOT.fillInputs(q.shape,{vals:before,label:'Ô trả lời'})+'<button class="btn btn-primary">Gửi đáp án</button></form>':
        '<h3>'+renderRich(q.q)+'</h3>'+(canAnswer?optionsHTML(q.opts):''))+
      '<p id="ans-status" role="status">'+(lastAnswer?'Đã nhận đáp án.':'')+'</p>'+
      response()+(a.phase==='reveal'?'<div class="q-explain">Đáp án · <strong>'+renderRich(a.answer)+'</strong><p>'+renderRich(a.explain)+'</p></div>':'');
    function answer(value){
      const status=$('#ans-status');
      const fields=$$('button,input,textarea',area);
      if(fields.some(x=>x.disabled))return;
      if(Array.isArray(value)&&value.some(x=>!x)){status.textContent='Em cần điền đủ các ô.';return;}
      fields.forEach(e=>e.disabled=true);status.textContent='Đang gửi…';
      send({type:'answer',turn:a.turn,value,again},ack=>{
        if(a.turn!==lastTurn)return;
        if(ack.error){
          fields.forEach(e=>e.disabled=false);status.textContent=ack.error;
          if(ack.timeout){
            fields.forEach(e=>e.disabled=true);
            const retry=document.createElement('button');retry.className='btn btn-secondary';retry.textContent='Gửi lại';
            retry.onclick=()=>{fields.forEach(e=>e.disabled=false);answer(value);};status.append(retry);
          }
          return;
        }
        attempts.push(value);lastAnswer=again?'second':'first'; renderStudentView();
      });
    }
    $$('[data-opt-idx]',area).forEach(b=>b.onclick=()=>{b.classList.add('is-selected');answer(Number(b.dataset.optIdx));});
    const form=$('#phone-fill');if(form)form.onsubmit=e=>{e.preventDefault();answer(EOT.fillRead(form,q.shape.lg.length));};
  }

  function renderFlashcard() {
    var cards = state.cards;
    var front = $('#flash-front-term');
    var back = $('#flash-back-term');
    var note = $('#flash-back-note');
    var counter = $('#flash-counter');
    var cardEl = $('#flash-card-3d');
    var ring = $('#flash-ring-fg');

    if (!cards.length) {
      if (front) front.textContent = 'Chọn một bộ đề bên dưới để lật thẻ 3D';
      return;
    }
    var c = cards[state.cardIndex % cards.length];
    if (front) front.innerHTML = renderRich(c.front);
    if (back) back.innerHTML = renderRich(c.back);
    if (note) note.innerHTML = renderRich(c.note || '');
    if (counter) counter.textContent = (state.cardIndex + 1) + ' / ' + cards.length;
    if (cardEl) cardEl.classList.toggle('is-flipped', state.cardFlipped);
    $('#flash-scene').setAttribute('aria-pressed',String(state.cardFlipped));
    $('.flash-front').setAttribute('aria-hidden',String(state.cardFlipped));
    $('.flash-back').setAttribute('aria-hidden',String(!state.cardFlipped));
    $('#card-status').textContent=known.size+' / '+state.cardTotal+' thẻ đã nhớ · '+recall.size+' thẻ cần ôn';
    if (ring) {
      var pct = (state.cardIndex + 1) / cards.length;
      var circ = 2 * Math.PI * 18;
      ring.style.strokeDasharray = circ.toFixed(1);
      ring.style.strokeDashoffset = (circ * (1 - pct)).toFixed(1);
    }
  }

  function selectSet(id,goArena){
    const found=LIBRARY.find(s=>s.id===id);
    if(!found)return;
    state.currentSet=found;resetArena();
    state.cards=L.cards(found);state.cardTotal=state.cards.length;state.cardIndex=0;state.cardFlipped=false;
    known=new Set();recall=new Set();
    renderFlashcard();renderArena();renderLibrary();
    if(goArena)switchTab('arena');else room.emit();
  }
  function step(n){
    state.cardFlipped=false;
    state.cardIndex=(state.cardIndex+n+state.cards.length)%state.cards.length;
    renderFlashcard();
  }
  function mark(remembered){
    const card=state.cards[state.cardIndex];
    if(remembered){
      recall.delete(card.id);known.add(card.id);
      if(known.size===state.cardTotal)setNova('win','Đã nhớ cả bộ. Hãy thử đặt một câu mới.');
    }else{
      known.delete(card.id);recall.add(card.id);
      if(!state.cards.slice(state.cardIndex+1).includes(card)){
        const pos=Math.min(state.cards.length,state.cardIndex+3);
        state.cards.splice(pos,0,card);
        toast('Ôn lại ở thẻ '+(pos+1));
      }
    }
    step(1);
  }
  function renderLibrary() {
    var grid = $('#lib-grid');
    var countEl = $('#lib-count');
    if (!grid) return;

    var q = state.libQuery.trim().toLowerCase();
    var filtered = LIBRARY.filter(function (s) {
      if (state.libTrack !== 'all' && s.track !== state.libTrack) return false;
      if (state.libSubject !== 'all' && s.subject !== state.libSubject) return false;
      if (q) {
        var hay = (s.title + ' ' + (s.strand || '') + ' ' + (s.id || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (countEl) countEl.textContent = filtered.length + ' / ' + LIBRARY.length + ' bộ đề';

    var subjLabel = { en: 'Tiếng Anh', math: 'Toán', sci: 'Khoa học tự nhiên' };
    var gameLabel = { quiz: 'Trắc nghiệm', fill: 'Điền từ', pairs: 'Ghép cặp', sort: 'Phân loại', order: 'Xếp câu', board: 'Bảng điểm' };

    var html = '';
    filtered.forEach(function (s) {
      var isCur = state.currentSet && state.currentSet.id === s.id;
      html += '<div data-subject-tone="'+esc(s.subject)+'" class="set-card ' + (isCur ? 'is-current' : '') + '">';
      html += '<div style="display:flex;gap:6px;flex-wrap:wrap">';
      html += '<span class="badge badge-cream">' + esc(subjLabel[s.subject] || s.subject) + (s.grade ? ' ' + s.grade : '') + '</span>';
      html += '<span class="badge">' + esc(gameLabel[s.game] || s.game) + '</span>';
      html += '</div>';
      html += '<h3>' + esc(s.title) + '</h3>';
      html += '<div style="font-size:13px;color:var(--slate)">' + esc(s.strand || '') + '</div>';
      html += '<div class="set-card-actions">';
      html += '<button type="button" class="btn btn-primary btn-sm" data-use-arena="' + esc(s.id) + '">▸ Làm bài cùng nhau</button>';
      html += '<button type="button" class="btn btn-ghost btn-sm" data-use-cards="' + esc(s.id) + '">Thẻ 3D</button>';
      html += '</div></div>';
    });
    if (!filtered.length) html='<p>Không tìm thấy bộ đề phù hợp.</p>';
    grid.innerHTML = html;

    $$('[data-use-arena]', grid).forEach(function (btn) {
      btn.onclick = function () { selectSet(btn.getAttribute('data-use-arena'), true); };
    });
    $$('[data-use-cards]', grid).forEach(function (btn) {
      btn.onclick = function () {
        selectSet(btn.getAttribute('data-use-cards'), false);
        window.scrollTo({ top: 0, behavior:'auto' });
      };
    });
  }

  function init() {
    $('#nova-scene').innerHTML=UI.sky()+UI.orbit();
    $$('.pill-tab').forEach(b=>b.insertAdjacentHTML('afterbegin',UI.icon(({wall:'speech',arena:'bolt',library:'cards'})[b.dataset.tab])));
    // Pill navigation
    $$('.pill-tab').forEach(function (btn) {
      btn.onclick = function () { switchTab(btn.getAttribute('data-tab')); };
    });
    window.addEventListener('resize', positionPill);
    setTimeout(positionPill, 60);

    // Sound toggle (OFF by default)
    var soundBtn = $('#btn-sound-toggle');
    if (soundBtn) {
      soundBtn.onclick = function () {
        soundEnabled = !soundEnabled;
        soundBtn.textContent = soundEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt';
        soundBtn.setAttribute('aria-pressed', soundEnabled ? 'true' : 'false');
        if (soundEnabled) playTone('click');
      };
    }


    $('#btn-open-student').onclick=()=>{
      if(!state.roomOpen)return openStudentModal();
      if(state.activeTab==='library')switchTab('arena');
      state.expand=!state.expand;updateRoomUI();
      if(state.expand)$('.tab-panel.is-active .room-strip').scrollIntoView({block:'nearest'});
    };
    $$('[data-open-room-btn]').forEach(btn=>btn.onclick=()=>state.roomOpen?disconnect():connectRoom(state.pin,'teacher'));
    $$('[data-new-pin-btn]').forEach(btn=>btn.onclick=()=>{
      const live=state.roomOpen;disconnect();if(live)connectRoom(state.pin,'teacher');
    });
    $$('[data-copy-link-btn]').forEach(btn=>btn.onclick=async()=>{
      try{await navigator.clipboard.writeText(getJoinUrl()||state.pin);toast('Đã sao chép');}
      catch(_){toast('Mã phòng '+state.pin);}
    });
    $$('[data-site-url-input]').forEach(el=>el.onchange=()=>{
      state.siteBaseUrl=el.value.trim();
      if(!getJoinUrl()){state.siteBaseUrl='';toast('Địa chỉ chưa hợp lệ. Dùng trang hiện tại.');}
      $$('[data-site-url-input]').forEach(x=>x.value=state.siteBaseUrl);updateRoomUI();
    });
    $('#student-close').onclick=exitStudentView;
    $('#student-join-form').onsubmit=e=>{
      e.preventDefault();const pin=$('#student-pin-input').value.replace(/\s/g,'');
      if(!/^\d{6}$/.test(pin))return toast('Nhập đủ 6 số của mã phòng.');
      connectRoom(pin,'student');
    };
    $('#chk-arena-demo').onchange=e=>{
      if(state.roomOpen||state.connecting)return;
      resetArena();state.demoMode=e.target.checked;state.participants=Object.create(null);
      renderArena();updateRoomUI();
    };
    var teamChk = $('#chk-arena-teams');
    var teamSel = $('#sel-team-count');
    if (teamChk) {
      teamChk.checked = state.teamsEnabled;
      teamChk.onchange = function () {
        state.teamsEnabled = teamChk.checked;
        if (teamSel) teamSel.disabled = !state.teamsEnabled;
        renderArena();
      };
    }
    if (teamSel) {
      teamSel.onchange = function () {
        state.teamCount = Number(teamSel.value) || 3;
        renderArena();
      };
    }

    const prompt=$('#wall-prompt-input');
    prompt.oninput=()=>{
      state.wallPrompt=prompt.value;
      clearTimeout(wallTimer);wallTimer=setTimeout(room.emit,250);
    };
    $('#wall-prompt-preset').onchange=e=>{prompt.value=state.wallPrompts[e.target.value];prompt.oninput();};
    $('#chk-wall-autoshow').onchange=e=>state.wallAutoShow=e.target.checked;
    $('#chk-wall-projector').onchange=e=>$('#wall-grid').classList.toggle('is-projector',e.target.checked);
    $$('[data-wall-filter]').forEach(btn=>btn.onclick=()=>{
      state.wallFilter=btn.dataset.wallFilter;
      $$('[data-wall-filter]').forEach(b=>b.classList.toggle('is-active',b===btn));paintWall(false);
    });
    $('#btn-wall-show-all').onclick=()=>{
      for(const p of state.passages)if(p.status==='pending'){p.status='visible';p.rev++;}
      $('[data-wall-filter="all"]').click();room.publish();
    };
    function sample(d){
      const p=article(d.text,'sample');p.label='Mẫu · '+p.label;
      p.votes=d.votes;p.status=d.status;state.passages.push(p);
    }
    $('#btn-wall-sim-one').onclick=()=>{
      if(state.roomOpen||state.connecting)return;
      sample(DEMO_PASSAGES[state.passages.length%DEMO_PASSAGES.length]);paintWall(false);
    };
    $('#btn-wall-demo-load').onclick=()=>{
      if(state.roomOpen||state.connecting)return;
      state.passages=[];DEMO_PASSAGES.forEach(sample);paintWall(false);
    };
    $('#spotlight-close').onclick=closeSpotlight;
    const scene=$('#flash-scene');
    scene.onclick=$('#btn-card-flip').onclick=()=>{state.cardFlipped=!state.cardFlipped;renderFlashcard();playTone('click');};
    $('#btn-card-prev').onclick=()=>step(-1);$('#btn-card-next').onclick=()=>step(1);
    $('#card-again').onclick=()=>mark(false);$('#card-known').onclick=()=>mark(true);
    EOT.cardSwipe(scene,'#flash-scene',step);
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'){
        if(spot)closeSpotlight();else if($('#student-modal').classList.contains('is-open'))exitStudentView();
        return;
      }
      if(e.target!==scene||state.activeTab!=='library')return;
      if(e.key===' '||e.key==='Enter'){e.preventDefault();scene.click();}
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1);}
    });
    // Library filters (populate tracks dynamically from EOT_TRACKS)
    var trackSel = $('#sel-lib-track');
    if (trackSel && TRACKS.length) {
      TRACKS.forEach(function (t) {
        var opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = t.short || t.name;
        trackSel.appendChild(opt);
      });
      trackSel.onchange = function () { state.libTrack = trackSel.value; renderLibrary(); };
    }
    var subjSel = $('#sel-lib-subject');
    if (subjSel) subjSel.onchange = function () { state.libSubject = subjSel.value; renderLibrary(); };
    var searchInp = $('#inp-lib-search');
    if (searchInp) searchInp.oninput = function () { state.libQuery = searchInp.value; renderLibrary(); };

    resetSession();selectSet(state.currentSet.id,false);
    const params=new URLSearchParams(location.search),pin=params.get('join');
    if(params.get('mode')==='wall'||params.get('mode')==='library')switchTab(params.get('mode'));
    if(/^\d{6}$/.test(pin)){
      openStudentModal(pin);
      if(params.get('enter')==='1')connectRoom(pin,'student');
    }else if(params.get('host')==='1'){
      history.replaceState(null,'',location.pathname);
      connectRoom(state.pin,'teacher');
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
  else init();
})();