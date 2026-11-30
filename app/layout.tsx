import type { Metadata } from "next";
import React from "react";

// 웹 페이지의 제목(Title)과 메타 정보 설정
export const metadata: Metadata = {
  title: "카툰 박스라벨 편집기 (실물 서식 1:1 인쇄 일치)",
  description: "화면의 실물 서식 미리보기와 100% 동일하게 출력되는 라벨 생성기",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        {/* Noto Sans KR 폰트 로드: 실제 라벨과 동일한 두꺼운 고딕체 지원 */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=swap"
          rel="stylesheet"
        />

        {/* 
          실물 서식 기준 100% 일치 인쇄(Print) CSS 설정:
          - 화면 우측의 [실물 서식 1:1 매칭 미리보기]에서 보이는 형태, 비율(278:292),
            글자 크기, 3줄 사이 간격이 인쇄 용지에 오차 없이 100% 동일하게 출력됩니다.
        */}
        <style dangerouslySetInnerHTML={{
          __html: `
            * {
              box-sizing: border-box;
              margin: 0;
              padding: 0;
            }

            body {
              font-family: 'Noto Sans KR', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              background-color: #f1f5f9;
              color: #0f172a;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }

            /* 인쇄 시 적용되는 정밀 규칙 (엑셀 원본 및 첫 번째 사진과 100% 동일한 좌측 상단 배치) */
            @media print {
              /* 화면 조작 UI, 헤더, 모달 오버레이 숨김 */
              .no-print, header {
                display: none !important;
              }

              /* 라벨프린터 및 A4 첫 번째 사진처럼 좌측 상단 원점(Left-Top)에 안착 */
              @page {
                size: auto;
                margin: 5mm; /* 좌측 상단에 여백 없이 정갈하게 배치 */
              }

              html, body {
                background-color: #ffffff !important;
                padding: 0 !important;
                margin: 0 !important;
                width: 100% !important;
                height: 100% !important;
              }

              /* 부모 컨테이너들의 화면용 패딩 및 중앙정렬 강제 초기화 */
              main {
                display: block !important;
                margin: 0 !important;
                padding: 0 !important;
                max-width: 100% !important;
                width: 100% !important;
              }

              section {
                display: block !important;
                margin: 0 !important;
                padding: 0 !important;
                width: 100% !important;
              }

              .print-container {
                display: block !important;
                margin: 0 !important;
                padding: 0 !important;
                width: 100% !important;
                text-align: left !important;
              }

              /* 
                첫 번째 사진(엑셀 실물 인쇄) 100% 동일화:
                화면에서 완벽히 렌더링된 460px 정사각 카드를
                zoom: 0.65 (약 80mm 규격)로 완벽 비례 축소하여 A4 좌측 상단에 안착!
                글자 크기(40px), 3줄 간격(24px), 테두리가 화면 그대로 보존되며
                우측 잘림이 100% 원천 차단됩니다!
              */
              .square-label-card {
                width: 460px !important;
                height: 460px !important;
                min-width: 460px !important;
                min-height: 460px !important;
                max-width: 460px !important;
                max-height: 460px !important;
                zoom: 0.65 !important;
                margin: 5mm 0 10mm 5mm !important; /* 첫 번째 사진과 똑같은 좌측 상단 안착 */
                padding: 10px !important;
                box-shadow: none !important;
                border: none !important;
                border-radius: 0 !important;
                page-break-after: always !important;
                break-after: page !important;
                box-sizing: border-box !important;
                display: block !important;
              }

              .square-label-card:last-child {
                page-break-after: avoid !important;
                break-after: avoid !important;
              }

              /* 실물 서식 테이블 테두리 및 셀 보더 100% 보존 */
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
              }
            }
          `
        }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
