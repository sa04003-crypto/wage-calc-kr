// 2026 한국 급여/노동 계산 로직 (추정치, 참고용)
const RATES={
 2026:{y:2026,np:0.0475,hi:0.03595,ltc:0.1314,ei:0.009,npMax:6590000,npMin:410000,minWage:10320,ueUpper:68100},
 2027:{y:2027,np:0.05,hi:0.03595,ltc:0.139,ei:0.009,npMax:6590000,npMin:410000,minWage:10700,ueUpper:68100}};
let R=RATES[2026];
function setYear(y){R=RATES[y]||RATES[2026];return R}
function earnedDeduction(g){
  let d;
  if (g<=5e6) d=g*0.7; else if (g<=15e6) d=3.5e6+(g-5e6)*0.4;
  else if (g<=45e6) d=7.5e6+(g-15e6)*0.15; else if (g<=1e8) d=12e6+(g-45e6)*0.05;
  else d=14.75e6+(g-1e8)*0.02;
  return Math.min(d,2e7);
}
function incomeTax(base){
  const t=[[14e6,.06,0],[50e6,.15,1260000],[88e6,.24,5760000],[150e6,.35,15440000],[300e6,.38,19940000],[500e6,.40,25940000],[1e9,.42,35940000],[Infinity,.45,65940000]];
  if(base<=0) return 0;
  for(const [m,r,c] of t) if(base<=m) return base*r-c;
}
function taxCredit(tax,g){
  let c = tax<=1.3e6 ? tax*0.55 : 715000+(tax-1.3e6)*0.30;
  let lim = g<=33e6?740000: g<=70e6?Math.max(660000,740000-(g-33e6)*0.008): g<=120e6?Math.max(500000,660000-(g-70e6)*0.5):Math.max(200000,500000-(g-120e6)*0.5);
  return Math.min(c,lim);
}
function salary({annual, nonTax=200000, family=1}){
  const monthly=annual/12, base=Math.max(monthly-nonTax,0);
  const npBase=base===0?0:Math.min(Math.max(base,R.npMin),R.npMax);
  const np=Math.floor(npBase*R.np/10)*10, hi=Math.floor(base*R.hi/10)*10;
  const ltc=Math.floor(hi*R.ltc/10)*10, ei=Math.floor(base*R.ei/10)*10;
  const g=base*12;
  const taxBase=g-earnedDeduction(g)-1.5e6*family-np*12-(hi+ltc+ei)*12;
  const calc=incomeTax(taxBase);
  const tax=Math.max(0,Math.floor((calc-taxCredit(calc,g))/12/10)*10);
  const local=Math.floor(tax*0.1/10)*10;
  const total=np+hi+ltc+ei+tax+local;
  return {monthly:Math.round(monthly),np,hi,ltc,ei,tax,local,total,net:Math.round(monthly-total)};
}
function severance({start,end,wage3m,bonus=0,leave=0}){
  const s=new Date(start), e=new Date(end);
  const days=Math.round((e-s)/864e5)+1;
  const p=new Date(e); p.setMonth(p.getMonth()-3); p.setDate(p.getDate()+1);
  const d3=Math.round((e-p)/864e5)+1;
  const avg=(wage3m+bonus*3/12+leave*3/12)/d3;
  const eligible=days>=365;
  return {days,d3,avg:Math.round(avg),eligible,pay:eligible?Math.round(avg*30*days/365):0};
}
function weekly({wage,hours,days=5}){
  const wh = hours>=15 ? Math.min(hours,40)/40*8 : 0;
  const pay=Math.round(wage*wh);
  const monthHours=Math.round((hours+wh)*365/7/12);
  return {weeklyHolidayHours:wh, weeklyPay:pay, monthHours, monthly:Math.round(wage*monthHours), belowMin:wage<R.minWage};
}
function unemployment({age50=false,years,wage3m,days3m=92}){
  const avg=wage3m/days3m; const lower=R.minWage*0.8*8, upper=Math.max(R.ueUpper,lower); let daily=Math.min(Math.max(avg*0.6,lower),upper);
  daily=Math.floor(daily);
  const t=age50?[120,180,210,240,270]:[120,150,180,210,240];
  const i=years<1?0:years<3?1:years<5?2:years<10?3:4;
  const d=years<0.5?0:t[i];
  return {avg:Math.round(avg),daily,days:d,total:daily*d};
}
function hourly({wage,hours=40}){const wh=Math.min(hours,40)/40*8;const mh=Math.round((hours+wh)*365/7/12);return {monthHours:mh,monthly:Math.round(wage*mh),annual:Math.round(wage*mh*12)};}
function fromMonthly({monthly,hours=40}){const wh=Math.min(hours,40)/40*8;const mh=Math.round((hours+wh)*365/7/12);return {hourly:Math.round(monthly/mh),monthHours:mh,belowMin:monthly/mh<R.minWage};}
function freelancer({amount}){const tax=Math.floor(amount*0.03/10)*10, local=Math.floor(amount*0.003/10)*10;return {tax,local,net:amount-tax-local};}
if(typeof module!=='undefined') module.exports={freelancer,RATES,setYear,salary,severance,weekly,unemployment,hourly,fromMonthly,R};
