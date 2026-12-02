# 인쇄 시 2장으로 출력되는 현상 수정 계획

**작성일:** 2026-12-03  
**요청 내용:** 인쇄 시 용지 2장으로 나뉘어 출력되려는 현상을 해결하여 항상 용지 1장만 출력되도록 수정

---

## 원인 분석
1. `app/layout.tsx`의 `@media print` 내부 `.square-label-card`에 `page-break-after: always !important;`가 설정되어 있고, `.square-label-card:last-child`로 마지막 카드만 예외 처리하려 했으나, DOM 구조상 `.print-label-wrapper`의 마지막 자식 요소가 `<div className="no-print">`이기 때문에 `:last-child`가 적용되지 않아 강제로 빈 2페이지가 생성됨.
2. `html, body`의 `height: 100% !important;` 및 `section`·레이아웃 래퍼의 잔여 높이/테두리/패딩이 인쇄 페이지 높이를 미세하게 초과할 가능성 존재.

---

## 수정 내용 (`app/layout.tsx`)
1. `.square-label-card`의 강제 페이지 넘김(`page-break-after: always`, `break-after: page`) 제거 및 `page-break-after: avoid !important;`, `break-after: avoid !important;`, `page-break-inside: avoid !important;`, `break-inside: avoid !important;` 적용.
2. `html, body, .app-root, main, section`의 `height: auto !important; min-height: 0 !important; max-height: none !important; overflow: visible !important;`, `border: none !important; box-shadow: none !important;` 등 인쇄 여백/높이 초과 요인 제거.
