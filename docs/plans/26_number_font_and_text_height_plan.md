# 26. 숫자 전용 폰트(돋움 계열) 적용 및 글씨 높이(세로 비율) 조절 기능 계획서

**작성일**: 2026-12-01  
**작성자**: Antigravity  
**상태**: ✅ 완료

---

## 1. 사용자 요청 사항
1. **숫자 폰트 변경**: 첨부한 0~9 숫자 이미지(`1` 아래 받침대 있음, `0`이 좁은 타원형, 반듯한 `돋움/Dotum` 계열)와 동일한 모양으로 숫자 폰트 변경. (단, 영문 소문자 `l` 은 기존처럼 일자 유지)
2. **글씨 높이 조정 기능**: 글자의 가로 폭은 유지한 채 글씨의 세로 높이(장평 비율, `%`)를 조절할 수 있는 기능 추가 및 제품별 저장 지원.

---

## 2. 구현 설계

### A. 숫자 전용 폰트 적용 (`app/layout.tsx`, `app/page.tsx`)
- **CSS `@font-face` + `unicode-range: U+0030-0039` 활용**:
  - `JTLabelNumber` 폰트를 정의하고 `unicode-range`를 숫자 `0~9`(`U+0030-0039`)로만 한정합니다.
  - 소스로 Windows 기본 폰트인 `local('Dotum'), local('돋움'), local('Gulim'), local('굴림')` 을 최우선 연결하고, 비-Windows 환경을 위한 폴백으로 구글 웹폰트 `IBM Plex Sans` (`1`에 하단 받침대가 있는 산세리프)를 함께 연결합니다.
  - 라벨 표 `fontFamily` 를 `'JTLabelNumber', 'Roboto', 'Arial', 'Malgun Gothic', 'Noto Sans KR', sans-serif` 로 지정합니다.
  - **효과**: 숫자(`0~9`)만 정확히 남건이 요청하신 모양(`1` 바닥 받침대 포함)으로 나오고, 영문 알파벳 소문자 `l` 은 `Roboto`/`Arial` 이 유지되어 계속 일자로 출력됩니다. `<input>` 입력칸 내부에도 100% 동일하게 적용됩니다.

### B. 글씨 높이(세로 비율) 조정 기능 (`app/page.tsx`, `supabase/migrations/003_add_product_height_columns.sql`)
- **상태 및 DB 컬럼 추가**:
  - `label_height_scale` (항목명 글씨 높이 %, 범위 `70% ~ 150%`, 5% 단위 조절, 기본값 `100%`)
  - `content_height_scale` (내용 1~4번 글씨 높이 %, 범위 `70% ~ 150%`, 5% 단위 조절, 기본값 `100%`)
- **렌더링 적용**:
  - `renderLabelContent` 에서 항목명과 우측 1~4번 내용에 각각 `transform: scaleY(${scale / 100})` 적용.
  - `제품별 서식 관리` 탭과 `라벨 편집 & 인쇄` 탭 모두에 글씨 높이 스텝퍼를 추가하고, 호버 강조 및 제품별 개별 저장(Supabase DB + 로컬 저장소)에 포함합니다.

---

## 3. 수정 및 추가 파일
- `supabase/migrations/003_add_product_height_columns.sql` (신규 SQL 파일)
- `app/layout.tsx` (`JTLabelNumber` `@font-face` 및 폴백 웹폰트 추가)
- `app/page.tsx` (숫자 폰트 적용, 글씨 높이 조절 UI 및 제품별 저장 기능 추가)
