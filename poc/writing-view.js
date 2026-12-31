let revealTimer;
function writingCase(s){
 const idx=examples.indexOf(s.q), normalized=s.q.normalize('NFC').trim().replace(/[.。!！]$/,'');
 const pos=writingSamples.findIndex(t=>t.slice(0,-1)===normalized);
 const a=risk(),r=a===0?writingExample(pos,s.writerA,s.writerB):null;
 const why=a===1?'채점 지시가 포함된 답안입니다.':a===2?'기기 신호를 확인하세요.':a===-1?'입력 또는 기록이 부족합니다.':'모의 답안 5개에 포함되지 않은 답안입니다.';
 const opts=[0,1,2,3,4].map(x=>x+'점');
 const menu=sel('example',[...writingLabels,'주제 이탈','지시문 삽입','유효 문자 없음','직접 입력'],idx<0?examples.length:idx,'답안 예시');
 let h=title('05B　쓰기 자동채점　/　모의 문항 · 가상 4점 척도',writingPrompt);
 h+='<div class="row wrap wrow">'+menu+'<input id="answer" aria-label="쓰기 예시 답안" maxlength="210" value="'+esc(s.q)+'" placeholder="개인정보 없이 입력하세요">'+btn('답안 적용','answer')+'</div>';
 if(r){
  h+='<div class="row wrap wrow"><b>독립 채점</b><label>위원 A '+sel('writerA',opts,s.writerA,'위원 A')+'</label><label>위원 B '+sel('writerB',opts,s.writerB,'위원 B')+'</label>'+btn(s.shown?'점수 다시 입력':writingReveal,'revealWrite','primary')+'</div>';
  if(s.shown){
   h+='<div class="weval"><b>내용 및 과제수행 '+r.content+'점 + 언어사용 '+r.expr+'점 = AI 총점 '+r.point+'점</b> '+flag(r.decision,r.review)+'</div>'+
    '<div class="wreason">'+r.reason+' '+r.action+'</div>';
  }else h+=note('두 위원이 각각 점수를 기록한 뒤 AI 점수와 근거를 공개합니다.');
 }else h+=note('자동채점 보류　'+why+' 위원이 원답안을 확인합니다.',true);
 return h+'<div class="row wrap wrow">'+jump(13,'별도 모형 검증 15건 ›')+btn('민지 OMR','pbt')+'<small>실증 대상　IBT 쓰기 1번</small></div>';
}
function scheduleWriting(direct=false){
 clearTimeout(revealTimer);
 if((playing||direct)&&step===12&&branch===2&&tab===0&&!state.shown){
  revealTimer=setTimeout(()=>{
   if((!playing&&!direct)||step!==12||branch!==2||tab!==0)return;
   state.shown=true;render();
  },3000/Number($('speed').value));
 }
}
