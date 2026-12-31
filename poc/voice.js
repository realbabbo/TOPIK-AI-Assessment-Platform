/* TOPIK speaking comparison. No network, microphone or speech synthesizer. */
const SpeechDemo = (() => {
  const {samples,sources}=VoiceData;
  const $v=id=>document.getElementById('sv-'+id);
  const strip=s=>s.normalize('NFC').replace(/[^가-힣]/g,'');
  const safe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const percent=(num,den)=>den?Number((100*num/den).toFixed(2))+'%':'해당 없음';
  const mark=(text,i)=>i===1?safe(text):safe(text).replace(/밥(를|을)/,(_,p)=>'<strong class="sv-word '+(p==='를'?'sv-wrong':'')+'">밥'+p+'</strong>');
  const icon=t=>'<svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="currentColor"><path d="'+(t==='stop'?'M4 4h12v12H4z':t==='pair'?'M2 3L10 10L2 17ZM10 3L18 10L10 17Z':'M5 2L18 10L5 18Z')+'"/></svg>';
  let model=1,rate=1,session=null;
  // The full program supplies its existing C character edit distance.
  // The standalone player uses the same unit (a composed Hangul syllable).
  function edits(a,b){
    let row=Array.from({length:b.length+1},(_,i)=>i);
    for(const c of a){const next=[row[0]+1];
      for(let j=0;j<b.length;j++)next.push(Math.min(row[j+1]+1,next[j]+1,row[j]+Number(c!==b[j])));
      row=next;
    }
    return row[b.length];
  }
  function measure(m=model,distance=edits){
    let n=0,d=0,wrong=0,kept=0;
    const rows=samples.map(x=>{
      const a=strip(x.reference),b=strip(x.original[m].text);
      const count=a.length,delta=distance(a,b);
      n+=count;d+=delta;
      if(a.includes('밥를')){wrong++;if(b.includes('밥를'))kept++;}
      return {id:x.id,delta,count};
    });
    return {n,d,wrong,kept,cer:percent(d,n),preservation:percent(kept,wrong),rows};
  }
  function playButton(key,text,css=''){
    return '<button type="button" class="sv-btn '+css+'" data-sv-play="'+key+'" aria-pressed="false">'+icon(key==='pair'?'pair':'play')+text+'</button>';
  }
  function wave(id){
    return '<span class="sv-wave" aria-hidden="true">'+VoiceFiles[id].wave.map(y=>'<i style="height:'+y+'%"></i>').join('')+'</span>';
  }
  function row(id){
    const rec=samples[id-1];
    return '<div class="sv-line" id="sv-row'+id+'"><button type="button" class="sv-sample" data-sv-play="'+id+'" aria-label="'+id+'번 원음 듣기" aria-pressed="false"><span class="sv-num">'+icon()+' '+id+'번</span>'+wave(id)+'</button>'+
       '<span class="sv-ref"><span class="sv-m">원음</span>'+mark(rec.reference,id)+'</span>'+
       '<span class="sv-asr" id="sv-text'+id+'"><span class="sv-m">전사</span>'+mark(rec.original[model].text,id)+'</span></div>';
  }
  function choices(){
    return '<select aria-label="자동 전사 결과 선택" id="sv-model">'+sources.map((s,j)=>'<option value="'+j+'" '+(j===model?'selected':'')+'>'+s+'</option>').join('')+'</select>';
  }
  function panel(distance,inline=true){
    const r=measure(model,distance);
    return '<section class="sv" aria-label="실제 녹음과 자동 전사 비교"><div class="sv-heading"><span>말하기 평가 1번　·　실제 녹음 3건</span>'+
     (inline?'<button class="sv-link" data-sv-page="synthetic">기존 합성음 사례</button>':'<button class="sv-link" data-sv-page="evidence">측정 근거</button>')+'</div>'+
     '<h1>‘밥를’과 ‘밥을’, 두 발화 모두 ‘밥을’로 전사</h1>'+
     '<div class="sv-tools">'+playButton('pair','2·3번 이어 듣기','sv-primary')+playButton('word','두 어절만 듣기')+
     '<button class="sv-btn" type="button" id="sv-speed" aria-label="0.75배속 느리게 듣기" aria-pressed="'+(rate!==1)+'">0.75배속</button>'+
     '<button class="sv-btn" type="button" id="sv-stop" disabled>'+icon('stop')+'정지</button>'+
     '<span id="sv-now" role="status" aria-live="polite">재생 대기</span></div>'+
     '<div class="sv-compare"><div class="sv-head"><span>녹음 듣기</span><span>원음 기준 전사</span><label>자동 전사 '+choices()+'</label></div>'+
     row(2)+row(3)+row(1)+'</div>'+
     '<div class="sv-metrics"><div>문자 오류율 <strong id="sv-cer">'+r.cer+'</strong><span>'+r.d+'/'+r.n+'자</span></div>'+
     '<div>조사 오류 보존율 <strong id="sv-pres">'+r.preservation+'</strong><span>'+r.kept+'/'+r.wrong+'건</span></div></div>'+
     '<div class="sv-action"><b>위원 재검토</b>2번의 조사 오류가 전사에서 사라졌습니다. 언어사용은 원음으로 확인합니다.</div>'+
     '<div class="sv-foot"><span>화자 1명 · 시연용 3문장의 사전 인식 결과</span>'+
     '<button class="sv-link" data-sv-page="evidence">모델별 수치와 산출 근거</button></div></section>';
  }
  function evidence(){
    const scores=[1,2].map(m=>'<div class="sv-evidence-line"><b>'+sources[m]+'</b>'+[2,3].map(i=>'<span>'+i+'번　'+samples[i-1].original[m].wordScore.toFixed(4)+'</span>').join('')+'</div>').join('');
    return '<section class="sv sv-ev"><div class="sv-heading"><span>본문 74쪽 · 기술 별첨 21쪽</span><button class="sv-link" data-sv-page="main">녹음 비교로 돌아가기</button></div>'+
    '<h1>원음 기준 전사와 세 가지 자동 전사</h1>'+
    '<p>같은 화자가 시연용 문장 3개를 녹음했습니다. 2번은 조사 선택 오류를 의도한 발화입니다. 원고와 청취 결과를 기준으로 대조했습니다.</p>'+
    samples.map(x=>'<div class="sv-case"><b>'+x.id+'번　'+mark(x.reference,x.id)+'</b>'+x.original.map((v,i)=>'<div><span>'+sources[i]+'</span><span>'+mark(v.text,x.id)+'</span></div>').join('')+'</div>').join('')+
    '<h2>‘밥을’에 부여한 단어 점수</h2>'+scores+
    '<p>원본 녹음에 대한 모델의 토큰 확률 평균입니다. 발음 평가 점수나 조사 오류를 탐지할 확률로 해석할 수 없습니다.</p>'+
    '<h2>측정 방법</h2><p>두 Whisper 모델에는 정답 원고를 주지 않고 각 녹음을 한국어로 따로 전사했습니다. 재생용으로 앞뒤 여백을 줄인 뒤에도 두 모델의 전사 내용은 문장부호를 제외하면 같았습니다. 첨부 전사문의 인식 엔진은 확인되지 않았습니다.</p>'+
    '<p><b>문자 오류율</b>　공백과 문장부호를 뺀 13자, 10자, 10자 중 2번에서 한 글자 대치(를 → 을). 각 전사 방식의 오류율은 1/33자, 3.03%입니다.</p>'+
    '<p><b>조사 오류 보존율</b>　세 전사 모두 2번의 ‘밥를’을 ‘밥을’로 기록해 한 건 중 보존한 오류는 없습니다. 세 전사 방식을 독립 표본으로 합산하지 않습니다.</p>'+
    '<p>기존 합성음 13자 중 3자 오류와 제안서의 100자 판정 예시는 이 실측과 별개입니다. 이 화면은 사전 전사 결과를 대조합니다. 새 음성 인식과 점수 산출은 실행하지 않으며, 이 사례만으로 전체 성능을 추정할 수 없습니다.</p>'+
    '<button class="sv-link" data-sv-page="main">녹음 비교로 돌아가기</button></section>';
  }
  // Keep both takes in one PCM stream so the second starts on touch devices too.
  const cache={};
  function stream(key){
    if(cache[key])return cache[key];
    const word=key==='word',ids=word||key==='pair'?[2,3]:[Number(key)];
    const bytes=ids.map(id=>Uint8Array.from(atob(VoiceFiles[id][word?'word':'full']),c=>c.charCodeAt(0)));
    const pad=word?3200:0,gap=word?14720:5120;
    const result=new Uint8Array(44+2*pad+bytes.reduce((n,b)=>n+b.length-44,0)+(ids.length-1)*gap);
    result.set(bytes[0].subarray(0,44));
    const view=new DataView(result.buffer);view.setUint32(4,result.length-8,true);view.setUint32(40,result.length-44,true);
    let pos=44+pad;
    const cues=bytes.map((b,j)=>{
      const start=(pos-44)/32000;result.set(b.subarray(44),pos);pos+=b.length-44;
      const end=(pos-44)/32000;pos+=gap;
      return {id:ids[j],start,end};
    });
    let raw='';for(let n=0;n<result.length;n+=8192)raw+=String.fromCharCode(...result.subarray(n,n+8192));
    return cache[key]={src:'data:audio/wav;base64,'+btoa(raw),cues};
  }
  const buttons=()=>Array.from(document.querySelectorAll('[data-sv-play]'));
  function clearUI(){
    if(!$v('now'))return;
    for(const x of samples){const row=$v('row'+x.id);row.classList.remove('sv-current');row.style.removeProperty('--progress');}
    for(const b of buttons())b.setAttribute('aria-pressed','false');
    $v('stop').disabled=true;
  }
  function halt(message='재생 대기'){
    const s=session;session=null;
    if(s){cancelAnimationFrame(s.raf);s.a.pause();s.a.onended=s.a.onerror=null;s.a.removeAttribute('src');s.a.load();clearUI();}
    if($v('now'))$v('now').textContent=message;
  }
  function listen(key){
    if(session?.key===key){halt('정지');return;}
    halt();
    const {src,cues}=stream(key),a=new Audio(),s={key,a,raf:0};
    session=s;
    const update=()=>{
      if(session!==s)return;
      const time=a.currentTime, cue=cues.find(c=>time<c.end)||cues.at(-1),id=cue.id;
      if(s.last!==id){
        clearUI();s.last=id;
        $v('row'+id).classList.add('sv-current');
        for(const b of buttons())b.setAttribute('aria-pressed',String(b.dataset.svPlay===key));
        $v('now').textContent=id+'번 재생 중';$v('stop').disabled=false;
      }
      const x=samples[id-1];
      const offset=key==='word'?x.wordCut[0]-x.cut[0]:0;
      const pos=offset+Math.max(0,time-cue.start);
      $v('row'+id).style.setProperty('--progress',Math.min(100,pos*100/x.length)+'%');
      s.raf=requestAnimationFrame(update);
    };
    function fail(){if(session===s)halt('재생 실패 · 다시 눌러 주세요');}
    a.onended=()=>{if(session===s)halt('재생 완료');};
    a.onerror=fail;a.preload='auto';a.defaultPlaybackRate=rate;a.src=src;a.playbackRate=rate;a.preservesPitch=true;
    try{a.play().catch(fail);update();}catch(e){fail();}
  }
  function bind({pause,page,record=()=>{}}){
    document.addEventListener('click',e=>{
      const b=e.target.closest('button');if(!b)return;
      const {svPlay,svPage}=b.dataset;
      if(svPlay){pause();listen(svPlay);record(svPlay);return;}
      if(svPage){pause();halt();page(svPage);return;}
      if(b.id==='sv-stop'){halt('정지');return;}
      if(b.id==='sv-speed'){
        pause();rate=rate===1 ? .75 : 1;
        if(session)session.a.playbackRate=rate;
        b.setAttribute('aria-pressed',String(rate!==1));
        if(!session&&$v('now'))$v('now').textContent=rate===1?'기본 속도':'0.75배속';
      }
    });
    document.addEventListener('change',e=>{
      if(e.target.id!=='sv-model')return;
      pause();model=Number(e.target.value);
      for(const x of samples)$v('text'+x.id).innerHTML='<span class="sv-m">전사</span>'+mark(x.original[model].text,x.id);
      const r=measure();$v('cer').textContent=r.cer;$v('pres').textContent=r.preservation;
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();});
    document.addEventListener('pagehide',()=>halt());
  }
  function reset(){halt();model=1;rate=1;}
  return {panel,evidence,bind,halt,reset,measure,stream};
})();
