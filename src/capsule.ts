export const OPEN_AT = '2027-12-31T00:00:00+09:00';
export const QUESTIONS = [
  {name:'딸기 별사탕', question:'2027년 꼭 이루고 싶은 나의 소원', icon:'🍓'},
  {name:'포도 별사탕', question:'일 년 뒤의 나에게 보내는 편지', icon:'🍇'},
  {name:'꿀 별사탕', question:'일 년 뒤의 꿀유자에게 보내는 편지', icon:'🍯'},
  {name:'소다 별사탕', question:'2027년 새롭게 도전하고 싶은 일', icon:'🫧'},
  {name:'복숭아 별사탕', question:'유자와 함께 만들고 싶은 추억', icon:'🍑'},
] as const;
export function countdown(now = Date.now()) {
  const remaining = Math.max(0, Date.parse(OPEN_AT)-now);
  return {dday:remaining?'D-'+Math.ceil(remaining/86400000):'D-DAY',days:Math.floor(remaining/86400000),hours:Math.floor(remaining/3600000)%24,minutes:Math.floor(remaining/60000)%60,seconds:Math.floor(remaining/1000)%60};
}
export const newDraft = () => QUESTIONS.map(()=>'');
export function previewCandies(answers:readonly string[]) {
  const flavors=QUESTIONS.flatMap((_,i)=>answers[i]?.trim()?[i]:[]);
  return {flavors:flavors.length?flavors:QUESTIONS.map((_,i)=>i),example:flavors.length===0};
}
