import { createClient } from "@supabase/supabase-js";

// Supabase 접속 정보 (환경 변수 우선, 없을 시 기본값 사용)
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://qzhgsshyhmnczmreagqd.supabase.co";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "sb_publishable_aNQEhqRqWOEHlYSzMZXZ9Q_vGArImkX";

// 어디서든 재사용 가능한 Supabase 클라이언트 객체
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
