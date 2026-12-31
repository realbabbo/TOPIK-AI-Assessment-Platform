# 한국어능력시험(TOPIK) 시연 프로그램

## 본문 · 4대 PoC(Proof of Concept, 개념 실증)

[**▶ PoC Start**](https://topik-assessment-lab.realbabbo.chatgpt.site/poc/) · 문항 자동출제, 객관식 점수 환산, 쓰기 자동채점, 말하기 자동채점을 19단계로 자동 시연합니다.

[두 프로그램 오프라인 실행본 받기](https://topik-assessment-lab.realbabbo.chatgpt.site/TOPIK_82.zip) · 압축을 푼 뒤 **01_PoC/PoC Start.html** 또는 **02_Simulator/00_START.html**을 엽니다.

## 추가 제안 · (가칭)통합 TOPIK 시뮬레이터

[**▶ Simulator Start**](https://topik-assessment-lab.realbabbo.chatgpt.site/simulator/) · [조건 직접 변경](https://topik-assessment-lab.realbabbo.chatgpt.site/simulator/?manual=1) · [시뮬레이터만 받기](https://topik-assessment-lab.realbabbo.chatgpt.site/simulator/TOPIK_Demo.zip)

교육원이 답안 누락과 중복을 확인하고 처리량과 채점 시간을 바꿔 투자 대안별 효과를 비교할 수 있습니다. 90초 자동 시연에는 모의자료를 사용합니다.

## 쓰기 자동채점 ㅣ 제안요약서 v0.86 본문 19·72쪽

**친구에게 만날 요일과 장소를 알려 주세요.** → “토요일에 만나요.”

1. 위원 A와 위원 B가 각각 3점과 4점을 기록한 뒤 AI 점수와 근거를 공개합니다.
2. 토요일은 명시했고 장소는 빠졌습니다. 장소 누락은 내용 및 과제수행에서만 한 번 감점합니다. 내용 및 과제수행 1점과 언어사용 2점을 합해 가상 4점 척도에서 총 3점입니다.
3. 위원 점수가 달라 제3위원 재심으로 보냅니다. 제3위원이 원답안과 채점기준을 대조하고 최종 점수와 사유를 기록합니다. 시연에서는 점수를 자동 확정하지 않습니다.

실증 대상은 IBT(Internet-Based Test, 인터넷 기반 시험) 쓰기 1번과 말하기 평가 1번 원음입니다. 화면은 기능명으로 표시합니다. 이 예시는 실제 시험 문항이나 공식 배점과 무관합니다. 별도 합성 답안 15건은 기존 과제 수행 분류 모형의 검증 자료입니다.

[쓰기 시연 바로가기](https://topik-assessment-lab.realbabbo.chatgpt.site/poc/?area=write) · [쓰기 조건 변경](https://topik-assessment-lab.realbabbo.chatgpt.site/simulator/?step=write) · [두 프로그램 공통 계산 코드](poc/writing.js) · [시연 화면 코드](poc/writing-view.js)

## 시뮬레이터 실행 방법

압축을 풀고 **00_START.html**을 열면 설치나 로그인 없이 여섯 단계가 15초씩 진행됩니다. **START.html**은 자동 재생 없이 열립니다. 왼쪽에서 단계를 고른 다음 조건을 바꾸면 실행 결과와 판정 근거가 바뀝니다. **실행 기록**으로 변경 순서를 확인하고 **결과 저장**으로 이 창의 입력값과 결과를 내려받을 수 있습니다.

1. 누락 답안을 보완해 확인 건수가 어떻게 달라지는지 확인합니다.
2. 출제한 문항과 기출이 같거나 판본이 다를 때 모의 게시를 보류합니다.
3. 점수 환산표의 11개 행을 검사하고 430점과 431점의 등급을 대조합니다.
4. 쓰기 자동채점에서 두 위원이 독립 채점한 뒤 AI 점수와 근거를 공개합니다.
5. 말하기 자동채점에서 인식문을 바꿔 문자 오류율과 재검토 조건을 확인합니다.
6. 물량과 구축비, 채점·검토 시간을 바꿔 투자 순위가 뒤바뀌는 조건을 확인합니다.

## 검산

화면은 브라우저에서 자바스크립트로 실행됩니다. 우측의 C 코드는 같은 판정 규칙을 별도로 확인하기 위한 소스입니다. C11 컴파일러가 있는 환경에서 **make -s verify**를 실행하면 33건의 검산 결과가 출력됩니다. Windows에서는 컴파일러가 있으면 **VERIFY.cmd**를 사용할 수 있습니다. 컴파일러가 없어도 **검산.html**에서 브라우저 계산을 재검사할 수 있습니다.

[모의자료와 검증 범위](docs/VALIDATION.md) · [C 원본](src/topik.c) · [검산 결과](tests/reference.csv) · [파일 목록](MANIFEST.csv)

현행 문제은행의 실제 등록, 신규 모형 학습, 음성 인식과 원음 채점, 실제 운용 환경의 인수시험은 보유 자료와 발주기관의 승인 환경에서 별도로 검증합니다.
