import { QUESTIONS } from '../capsule';
import {Panel,PageHead,PreviewBanner,ClearDraft,StepBar,Candy,CandyProgress,Paper,PaperContent,Flavor,Question,TextArea,CharCount,Controls,SecondaryButton,Button,Note} from '../styles/components';
type Props={answers:string[]; index:number; setIndex:(index:number)=>void; changeAnswer:(text:string)=>void; goHome:()=>void; finish:()=>void; clear:()=>void; live?:boolean};
export function Letter({answers,index,setIndex,changeAnswer,goHome,finish,clear,live=false}:Props) {
 const item=QUESTIONS[index];
 return <Panel>
   <PageHead><h1>타임 별사탕 만들기</h1><p>마음을 한 알씩 달콤하게 담아볼까요?</p></PageHead>
   <PreviewBanner>{live?'주소, 전화번호, 실명 등 개인정보는 적지 말아 주세요.':'미리보기: 실제 소원이나 개인정보는 입력하지 마세요.'} <ClearDraft onClick={clear}>입력 내용 지우기</ClearDraft></PreviewBanner>
   <StepBar aria-label="작성 진행 단계">{QUESTIONS.map((q,i)=><Candy key={q.name} data-complete={Boolean(answers[i].trim())} aria-label={q.name} aria-current={i===index?'step':undefined} onClick={()=>setIndex(i)}>{q.icon}</Candy>)}</StepBar>
   <CandyProgress>{answers.filter(a=>a.trim()).length} / {QUESTIONS.length} 별사탕 담기</CandyProgress>
   <Paper><PaperContent><Flavor>{item.icon} {item.name} · {index+1} / {QUESTIONS.length}</Flavor><Question htmlFor="answer">{item.question}</Question><TextArea id="answer" value={answers[index]} maxLength={2000} onChange={e=>changeAnswer(e.target.value)} placeholder={index===0?"이곳에 목표를 적어주세요...":"이곳에 마음을 적어주세요..."} autoComplete="off" autoCorrect="off" spellCheck={false}/><CharCount>{answers[index].length} / 2000</CharCount></PaperContent></Paper>
   <Controls><SecondaryButton onClick={()=>index===0?goHome():setIndex(index-1)}>{index===0?'메인으로':'← 이전'}</SecondaryButton><Button disabled={live&&index===QUESTIONS.length-1&&!answers.some(a=>a.trim())} onClick={()=>index===QUESTIONS.length-1?finish():setIndex(index+1)}>{index===QUESTIONS.length-1?(live?'별사탕 담기 ✨':'별사탕 담기 미리보기 ✨'):'별사탕 담기 →'}</Button></Controls>
   <Note>{live?'리본을 묶어 저장하기 전에는 내용이 보관되지 않아요. 유자는 개인정보 검수를 위해 편지를 읽을 수 있어요.':'입력 내용은 현재 탭의 화면 메모리에만 남고 새로고침하면 사라져요. 서버로 전송하지 않아요.'}</Note>
 </Panel>;
}
