# 구현 계획서 14: 인쇄 출력물 좌측 상단(Left-Top) 원점 정렬 및 잘림 방지 (엑셀 서식 100% 일치)

## 1. 개요
남건께서 공유해 주신 두 장의 사진을 분석하여 실제 인쇄 시 라벨이 잘리지 않고 정확하게 출력되도록 수정합니다.
- **첫 번째 사진 (목표 형태 - 엑셀 원본 인쇄)**:
  - 용지의 **좌측 상단(Left-Top)**에 위치하여, 라벨프린터 헤드 원점(0, 0)에서부터 라벨 스티커 영역으로 정확하게 출력됨.
- **두 번째 사진 (현재 우리 앱의 문제점)**:
  - `margin: 0 auto`로 인해 라벨이 용지 중앙으로 배치되면서 우측 및 상단이 잘려 나감 (`P-CELL SOLU`, `ON ESSENCE`, `3mlx5ea/BO`).

## 2. 해결 방안
1. **인쇄 CSS (`app/layout.tsx`) 원점 정렬**:
   - `margin: 0 auto` (중앙 정렬) 제거 -> `margin: 0 !important;` (좌측 상단 고정).
   - `.print-container`: `display: flex !important; justify-content: flex-start !important; align-items: flex-start !important;`
   - `@page`: `margin: 0; size: A4 portrait;` 또는 라벨프린터 표준 용지에 맞추어 좌측 상단 마진 0 적용.
2. **라벨 카드 인쇄 크기 정밀 조정**:
   - 라벨프린터 및 A4 모두에서 잘리지 않도록 정밀 규격(가로 약 80~85mm 또는 1:1 정사각)으로 설정하고, 우측 넘침 방지(`box-sizing: border-box`, `max-width: 100%`).
   - 첫 번째 사진처럼 좌측 상단에 깔끔하게 인쇄되도록 보장.
