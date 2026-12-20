/* One controller per room. Only the host accepts work and computes marks.
   State snapshots carry receipts, a manifest and at most one changed article.
   Full content is requested on join or a missed revision, via the shared relay. */
window.TeachingRoom = function (ui) {
  'use strict';
  const net = window._EOT_LIVE_CTX;
  const uid = net.newId;
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj,key);
  let conn, generation=0, pin='', epoch='', role='', id='', key='', sequence=0;
  let pending, deadline, pulse, lastSeen, roster, receipts, wall, wallId, rev, need, remote, cache;
  const stored = () => 'eot.studio.'+pin;
  function remember() {
    if (!pin || !epoch || role!=='student') return;
    try { sessionStorage.setItem(stored(),JSON.stringify({id,epoch,sequence,progress:ui.save()})); } catch (_) {}
  }
  function push() {
    if(conn && role==='student') conn.setState({studio:true,epoch,need,cmd:pending && pending.message});
  }
  function emit(change) {
    if(!conn || role!=='teacher') return;
    conn.setState({studio:true,epoch,rev:++rev,arena:ui.arena(),prompt:ui.prompt(),receipts,
      wallId, list:wall.map(p=>[p.id,p.rev,p.votes]),patch:change||null});
  }
  function publish(changed) {
    if(!conn || role!=='teacher') return;
    const items=ui.visible();
    const structural = !wallId || wall.length!==items.length || items.some((p,i)=>p.rev!==wall[i].rev || p.id!==wall[i].id);
    wall=items;
    if(structural){
      wallId=uid();
      conn.setContent(wallId,wall,true);
    }
    emit(structural && changed ? wall.find(p=>p.id===changed):null);
  }
  function players(rows) {
    let dirty=false, patch;
    for (const row of rows) {
      const who=row.id, data=row.state;
      if (!data || !data.studio || !net.okId(who) || (data.epoch && data.epoch!==epoch)) continue;
      if(!own(roster,who) && Object.keys(roster).length>=60)continue;
      if(roster[who]!==row.on){roster[who]=row.on;dirty=true;ui.attendance(who,row.on);}
      const cmd=data.cmd;
      if(!cmd || data.epoch!==epoch || !Number.isSafeInteger(cmd.seq) || cmd.seq<1)continue;
      if(receipts[who] && cmd.seq<=receipts[who].seq)continue;
      const result=ui.accept(who,cmd) || {error:'Không nhận được nội dung hợp lệ.'};
      receipts[who]={seq:cmd.seq,error:result.error||'',target:result.target||''};
      if(result.changed)patch=result.changed;
      dirty=true;
    }
    if(dirty)publish(patch);
  }
  function reconcile() {
    if (!remote || role!=='student') return;
    const items=[];
    const keys=new Set(remote.list.map(r=>r[0]));
    for(const k of cache.keys()) if(!keys.has(k))cache.delete(k);
    for (const [pid,version,votes] of remote.list) {
      const p=cache.get(pid);
      if(p && p.rev===version)items.push({...p,votes});
    }
    ui.visibleChanged(items);
    const next=items.length!==remote.list.length ? remote.wallId : '';
    if(need!==next){ need=next; push(); }
  }
  function receive(s) {
    if(!s || role!=='student')return;
    if(s.ph==='ended'){close();ui.ended('Giáo viên đã đóng phòng.');return;}
    if(!s.studio || !net.okId(s.epoch) || !Array.isArray(s.list))return;
    lastSeen=Date.now();
    if(epoch && s.epoch!==epoch){close();ui.ended('Phiên trước đã kết thúc. Em hãy vào lại bằng mã mới.');return;}
    if(remote && s.rev<=remote.rev)return;
    epoch=s.epoch; remote=s;
    if(s.patch)cache.set(s.patch.id,s.patch);
    const ack=s.receipts && s.receipts[id];
    if(pending && ack && ack.seq===pending.message.seq) {
      clearTimeout(deadline);
      const done=pending; pending=null;
      push(); done.callback(ack);remember();
    }
    ui.receive(s);
    reconcile();remember();
  }
  function close(){
    generation++;
    clearTimeout(deadline); clearInterval(pulse);
    if(conn)conn.close();
    if(role==='student' && pin)try{sessionStorage.removeItem(stored());}catch(_){}
    conn=null; role=pin=epoch=key=id=need=wallId=''; pending=remote=null;
    roster=receipts=cache=wall=null;
  }
  async function open(code,as,joinKey) {
    close();
    const g=generation;
    pin=code;role=as;
    roster=Object.create(null);receipts=Object.create(null);wall=[];cache=new Map();
    rev=sequence=0;id=uid();lastSeen=Date.now();
    const t=await net.transport();
    if(g!==generation)return;
    const name='studio4-'+pin;
    let link;
    if(role==='teacher') {
      epoch=uid();
      const signing=t.kind==='relay'?await net.roomKey():null;
      if(g!==generation)return;
      key=signing?signing.pub:'';
      link=await t.host(name,{players:rows=>{if(g===generation)players(rows);}},{sign:signing && signing.sign});
    } else {
      let saved;
      try { saved=JSON.parse(sessionStorage.getItem(stored())); } catch (_){}
      if(saved && net.okId(saved.id) && net.okId(saved.epoch)){
        id=saved.id;epoch=saved.epoch;sequence=Number(saved.sequence)||0;
        if(saved.progress)ui.restore(saved.progress);
      }
      const body=net.assembler((v,articles)=>{
        if(g!==generation || (remote && remote.wallId!==v))return;
        for (const p of articles)cache.set(p.id,p);
        reconcile();
      });
      link=await t.join(name,{host:s=>{if(g===generation)receive(s);},part:m=>{if(g===generation)body(m);}},{id,key:joinKey});
    }
    if(g!==generation){link.close();return;}
    conn=link;
    ui.ready(t.kind,key);
    if(role==='teacher')publish();
    else {
      push();
      pulse=setInterval(()=>{
        if(Date.now()-lastSeen>24000)ui.waiting();
      },4000);
    }
  }
  function submit(data,cb) {
    if(!conn || !remote || !epoch){cb({error:'Chưa nối được phòng. Em giữ bài và thử lại nhé.'});return;}
    if(pending && !pending.expired){cb({error:'Đang chờ xác nhận lần gửi trước.'});return;}
    if(pending && JSON.stringify(data)!==pending.identity){
      cb({error:'Hãy gửi lại nội dung đang chờ trước khi gửi bài khác.'});return;
    }
    const message=pending?pending.message:{...data,seq:++sequence};
    pending={message,identity:JSON.stringify(data),callback:cb};
    remember();push();
    clearTimeout(deadline);
    deadline=setTimeout(()=>{
      if(!pending)return;
      pending.expired=true;
      cb({timeout:true,error:'Chưa nhận xác nhận. Bài vẫn ở đây, em có thể gửi lại.'});
    },5500);
  }
  function cancelAnswer(turn){
    if(pending && pending.message.type==='answer' && pending.message.turn!==turn){
      clearTimeout(deadline);pending=null;push();
    }
  }
  return {open,close,publish,submit,cancelAnswer,emit:()=>emit(),uid};
};
