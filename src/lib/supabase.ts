import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase 환경변수가 설정되지 않았습니다. .env.local 파일을 확인하세요.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// 인증 관련 헬퍼 함수들
export const auth = {
  // 이메일/비밀번호 로그인
  signIn: (email: string, password: string) =>
    supabase.auth.signInWithPassword({ email, password }),

  // 이메일/비밀번호 회원가입
  signUp: (email: string, password: string, username: string) =>
    supabase.auth.signUp({
      email,
      password,
      options: { data: { username } },
    }),

  // 소셜 로그인 (Google)
  signInWithGoogle: () =>
    supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    }),

  // 소셜 로그인 (Kakao)
  signInWithKakao: () =>
    supabase.auth.signInWithOAuth({
      provider: 'kakao',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    }),

  // 로그아웃
  signOut: () => supabase.auth.signOut(),

  // 현재 세션 가져오기
  getSession: () => supabase.auth.getSession(),

  // 현재 유저 가져오기
  getUser: () => supabase.auth.getUser(),
};
