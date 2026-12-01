# 21. 줄 시작 띄어쓰기(선행 공백) 반영 계획서

**작성일**: 2026-12-01  
**작성자**: Antigravity  
**상태**: ✅ 완료

---

## 1. 문제 원인
1. **라벨 1행(ITEM) 출력 영역**: `whiteSpace: "nowrap"` 속성을 사용하고 있어, HTML 기본 규칙상 줄 시작 부분이나 연속된 띄어쓰기(스페이스바)가 전부 1칸으로 축소되거나 무시되었습니다.
2. **새 제품 등록 저장 로직**: `handleCreateProduct` 에서 `newItemText.trim()`을 호출해 첫 줄 앞의 띄어쓰기까지 잘려 저장되는 문제가 있었습니다.

---

## 2. 수정 내용
1. **`app/page.tsx` (`renderLabelContent`)**:
   - `whiteSpace: "nowrap"` → `whiteSpace: "pre"` 로 변경하여 줄 시작 띄어쓰기와 연속 공백이 입력한 그대로 미리보기·모달·실제 인쇄에 100% 반영되도록 수정.
   - 완전 빈 줄일 때 높이가 무너지지 않도록 `{line.length > 0 ? line : "\u00A0"}` 처리 추가.
2. **`app/page.tsx` (`handleCreateProduct`)**:
   - 제품 저장 시 `newItemText.trim()` 대신 앞뒤 불필요한 줄바꿈만 제거(`.replace(/^\r?\n+|\r?\n+$/g, "")`)해 줄 시작 띄어쓰기가 DB에도 그대로 저장되도록 개선.
   - `unit`, `qty`, `gw` 입력값 역시 선행 공백을 보존하도록 보완.
