# 인쇄 크기 배율 및 라벨 가로×세로 모양 비율 조절 기능 구현 계획서

**작성일:** 2026-12-02  
**대상 프로젝트:** 카툰 박스라벨 (잔량박스 수정용)  
**요청 내용:** 인쇄할 라벨의 전체 출력 크기 배율(%)과 가로×세로 모양 비율을 사용자가 자유롭게 조절할 수 있는 기능 추가

---

## 1. 목적 및 배경
현재 라벨은 가로×세로 `460px × 460px` (1:1 정사각형) 고정 크기이며, 실제 인쇄 시에도 `zoom: 0.65` (65% 고정)으로만 출력됩니다.  
현장에서 사용하는 라벨 용지 크기나 박스 형태에 맞춰 **전체 인쇄 크기(확대/축소)**와 **가로×세로 모양 비율(정사각형/직사각형)**을 모두 유연하게 조절하고, 제품별로 해당 비율 설정을 기억·저장할 수 있도록 개선합니다.

---

## 2. 구현 범위 및 상세 설계

### 2-1. 인쇄 크기 배율(%) 조절 (`printScale`)
- **조절 범위:** `40% ~ 120%` (기본값: `65%`, `5%` 단위 증감 버튼 + 슬라이더 또는 직접 조절 UI)
- **초기화 버튼:** 원클릭 `기본(65%)` 복원 지원
- **예상 출력 크기 안내:** 현재 설정된 가로×세로 비율과 인쇄 배율을 계산하여 예상 인쇄 크기(mm)를 화면에 함께 표시해 직관적인 확인 가능
- **인쇄 CSS 반영 (`app/layout.tsx`):**
  - 기존 고정값 `zoom: 0.65 !important;` 대신 CSS 변수 `zoom: var(--print-zoom, 0.65) !important;` 적용

### 2-2. 라벨 가로 × 세로 모양 비율 조절 (`labelWidthRatio`, `labelHeightRatio`)
- **조절 범위:**
  - 가로 폭 비율: `70% ~ 130%` (기본값: `100%` = `460px`)
  - 세로 높이 비율: `70% ~ 130%` (기본값: `100%` = `460px`)
  - `5%` 단위 조절 및 원클릭 `1:1 정사각형(100%)` 초기화 버튼 제공
- **화면 및 인쇄 1:1 동기화 (`app/page.tsx`, `app/layout.tsx`):**
  - 기준 크기(`PREVIEW_SIZE = 460`)에 가로/세로 비율을 곱해 실제 카드 크기(`cardWidth`, `cardHeight`) 산출
  - `@media print`의 `.square-label-card`가 `--label-card-w`, `--label-card-h` 변수를 참조하도록 변경하여 화면 미리보기 비율 그대로 인쇄되도록 일치
  - `renderLabelContent` 내부 행 높이 계산(`tableInnerH = cardHeight - 20`)을 동적으로 변경하여, 세로 비율이 달라져도 4개 행(`ITEM / UNIT / QTY / G/W`)이 어긋나지 않고 표를 꽉 채우도록 유지

### 2-3. 제품별 비율 저장 및 데이터베이스(Supabase) 확장
- **프론트엔드 상태(`ProductStyle`):**
  - `printScale` (기본값 `65`)
  - `labelWidthRatio` (기본값 `100`)
  - `labelHeightRatio` (기본값 `100`)
  - 기존 제품이나 로컬 캐시에 값이 없는 경우 자동으로 기본값(`65`, `100`, `100`) 적용
- **Supabase 마이그레이션 파일 생성:**
  - `supabase/migrations/006_add_print_scale_and_ratio_columns.sql`
  - `public.label_product` 테이블에 `print_scale`, `label_width_ratio`, `label_height_ratio` 컬럼 추가
  - 기존 안전한 저장 로직(`updateProductInSupabaseSafe`)으로 DB 컬럼 적용 전후 모두 오류 없이 작동

---

## 3. 수정 대상 파일
1. `supabase/migrations/006_add_print_scale_and_ratio_columns.sql` (신규)
2. `app/layout.tsx` (`@media print` 동적 CSS 변수 적용)
3. `app/page.tsx` (`ProductStyle` 확장, 인쇄 배율·가로/세로 비율 조절 UI 추가, 미리보기/모달 동적 크기 및 `rowH` 반영, Supabase 저장/조회 연동)

---

## 4. 검증 계획
- 로컬 Next.js 프로덕션 빌드 (`npm run build`) 성공 여부 확인
- 서버 재가동 후 화면 미리보기 및 인쇄 미리보기에서 배율·모양 비율 조절 동작 확인
- 남건에게 Supabase에서 실행할 SQL 코드 제공 및 확인 안내
