import {useState} from 'react';
import {Countdown} from './components/Countdown';
import {Letter} from './components/Letter';
import {SealPreview} from './components/SealPreview';
import {newDraft} from './capsule';
import jar from './assets/wish-jar.webp';
import lockerJar from './assets/locker-jar.webp';
import secretKey from './assets/secret-key.webp';
import {Wrap,Header,Brand,BrandStar,NavLinks,NavLink,Hero,HeroCopy,Year,Intro,Actions,Button,SecondaryButton,Picture,HeroImage,Panel,PageHead,Card,Note,Field,Footer,PreviewBadge,ClearDraft} from './styles/components';

type Page='home'|'write'|'locker'|'archive'|'complete';
const tabs: {id:Page;label:string}[]=[{id:'home',label:'홈'},{id:'write',label:'별사탕 만들기'},{id:'locker',label:'나의 보관함'},{id:'archive',label:'추억 진열장'}];
export default function App(){
 const [page,setPage]=useState<Page>('home');
 const [answers,setAnswers]=useState(newDraft);
 const [index,setIndex]=useState(0);
 const [sealedPreview,setSealedPreview]=useState(false);
 function go(to:Page){setPage(to);window.scrollTo({top:0,behavior:'auto'})}
 function clear(){setAnswers(newDraft());setIndex(0)}
 return <Wrap>
  <Header><Brand onClick={()=>go('home')}><BrandStar>✿</BrandStar> 꿀빵베이커리</Brand><NavLinks aria-label="메뉴">{tabs.filter(t=>!sealedPreview||t.id!=='write').map(t=><NavLink key={t.id} aria-current={page===t.id?'page':undefined} onClick={()=>go(t.id)}>{t.label}</NavLink>)}</NavLinks></Header>
  <main>
   {page==='home'&&<section><Hero><HeroCopy><Year>2027 타임캡슐</Year><h1>타임 별사탕</h1>{sealedPreview?<Intro><strong>🎀 우리의 타임 별사탕이 봉인되었어요!</strong><br/><br/>일 년 뒤 다시 만나는 그날까지,<br/>유자가 소중하게 지켜줄게🩷</Intro>:<Intro>오늘의 마음을 한 알씩 담아,<br/>일 년 뒤의 우리에게🩷</Intro>}<Countdown/><Actions>{!sealedPreview&&<Button onClick={()=>go('write')}>⭐ 나만의 타임 별사탕 만들기</Button>}<SecondaryButton onClick={()=>go('locker')}>🫙 나의 별사탕 보관함</SecondaryButton></Actions></HeroCopy><Picture><HeroImage src={jar} alt="분홍 리본 별사탕병과 별사탕을 안은 꿀빵이"/></Picture></Hero></section>}
   {page==='write'&&<Letter answers={answers} index={index} setIndex={setIndex} changeAnswer={text=>setAnswers(old=>old.map((v,i)=>i===index?text:v))} goHome={()=>go('home')} finish={()=>go('complete')} clear={clear}/>}
   {page==='complete'&&<SealPreview answers={answers} onEdit={()=>go('write')} onHome={()=>go('home')}/>}
   {page==='locker'&&<Panel><PageHead><h1>나의 별사탕 보관함</h1><p>소원병을 찾을 수 있는 작은 비밀 열쇠</p></PageHead><Card><img src={lockerJar} alt="별사탕병"/><h2>소원병 찾기</h2><p>본인 인증을 연결한 뒤 이용할 수 있어요.</p><Field><label htmlFor="nickname">치지직 닉네임</label><input id="nickname" placeholder="서버 연결 후 입력 가능" disabled autoComplete="off"/></Field><img src={secretKey} alt="리본과 별 보석 비밀 열쇠" style={{width:120,marginTop:12}}/><Field><label htmlFor="password">비밀 열쇠</label><input type="password" id="password" placeholder="서버 연결 후 입력 가능" disabled autoComplete="off"/></Field><SecondaryButton onClick={()=>go('home')}>메인으로 돌아가기</SecondaryButton><Note>미리보기에서는 개인정보와 비밀번호를 수집하지 않아요.</Note></Card></Panel>}
   {page==='archive'&&<Panel><PageHead><h1>추억의 별사탕 진열장</h1><p>해마다 쌓여가는 우리의 달콤한 추억</p></PageHead><Card><img src={jar} alt="2027 타임 별사탕병"/><h2>2027년 소원병</h2><p>2027년 12월 31일 개봉 예정</p><Button onClick={()=>go('home')}>개봉일까지 남은 시간 보기</Button></Card></Panel>}
  </main>
  <Footer>꿀빵베이커리 · 타임 별사탕 <span aria-hidden="true">♡</span><br/><PreviewBadge>디자인 미리보기 · 서버 미연결</PreviewBadge><br/><ClearDraft onClick={()=>{setSealedPreview(v=>!v);go('home')}}>{sealedPreview?'작성 화면 미리보기로 돌아가기':'전체 봉인 화면 미리보기'}</ClearDraft><br/><a href="https://www.cookierunfont.com/static/download/License_ko_en.pdf" target="_blank" rel="noopener noreferrer">데브시스터즈 쿠키런 글꼴 · 라이선스</a></Footer>
 </Wrap>;
}
