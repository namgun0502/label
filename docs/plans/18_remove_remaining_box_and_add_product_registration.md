# 18. 잔량 박스 기능 제거 및 제품 등록 기능 추가

**작성일**: 2026-11-30  
**상태**: ✅ 완료

---

## 개요

사용자 요청에 따라 아래 두 가지 기능을 변경합니다.

1. **제거**: "잔량 박스(단수) 스티커 모드" 체크박스 및 관련 UI
2. **제거**: "잔량 수량 자동 계산 도우미" 기능
3. **추가**: Supabase DB 기반 제품 등록/관리 기능

---

## 제거된 기능

### 잔량 박스 모드
- `isRemainingBox`, `remainingBadgeText` 상태 삭제
- 주황색 `[잔량]` 뱃지 UI 삭제
- 체크박스 UI 삭제
- 수량(Q'TY) 셀의 주황색 텍스트 조건부 색상 제거

### 잔량 계산 도우미
- `totalProduced`, `boxCapacity` 상태 삭제
- `handleCalculateRemaining()` 함수 삭제
- `<details>` 태그 도우미 UI 삭제

---

## 추가된 기능

### 1. Supabase 클라이언트 (`lib/supabase.ts`)
- Supabase URL 및 anon key 환경변수 연동
- `createClient()` 호출 후 export

### 2. 제품 목록 불러오기 (`fetchProducts`)
- 컴포넌트 마운트 시 `products` 테이블 조회
- DB에 데이터 없으면 `DEFAULT_PRESETS` 기본값 유지

### 3. 새 제품 등록 모달 (`showAddProductModal`)
- 입력 항목: 제품 구분명, 제품명(ITEM, 최대 3줄), 단위, 수량, 중량
- Supabase `insert()` 로 저장
- 저장 성공 시 목록 갱신 및 라벨 즉시 반영
- DB 오류 시 로컬 임시 목록에 추가 (오프라인 fallback)

### 4. 제품 삭제 (`handleDeleteProduct`)
- 선택된 제품을 Supabase DB에서 삭제
- 화면 목록에서도 즉시 제거

### 5. 드롭다운 UI 개선
- 🗑️ 삭제 버튼이 드롭다운 우측에 함께 위치
- ➕ 새 제품 등록 버튼이 레이블 옆에 위치

---

## Supabase 연결 정보

- **URL**: `https://qzhgsshyhmnczmreagqd.supabase.co`
- **Anon Key**: `.env.local` 및 `.dev.vars`에 저장
- **테이블**: `products` (id, name, item, unit, qty, gw, created_at)
- **SQL 마이그레이션**: `supabase/migrations/001_create_products_table.sql`
