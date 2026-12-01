# 22. 인쇄 미리보기 좌측 상단 정렬 및 순백색 배경 복구 계획서

**작성일**: 2026-12-01  
**작성자**: Antigravity  
**상태**: ✅ 완료

---

## 1. 문제 원인 분석 (실물 인쇄본 vs 앱 인쇄 미리보기 비교)
1. **라벨이 A4 중앙 상단에 찍히는 현상**:
   - `app/page.tsx`의 `.print-container` 내부 래퍼 `div`에 인라인 스타일 `display: flex; align-items: center`가 적용되어 있었으나, `@media print`에서 해당 자식 `div`가 초기화되지 않아 라벨 카드가 가운데 정렬되었습니다.
   - 또한 `@page { margin: 5mm; }`에 추가로 `.square-label-card { margin: 5mm 0 10mm 5mm !important; }`가 겹쳐 좌측 상단 모서리보다 안쪽으로 크게 밀려 있었습니다.
2. **인쇄 용지 배경이 연회색(`#F9FAFB`)으로 나오는 현상**:
   - 제니트리 디자인 적용 시 `app/page.tsx` 최상위 루트 `div`에 `backgroundColor: "var(--color-bg-layout)"`(`#F9FAFB`)이 추가되었으나, `@media print`에서 `html, body`만 `#ffffff`로 초기화하고 루트 `div`는 초기화하지 않아 인쇄 미리보기 전체 배경이 연회색으로 출력되었습니다.

---

## 2. 수정 내용
1. **`app/page.tsx`**:
   - 최상위 루트 `div`에 `className="app-root"` 추가
   - `.print-container` 내부 래퍼 `div`에 `className="print-label-wrapper"` 추가
2. **`app/layout.tsx` (`@media print`)**:
   - `.app-root` 의 `background-color: #ffffff !important; min-height: auto !important; display: block !important;` 강제 적용
   - `.print-label-wrapper` 의 `display: block !important; align-items: flex-start !important; width: auto !important; margin: 0 !important; padding: 0 !important;` 강제 적용
   - `@page { margin: 3mm; }` 및 `.square-label-card { margin: 0 !important; }` 로 조정하여 엑셀 원본 인쇄물(첫 번째 사진)과 똑같이 **A4 좌측 상단 모서리**에 딱 붙어 출력되도록 수정
