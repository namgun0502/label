# 20. 제니트리 통합 디자인 시스템(MASTER v3.0 & Foundation v1.0) 적용 계획서

**작성일**: 2026-12-01  
**작성자**: Antigravity  
**상태**: ✅ 완료

---

## 1. 목적 및 배경
- 프로젝트 루트에 정의된 **제니트리 디자인 시스템(`JT_디자인시스템_MASTER_v3.0.md`, `JT_디자인시스템_Foundation_v1.0.md`)** 기준을 현재 카툰 박스라벨 편집기 웹앱에 적용합니다.
- 모든 제니트리 사내 앱과 동일한 **확실성 · 신뢰성 · 깔끔함(Clean) · 세련됨(Refined) · 섬세함(Delicate)** 톤을 구현합니다.
- **절대 원칙**: 화면 조작 UI만 제니트리 디자인으로 개편하며, **실제 인쇄되는 정사각형 라벨 영역(`.square-label-card`, `.square-label-table`, `@media print`)의 크기(460px), 줌(0.65), 여백, 흑백 표 스타일 및 폰트는 100% 원형 그대로 보존**합니다.

---

## 2. 디자인 토큰 및 스타일 적용 계획

### A. 웹폰트 및 아이콘 시스템 (`app/layout.tsx`)
1. **다국어/숫자 폰트 스택 추가**:
   - 한글/기본: `Pretendard Variable` (CDN 로드)
   - 영문/숫자(`tabular-nums`): `Figtree` (Google Fonts 로드)
   - 수출/다국어 폴백: `Noto Sans SC`, `Noto Sans TC`
   - 라벨 인쇄용 `Noto Sans KR` 폰트는 인쇄 100% 일치를 위해 기존과 동일하게 유지
2. **Google Material Symbols (Rounded) 도입**:
   - 디자인 시스템 규격(`opsz,wght,FILL,GRAD@20..24,400,0..1,0`) 로드
   - UI 내 모든 이모지(`📦`, `🖨️`, `🔍`, `🔄`, `✏️`, `📋`, `➕`, `🗑️`, `📐` 등)를 깔끔한 단색 Material Symbols 아이콘으로 전면 교체

### B. Seed → Map → Alias CSS 변수 구축 (`app/layout.tsx`)
- **브랜드 Primary (Charcoal)**: `#1F2328` (`--neutral-900`), Hover `#2E343B`
- **상호작용 Accent (Info Blue)**: `#305CDE` (`--blue-500`), 배경 `#EEF3FE`, 포커스 링 `#305CDE`
- **도메인 런처 아이콘 색 (생산·물류 JT_Factory)**: Indigo `#5B5FB8` (상단 앱 심볼 배지에만 국소 사용)
- **중립 배경/표면**: 페이지 바탕 `#F9FAFB` (`--gray-50`), 카드 `#FFFFFF` (`--neutral-0`), 테두리 `#E5E8EB` (`--gray-200`)
- **시맨틱 상태색**:
  - Success: `#E7F7F0` bg + `#0C744E` text / 솔리드 버튼 `#0F8E5F` (`green-600`)
  - Error: `#FDECEC` bg + `#FAD3D3` border + `#A82F35` text / 위험 `#C93A3F` (`red-600`)
- **라운드 & 그림자 & 모션**:
  - 카드 `--r-lg` (`16px`), 버튼/입력창 `--r-md` (`8px`)
  - 그림자 `--shadow-1`, `--shadow-2`, `--shadow-3`
  - 모션 `--dur-fast` (`160ms`), `--dur-base` (`240ms`), `prefers-reduced-motion` 대응

### C. 화면 UI 개편 (`app/page.tsx`)
1. **상단 헤더**:
   - 제니트리 브랜드 먹색(`#1F2328`) 배경 + 생산·물류 Indigo(`#5B5FB8`) 아이콘 심볼 + `JANYTREE` 브랜드 태그 + 시맨틱 Green 뱃지
   - 우측 버튼 위계 정돈 (`기본값 복원`, `인쇄 미리보기`, `실물서식 그대로 인쇄하기`)
2. **좌측 조작 패널**:
   - "뉴트럴 90% 원칙"에 따라 기존 초록/노랑/파랑 알록달록한 배경을 단정한 `#F9FAFB` + `#E5E8EB` 보더의 통일된 컨트롤 카드로 정돈
   - 수치 표시(`26px`, `40px`, `24px`)에 `Figtree` + `tabular-nums` 적용
   - 모든 입력창/드롭다운에 제니트리 포커스 링(`#305CDE`) 적용
3. **우측 미리보기 패널 & 모달 2종**:
   - 모달 헤더를 Charcoal(`#1F2328`)로 통일, `--shadow-3` 그림자 및 `--r-lg` 모서리 적용
   - 라벨 표(`renderLabelContent`)의 인쇄 규격 및 폰트/크기/간격은 **단 1px도 변경하지 않고 그대로 유지**

---

## 3. 수정 대상 파일
- `app/layout.tsx`: 웹폰트(Pretendard, Figtree, Material Symbols) 로드 및 제니트리 CSS 토큰/호버/포커스/모션 클래스 정의 (기존 `@media print` 100% 보존)
- `app/page.tsx`: 제니트리 디자인 시스템 토큰 및 Material Symbols 아이콘 적용 (기존 Supabase 연동 및 라벨 인쇄 기능 100% 유지)
