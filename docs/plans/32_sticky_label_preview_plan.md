# 실물 서식 미리보기 화면 고정(Sticky) 배치 개선 계획

**작성일:** 2026-12-02  
**요청 내용:** 편집 화면 아래쪽(내용 크기·높이·굵기 및 인쇄 배율/라벨 비율 조절 영역)으로 스크롤을 내려서 작업할 때도 오른쪽 옆에 실물 서식 미리보기가 항상 함께 보이도록 개선

---

## 변경 내용
1. **`app/page.tsx`**:
   - 우측 실시간 1:1 미리보기 패널에 `position: sticky`, `top: 20px`, `alignSelf: flex-start` 적용하여 스크롤을 내려도 화면 오른쪽에 실물 서식이 항상 따라다니도록 수정
   - sticky 동작을 방해하던 `overflowX: auto` 속성 제거 및 3열 레이아웃 최대 폭(`1440px`)·편집 폼 최소 폭 여유 확보
2. **`app/layout.tsx`**:
   - `@media print`에서 `.sticky-preview-panel`의 `position`을 `static !important`로 초기화해 인쇄 레이아웃 무결성 유지
