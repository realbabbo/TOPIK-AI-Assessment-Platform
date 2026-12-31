// 두 시연에서 같은 모의 문항과 4점 예시만 사용한다. 실제 채점 모형이나 공식 배점은 적용하지 않는다.
const writingPrompt='친구에게 만날 요일과 장소를 알려 주세요.';
const writingSamples=['토요일에 만나요.','토요일에 학교에서 만나요.','학교에서 만나요.','내일 봐요.','토요일 학교 만나요.'];
const writingLabels=['요일만','요일과 장소','장소만','둘 다 누락','조사 누락'];
const writingReveal='위원 채점 후 AI 근거 공개';
function writingExample(index,a,b){
 const answer=writingSamples[index];
 if(!answer)return null;
 const day=+answer.includes('토요일'),place=+answer.includes('학교'),expr=index===4?1:2;
 const content=day+place,point=content+expr;
 const gap=(!day&&!place)?'요일·장소 누락':!place?'장소 누락':!day?'요일 누락':'요일·장소 충족';
 const reason=(!day&&!place)?'요일과 장소는 내용 및 과제수행에서만 각각 1점 감점합니다.':content<2?gap+'은 내용 및 과제수행에서만 1점 감점합니다.':expr<2?'조사 누락은 언어사용에서만 1점 감점합니다.':'요일과 장소를 모두 밝히고 조사도 바르게 썼습니다.';
 const review=a!==b||a!==point;
 const decision=review?'제3위원 재심':'점수 일치';
 const action=review?'제3위원이 원답안과 채점기준을 대조하고 최종 점수와 사유를 기록합니다.':'위원이 근거를 확인한 뒤 최종 점수를 확정합니다.';
 return {answer,day,place,expr,point,content,review,gap,reason,decision,action};
}
