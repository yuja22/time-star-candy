import {useEffect,useRef,useState,type FormEvent} from 'react';
import type {Session} from '@supabase/supabase-js';
import styled from 'styled-components';
import {getSupabaseClient} from './supabase';
import {rpc,friendly,type EventStatus,type Profile,type SavedLetter,type AdminRow,type AdminLetter,type BroadcastLetter} from './liveApi';
import {Countdown} from './components/Countdown';
import {Letter} from './components/Letter';
import {SealPreview} from './components/SealPreview';
import {QUESTIONS,newDraft} from './capsule';
import hero from './assets/wish-jar.webp';
import jar from './assets/locker-jar.webp';
import key from './assets/secret-key.webp';
import {Wrap,Header,Brand,BrandStar,NavLinks,NavLink,Hero,HeroCopy,Year,Intro,Actions,Button,SecondaryButton,Picture,HeroImage,Panel,PageHead,Card,Note,Field,Footer,PreviewBadge,ClearDraft,Controls} from './styles/components';

const Form=styled.form`& > button{display:block;width:100%;margin-top:16px} button:disabled{opacity:.55;cursor:not-allowed;transform:none} `;
const Art=styled.img`&&{width:min(100%,240px);aspect-ratio:1;object-fit:contain;border-radius:25px;margin:0 auto 14px;display:block;}`;
const Alert=styled(Note)`color:#a54c68;font-weight:700;overflow-wrap:anywhere;`;
const PaperRead=styled.div`text-align:left;background:#fffaf4;border:1px solid #eacbd5;border-radius:16px;padding:16px;margin:12px 0;overflow-wrap:anywhere;white-space:pre-wrap;& h3{font-size:15px;color:#a84b70;margin:0 0 10px;white-space:normal}`;
const Wide=styled(Card)`max-width:780px;`;
const ReviewArea=styled.textarea`display:block;width:100%;min-height:100px;resize:vertical;padding:12px;border:1px solid #eacbd5;border-radius:12px;background:white;color:#67434e;line-height:1.7;`;
const statusNames:Record<string,string>={pending:'검수 대기',approved:'공개 승인',excluded:'공개 제외',private:'비공개'};
const formatDate=(d:string)=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'medium',timeStyle:'short'}).format(new Date(d));
const redirect=()=>new URL(import.meta.env.BASE_URL,window.location.href).href.split(/[?#]/)[0];
async function sendEmail(email:string,allowSignup:boolean){
 const {error}=await getSupabaseClient().auth.signInWithOtp({email:email.trim(),options:{emailRedirectTo:redirect(),shouldCreateUser:allowSignup}});
 if(error)throw error;
}
function ReadLetter({answers}:{answers:string[]}){
 return <>{QUESTIONS.map((q,i)=><PaperRead key={q.name}><h3>{q.icon} {q.question}</h3>{answers[i]||'작성하지 않았어요.'}</PaperRead>)}</>
}
function Login({status}:{status:EventStatus|null}){
 const [email,setEmail]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 return <Panel><PageHead><h1>나의 별사탕 보관함</h1><p>이메일로 나의 별사탕을 찾아볼까?</p></PageHead><Card><Art src={jar} alt="분홍 리본이 묶인 별사탕 유리병"/><h2>이메일 인증</h2>
 {!status?.intake_enabled&&<Note>현재는 운영 테스트 중이에요. 등록된 테스트 계정만 로그인할 수 있어요.</Note>}
 <Form onSubmit={async e=>{e.preventDefault();setBusy(true);setMessage('');try{await sendEmail(email,!!status?.intake_enabled);setMessage('인증 메일을 요청했어요. 받은 편지함을 확인하고 같은 브라우저에서 링크를 열어 주세요.')}catch{setMessage('인증 메일을 보내지 못했어요. 이메일 주소를 확인하고 잠시 후 다시 시도해 주세요.')}finally{setBusy(false)}}}><Field><label htmlFor="email">이메일 주소</label><input type="email" id="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></Field><Button disabled={busy||!status} type="submit">{busy?'메일 요청 중…':'💌 인증 메일 보내기'}</Button></Form>
 <Alert role="status">{message}</Alert><Note>이메일은 로그인에만 사용되며 방송 화면에는 표시되지 않아요. 관리자 유자는 개인정보 검수를 위해 편지를 볼 수 있어요.</Note></Card></Panel>
}
function KeyGate({profile,session,onUnlock,onLogout}:{profile:Profile;session:Session;onUnlock:()=>Promise<void>;onLogout:()=>Promise<void>}){
 const [nickname,setNickname]=useState(''),[pin,setPin]=useState(''),[confirm,setConfirm]=useState(''),[reset,setReset]=useState(false),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 const setup=!profile.has_pin;
 const change=setup||reset;
 async function submit(e:FormEvent){e.preventDefault();if(busy)return;if(!/^\d{6}$/.test(pin)||change&&pin!==confirm){setMessage('숫자 6자리와 확인 입력을 맞춰 주세요.');return;}setBusy(true);setMessage('');
 try{if(setup)await rpc('tc_setup',{p_nickname:nickname.trim(),p_pin:pin});else if(reset)await rpc('tc_reset_pin',{p_pin:pin});else{const res=await rpc<{ok:boolean;code?:string;remaining?:number}>('tc_unlock',{p_pin:pin});if(!res.ok)throw new Error(res.code??'WRONG_PIN');}setPin('');setConfirm('');await onUnlock()}catch(e){setMessage(friendly(e));setPin('');setConfirm('')}finally{setBusy(false)}}
 return <Panel><PageHead><h1>나만의 비밀 열쇠</h1><p>소중한 별사탕을 지켜주는 작은 열쇠</p></PageHead><Card><Art src={key} alt="별 보석과 핑크 리본이 달린 앤티크 비밀 열쇠"/><h2>{setup?'비밀 열쇠 만들기':reset?'비밀 열쇠 재설정':'나의 별사탕 열기'}</h2>
 <Form onSubmit={submit}>{setup&&<Field><label htmlFor="nickname">치지직 닉네임</label><input id="nickname" required maxLength={40} autoComplete="off" value={nickname} onChange={e=>setNickname(e.target.value)} placeholder="공개 활동 닉네임 (실명 금지)"/></Field>}
 <Field><label htmlFor="pin">비밀 열쇠 (숫자 6자리)</label><input id="pin" type="password" inputMode="numeric" pattern="[0-9]{6}" required maxLength={6} autoComplete={change?'new-password':'current-password'} value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,''))}/></Field>
 {change&&<Field><label htmlFor="pin-confirm">비밀 열쇠 확인</label><input id="pin-confirm" type="password" inputMode="numeric" pattern="[0-9]{6}" required maxLength={6} autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value.replace(/\D/g,''))}/></Field>}
 <Button disabled={busy} type="submit">{busy?'확인 중…':setup?'🎀 열쇠 만들기':reset?'새 열쇠 저장':'🔑 보관함 열기'}</Button></Form>
 <Alert role="status">{message}</Alert>
 {!setup&&<ClearDraft disabled={busy} onClick={()=>{setReset(v=>!v);setPin('');setConfirm('');setMessage('')}}>{reset?'기존 열쇠로 열기':'비밀 열쇠를 잊었어요'}</ClearDraft>}
 {change&&<SecondaryButton disabled={busy} onClick={async()=>{if(!session.user.email)return;setBusy(true);try{await sendEmail(session.user.email,false);setMessage('새 인증 메일을 요청했어요. 같은 브라우저에서 인증 후 다시 진행해 주세요.')}catch{setMessage('메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요.')}finally{setBusy(false)}}}>새 이메일 인증 받기</SecondaryButton>}
 <SecondaryButton disabled={busy} onClick={()=>void onLogout()}>로그아웃</SecondaryButton><Note>비밀 열쇠는 타인과 공유하지 말아 주세요.</Note></Card></Panel>
}
type MemberPage='locker'|'write'|'complete'|'admin';
function Member({session,status,onLogout,refreshStatus,requested,navVersion}:{session:Session;status:EventStatus|null;onLogout:()=>Promise<void>;refreshStatus:()=>Promise<void>;requested:'locker'|'write'|'admin';navVersion:number}){
 const [profile,setProfile]=useState<Profile|null>(null),[authorized,setAuthorized]=useState(false),[letter,setLetter]=useState<SavedLetter|null>(null),[loading,setLoading]=useState(true),[message,setMessage]=useState('');
 const [page,setPage]=useState<MemberPage>('locker'),[answers,setAnswers]=useState(newDraft),[index,setIndex]=useState(0);
 const [deadline,setDeadline]=useState(0);
 const active=useRef(true);
 useEffect(()=>{active.current=true;let ok=true;rpc<Profile>('tc_profile').then(p=>{if(ok)setProfile(p)}).catch(e=>{if(ok)setMessage(friendly(e))}).finally(()=>{if(ok)setLoading(false)});return()=>{ok=false;active.current=false}},[session.user.id]);
 const mayWrite=!!status?.intake_enabled&&!!(status.can_write||profile?.is_admin);
 function clearPrivate(){setAuthorized(false);setLetter(null);setAnswers(newDraft());setIndex(0);setPage('locker');setDeadline(0)}
 async function lock(){clearPrivate();try{await rpc('tc_lock')}catch{/* local screen already cleared */}}
 useEffect(()=>{if(!authorized)return;if(requested==='write'&&mayWrite){setAnswers(letter?.answers??newDraft());setIndex(0);setPage('write')}else if(requested==='admin'&&profile?.is_admin)setPage('admin');else setPage('locker')},[navVersion]);
 function handle(e:unknown){if(e instanceof Error&&['PIN_REQUIRED','AUTH_REQUIRED'].includes(e.message))clearPrivate();setMessage(friendly(e))}
 async function unlock(){const p=await rpc<Profile>('tc_profile');if(!p.unlocked)throw new Error('PIN_REQUIRED');const mine=await rpc<SavedLetter|null>('tc_my_letter');if(!active.current)return;setProfile(p);setLetter(mine);setAnswers(mine?.answers??newDraft());setIndex(0);setAuthorized(true);setDeadline(Date.now()+30*60*1000);setMessage('');setPage(requested==='admin'&&p.is_admin?'admin':requested==='write'&&status?.intake_enabled&&(status.can_write||p.is_admin)?'write':'locker')}
 useEffect(()=>{if(!authorized)return;let good=true;const check=async()=>{if(document.visibilityState==='hidden')return;if(Date.now()>=deadline){if(good)clearPrivate();return}try{const p=await rpc<Profile>('tc_profile');if(good&&!p.unlocked)clearPrivate()}catch{if(good)clearPrivate()}};const timer=window.setInterval(()=>void check(),10000);document.addEventListener('visibilitychange',check);return()=>{good=false;clearInterval(timer);document.removeEventListener('visibilitychange',check)}},[authorized,deadline]);
 if(loading)return <Panel><Card><p role="status">보관함을 찾는 중…</p></Card></Panel>;
 if(!profile)return <Panel><Card><Alert>{message}</Alert><Button onClick={()=>void onLogout()}>로그아웃</Button></Card></Panel>;
 if(!authorized)return <KeyGate profile={profile} session={session} onLogout={onLogout} onUnlock={unlock}/>;
 if(page==='write'&&mayWrite)return <Letter live answers={answers} index={index} setIndex={setIndex} changeAnswer={a=>setAnswers(old=>old.map((v,i)=>i===index?a:v))} clear={()=>{if(window.confirm('작성 중인 내용을 지울까요? 저장된 편지는 바뀌지 않아요.'))setAnswers(newDraft())}} goHome={()=>setPage('locker')} finish={()=>{if(answers.some(a=>a.trim()))setPage('complete');else setMessage('한 가지 이상의 질문에 답을 적어 주세요.')}}/>;
 if(page==='complete'&&mayWrite)return <SealPreview answers={answers} initialRibbon={letter?.ribbon} initialConsent={letter?.broadcast_consent} onEdit={()=>setPage('write')} onHome={()=>{setAnswers(newDraft());setPage('locker')}} onSave={async(ribbon,consent)=>{try{const res=await rpc<{revision:number}>('tc_save_letter',{p_answers:answers,p_ribbon:ribbon,p_consent:consent,p_expected_revision:letter?.revision??0});setLetter({answers:[...answers],ribbon,broadcast_consent:consent,revision:res.revision,updated_at:new Date().toISOString()})}catch(e){handle(e);throw new Error(friendly(e))}}}/>;
 if(page==='admin'&&profile.is_admin)return <Admin status={status} onBack={()=>setPage('locker')} onLock={()=>void lock()} onFailure={handle} onRefresh={refreshStatus}/>;
 return <Panel><PageHead><h1>나의 별사탕 보관함</h1><p>{profile.nickname} 꿀빵이의 달콤한 추억</p></PageHead><Wide><Art src={jar} alt="별사탕 보관함"/><h2>{letter?'소중하게 보관하고 있어요!':'아직 담긴 편지가 없어요.'}</h2>{letter&&<><Note>최근 저장: {formatDate(letter.updated_at)} · {letter.broadcast_consent?'방송 공개 동의':'방송 비공개'}</Note><ReadLetter answers={letter.answers}/></>}{mayWrite?<Button onClick={()=>{setAnswers(letter?.answers??newDraft());setIndex(0);setPage('write')}}>{letter?'✏️ 내 편지 수정하기':'🍬 별사탕 만들기'}</Button>:<Note>{status?.sealed?'작성 기간이 끝나 편지가 봉인되었어요.':'현재 편지 접수가 열려 있지 않아요.'}</Note>}
 <Alert role="status">{message}</Alert>{profile.is_admin&&<SecondaryButton onClick={()=>setPage('admin')}>유자 관리자 보관함</SecondaryButton>}<SecondaryButton onClick={()=>void lock()}>🔒 보관함 잠그기</SecondaryButton><SecondaryButton onClick={()=>{clearPrivate();void onLogout()}}>로그아웃</SecondaryButton></Wide></Panel>
}
function Admin({status,onBack,onLock,onFailure,onRefresh}:{status:EventStatus|null;onBack:()=>void;onLock:()=>void;onFailure:(e:unknown)=>void;onRefresh:()=>Promise<void>}){
 const [rows,setRows]=useState<AdminRow[]>([]),[offset,setOffset]=useState(0),[selection,setSelection]=useState<AdminRow|null>(null),[detail,setDetail]=useState<AdminLetter|null>(null),[edits,setEdits]=useState<string[]>(newDraft),[broadcast,setBroadcast]=useState<BroadcastLetter|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState('');
 async function run(fn:()=>Promise<void>){if(busy)return;setBusy(true);setMessage('');try{await fn()}catch(e){setMessage(friendly(e));onFailure(e)}finally{setBusy(false)}}
 async function list(start=0){const r=await rpc<AdminRow[]>('tc_admin_list',{p_offset:start});setRows(r);setOffset(start)}
 async function open(row:AdminRow){setSelection(row);setDetail(null);const d=await rpc<AdminLetter|null>('tc_admin_get',{p_owner:row.owner_id});setDetail(d);setEdits(d?.broadcast_answers??d?.answers??newDraft())}
 if(broadcast)return <Panel><PageHead><h1>🎀 타임 별사탕 개봉식</h1><p>오늘 다시 만나는 일 년 전의 우리</p></PageHead><Wide><Art src={jar} alt="별사탕 병"/><h2>꿀빵이의 타임 별사탕</h2><ReadLetter answers={broadcast.answers}/><SecondaryButton onClick={()=>{setBroadcast(null);setDetail(null);setSelection(null)}}>공개 화면 닫기</SecondaryButton><Note>공개 동의 및 검수 완료된 내용 · 닉네임 비표시</Note></Wide></Panel>;
 return <Panel><PageHead><h1>유자의 비공개 보관함</h1><p>관리자 전용 · 방송 화면에 노출하지 마세요.</p></PageHead><Wide>
 <Alert>원문과 닉네임이 표시될 수 있어요. OBS 화면 공유를 끈 상태에서 검수해 주세요.</Alert>
 <Button disabled={busy} onClick={()=>void run(()=>list(0))}>편지 목록 불러오기</Button>
 <Controls><SecondaryButton disabled={busy||offset===0} onClick={()=>void run(()=>list(Math.max(0,offset-100)))}>이전 목록</SecondaryButton><SecondaryButton disabled={busy||rows.length<100} onClick={()=>void run(()=>list(offset+100))}>다음 목록</SecondaryButton></Controls>
 {rows.map(r=><PaperRead key={r.owner_id}><strong>{r.nickname}</strong> · {statusNames[r.review_status]??'검수 대기'}<br/><ClearDraft disabled={busy} onClick={()=>void run(()=>open(r))}>비공개 원문 확인</ClearDraft></PaperRead>)}
 {selection&&detail&&<><h2>{detail.nickname} · 원문 (수정 불가)</h2><ReadLetter answers={detail.answers}/><h2>방송용 검수본</h2><Note>원문은 변경되지 않아요. 이메일, 연락처, 실명 등 개인정보는 반드시 가려 주세요.</Note>{QUESTIONS.map((q,i)=><Field key={q.name}><label htmlFor={'review-'+i}>{q.question}</label><ReviewArea id={'review-'+i} maxLength={2000} value={edits[i]} onChange={e=>setEdits(a=>a.map((v,j)=>j===i?e.target.value:v))}/></Field>)}
 <Button disabled={busy||!detail.broadcast_consent} onClick={()=>void run(async()=>{if(!window.confirm('개인정보를 검수했으며 이 내용의 방송 공개를 승인할까요?'))return;await rpc('tc_admin_review',{p_owner:selection.owner_id,p_revision:detail.revision,p_status:'approved',p_answers:edits});await list(offset);await open(selection);setMessage('방송용 검수본을 승인했어요.')})}>방송용 승인</Button>
 <SecondaryButton disabled={busy} onClick={()=>void run(async()=>{await rpc('tc_admin_review',{p_owner:selection.owner_id,p_revision:detail.revision,p_status:'excluded',p_answers:null});await list(offset);await open(selection)})}>공개 제외</SecondaryButton>
 <Button disabled={busy||!status?.opened||detail.review_status!=='approved'} onClick={()=>void run(async()=>{const b=await rpc<BroadcastLetter>('tc_admin_broadcast',{p_owner:selection.owner_id});setDetail(null);setEdits(newDraft());setSelection(null);setRows([]);setBroadcast(b)})}>검수된 방송 화면 열기</Button></>}
 <Alert role="status">{message}</Alert>
 <SecondaryButton disabled={busy||!!status?.sealed||!status} onClick={()=>void run(async()=>{if(!window.confirm('일반 꿀빵이의 편지 작성을 영구 봉인할까요?'))return;await rpc('tc_admin_seal');await onRefresh()})}>전체 작성 봉인</SecondaryButton>
 <SecondaryButton disabled={busy||!status||status.opened||Date.now()<Date.parse(status.opens_at)} onClick={()=>void run(async()=>{if(!window.confirm('2027년 개봉식을 시작할까요?'))return;await rpc('tc_admin_open');await onRefresh()})}>개봉식 시작</SecondaryButton>
 <SecondaryButton onClick={onBack}>내 보관함으로</SecondaryButton><SecondaryButton onClick={onLock}>🔒 관리자 보관함 잠그기</SecondaryButton></Wide></Panel>
}
type Page='home'|'member'|'archive';
function Connected(){
 const [session,setSession]=useState<Session|null>(null),[ready,setReady]=useState(false),[status,setStatus]=useState<EventStatus|null>(null),[page,setPage]=useState<Page>('home'),[requested,setRequested]=useState<'locker'|'write'|'admin'>('locker'),[notice,setNotice]=useState(''),[navVersion,setNavVersion]=useState(0);
 const client=getSupabaseClient();
 async function refreshStatus(){try{setStatus(await rpc<EventStatus>('tc_status'))}catch{setStatus(null)}}
 useEffect(()=>{let alive=true;const callback=window.location.search.includes('code=')||window.location.search.includes('error=')||window.location.hash.includes('error=');if(callback)setPage('member');
 const {data:{subscription}}=client.auth.onAuthStateChange((_event,s)=>{if(alive){setSession(s);setReady(true);if(!s&&callback)setNotice('인증이 완료되지 않았어요. 새 인증 메일을 요청해 주세요.')}});
 void client.auth.getSession().then(({data,error})=>{if(alive){setSession(data.session);setReady(true);if(error)setNotice('인증 정보를 확인할 수 없어요. 다시 로그인해 주세요.')}});void refreshStatus();
 const timer=setInterval(()=>void refreshStatus(),30000);return()=>{alive=false;subscription.unsubscribe();clearInterval(timer)}},[client]);
 function go(p:Page){setPage(p);window.scrollTo(0,0)}
 function enter(r:'locker'|'write'|'admin'){setRequested(r);setNavVersion(v=>v+1);go('member')}
 async function logout(){try{await rpc('tc_lock')}catch{/* no personal data retained in current screen */}setSession(null);try{await client.auth.signOut({scope:'local'});setNotice('로그아웃했어요.')}catch{setNotice('로그아웃 요청을 확인하지 못했어요. 브라우저를 닫고 다시 확인해 주세요.')}go('home')}
 return <Wrap><Header><Brand onClick={()=>go('home')}><BrandStar>✿</BrandStar> 꿀빵베이커리</Brand><NavLinks><NavLink onClick={()=>go('home')}>홈</NavLink><NavLink onClick={()=>enter('write')}>별사탕 만들기</NavLink><NavLink onClick={()=>enter('locker')}>나의 보관함</NavLink><NavLink onClick={()=>go('archive')}>추억 진열장</NavLink></NavLinks></Header><main>
 {page==='home'&&<Hero><HeroCopy><Year>2027 타임캡슐</Year><h1>타임 별사탕</h1>{status?.sealed?<Intro><strong>🎀 우리의 타임 별사탕이 봉인되었어요!</strong><br/><br/>일 년 뒤 다시 만나는 그날까지,<br/>유자가 소중하게 지켜줄게🩷</Intro>:<Intro>오늘의 마음을 한 알씩 담아,<br/>일 년 뒤의 우리에게🩷</Intro>}<Countdown/><Actions>{!status?.sealed&&<Button onClick={()=>enter('write')}>⭐ 나만의 타임 별사탕 만들기</Button>}<SecondaryButton onClick={()=>enter('locker')}>🫙 나의 별사탕 보관함</SecondaryButton></Actions><Note>{!status?'서버 상태를 확인하는 중이에요.':!status.intake_enabled?'운영 테스트 중 · 아직 접수하지 않아요.':status.can_write?'작성 기간: '+formatDate(status.write_ends_at)+'까지':status.sealed?'작성 기간이 종료되었어요.':'작성 기간을 기다려 주세요.'}</Note></HeroCopy><Picture><HeroImage src={hero} alt="별사탕 유리병과 꿀빵이"/></Picture></Hero>}
 {page==='member'&&(!ready?<Panel><Card>인증 확인 중…</Card></Panel>:session?<Member key={session.user.id} session={session} status={status} requested={requested} navVersion={navVersion} onLogout={logout} refreshStatus={refreshStatus}/>:<Login status={status}/>)}
 {page==='archive'&&<Panel><PageHead><h1>추억의 별사탕 진열장</h1><p>해마다 쌓여가는 우리의 달콤한 추억</p></PageHead><Card><Art src={jar} alt="별사탕 보관함"/><h2>2027년 타임 별사탕</h2><p>{status?.opened?'개봉식이 시작됐어요! 방송에서 함께 만나요.':'2027년 12월 31일 개봉 예정'}</p><Button onClick={()=>enter('locker')}>나의 보관함</Button></Card></Panel>}
 {notice&&<Alert role="status">{notice}</Alert>}</main><Footer>꿀빵베이커리 · 타임 별사탕 ♡<br/>{!status?.intake_enabled&&<PreviewBadge>운영 준비 중 · 접수 잠금</PreviewBadge>}<br/>{session&&<ClearDraft onClick={()=>void logout()}>로그아웃</ClearDraft>}<br/><a href="https://www.cookierunfont.com/static/download/License_ko_en.pdf" target="_blank" rel="noopener noreferrer">데브시스터즈 쿠키런 글꼴 · 라이선스</a></Footer></Wrap>
}
export default function LiveApp(){
 try{getSupabaseClient()}catch{return <Wrap><Panel><Card><h2>별사탕 준비 중이에요</h2><p>서버 연결 정보를 설정해야 해요.</p></Card></Panel></Wrap>}
 return <Connected/>
}
