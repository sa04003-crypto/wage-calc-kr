const fs=require('fs');
const BASE=process.env.BASE_URL||'https://sa04003-crypto.github.io/whiting';
const pages=[
['index.html','2027 연봉 실수령액 계산기 (2026 비교, 4대보험·소득세)','연봉 입력만으로 2026년 기준 월 실수령액, 국민연금, 건강보험, 장기요양, 고용보험, 소득세를 바로 계산합니다.','연봉 실수령액 계산기',`
<label>연봉 (원)</label><input id="annual" type="number" value="36000000" inputmode="numeric">
<label>월 비과세액 (식대 등, 원)</label><input id="nonTax" type="number" value="200000" inputmode="numeric">
<label>부양가족 수 (본인 포함)</label><input id="family" type="number" value="1" min="1">
<button onclick="run()">계산하기</button></div><div class="card" id="out" hidden>
<div>월 실수령액</div><div class="big" id="net"></div><table id="tb"></table>`,
`<h2>계산 기준</h2><p>2026년 요율: 국민연금 4.75%(근로자분), 건강보험 3.595%, 장기요양 건강보험료의 13.14%, 고용보험 0.9%. 2027년 요율(1월 1일 시행): 국민연금 5.0%, 건강보험 3.595%(동결), 장기요양 건강보험료의 13.90%. 고용보험 인상안은 확정 전이라 0.9%로 계산합니다. 소득세는 근로소득공제·인적공제·세액공제를 반영한 추정치이며 지방소득세는 소득세의 10%입니다. 실제 급여는 국세청 간이세액표와 회사 정책에 따라 다소 차이가 날 수 있습니다.</p>`,
`function run(){const r=salary({annual:+annual.value,nonTax:+nonTax.value,family:+family.value});
const f=n=>n.toLocaleString('ko-KR')+'원';net.textContent=f(r.net);
tb.innerHTML=[['월급(세전)',r.monthly],['국민연금',r.np],['건강보험',r.hi],['장기요양',r.ltc],['고용보험',r.ei],['소득세',r.tax],['지방소득세',r.local],['공제 합계',r.total]].map(a=>'<tr><td>'+a[0]+'</td><td>'+f(a[1])+'</td></tr>').join('');out.hidden=false}run();`],
['severance.html','퇴직금 계산기 (평균임금·재직일수 자동 계산)','입사일, 퇴사일, 최근 3개월 급여로 퇴직금을 계산합니다. 상여금·연차수당 포함.','퇴직금 계산기',`
<label>입사일</label><input id="start" type="date" value="2023-01-01">
<label>퇴사일</label><input id="end" type="date" value="2026-06-30">
<label>퇴사 전 3개월 급여 총액 (원, 세전)</label><input id="w" type="number" value="9000000" inputmode="numeric">
<label>연간 상여금 (원)</label><input id="b" type="number" value="0">
<label>연차수당 (원, 직전 1년분)</label><input id="l" type="number" value="0">
<button onclick="run()">계산하기</button></div><div class="card" id="out" hidden><div>예상 퇴직금 (세전)</div><div class="big" id="net"></div><table id="tb"></table>`,
`<h2>계산 방법</h2><p>1일 평균임금 = (최근 3개월 급여 + 연간 상여금×3/12 + 연차수당×3/12) ÷ 3개월 총일수. 퇴직금 = 1일 평균임금 × 30일 × (재직일수 ÷ 365). 계속근로기간이 1년 미만이면 지급 대상이 아닙니다. 통상임금이 평균임금보다 높으면 통상임금이 기준이 되므로 실제 금액은 다를 수 있습니다.</p>`,
`function run(){const r=severance({start:start.value,end:end.value,wage3m:+w.value,bonus:+b.value,leave:+l.value});
const f=n=>n.toLocaleString('ko-KR')+'원';net.textContent=r.eligible?f(r.pay):'지급 대상 아님 (1년 미만)';
tb.innerHTML=[['재직일수',r.days+'일'],['최근 3개월 일수',r.d3+'일'],['1일 평균임금',f(r.avg)]].map(a=>'<tr><td>'+a[0]+'</td><td>'+a[1]+'</td></tr>').join('');out.hidden=false}run();`],
['unemployment.html','2027 실업급여 계산기 (구직급여 하루 금액·수급기간)','퇴사 전 3개월 급여와 고용보험 가입기간으로 2026년 실업급여 1일 금액, 소정급여일수, 총 수령액을 계산합니다.','실업급여(구직급여) 계산기',`
<label>퇴사 전 3개월 급여 총액 (원, 세전)</label><input id="w" type="number" value="9000000">
<label>고용보험 가입기간 (년, 예: 2.5)</label><input id="y" type="number" value="3" step="0.1">
<label><input id="a" type="checkbox" style="width:auto"> 만 50세 이상 또는 장애인</label>
<button onclick="run()">계산하기</button></div><div class="card" id="out" hidden><div>예상 실업급여 총액</div><div class="big" id="net"></div><table id="tb"></table>`,
`<h2>계산 기준</h2><p>구직급여 1일 금액 = 퇴직 전 평균임금의 60%. 하한액은 최저임금의 80%×8시간(2026년 66,048원, 2027년 68,480원), 상한액은 현재 68,100원입니다. 하한액이 상한액보다 높으면 하한액이 지급됩니다. 소정급여일수는 나이와 가입기간에 따라 120~270일입니다. 이직일 전 18개월 중 피보험단위기간 180일 이상 등 수급 요건과 실제 지급액은 고용센터 판단에 따릅니다. 퇴사 사유가 비자발적이어야 합니다.</p>`,
`function run(){const r=unemployment({age50:a.checked,years:+y.value,wage3m:+w.value});const f=n=>n.toLocaleString('ko-KR')+'원';net.textContent=f(r.total);
tb.innerHTML=[['1일 평균임금',f(r.avg)],['구직급여 1일 금액',f(r.daily)],['소정급여일수',r.days+'일']].map(x=>'<tr><td>'+x[0]+'</td><td>'+x[1]+'</td></tr>').join('');out.hidden=false}run();`],
['hourly.html','시급 월급 환산 계산기 (2027 최저임금 10,700원 반영)','시급을 월급·연봉으로, 월급을 시급으로 바로 환산합니다. 주휴수당 포함, 2026 최저임금 비교.','시급 ↔ 월급 환산 계산기',`
<label>시급 (원)</label><input id="wage" type="number" value="10320">
<label>주 근무시간</label><input id="hours" type="number" value="40">
<button onclick="run()">시급 → 월급 환산</button>
<label>월급으로 시급 구하기 (원)</label><input id="mo" type="number" value="2500000">
<button onclick="run2()">월급 → 시급 환산</button></div><div class="card" id="out" hidden><div class="big" id="net"></div><table id="tb"></table>`,
`<h2>계산 기준</h2><p>월 환산시간 = (주 근무시간 + 주휴시간) × 365 ÷ 7 ÷ 12. 주 40시간이면 월 209시간입니다. 2026년 최저임금 10,320원 기준 월급은 약 2,156,880원, 2027년 10,700원 기준은 약 2,236,300원입니다. 주 15시간 미만은 주휴수당이 없어 실제 값과 다를 수 있습니다.</p>`,
`const f=n=>n.toLocaleString('ko-KR')+'원';function run(){const r=hourly({wage:+wage.value,hours:+hours.value});net.textContent='월 '+f(r.monthly);tb.innerHTML='<tr><td>월 환산시간</td><td>'+r.monthHours+'시간</td></tr><tr><td>연봉 환산</td><td>'+f(r.annual)+'</td></tr>';out.hidden=false}
function run2(){const r=fromMonthly({monthly:+mo.value,hours:+hours.value});net.textContent='시급 '+f(r.hourly);tb.innerHTML='<tr><td>월 환산시간</td><td>'+r.monthHours+'시간</td></tr><tr><td>최저임금('+R.minWage.toLocaleString()+'원) 대비</td><td>'+(r.belowMin?'미달':'충족')+'</td></tr>';out.hidden=false}run();`],
['freelancer.html','3.3% 프리랜서 실수령액 계산기 (원천징수 계산)','프리랜서·알바 사업소득 3.3% 원천징수 후 실수령액을 계산합니다. 소득세 3%, 지방소득세 0.3%.','3.3% 프리랜서 실수령액 계산기',`
<label>지급 금액 (원, 세전)</label><input id="amt" type="number" value="1000000">
<button onclick="run()">계산하기</button></div><div class="card" id="out" hidden><div>실수령액</div><div class="big" id="net"></div><table id="tb"></table>`,
`<h2>계산 기준</h2><p>사업소득 원천징수는 소득세 3%와 지방소득세 0.3%, 합계 3.3%입니다. 5월 종합소득세 신고 시 실제 세액과 정산되어 환급 또는 추가 납부가 생길 수 있습니다. 4대보험을 공제받지 않는 형태이므로 지역가입자로 보험료가 별도 부과될 수 있습니다.</p>`,
`function run(){const r=freelancer({amount:+amt.value});const f=n=>n.toLocaleString('ko-KR')+'원';net.textContent=f(r.net);tb.innerHTML=[['소득세 3%',r.tax],['지방소득세 0.3%',r.local]].map(x=>'<tr><td>'+x[0]+'</td><td>'+f(x[1])+'</td></tr>').join('');out.hidden=false}run();`],
['weekly.html','주휴수당 계산기 (2027 최저임금 월급 환산)','시급과 주 근무시간으로 주휴수당과 월 환산 급여를 계산합니다. 2026 최저임금 10,320원 기준 비교.','주휴수당 계산기',`
<label>시급 (원)</label><input id="wage" type="number" value="10320" inputmode="numeric">
<label>주 근무시간 (시간)</label><input id="hours" type="number" value="40">
<button onclick="run()">계산하기</button></div><div class="card" id="out" hidden><div>월 환산 급여 (주휴 포함)</div><div class="big" id="net"></div><table id="tb"></table><p class="note" id="warn"></p>`,
`<h2>계산 기준</h2><p>주 15시간 이상, 소정 근로일을 개근한 근로자에게 유급 주휴일이 부여됩니다. 주휴시간 = 주 근무시간 ÷ 40 × 8시간(최대 8시간). 월 환산시간 = (주 근무시간 + 주휴시간) × 365 ÷ 7 ÷ 12. 2026년 최저임금은 시급 10,320원, 2027년은 10,700원입니다.</p>`,
`function run(){const r=weekly({wage:+wage.value,hours:+hours.value});
const f=n=>n.toLocaleString('ko-KR')+'원';net.textContent=f(r.monthly);
tb.innerHTML=[['주휴시간',r.weeklyHolidayHours+'시간'],['주휴수당(주)',f(r.weeklyPay)],['월 환산시간',r.monthHours+'시간']].map(a=>'<tr><td>'+a[0]+'</td><td>'+a[1]+'</td></tr>').join('');
warn.textContent=r.belowMin?'⚠ 입력한 시급이 '+R.y+'년 최저임금('+R.minWage.toLocaleString()+'원)보다 낮습니다.':'';out.hidden=false}run();`]];
const nav='<nav><a href="index.html">연봉 실수령액</a><a href="severance.html">퇴직금</a><a href="weekly.html">주휴수당</a><a href="unemployment.html">실업급여</a><a href="hourly.html">시급환산</a><a href="freelancer.html">3.3%계산</a><a href="salary-table.html">연봉별 실수령액표</a><a href="guide-insurance.html">4대보험 가이드</a></nav>';
const foot='<footer>본 사이트의 계산 결과는 참고용이며 법적 효력이 없습니다. · <a href="privacy.html">개인정보처리방침</a> · <a href="about.html">소개</a></footer>';
const AD=process.env.ADSENSE?`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.ADSENSE}" crossorigin="anonymous"></script>`:'';
for(const [f,t,d,h,form0,expl,js0] of pages){const useYr=f!=='severance.html'&&f!=='freelancer.html';const form=useYr?`<label>적용 연도</label><select id="yr" onchange="setYear(+this.value);run()"><option value="2026">2026년 (현행)</option><option value="2027">2027년 (1월 1일 시행)</option></select>`+form0:form0;const js=(useYr?`yr.value=new Date()>=new Date('2027-01-01')?'2027':'2026';setYear(+yr.value);`:'')+js0;
fs.writeFileSync(f,`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><meta name="description" content="${d}"><link rel="canonical" href="${BASE}/${f==='index.html'?'':f}"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><link rel="stylesheet" href="style.css"><script type="application/ld+json">{"@context":"https://schema.org","@type":"WebApplication","name":"${h}","applicationCategory":"FinanceApplication","operatingSystem":"Web","inLanguage":"ko","offers":{"@type":"Offer","price":"0","priceCurrency":"KRW"}}</script>${AD}</head><body><header><a href="index.html">월급·노동 계산기</a>${nav}</header><main><h1>${h}</h1><div class="card">${form}</div><div class="card ad"></div><div class="card">${expl}</div></main>${foot}<script src="calc.js"></script><script>${js}</script></body></html>`);}
const simple=(f,t,body)=>fs.writeFileSync(f,`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><link rel="stylesheet" href="style.css"></head><body><header><a href="index.html">월급·노동 계산기</a>${nav}</header><main><div class="card"><h1>${t}</h1>${body}</div></main>${foot}</body></html>`);
simple('guide-insurance.html','2026년 4대보험 요율 총정리 (근로자 부담분)','<p>근로자 부담 요율입니다. 2027년은 1월 1일부터 적용됩니다. 출처: <a href=\"https://www.korea.kr/news/policyNewsView.do?newsId=148971715\">건강보험료율 동결(정책브리핑)</a>, <a href=\"https://m.korea.kr/news/policyNewsView.do?newsId=148974757\">장기요양보험료율(정책브리핑)</a>.</p><table><tr><td></td><td>2026 → 2027</td></tr><tr><td>국민연금</td><td>4.75% → 5.0% (총 10%, 기준소득월액 41만~659만원, 7월 이후 상·하한은 미발표)</td></tr><tr><td>건강보험</td><td>3.595% 동결 (총 7.19%)</td></tr><tr><td>장기요양보험</td><td>건강보험료의 13.14% → 13.90%</td></tr><tr><td>고용보험</td><td>0.9%</td></tr></table><p>예: 월 과세급여 300만원이면 국민연금 133,000원, 건강보험 100,660원, 장기요양 13,220원, 고용보험 25,190원입니다. 산재보험은 전액 사업주가 부담합니다. 국민연금 요율은 2033년까지 매년 0.5%p씩 올라 13%가 됩니다. 내 월급으로 직접 계산하려면 <a href="index.html">연봉 실수령액 계산기</a>를 이용하세요.</p>');
simple('guide-minwage.html','최저임금 총정리 (2026년 10,320원 · 2027년 10,700원)','<p>2027년 최저임금은 시급 <b>10,700원</b>(<a href=\"https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=19744\">고용노동부 고시</a>)(월 환산 약 2,236,300원), 2026년은 10,320원입니다. 주 40시간(월 209시간) 기준 월 환산액은 약 2,156,880원이며, 주휴수당이 포함된 금액입니다. 주 15시간 이상 일하면 주휴수당을 받을 수 있습니다. <a href="hourly.html">시급 월급 환산 계산기</a>와 <a href="weekly.html">주휴수당 계산기</a>로 내 급여가 최저임금 이상인지 확인하세요. 구직급여 하한액도 최저임금의 80%×8시간인 66,048원으로 연동됩니다. <a href="unemployment.html">실업급여 계산기</a>도 확인해 보세요.</p>');
simple('about.html','소개','<p>2026년 기준 한국 급여·노동 관련 계산기를 무료로 제공합니다. 입력값은 브라우저에서만 계산되며 서버로 전송되지 않습니다.</p>');
simple('privacy.html','개인정보처리방침','<p>이 사이트는 회원가입이 없으며 계산기에 입력한 값을 수집·저장하지 않습니다. 광고 및 통계 목적으로 Google 등 제3자가 쿠키를 사용할 수 있으며, 이용자는 브라우저 설정에서 쿠키를 거부할 수 있습니다.</p>');
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','severance.html','weekly.html','unemployment.html','hourly.html','freelancer.html','guide-insurance.html','guide-minwage.html','about.html'].map(p=>`<url><loc>${BASE}/${p}</loc></url>`).join('')+'</urlset>');
fs.writeFileSync('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);

// 연봉별 실수령액 표 페이지 (정적 생성)
const calc=require('./calc.js');
const won=n=>n.toLocaleString('ko-KR')+'원';
const levels=[];for(let m=2400;m<=10000;m+=200)levels.push(m);
const s2=(y,a)=>{calc.setYear(y);return calc.salary({annual:a*1e4});};
const navAll=nav;
const page=(f,t,d,body)=>fs.writeFileSync(f,'<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+t+'</title><meta name="description" content="'+d+'"><link rel="canonical" href="'+BASE+'/'+f+'"><link rel="stylesheet" href="style.css">'+AD+'</head><body><header><a href="index.html">월급·노동 계산기</a>'+navAll+'</header><main>'+body+'</main>'+foot+'</body></html>');
for(const m of levels){
  const a=s2(2026,m), b=s2(2027,m);
  const f='salary-'+m+'.html';
  const label=m>=1000?(m/1000)+'천만원':m+'만원';
  const lab=(m%1000===0)?(m/1000)+'천만원':(Math.floor(m/1000)?Math.floor(m/1000)+'천':'')+(m%1000)+'만원';
  const rows=[['월급(세전)','monthly'],['국민연금','np'],['건강보험','hi'],['장기요양','ltc'],['고용보험','ei'],['소득세','tax'],['지방소득세','local'],['공제 합계','total'],['월 실수령액','net']].map(([n,k])=>'<tr><td>'+n+'</td><td>'+won(a[k])+'</td><td>'+won(b[k])+'</td></tr>').join('');
  const idx=levels.indexOf(m);const near=[levels[idx-1],levels[idx+1]].filter(Boolean).map(x=>'<a href="salary-'+x+'.html">연봉 '+x.toLocaleString()+'만원</a>').join(' · ');
  page(f,'연봉 '+m.toLocaleString()+'만원 실수령액 (2027·2026 비교, 월 '+Math.round(b.net/1e4).toLocaleString()+'만원)','연봉 '+m.toLocaleString()+'만원의 월 실수령액은 2027년 기준 약 '+won(b.net)+', 2026년 '+won(a.net)+'입니다. 4대보험·소득세 상세 내역.','<h1>연봉 '+m.toLocaleString()+'만원 월 실수령액</h1><div class="card"><div>2027년 기준 (비과세 식대 월 20만원, 부양가족 본인 1명)</div><div class="big">'+won(b.net)+'</div><table><tr><td></td><td><b>2026</b></td><td><b>2027</b></td></tr>'+rows+'</table><p class="note">2027년은 국민연금 5.0%, 장기요양 13.90%를 반영했습니다. 소득세는 추정치이며 실제와 차이가 있을 수 있습니다.</p></div><div class="card"><a href="index.html">내 조건으로 직접 계산하기</a><p>다른 연봉: '+near+'</p></div>');
}
page('salary-table.html','연봉별 월 실수령액 표 (2027·2026, 연봉 2400만~1억)','연봉 2,400만원부터 1억원까지 월 실수령액을 2027년 기준으로 한눈에 비교합니다.','<h1>연봉별 월 실수령액 표</h1><div class="card"><table><tr><td><b>연봉</b></td><td><b>2027 월 실수령</b></td></tr>'+levels.map(m=>'<tr><td><a href="salary-'+m+'.html">'+m.toLocaleString()+'만원</a></td><td>'+won(s2(2027,m).net)+'</td></tr>').join('')+'</table><p class="note">비과세 식대 20만원, 부양가족 본인 1명 기준 추정치입니다.</p></div>');
const sm=fs.readFileSync('sitemap.xml','utf8').replace('</urlset>',['salary-table.html',...levels.map(m=>'salary-'+m+'.html')].map(p=>'<url><loc>'+BASE+'/'+p+'</loc></url>').join('')+'</urlset>');
fs.writeFileSync('sitemap.xml',sm);
