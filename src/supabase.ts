import {createClient, type SupabaseClient} from '@supabase/supabase-js';

// 초기화는 실제 서비스 모드에만 호출. 기존 디자인 미리보기는 네트워크를 사용하지 않음.
let client: SupabaseClient | undefined;
export function getSupabaseClient() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (typeof url !== 'string' || !/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) ||
      typeof key !== 'string' || !key.startsWith('sb_publishable_')) {
    throw new Error('Supabase 공개 연결 정보가 필요해요.');
  }
  return client ??= createClient(url, key, {
    auth: {flowType:'pkce', persistSession:true, autoRefreshToken:true, detectSessionInUrl:true}
  });
}
