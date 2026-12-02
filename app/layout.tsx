import type { Metadata, Viewport } from "next";
import React from "react";

// 웹 페이지의 제목(Title)과 메타 정보 설정
export const metadata: Metadata = {
  title: "카툰 박스라벨 편집기 | JANYTREE",
  description: "제니트리 표준 UI 기반 — 화면의 실물 서식 미리보기와 100% 동일하게 출력되는 라벨 생성기",
};

// 모바일/태블릿 안전 영역 대응을 위한 뷰포트 설정 (Foundation v1.0 규격)
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        {/* 구글 폰트 및 CDN Preconnect (로딩 속도 최적화) */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />

        {/* 제니트리 브랜드 한글 웹폰트: Pretendard Variable */}
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css"
        />

        {/* 제니트리 영문/숫자(Figtree) & 라벨 일자 'l' 폰트(Roboto) & 다국어 & 한글(Noto Sans KR) */}
        <link
          href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;900&family=Noto+Sans+KR:wght@400;500;700;900&family=Noto+Sans+SC:wght@400;500;700&family=Noto+Sans+TC:wght@400;500;700&family=Roboto:wght@400;500;700;900&display=swap"
          rel="stylesheet"
        />

        {/* 라벨 숫자(0~9) 전용 고화질 웹폰트: 숫자 '1' 하단 바(밑받침) 표시 + 영문 소문자 'l' 보호 */}
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;700&text=0123456789&display=swap"
          rel="stylesheet"
        />

        {/* 제니트리 표준 아이콘: Google Material Symbols Rounded */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..24,400,0..1,0"
        />

        {/* 
          1) 제니트리 통합 디자인 시스템 (MASTER v3.0 & Foundation v1.0) CSS 토큰 및 유틸리티
          2) 실물 서식 기준 100% 일치 인쇄(Print) CSS 설정 (기존 규격 100% 보존)
        */}
        <style dangerouslySetInnerHTML={{
          __html: `
            :root {
              /* ── Neutral 스케일 (브랜드 잉크, 12단) ── */
              --neutral-0:   #FFFFFF;
              --neutral-50:  #F7F8F9;
              --neutral-100: #EEF0F2;
              --neutral-200: #DEE2E6;
              --neutral-300: #C5CBD1;
              --neutral-400: #9DA5AF;
              --neutral-500: #757F8A;
              --neutral-600: #5A6470;
              --neutral-700: #434B55;
              --neutral-800: #2E343B;
              --neutral-900: #1F2328; /* 회사 로고색 = Primary */
              --neutral-950: #14171A;

              /* ── Gray 스케일 (클린 UI 구조, 10단) ── */
              --gray-50:  #F9FAFB;
              --gray-100: #F2F4F6;
              --gray-200: #E5E8EB;
              --gray-300: #D1D6DB;
              --gray-400: #B0B8C1;
              --gray-500: #8B95A1;
              --gray-600: #6B7684;
              --gray-700: #4E5968;
              --gray-800: #333D4B;
              --gray-900: #191F28;

              /* ── Primary (Charcoal) ── */
              --color-primary:        #1F2328;
              --color-primary-hover:  #2E343B;
              --color-primary-active: #14171A;
              --color-primary-bg:     #EEF0F2;
              --color-primary-border: #DEE2E6;

              /* ── 상호작용 Accent (Info Blue) ── */
              --color-accent:        #305CDE;
              --color-accent-bg:     #EEF3FE;
              --color-accent-border: #D6E1FC;
              --color-accent-hover:  #5578E8;
              --color-accent-active: #2A4EC0;
              --color-accent-text:   #24419E;

              /* ── 시맨틱 상태색 (Core) ── */
              --color-success-bg:     #E7F7F0;
              --color-success-border: #C2ECD9;
              --color-success:        #14A870;
              --color-success-solid:  #0F8E5F; /* green-600: 흰 글자 대비 확보 */
              --color-success-text:   #0C744E;

              --color-error-bg:       #FDECEC;
              --color-error-border:   #FAD3D3;
              --color-error:          #E14B4B;
              --color-error-solid:    #C93A3F; /* red-600 */
              --color-error-text:     #A82F35;

              /* ── 도메인 앱 아이콘 색 (생산·물류 JT_Factory) ── */
              --icon-accent-factory:  #5B5FB8;

              /* ── Alias 토큰 (라이트 테마) ── */
              --color-text:           var(--neutral-900);
              --color-text-secondary: var(--gray-600);
              --color-text-tertiary:  var(--neutral-400);
              --color-bg-layout:      var(--gray-50);
              --color-bg-container:   var(--neutral-0);
              --color-bg-subtle:      var(--neutral-50);
              --color-border:         var(--gray-200);
              --color-split:          var(--neutral-100);

              /* ── 폰트 스택 ── */
              --font-base: "Pretendard Variable", Pretendard, "Figtree", "Noto Sans SC", "Noto Sans TC", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", "Segoe UI", sans-serif;
              --font-num: "Figtree", "Pretendard Variable", ui-monospace, sans-serif;

              /* ── 라운드 · 그림자 · 모션 ── */
              --r-sm:   4px;
              --r-md:   8px;
              --r-lg:   16px;
              --r-full: 9999px;

              --shadow-1: 0 1px 2px rgba(25, 31, 40, .06), 0 1px 3px rgba(25, 31, 40, .04);
              --shadow-2: 0 2px 8px rgba(25, 31, 40, .06), 0 1px 3px rgba(25, 31, 40, .05);
              --shadow-3: 0 8px 24px rgba(25, 31, 40, .10), 0 2px 6px rgba(25, 31, 40, .06);

              --dur-instant: 100ms;
              --dur-fast:    160ms;
              --dur-base:    240ms;
              --dur-slow:    360ms;
              --ease-standard:   cubic-bezier(.4, 0, .2, 1);
              --ease-decelerate: cubic-bezier(0, 0, .2, 1);
            }

            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
            }

            body {
              font-family: var(--font-base);
              background-color: var(--color-bg-layout);
              color: var(--color-text);
              font-size: 14px;
              line-height: 1.6;
              word-break: keep-all;
              -webkit-font-smoothing: antialiased;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }

            /* 숫자 단독 정렬 클래스 (tabular-nums) */
            .jt-num {
              font-family: var(--font-num);
              font-variant-numeric: tabular-nums;
            }

            /* Google Material Symbols Rounded 기본 스타일 */
            .material-symbols-rounded {
              font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 20;
              user-select: none;
              display: inline-flex;
              align-items: center;
              justify-content: center;
              vertical-align: middle;
              line-height: 1;
              flex-shrink: 0;
            }

            .material-symbols-rounded.fill {
              font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 20;
            }

            /* 제니트리 입력창/셀렉트 공통 포커스 링 & 전환 효과 */
            .jt-input {
              transition: border-color var(--dur-fast) var(--ease-standard), box-shadow var(--dur-fast) var(--ease-standard), background-color var(--dur-fast) var(--ease-standard);
            }
            .jt-input:hover:not(:disabled) {
              border-color: var(--gray-400) !important;
            }
            .jt-input:focus {
              outline: none;
              border-color: var(--color-accent) !important;
              box-shadow: 0 0 0 3px rgba(48, 92, 222, 0.14);
              background-color: var(--neutral-0) !important;
            }

            /* 제니트리 버튼 공통 모션 */
            .jt-btn {
              transition: background-color var(--dur-fast) var(--ease-standard), border-color var(--dur-fast) var(--ease-standard), color var(--dur-fast) var(--ease-standard), transform var(--dur-instant) var(--ease-standard), box-shadow var(--dur-fast) var(--ease-standard);
            }
            .jt-btn:active:not(:disabled) {
              transform: scale(0.98);
            }

            /* 버튼 세부 호버 상태 */
            .jt-btn-primary:hover:not(:disabled) {
              background-color: var(--color-primary-hover) !important;
            }
            .jt-btn-success:hover:not(:disabled) {
              background-color: var(--color-success-text) !important;
            }
            .jt-btn-accent:hover:not(:disabled) {
              background-color: var(--color-accent-active) !important;
            }
            .jt-btn-default:hover:not(:disabled) {
              background-color: var(--gray-100) !important;
              border-color: var(--gray-300) !important;
            }
            .jt-btn-ghost-dark:hover:not(:disabled) {
              background-color: rgba(255, 255, 255, 0.12) !important;
            }
            .jt-btn-danger-soft:hover:not(:disabled) {
              background-color: #FAD3D3 !important;
            }

            /* 모달 등장 모션 */
            @keyframes jtModalIn {
              from {
                opacity: 0;
                transform: scale(0.98);
              }
              to {
                opacity: 1;
                transform: scale(1);
              }
            }
            .jt-modal-card {
              animation: jtModalIn var(--dur-base) var(--ease-decelerate);
            }

            /* 접근성: 동작 줄이기 설정 대응 */
            @media (prefers-reduced-motion: reduce) {
              *, *::before, *::after {
                animation: none !important;
                transition: none !important;
              }
            }

            /* =====================================================================
               인쇄 시 적용되는 정밀 규칙 (기존 실물 1:1 출력 규격 100% 원형 보존)
               ===================================================================== */
            @media print {
              /* 화면 조작 UI, 헤더, 모달 오버레이 숨김 */
              .no-print, header {
                display: none !important;
              }

              /* 라벨프린터 및 A4 좌측 상단 원점(Left-Top)에 안착 */
              @page {
                size: auto;
                margin: 3mm;
              }

              html, body {
                background-color: #ffffff !important;
                padding: 0 !important;
                margin: 0 !important;
                width: 100% !important;
                height: auto !important;
                min-height: 0 !important;
                overflow: visible !important;
              }

              .app-root {
                background-color: #ffffff !important;
                min-height: 0 !important;
                height: auto !important;
                display: block !important;
                margin: 0 !important;
                padding: 0 !important;
              }

              main {
                display: block !important;
                margin: 0 !important;
                padding: 0 !important;
                max-width: 100% !important;
                width: 100% !important;
                height: auto !important;
                min-height: 0 !important;
                background-color: #ffffff !important;
              }

              section {
                display: block !important;
                align-items: stretch !important;
                margin: 0 !important;
                padding: 0 !important;
                width: 100% !important;
                height: auto !important;
                min-height: 0 !important;
                border: none !important;
                box-shadow: none !important;
                border-radius: 0 !important;
                background-color: #ffffff !important;
              }

              .print-container {
                display: block !important;
                margin: 0 !important;
                padding: 0 !important;
                width: 100% !important;
                height: auto !important;
                text-align: left !important;
              }

              .sticky-preview-panel {
                position: static !important;
                top: auto !important;
                width: 100% !important;
                height: auto !important;
                margin: 0 !important;
                padding: 0 !important;
              }

              .print-label-wrapper {
                display: block !important;
                align-items: flex-start !important;
                margin: 0 !important;
                padding: 0 !important;
                width: auto !important;
                height: auto !important;
                text-align: left !important;
              }

              .square-label-card {
                width: var(--label-card-w, 460px) !important;
                height: var(--label-card-h, 460px) !important;
                min-width: var(--label-card-w, 460px) !important;
                min-height: var(--label-card-h, 460px) !important;
                max-width: var(--label-card-w, 460px) !important;
                max-height: var(--label-card-h, 460px) !important;
                zoom: var(--print-zoom, 0.65) !important;
                margin: 0 !important;
                padding: 10px !important;
                box-shadow: none !important;
                border: none !important;
                border-radius: 0 !important;
                page-break-inside: avoid !important;
                break-inside: avoid !important;
                page-break-after: avoid !important;
                break-after: avoid !important;
                box-sizing: border-box !important;
                display: block !important;
              }

              .square-label-table {
                width: 100% !important;
                height: 100% !important;
                border: 2px solid #000000 !important;
                table-layout: fixed !important;
                border-collapse: collapse !important;
                margin: 0 !important;
              }

              .square-label-table td {
                border: 1.5px solid #000000 !important;
                background-color: #ffffff !important;
                box-shadow: none !important;
              }
            }
          `
        }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
