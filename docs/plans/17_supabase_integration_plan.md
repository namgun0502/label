# 구현 계획서 17: Supabase 클라우드 데이터베이스 연동 계획

## 1. 개요
남건께서 제공해 주신 Supabase 프로젝트 URL 및 Anon Key를 바탕으로 백엔드 데이터베이스를 연동합니다.
- **Supabase Project URL**: `https://qzhgsshyhmnczmreagqd.supabase.co`
- **Supabase Anon Key**: `sb_publishable_aNQEhqRqWOEHlYSzMZXZ9Q_vGArImkX`

## 2. 연동 가능 주요 기능 (제안 및 확인 필요)
1. **제품 리스트 동기화 및 관리 (카툰 박스 라벨 제품정보)**:
   - 바탕화면의 `4. 카툰 박스라벨(제품표시정보).xlsb` 내 136개 제품 목록을 Supabase DB 테이블(`products`)에 저장.
   - 라벨 편집기에서 검색 및 자동완성으로 136개 전 제품의 ITEM, UNIT, Q'TY, G/W를 즉시 불러오기.
2. **라벨 발행/인쇄 이력 저장 (출력 로그)**:
   - 라벨을 인쇄할 때마다 발행 일시, 제품명, 수량, 중량, 잔량 여부 등을 Supabase DB 테이블(`label_print_logs`)에 기록하여 추적 관리.
3. **커스텀 라벨 프리셋 저장**:
   - 사용자가 수정한 커스텀 라벨을 나만의 프리셋으로 DB에 저장하고 불러오기.

## 3. 규칙 준수 사항
- **규칙 7**: 모든 SQL 쿼리는 `supabase/migrations/` 폴더에 `001_...` 순번 파일로 생성 및 보존.
- **규칙 8**: 민감 데이터 처리 시 암호화 및 보안 최우선.
- **규칙 12**: 계획서 영구 보존.
