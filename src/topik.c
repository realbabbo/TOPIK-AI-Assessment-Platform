/* Standalone reference implementation. C11. No files or network needed. */
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <uchar.h>
// [intake]
int intake(int missing, int second_copy, int same_content, int first_a, int first_b){
    int mask = 0;
    if (missing) mask |= 1;                         // 마감 보류
    if (second_copy && !same_content) mask |= 2;   // 두 원본 보존
    if (first_a != first_b) mask |= 4;             // 제3위원 검토
    return mask;
}
// [item]
double similarity(const char32_t *a, const char32_t *b){
    int na=0,nb=0,common=0,used[128]={0};
    while(a[na]) ++na;
    while(b[nb]) ++nb;
    if(na<2 || nb<2 || nb>128) return 0.;
    for(int i=0;i<na-1;i++) for(int j=0;j<nb-1;j++)
        if(!used[j] && a[i]==b[j] && a[i+1]==b[j+1]){
            used[j]=1; ++common; break;
        }
    return 2.0*common/(na+nb-2);
}
int publish(double sim,int approved,int version,int answer_count){
    return sim<0.85 && approved && version==2 && answer_count==8;
}
// [score]
int scaled(int raw){return 425+raw;}
int grade(int value){return value>=431?6:5;} // 예시 범위 425~435
int discrepancies(int offset){
    const int reference[11]={425,426,427,428,429,430,431,432,433,434,435};
    int n=0;
    for(int raw=0;raw<=10;raw++){
        int v=scaled(raw)+(raw==5?offset:0);
        n += v!=reference[raw] || grade(v)!=grade(reference[raw]);
    }
    return n;
}
// [write]
int writing(int day,int place,int expression){
    return day + place + expression;  // 내용 및 과제수행 0~2, 언어사용 0~2
}
int arbitrate(int a,int b,int proposed){
    return a!=b || a!=proposed;
}
// [voice]
int distance(const char32_t *a,const char32_t *b){
    int row[129],n=0;
    while(b[n]) if(++n>128) return -1;
    for(int j=0;j<=n;j++) row[j]=j;
    for(int i=1;a[i-1];i++){
        int prev=row[0]; row[0]=i;
        for(int j=1;j<=n;j++){
            int old=row[j], alt=prev+(a[i-1]!=b[j-1]);
            int gap=1+(old<row[j-1]?old:row[j-1]);
            row[j]=alt<gap?alt:gap;
            prev=old;
        }
    }
    return row[n];
}
int hold(int errors,int length,double gap){return length<=0 || 100*errors>10*length || gap>5;}
// [impact]
double value(int k,double volume,double cost,double seconds){
    const double cap[3][3]={{75,45,25},{100,65,35},{105,85,50}};
    const double base[3]={18,25,28}, variable[3]={30,50,58}, op[3]={22,19,21};
    double change=k==1?(seconds-600)/30.0:0;
    double annual=base[k]+volume*(variable[k]+change)-op[k];
    double pv=0;
    for(int t=1;t<=8;t++)
        pv+=(t<=3?-cap[k][t-1]*cost:annual)/pow(1.045,t);
    return pv;
}
// [tests]
#ifndef NO_TEST
static int total,failed;
static void check(const char *name,double v,double e){
    int ok=fabs(v-e)<0.050001;
    total++; failed+=!ok;
    printf("%s,%.5f,%.2f,%s\n",name,v,e,ok?"PASS":"FAIL");
}
int main(void){
    puts("test,actual,expected,status");
    check("receipt-missing",intake(1,1,1,6,2),5);
    check("receipt-same",intake(0,1,1,6,6),0);
    check("receipt-conflict",intake(0,1,0,6,6),2);
    check("item-identical",similarity(U"저는학교에서공부해요",U"저는학교에서공부해요"),1);
    check("item-duplicate",publish(.85,1,2,8),0);
    check("item-rejected",publish(.2,0,2,8),0);
    check("bank-version",publish(.2,1,1,8),0);
    check("bank-result",publish(.2,1,2,7),0);
    check("bank-good",publish(.2,1,2,8),1);
    check("score-430",grade(scaled(5)),5);
    check("score-431",grade(scaled(6)),6);
    check("score-table",discrepancies(0),0);
    check("score-error",discrepancies(1),1);
    check("write-location",writing(1,0,2),3);
    check("write-full",writing(1,1,2),4);
    check("write-review",arbitrate(3,4,3),1);
    check("write-agree",arbitrate(3,3,3),0);
    check("voice-diff",distance(U"토요일에도서관에서책을봐요",U"일요일에독서관에서책을사요"),3);
    check("voice-insert",distance(U"가나",U"가다나"),1);
    check("voice-delete",distance(U"가나다",U"가다"),1);
    check("voice-limit",hold(1,10,5),0);
    check("voice-gap",hold(0,13,5.1),1);
    check("voice-error",hold(3,13,0),1);
    double expected[3][3]={{-34.9,29.5,27.9},{-57.9,-8.9,-16.7},{-48.4,11.0,5.7}};
    for(int s=0;s<3;s++)for(int k=0;k<3;k++){
        char name[48];snprintf(name,48,"investment-%d-%d",s+1,k+1);
        check(name,value(k,s==1?.8:1,s==2?1.1:1,600),expected[s][k]);
    }
    check("sensitivity-13s",value(1,1,1,587)<value(2,1,1,587),1);
    fprintf(stderr,"%d of %d tests passed.\n",total-failed,total);
    return failed?1:0;
}
#endif
