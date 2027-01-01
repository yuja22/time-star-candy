import {useEffect,useState} from 'react';
import styled,{keyframes} from 'styled-components';
import {Button,SecondaryButton,Card,Panel,PageHead,Note,RibbonRow,RibbonSwatch,RibbonChoice} from '../styles/components';
import jarImage from '../assets/wish-jar.webp';
import sprites from '../assets/seal-sprites.png';
import {previewCandies} from '../capsule';

const ribbons=[{name:'분홍',color:'#ef9db8',hue:0},{name:'연보라',color:'#bc9cde',hue:305},{name:'노랑',color:'#f2c66e',hue:62},{name:'하늘',color:'#99c4e8',hue:220}];
const flavorHues=[0,305,63,220,32];
type Phase='depositing'|'ready'|'sealing'|'sealed';
const float=keyframes`0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}`;
const letterFly=keyframes`0%{opacity:1;transform:translate(-50%,0) rotate(-8deg) scale(1)}35%{opacity:1;transform:translate(-50%,-14px) rotate(7deg) scale(.85)}48%,100%{opacity:0;transform:translate(-50%,12px) scale(.15)}`;
const fall=keyframes`0%{opacity:0;transform:translate(var(--drift),var(--drop)) rotate(-35deg) scale(.3)}18%{opacity:1;transform:translate(var(--drift),calc(var(--drop) + 30px)) rotate(12deg) scale(.8)}72%{opacity:1;transform:translate(0,5px) rotate(var(--tilt)) scale(1.04)}85%{transform:translate(0,-6px) rotate(var(--tilt))}100%{opacity:1;transform:translate(0,0) rotate(var(--tilt))}`;
const lidDown=keyframes`0%{transform:var(--lid-open)}45%{transform:translate(-50%,-42px) rotate(0deg)}100%{transform:var(--lid-closed)}`;
const tie=keyframes`0%{opacity:0;transform:translate(-50%,-50%) scale(.2,.85)}43%{opacity:1;transform:translate(-50%,-50%) scale(1.11,.88)}75%{transform:translate(-50%,-50%) scale(.95,1.06)}100%{opacity:1;transform:translate(-50%,-50%) scale(1)}`;
const sparkle=keyframes`0%,100%{opacity:0;transform:scale(.3)}45%{opacity:1;transform:scale(1.3)}`;
const charmHang=keyframes`0%{opacity:0;transform:rotate(26deg)}48%{opacity:1;transform:rotate(7deg)}78%{opacity:1;transform:rotate(17deg)}100%{opacity:1;transform:rotate(13deg)}`;
const appear=keyframes`from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}`;
const Stage=styled.div`
 position:relative;isolation:isolate;overflow:hidden;width:100%;max-width:440px;aspect-ratio: .92;margin:0 auto 18px;border:1px solid #eed4e3;border-radius:28px;
 background:radial-gradient(ellipse at 5% 5%,#f6bacd88 0%,transparent 36%),radial-gradient(ellipse at 100% 10%,#f6b8ca99 0%,transparent 38%),radial-gradient(circle at 9% 48%,#fff8e7aa 0 3%,transparent 5%),radial-gradient(circle at 88% 23%,#fff9eaaa 0 2%,transparent 4%),radial-gradient(ellipse at 48% 48%,#fff6e4 0%,#ffe8e4 43%,#f7cfda 100%);
 box-shadow:inset 0 0 38px #fff9,0 8px 22px #ac7e8b15;
 .scene{position:absolute;left:50%;top:50%;width:360px;height:440px;transform:translate(-50%,-50%);}
 @media(max-width:480px){.scene{transform:translate(-50%,-50%) scale(.78)}}
 @media(max-width:360px){.scene{transform:translate(-50%,-50%) scale(.66)}}
 .doily{position:absolute;left:28px;bottom:20px;width:304px;height:76px;border-radius:50%;background:#fff8edb8;border:5px dotted #f8bdc9b3;box-shadow:0 5px 12px #c77e8b20;z-index:0}
 .shadow{position:absolute;left:63px;bottom:30px;width:234px;height:19px;background:#c57a8852;border-radius:50%;filter:blur(10px)}
 .sprite{background-image:url('${sprites}');background-repeat:no-repeat;background-size:200% 200%;pointer-events:none;}
 .glass{position:absolute;left:25px;top:123px;width:310px;height:310px;background-position:0 0;z-index:2;}
 .glass-front{z-index:4;opacity:.25;}
 .lid{--lid-open:translate(calc(-50% + 68px),-42px) rotate(13deg);--lid-closed:translate(-50%,0) rotate(0deg);position:absolute;left:calc(50% + 7px);top:32px;width:200px;height:200px;z-index:5;background-position:100% 0;transform:var(--lid-open);}
 .letter{position:absolute;z-index:8;top:90px;left:50%;width:75px;height:48px;background:#fff9ed;border:2px solid #e2acc2;border-radius:7px;box-shadow:0 4px 9px #bc7d9a38;transform:translate(-50%,0);opacity:0;display:grid;place-items:center;color:#d47f9f;font-size:21px}
 .letter:before{content:'';position:absolute;width:48px;height:48px;border-right:1px solid #e8c2d0;border-bottom:1px solid #e8c2d0;transform:rotate(45deg);top:-27px;border-radius:0 0 6px 0;}
 .letter span{z-index:1}
 .candy{position:absolute;width:100px;height:100px;background-position:100% 100%;filter:hue-rotate(var(--hue)) drop-shadow(0 3px 2px #a9738740);transform:rotate(var(--tilt));z-index:3}
 .bow{position:absolute;left:50%;top:205px;z-index:7;width:253px;height:253px;opacity:0;transform:translate(-50%,-50%);background-position:0 100%;filter:hue-rotate(var(--ribbon-hue)) drop-shadow(0 4px 4px #9c6c8b22);}
 .charm{position:absolute;left:157px;top:194px;width:46px;height:66px;z-index:8;transform-origin:50% 0;transform:rotate(13deg);opacity:0;pointer-events:none;}
 .charm:before{content:'';position:absolute;z-index:2;left:21px;top:-3px;width:4px;height:35px;border-radius:3px;background:repeating-linear-gradient(150deg,#cda77a 0 2px,#f3ddab 2px 5px);box-shadow:0 1px 1px #a76b712e;}
 .charm-paper{position:absolute;left:0;top:22px;width:46px;height:44px;filter:drop-shadow(0 2px 2px #a26b6650);}
 .charm-cut{position:absolute;inset:0;background:linear-gradient(145deg,#fff7de 8%,#ffedca 60%,#f0d8ac);clip-path:path('M 23 8 C 15 -1 2 2 1 14 C 0 26 14 36 23 43 C 32 36 46 26 45 14 C 44 2 31 -1 23 8 Z');}
 .charm-hole{position:absolute;z-index:3;width:5px;height:5px;left:20.5px;top:30px;border-radius:50%;background:#c89a70;box-shadow:inset 0 1px 1px #96664760,0 0 0 1px #e2c59e;}

 .spark{position:absolute;color:#eeb65c;font-size:27px;text-shadow:0 0 7px #fff;opacity:.8;z-index:1;animation:${float} 2.8s ease-in-out infinite}
 .burst{position:absolute;color:#fff6ce;text-shadow:0 0 4px #dca45b;font-size:36px;z-index:9;opacity:0;}
 &[data-phase="depositing"] .letter{animation:${letterFly} 1.4s both}
 &[data-phase="depositing"] .candy{animation:${fall} 1.22s cubic-bezier(.2,.65,.32,1) both;animation-delay:var(--delay)}
 &[data-phase="sealing"] .lid{animation:${lidDown} .85s cubic-bezier(.2,.7,.3,1) both}
 &[data-phase="sealing"] .bow{animation:${tie} .9s .85s ease-out both}
 &[data-phase="sealing"] .charm{animation:${charmHang} .65s 1.42s ease-out both}
 &[data-phase="sealing"] .burst{animation:${sparkle} .9s 1.48s both}
 &[data-phase="sealed"] .lid{transform:var(--lid-closed)}
 &[data-phase="sealed"] .bow,&[data-phase="sealed"] .charm{opacity:1}
 @media(prefers-reduced-motion:reduce){*{animation:none!important} &[data-phase="depositing"] .letter{opacity:0} &[data-phase="sealing"] .lid{transform:var(--lid-closed)} &[data-phase="sealing"] .bow,&[data-phase="sealing"] .charm{opacity:1}}
`;
const Result=styled.div`animation:${appear} .5s ease-out both; & h2{margin:10px 0 4px} & p{margin:5px 0} & > button{display:block;width:100%;margin-top:16px} @media(prefers-reduced-motion:reduce){animation:none}`;
const Status=styled.p`min-height:2.8em;display:grid;place-content:center;margin:6px 0!important;word-break:keep-all;`;
const Tag=styled.div`background:#fff5e8;border:1px dashed #dcaab8;border-radius:16px;margin:14px auto;padding:10px 12px;color:#a05b79;max-width:240px; & strong{display:block;font-size:23px}`;
const SaveButton=styled(Button)`&:disabled,&:disabled:hover,&:disabled:active{opacity:.5;cursor:not-allowed;transform:none;box-shadow:none}`;
const FinalArt=styled.img`&&{width:100%;max-width:310px;display:block;margin:0 auto 12px;border-radius:24px}`;
const positions=[{left:71,top:302,tilt:-15},{left:137,top:311,tilt:14},{left:203,top:296,tilt:-12},{left:108,top:238,tilt:12},{left:177,top:235,tilt:20}];
const durations={depositing:3000,sealing:2450} as const;
export function SealPreview({answers,onEdit,onHome,onSave,initialRibbon=0,initialConsent}:{answers:string[];onEdit:()=>void;onHome:()=>void;onSave?:(ribbon:number,consent:boolean)=>Promise<void>;initialRibbon?:number;initialConsent?:boolean}){
 const [phase,setPhase]=useState<Phase>('depositing');
 const [ribbon,setRibbon]=useState(initialRibbon);
 const [consent,setConsent]=useState(initialConsent??false);
 const requiresConsent=!!onSave&&initialConsent===undefined;
 const [saving,setSaving]=useState(false);
 const [saveError,setSaveError]=useState('');
 async function seal(){if(saving)return;if(requiresConsent&&!consent){setSaveError('방송 공개 동의에 체크해 주세요.');return;}if(!onSave){setPhase('sealing');return;}setSaving(true);setSaveError('');try{await onSave(ribbon,consent);setPhase('sealing');}catch(e){setSaveError(e instanceof Error?e.message:'저장하지 못했어요. 다시 확인해 주세요.');}finally{setSaving(false)}}
 const {flavors:candies,example}=previewCandies(answers);
 const busy=phase==='depositing'||phase==='sealing';
 useEffect(()=>{
   if(phase!=='depositing'&&phase!=='sealing')return;
   const next=phase==='depositing'?'ready':'sealed';
   const ms=window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:durations[phase];
   const t=window.setTimeout(()=>setPhase(next),ms);
   return ()=>window.clearTimeout(t);
 },[phase]);
 return <Panel><PageHead><h1>나만의 타임 별사탕</h1><p>달콤한 마음을 유리병에 담아요.</p></PageHead><Card>
 <Stage data-phase={phase} aria-hidden="true" style={{'--ribbon-hue':ribbons[ribbon].hue+'deg'} as React.CSSProperties}>
  <div className="scene">
   <div className="doily"/><div className="shadow"/><span className="spark" style={{left:24,top:75}}>✦</span><span className="spark" style={{right:20,top:107,animationDelay:'.7s'}}>✧</span><span className="spark" style={{right:30,top:32}}>✦</span>
   <div className="sprite glass"/>
   {candies.map((flavor,i)=><div className="sprite candy" key={flavor} style={{left:positions[i].left,top:positions[i].top,'--hue':flavorHues[flavor]+'deg','--tilt':positions[i].tilt+'deg','--drift':(130-positions[i].left)+'px','--drop':(112-positions[i].top)+'px','--delay':(1.03+i*.16)+'s'} as React.CSSProperties}/>)}
   <div className="sprite glass glass-front"/><div className="sprite lid"/>
   <div className="letter"><span>♥</span></div>
   <div className="sprite bow"/><span className="charm"><span className="charm-paper"><span className="charm-cut"/></span><span className="charm-hole"/></span>
   <span className="burst" style={{left:35,top:91}}>✦</span><span className="burst" style={{right:32,top:100}}>✦</span><span className="burst" style={{left:130,top:4}}>♡</span>
  </div>
 </Stage>
 <Status role="status">{phase==='depositing'?'편지가 별사탕으로 변신하는 중…':phase==='ready'?'별사탕이 병 안에 쏙!':phase==='sealing'?'유리병을 닫고 리본을 묶는 중…':onSave?'별사탕 저장 완료!':'리본 봉인 연출 완료!'}</Status>
 {busy?<SecondaryButton onClick={()=>setPhase(phase==='depositing'?'ready':'sealed')}>애니메이션 건너뛰기</SecondaryButton>:phase==='ready'?<>
 <h2>나만의 리본 고르기</h2><RibbonRow>{ribbons.map((r,i)=><RibbonSwatch key={r.name} $color={r.color} aria-label={r.name} aria-pressed={ribbon===i} onClick={()=>setRibbon(i)}/>)}</RibbonRow><RibbonChoice>선택한 색상: {ribbons[ribbon].name}</RibbonChoice>
 {onSave&&<><Note>유자는 개인정보 검수를 위해 편지를 읽을 수 있어요. 타임 별사탕은 2027년 12월 31일 방송 개봉식에서 함께 읽는 참여형 콘텐츠이며, 검수 후 공개될 수 있어요.</Note><label style={{display:'flex',gap:8,textAlign:'left',alignItems:'flex-start'}}><input type="checkbox" checked={consent} disabled={saving} aria-required={requiresConsent} onChange={e=>{setConsent(e.target.checked);setSaveError('')}}/>방송에서 검수된 편지 내용을 공개하는 데 동의해요 {requiresConsent?'(필수)':'(기존 편지 공개 동의 변경)'}</label>{requiresConsent&&!consent&&<Note>방송 공개에 동의해야 새 별사탕을 저장할 수 있어요.</Note> }</>}
 {saveError&&<Note role="alert">{saveError}</Note>}<SaveButton disabled={saving||(requiresConsent&&!consent)} onClick={seal}>{saving?'저장 중…':onSave?'🎀 리본 묶고 저장하기':'🎀 리본 묶고 봉인 체험하기'}</SaveButton><SecondaryButton disabled={saving} onClick={onEdit}>편지 다시 보기</SecondaryButton>
 </>:<Result><FinalArt src={jarImage} alt="꿀빵베이커리의 기존 별사탕 기념 일러스트"/><h2>{onSave?'별사탕을 소중히 보관했어요!':'별사탕 봉인 미리보기 완료!'}</h2><p>오늘의 마음을 한 알씩 담아,<br/>일 년 뒤의 우리에게🩷</p><Tag>우리 다시 만나는 날<strong>2027.12.31</strong></Tag><p>그날까지 유자가 소중하게 지켜줄게🩷</p><Button onClick={onHome}>메인으로 돌아가기</Button>{!onSave&&<><SecondaryButton onClick={()=>setPhase('depositing')}>애니메이션 다시 보기</SecondaryButton><SecondaryButton onClick={onEdit}>편지 다시 보기</SecondaryButton></>}</Result>}
 <Note>{example?'빈 편지는 체험용 별사탕 5알로 표시해요.':'작성한 질문 '+candies.length+'개를 별사탕으로 표현했어요.'}<br/>{onSave?'작성 기간에는 보관함에서 수정할 수 있어요.':'연출 미리보기입니다. 실제 저장·봉인되지 않으며 새로고침하면 입력이 사라져요.'}</Note>
 </Card></Panel>;
}
