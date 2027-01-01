import { useEffect, useState } from 'react';
import { countdown } from '../capsule';
import {CountBox,CountHead,Dday,CountGrid,CountNumber,OpenDate} from '../styles/components';
export function Countdown() {
 const [time,setTime]=useState(()=>countdown());
 useEffect(()=>{const timer=window.setInterval(()=>setTime(countdown()),1000);return()=>window.clearInterval(timer)},[]);
 const cells=[['일',time.days],['시간',time.hours],['분',time.minutes],['초',time.seconds]] as const;
 return <CountBox><CountHead><span>소원병이 열리는 날까지</span><Dday data-testid="dday">{time.dday}</Dday></CountHead><CountGrid>{cells.map(([label,value])=><CountNumber key={label}><span>{String(value).padStart(2,'0')}</span><small>{label}</small></CountNumber>)}</CountGrid><OpenDate>2027년 12월 31일 개봉 예정</OpenDate></CountBox>;
}
