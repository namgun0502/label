# 28. 내용(1~4번) 전체 및 개별 선택 글자 크기·높이 조절 기능 계획서

**작성일**: 2026-12-01  
**작성자**: Antigravity  
**상태**: ✅ 완료

---

## 1. 목적 및 배경
- 현재 라벨 우측 내용(1. ITEM, 2. UNIT, 3. Q'TY, 4. G/W)의 글자 크기와 글씨 높이는 4개 행 전체가 하나로만 묶여 조절됩니다.
- 실무에서는 4개를 통일해 한꺼번에 조절할 때도 있지만, 긴 제품명(1번)만 글자를 작게 하거나 수량(3번)만 크게 강조하는 등 **1~4번 중 특정 항목 하나만 골라서 크기·높이를 다르게 조정**할 수 있는 기능이 필요합니다.

---

## 2. 구현 설계

### A. Supabase DB 컬럼 추가 (`supabase/migrations/004_add_per_row_content_style_columns.sql`)
- `label_product` 테이블에 1~4번 개별 글자 크기 및 글씨 높이 컬럼 추가 (NULL 허용 시 기존 `content_font_size` / `content_height_scale` 값 자동 승계):
  - `item_font_size`, `unit_font_size`, `qty_font_size`, `gw_font_size` (`INTEGER`)
  - `item_height_scale`, `unit_height_scale`, `qty_height_scale`, `gw_height_scale` (`INTEGER`)

### B. UI 구성 (`ContentStyleControl` 공용 컴포넌트)
- **조절 대상 선택 탭(세그먼트 버튼)**:
  - `[전체(1~4번)]` · `[1. ITEM]` · `[2. UNIT]` · `[3. Q'TY]` · `[4. G/W]`
  - 각 버튼에 현재 설정된 크기·높이를 직관적으로 파악할 수 있도록 상태 요약 표시
- **동작 규칙**:
  - `전체(1~4번)` 선택 시 조절: 1~4번 모두 동일한 값으로 일괄 동기화 조정
  - `1~4번` 중 하나 선택 시 조절: 선택한 해당 행의 글자 크기·높이만 단독 조정
- **연동 범위**:
  - `라벨 편집 & 인쇄` 탭, `제품별 서식 관리` 탭, 실시간 미리보기, 호버 강조(`item`/`unit`/`qty`/`gw`/`contents`), 인쇄 미리보기 모달, 실제 인쇄, Supabase DB & 로컬 저장소 모두 100% 연동
