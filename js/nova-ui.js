/* Shared illustrations and classroom wayfinding. No network or assessment state. */
(function(E){
  'use strict';
  const glyphs={
    bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7Z"/>',
    cap:'<path d="m2 9 10-5 10 5-10 5Z M6 12v5q6 4 12 0v-5 M22 10v6"/>',
    arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
    grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    student:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2Z"/>',
    play:'<path d="M7 4v16l13-8Z" fill="currentColor"/>',
    speech:'<path d="M5 4h14q3 0 3 3v8q0 3-3 3H9l-6 4 1-5q-2 0-2-3V7q0-3 3-3Z"/><path d="M7 9h10m-10 4h6"/>',
    cards:'<rect x="8" y="5" width="12" height="16" rx="2"/><path d="M15 5V3L3 4l1 15h4m4-9h4m-4 4h3"/>',
    book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
    pen:'<path d="m15 5 4 4M4 20l5-1L21 7q1-2-4-4L5 15Z"/>',
    stars:'<path d="m10 3 2.3 6.7L19 12l-6.7 2.3L10 21l-2.3-6.7L1 12l6.7-2.3ZM19 2v6m-3-3h6"/>'
  };
  function icon(name){return '<svg aria-hidden="true" class="nu-icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none">'+glyphs[name]+'</svg>';}
  function pose(name,cls){
    return '<img class="nu-pose '+(cls||'')+'" src="'+E.asset('assets/nova/'+name+'.webp')+'" width="320" height="320" alt="" draggable="false">';
  }
  function sky(){
    return '<div class="nu-sky" aria-hidden="true"><b></b><b></b><b></b><em></em><em></em><em></em><i></i><i></i><i></i></div>';
  }
  function orbit(){
    return '<svg class="nu-orbit" viewBox="0 0 390 320" fill="none" aria-hidden="true">'+
      '<path d="M41 244C-15 191 43 129 167 104S329 118 329 84 271 75 308 50q16-11 37-12" stroke="#fff" stroke-width="3" stroke-dasharray="6 7" stroke-linecap="round"/>'+
      '<g transform="translate(325 18) rotate(-12 26 22)" stroke="#5543aa" stroke-linejoin="round" stroke-width="2"><path fill="#8879f7" d="M0 13 58 0 35 45 22 28 11 36 12 22Z"/><path fill="#fff" d="M0 13 58 0 12 22Z"/><path fill="#cec6ff" d="M11 36 12 22 58 0 22 28Z"/></g>'+
      '<g fill="#fff"><path d="m47 75 6 17 16 5-16 5-6 19-6-19-16-5 16-5Z"/><path d="m323 177 5 13 12 4-12 5-5 13-4-13-12-5 12-4Z"/></g></svg>';
  }
  const illustrations={
    arena:'<g transform="rotate(38 56 55)"><path fill="#f77849" d="M41 76q14 51 28 0Z"/><path fill="#ffe1b2" d="M48 75q7 34 14 0Z"/><path fill="#7654c9" d="M41 42Q20 52 26 83l16-12h26l16 12Q91 52 69 42Z"/><path fill="#5371ca" d="M39 67h32l-3 11H42Z"/><path fill="#e2efff" d="M55 6Q28 25 39 70h32Q82 25 55 6Z"/><path fill="white" stroke="none" d="M54 12Q33 35 42 67h8Q44 39 54 12"/><path fill="#fa5667" d="M55 6q-10 7-15 20h30Q65 13 55 6Z"/><circle cx="55" cy="44" r="12" fill="#6856b4"/><circle cx="55" cy="44" r="8" fill="#52def7"/><path stroke="#fff" d="M50 44q0-3 4-5"/></g>',
    study:'<g transform="rotate(-13 56 56)"><rect x="21" y="24" width="58" height="71" rx="10" fill="#9471e8"/><rect x="24" y="20" width="58" height="71" rx="10" fill="#fc94be"/><g transform="rotate(22 62 57)"><rect x="34" y="19" width="59" height="73" rx="10" fill="#a899fa"/><rect x="34" y="14" width="59" height="73" rx="10" fill="#fff"/><rect x="41" y="21" width="45" height="38" rx="6" fill="#d7ccff" stroke="none"/><path d="M52 51 63 29 74 51M56 44h14" stroke="#6642bf" stroke-width="5" fill="none"/><path d="M46 68h35M46 76h21" stroke="#9d8dd5" stroke-width="4"/></g></g>',
    wall:'<path fill="#49b3c1" d="M13 47q0-22 28-22h10q23 0 23 25T45 75H31L15 85l4-17q-6-7-6-21Z"/><path fill="#96f3ee" d="M11 42q0-22 28-22h10q23 0 23 25T43 70H29L13 80l4-17q-6-7-6-21Z"/><path fill="#ffc3cf" d="M37 63q0-23 31-23t31 25q0 12-8 17l4 15-18-10H63Q37 87 37 63Z"/><path fill="#fff" d="M37 59q0-23 31-23t31 25q0 12-8 17l4 15-18-10H63Q37 83 37 59Z"/><g fill="#7154ac" stroke="none"><circle cx="54" cy="60" r="4"/><circle cx="68" cy="60" r="4"/><circle cx="82" cy="60" r="4"/></g><path d="M24 38q1-8 12-8" fill="none" stroke="#fff" stroke-width="4"/>',
    wheel:'<path fill="#6886de" d="M50 69 36 99h40L62 69Z"/><rect x="28" y="94" height="8" width="55" rx="4" fill="#fff"/><circle cx="56" cy="54" r="39" fill="#c7709b"/><circle cx="56" cy="49" r="39" fill="#fff"/>'+
      ['#ff8385','#b7a0fc','#69e1da','#ffbfd1','#98c8ff','#ff9672','#a38afc','#8ee1ff'].map((c,i)=>'<path d="M56 49V16a33 33 0 0 1 23.33 9.67Z" fill="'+c+'" stroke-width="1.6" transform="rotate('+i*45+' 56 49)"/>').join('')+
      '<circle cx="56" cy="49" r="9" fill="white"/><path d="M46 7h20L56 27Z" fill="#ff596d"/>'
  };
  function art(name){
    return '<svg class="nu-art" viewBox="0 0 112 112" aria-hidden="true" stroke="#473d79" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+illustrations[name]+'</svg>';
  }
  function url(studio){
    if(window.EOT_INLINE_ASSETS)return studio?'Studio-4.html':'Teach-4.html';
    return studio?'studio.html':'index.html';
  }
  function welcome(studyId,count){
    const studio=url(true);
    function tile(key,label,note,action){
      const tag=action.startsWith('href')?'a':'button';
      return '<'+tag+' class="nu-tile nu-'+key+'" '+action+'>'+art(key)+'<span><strong>'+label+'</strong><small>'+note+'</small></span>'+icon('arrow')+'</'+tag+'>';
    }
    return '<div class="nu-home wrap">'+
    '<section class="nu-hero">'+sky()+
    '<div class="nu-welcome"><span class="nu-role">'+icon('cap')+' Dành cho giáo viên</span><h1>Cùng <span>NOVA</span><br>vào lớp thôi!</h1>'+
    '<p>Chọn bài, mở phòng và cùng cả lớp trả lời trực tiếp.</p>'+
    '<div class="nu-start"><a class="btn btn-primary" href="'+studio+'?host=1">'+icon('play')+'Mở lớp ngay</a><a href="#library" class="nu-link">'+icon('book')+'Chọn bộ đề</a></div></div>'+
    '<div class="nu-mascot">'+orbit()+pose('wave')+'</div>'+
    '<form class="nu-ticket" id="home-join" novalidate><span class="nu-role">'+icon('student')+' Dành cho học viên</span>'+
    '<label for="hj-pin">Nhập mã phòng</label><input id="hj-pin" inputmode="numeric" maxlength="7" pattern="[0-9 ]{6,7}" autocomplete="off" placeholder="000 000" aria-describedby="hj-msg">'+
    '<p class="form-msg" id="hj-msg" role="status"></p><button class="btn btn-primary" type="submit">Vào phòng'+icon('arrow')+'</button>'+
    '<label class="nu-channel"><span>Loại phòng</span><select id="nu-channel"><option value="studio">Studio</option><option value="classic">Đấu trường / Thảo luận</option></select></label></form></section>'+
    '<div class="nu-title"><h2>Chọn hoạt động</h2><a href="#library">Thư viện '+count+' bộ đề '+icon('arrow')+'</a></div>'+
    '<div class="nu-choices">'+tile('arena','Đấu trường','Thi đua cả lớp','href="#arena"')+
    tile('study','Thẻ ghi nhớ','Lật thẻ và tự ôn','type="button" data-study="'+E.esc(studyId)+'"')+
    tile('wall','Tường bài viết','Viết và góp ý','href="'+studio+'?mode=wall"')+
    tile('wheel','Vòng quay','Chọn lượt chơi','href="#wheel"')+'</div></div>';
  }
  function companion(section){
    const greetings={
      library:['point','Chọn một bộ đề để chơi, ôn thẻ hoặc giao bài.'],
      mysets:['wave','Bộ đề của thầy cô, sẵn sàng cho tiết học.'],
      path:['run','Chọn lộ trình rồi tìm bài muốn luyện.'],
      editor:['think','Soạn câu hỏi và xem trước khi giao cho lớp.'],
      arena:['cheer','Chọn bộ đề để mở phòng thi đua.'],
      study:['think','Thử nhớ trước khi lật thẻ.'],
      exam:['point','Đọc kỹ đề và kiểm tra từng câu.'],
      wheel:['cheer','Ai sẽ đến lượt tiếp theo?'],
      discuss:['point','Mời cả lớp cùng chia sẻ.'],
      join:['wave','Nhập mã phòng trên màn chiếu.'],
      play:['cheer','Cùng bắt đầu nào!'],
      assign:['point','Chọn cách giao bài.']
    };
    const target=document.getElementById('view'), data=greetings[section];
    if(!data||!target)return;
    const inside=target.querySelector(':scope > .wrap.page');
    const panel=document.createElement('aside');panel.className='nu-guide';panel.setAttribute('aria-label','NOVA');
    panel.innerHTML=pose(data[0])+'<span>'+data[1]+'</span>';
    if(inside)inside.prepend(panel);
    else target.prepend(panel);
  }
  E.NovaUI={icon,pose,sky,orbit,url,welcome,companion,art};
})(window.EOT);
