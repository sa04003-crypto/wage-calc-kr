const fs=require('fs');
const BASE=process.env.BASE_URL||'https://sa04003-crypto.github.io/whiting';
const pages=[
['index.html','2026 연봉 실수령액 계산기 (4대보험·소득세 자동 계산)','연봉 입력만으로 2026년 기준 월 실수령액, 국민연금, 건강보험, 장기요양, 고용보험, 소득세를 바로 계산합니다.','연봉 실수령액 계산기',`
<label>연봉 (원)</label><input id="annual" type="number" value="36000000" inputmode="numeric">
<label>월 비과세액 (식대 등, 원)</label><input id="nonTax" type="number" value="200000" inputmode="numeric">
<label>부양가족 수 (본인 포함)</label><input id="family" type="number" value="1" min="1">
<button onclick="run()">계산하기</button></div><div class="card" id="out" hidden>
<div>월 실수령액</div><div class="big" id="net"></div><table id="tb"></table>`,
`<h2>계산 기준</h2><p>2026년 요율: 국민연금 4.75%(근로자분), 건강보험 3.595%, 장기요양 건강보험료의 13.14%, 고용보험 0.9%. 소득세는 근로소득공제·인적공제·세액공제를 반영한 추정치이며 지방소득세는 소득세의 10%입니다. 실제 급여는 국세청 간이세액표와 회사 정책에 따라 다소 차이가 날 수 있습니다.</p>`,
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
['weekly.html','주휴수당 계산기 (2026 최저임금 월급 환산)','시급과 주 근무시간으로 주휴수당과 월 환산 급여를 계산합니다. 2026 최저임금 10,320원 기준 비교.','주휴수당 계산기',`
<label>시급 (원)</label><input id="wage" type="number" value="10320" inputmode="numeric">
<label>주 근무시간 (시간)</label><input id="hours" type="number" value="40">
<button onclick="run()">계산하기</button></div><div class="card" id="out" hidden><div>월 환산 급여 (주휴 포함)</div><div class="big" id="net"></div><table id="tb"></table><p class="note" id="warn"></p>`,
`<h2>계산 기준</h2><p>주 15시간 이상, 소정 근로일을 개근한 근로자에게 유급 주휴일이 부여됩니다. 주휴시간 = 주 근무시간 ÷ 40 × 8시간(최대 8시간). 월 환산시간 = (주 근무시간 + 주휴시간) × 365 ÷ 7 ÷ 12. 2026년 최저임금은 시급 10,320원입니다.</p>`,
`function run(){const r=weekly({wage:+wage.value,hours:+hours.value});
const f=n=>n.toLocaleString('ko-KR')+'원';net.textContent=f(r.monthly);
tb.innerHTML=[['주휴시간',r.weeklyHolidayHours+'시간'],['주휴수당(주)',f(r.weeklyPay)],['월 환산시간',r.monthHours+'시간']].map(a=>'<tr><td>'+a[0]+'</td><td>'+a[1]+'</td></tr>').join('');
warn.textContent=r.belowMin?'⚠ 입력한 시급이 2026년 최저임금(10,320원)보다 낮습니다.':'';out.hidden=false}run();`]];
const nav='<nav><a href="index.html">연봉 실수령액</a><a href="severance.html">퇴직금</a><a href="weekly.html">주휴수당</a></nav>';
const foot='<footer>본 사이트의 계산 결과는 참고용이며 법적 효력이 없습니다. · <a href="privacy.html">개인정보처리방침</a> · <a href="about.html">소개</a></footer>';
const AD=process.env.ADSENSE?`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${process.env.ADSENSE}" crossorigin="anonymous"></script>`:'';
for(const [f,t,d,h,form,expl,js] of pages){
fs.writeFileSync(f,`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><meta name="description" content="${d}"><link rel="canonical" href="${BASE}/${f==='index.html'?'':f}"><meta property="og:title" content="${t}"><meta property="og:description" content="${d}"><link rel="stylesheet" href="style.css">${AD}</head><body><header><a href="index.html">월급·노동 계산기 2026</a>${nav}</header><main><h1>${h}</h1><div class="card">${form}</div><div class="card ad"></div><div class="card">${expl}</div></main>${foot}<script src="calc.js"></script><script>${js}</script></body></html>`);}
const simple=(f,t,body)=>fs.writeFileSync(f,`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><link rel="stylesheet" href="style.css"></head><body><header><a href="index.html">월급·노동 계산기 2026</a>${nav}</header><main><div class="card"><h1>${t}</h1>${body}</div></main>${foot}</body></html>`);
simple('about.html','소개','<p>2026년 기준 한국 급여·노동 관련 계산기를 무료로 제공합니다. 입력값은 브라우저에서만 계산되며 서버로 전송되지 않습니다.</p>');
simple('privacy.html','개인정보처리방침','<p>이 사이트는 회원가입이 없으며 계산기에 입력한 값을 수집·저장하지 않습니다. 광고 및 통계 목적으로 Google 등 제3자가 쿠키를 사용할 수 있으며, 이용자는 브라우저 설정에서 쿠키를 거부할 수 있습니다.</p>');
fs.writeFileSync('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['','severance.html','weekly.html','about.html'].map(p=>`<url><loc>${BASE}/${p}</loc></url>`).join('')+'</urlset>');
fs.writeFileSync('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${BASE}/sitemap.xml\n`);
