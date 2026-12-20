/* Convert the published library once, retaining the original answer contracts. */
window.StudioLesson = (function(E) {
  'use strict';
  function questions(set) {
    let rows;
    if(set.game==='order') rows=set.data.rounds.map(r=>{
      const steps=r.steps.slice(), right=steps.join(' ');
      const alternatives=[right,steps.slice().reverse().join(' '),steps.slice(1).concat(steps[0]).join(' ')];
      const options=E.shuffle([...new Set(alternatives)]);
      return {q:r.prompt,options,answer:options.indexOf(right)};
    });
    else if(set.game==='board') rows=set.data.categories.flatMap(c=>c.questions.map(q=>({
      q:c.name+' · '+q.points+' điểm\n'+q.q, fill:[String(q.a)], short:true
    })));
    else rows=E.toQuiz(set,set.game);
    return rows.map((q,i)=>{
      const id=set.id+'-'+i;
      if(q.fill){
        if(!q.fill.length || q.fill.some(k=>!String(k).trim()))throw Error('Thiếu đáp án điền từ ở '+id);
        return {...q,id,kind:'fill',shape:q.short?{p:[q.q+' ',''],lg:[1],sz:[20]}:E.fillShape(q.q)};
      }
      if(!q.options || q.options.length<2 || !Number.isInteger(q.answer) || !q.options[q.answer]){
        throw Error('Cần kiểm tra lựa chọn và đáp án của '+id);
      }
      const explain=q.explain || (q.q==='She ___ to school every day.' ?
        '“Every day” diễn tả thói quen. Với “she”, động từ “go” ở hiện tại đơn có dạng “goes”.' : '');
      return {...q,id,kind:'mc',explain};
    });
  }
  function cards(set){
    return E.toCards(set).map((c,i)=>({
      id:set.id+'-'+i,front:c.f,back:c.b,note:[c.d,c.x,c.n].filter(Boolean).join(' · ')
    }));
  }
  function grade(q,choice){
    if(q.fill){
      if(!Array.isArray(choice) || choice.length!==q.fill.length ||
        choice.some(v=>typeof v!=='string'||!v.trim()||v.length>400))return null;
      const marks=E.fillMark(q.fill,choice);
      return {choice,marks,correct:marks.every(m=>m==='ok')};
    }
    if(!Number.isInteger(choice)||choice<0||choice>=q.options.length)return null;
    return {choice,correct:q.answer===choice};
  }
  function prompt(q){
    return q.fill&&!q.short?E.fillPlain(q.q,false):q.q;
  }
  function answer(q){
    return q.fill?q.fill.map(k=>E.fillAlts(k).join(' / ')).join(' · '):q.options[q.answer];
  }
  function publicQuestion(q){
    if(!q)return null;
    return {id:q.id,q:prompt(q),kind:q.kind,opts:q.options,shape:q.shape};
  }
  return {questions,cards,grade,prompt,answer,publicQuestion};
})(window.EOT);
