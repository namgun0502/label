# 27. 숫자 전용 폰트(돋움) 원복 계획서

**작성일**: 2026-12-01  
**작성자**: Antigravity  
**상태**: ✅ 완료

---

## 1. 목적 및 배경
- `JTLabelNumber` (`Dotum`/`돋움`) 숫자 전용 폰트가 라벨 내 큰 크기 및 굵은 서식에서 영문(`Roboto`/`Arial`)과 이질감이 크고, `1` 하단 받침대가 어색하게 보여 원래 숫자 폰트로 되돌립니다.
- **유지 사항**: 소문자 `l` 일자 폰트(`Roboto`/`Arial`/`Malgun Gothic`), 글자 굵기 조절, 글씨 높이(`scaleY`) 조절 기능 및 제품별 서식 관리 탭은 그대로 유지합니다.

---

## 2. 수정 내용
1. `app/layout.tsx`: `@font-face` (`JTLabelNumber`) 선언 4개 블록 삭제
2. `app/page.tsx`: `labelFontFamily` 에서 `'JTLabelNumber', ` 제거하여 원래 `'Roboto', 'Arial', 'Malgun Gothic', ...` 폰트 스택으로 복원
