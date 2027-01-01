import {getSupabaseClient} from './supabase';
export type EventStatus={write_starts_at:string;write_ends_at:string;opens_at:string;intake_enabled:boolean;sealed:boolean;can_write:boolean;opened:boolean};
export type Profile={nickname:string|null;has_pin:boolean;unlocked:boolean;is_admin:boolean};
export type SavedLetter={answers:string[];ribbon:number;broadcast_consent:boolean;revision:number;updated_at:string};
export type AdminRow={owner_id:string;nickname:string;revision:number;updated_at:string;broadcast_consent:boolean;review_status:string};
export type AdminLetter=SavedLetter & {nickname:string;review_status:string;broadcast_answers:string[]|null};
export type BroadcastLetter={nickname:string;answers:string[];ribbon:number};
export async function rpc<T>(name:string,args:Record<string,unknown>={}):Promise<T>{
 const {data,error}=await getSupabaseClient().rpc(name,args);
 if(error)throw new Error(error.message);
 return data as T;
}
const errors:Record<string,string>={
 PIN_REQUIRED:'비밀 열쇠 인증이 만료됐어요. 다시 열어 주세요.',
 AUTH_REQUIRED:'이메일로 다시 로그인해 주세요.',
 FRESH_EMAIL_REQUIRED:'새 인증 메일을 받아 인증한 후 다시 시도해 주세요.',
 INVALID_PIN:'숫자 6자리를 입력해 주세요.',
 INVALID_NICKNAME:'닉네임을 1~40자로 입력해 주세요.',
 WRONG_PIN:'비밀 열쇠가 맞지 않아요.',
 LOCKED:'여러 번 틀렸어요. 15분 뒤 다시 시도해 주세요.',
 WRITING_CLOSED:'현재 편지 작성 기간이 아니거나 접수가 닫혀 있어요.',
 REVISION_CONFLICT:'편지가 다른 곳에서 수정되었어요. 보관함을 다시 열어 주세요.',
 INVALID_LETTER:'최소 한 가지 질문에 내용을 적어 주세요.',
 NOT_OPEN:'아직 개봉식이 시작되지 않았어요.',
 NOT_APPROVED:'방송 공개 동의와 최신 편지 검수가 필요해요.',
 TOO_EARLY:'개봉일까지 아직 기다려 주세요.',
 CONSENT_OR_REVIEW_REQUIRED:'방송 공개에 동의한 편지만 승인할 수 있어요.',
 ADMIN_REQUIRED:'관리자만 이용할 수 있어요.'
};
export function friendly(e:unknown){const k=e instanceof Error?e.message:String(e);return errors[k]??'요청을 완료하지 못했어요. 잠시 후 다시 시도해 주세요.'}
