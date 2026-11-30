"use client";

import React, { useState } from "react";

// 자주 사용하는 대표 제품 프리셋 목록입니다.
const DEFAULT_PRESETS = [
  {
    name: "기본라벨 (P-CELL 솔루션)",
    item: "P-CELL SOLUTI\nON ESSENCE_\nDJ",
    unit: "3mlx5ea/BOX",
    qty: "60 BOX",
    gw: "8.5KG",
  },
  {
    name: "HAYYAN 솔루션",
    item: "HAYYAN SOLU\nTION ESSENCE",
    unit: "3mlx5ea/BOX",
    qty: "60 BOX",
    gw: "8.5KG",
  },
  {
    name: "더레드 (THE RED)",
    item: "THE RED",
    unit: "10ml*5ea/BOX",
    qty: "50 BOX",
    gw: "7.8KG",
  },
  {
    name: "레몬보틀 (LEMONBOTTLE)",
    item: "LEMONBOTTLE\nAMPOULE",
    unit: "10ml*5ea/BOX",
    qty: "60 BOX",
    gw: "8.2KG",
  },
  {
    name: "벨라딕트 브이앤에스",
    item: "BELLADDICT\nVNS",
    unit: "10ml*5ea/BOX",
    qty: "60 BOX",
    gw: "8.5KG",
  },
];

export default function SquareLabelMakerPage() {
  // 1. 라벨 내부의 4가지 핵심 텍스트 상태
  const [itemText, setItemText] = useState("P-CELL SOLUTI\nON ESSENCE_\nDJ");
  const [unitText, setUnitText] = useState("3mlx5ea/BOX");
  const [qtyText, setQtyText] = useState("60 BOX");
  const [gwText, setGwText] = useState("8.5KG");

  // 2. 항목 라벨명 상태 (ITEM, UNIT, Q'TY, G/W 텍스트 자체 수정 가능)
  const [itemLabel, setItemLabel] = useState("ITEM");
  const [unitLabel, setUnitLabel] = useState("UNIT");
  const [qtyLabel, setQtyLabel] = useState("Q'TY");
  const [gwLabel, setGwLabel] = useState("G/W");

  // 3. 좌측 항목명(ITEM, UNIT, Q'TY, G/W) 글자 크기 조절 상태 (기본 26px)
  const [labelFontSize, setLabelFontSize] = useState<number>(26);

  // 4. 1, 2, 3, 4번 내용 전체 통일 글자 크기 (기본 40px - 제품명, 단위, 수량, 중량 동일 크기 적용)
  const [contentFontSize, setContentFontSize] = useState<number>(40);

  // 5. 제품명 세 줄 사이의 간격(Gap) 픽셀 상태 (기본 24px로 큼직하고 시원하게 배치)
  const [itemLineGap, setItemLineGap] = useState<number>(24);

  // 6. 잔량 박스 모드 설정 (카툰박스 잔량 스티커용 기능)
  const [isRemainingBox, setIsRemainingBox] = useState(false);
  const [remainingBadgeText, setRemainingBadgeText] = useState("[잔량]");

  // 7. 화면 미리보기 및 인쇄 기준 크기: 완벽한 1:1 정사각형 460px 고정
  const PREVIEW_SIZE = 460;

  // 8. 인쇄 출력 매수 설정 (기본 1장)
  const [printCopies, setPrintCopies] = useState<number>(1);

  // 9. 잔량 수량 간편 계산기 상태
  const [totalProduced, setTotalProduced] = useState<string>("");
  const [boxCapacity, setBoxCapacity] = useState<string>("60");

  // 10. 인쇄 미리보기 전용 모달 상태
  const [showPrintPreviewModal, setShowPrintPreviewModal] = useState<boolean>(false);
  const [showGuideLines, setShowGuideLines] = useState<boolean>(true);

  // 브라우저 인쇄 창 호출 함수
  const handlePrint = () => {
    window.print();
  };

  // 프리셋 선택 시 해당 제품의 정보를 한 번에 채워 넣는 함수
  const handleSelectPreset = (index: number) => {
    const selected = DEFAULT_PRESETS[index];
    if (selected) {
      setItemText(selected.item);
      setUnitText(selected.unit);
      setQtyText(selected.qty);
      setGwText(selected.gw);
    }
  };

  // 기본 원본 상태로 되돌리는 초기화 함수
  const handleResetToDefault = () => {
    setItemText("P-CELL SOLUTI\nON ESSENCE_\nDJ");
    setUnitText("3mlx5ea/BOX");
    setQtyText("60 BOX");
    setGwText("8.5KG");
    setItemLabel("ITEM");
    setUnitLabel("UNIT");
    setQtyLabel("Q'TY");
    setGwLabel("G/W");
    setLabelFontSize(26);
    setContentFontSize(40);
    setItemLineGap(24);
    setIsRemainingBox(false);
  };

  // 잔량 계산 도우미 실행 함수
  const handleCalculateRemaining = () => {
    const total = parseInt(totalProduced, 10);
    const capacity = parseInt(boxCapacity, 10);

    if (isNaN(total) || isNaN(capacity) || capacity <= 0) {
      alert("총 생산량과 박스당 수량을 올바른 숫자로 입력해 주세요.");
      return;
    }

    const fullBoxes = Math.floor(total / capacity);
    const remainder = total % capacity;

    if (remainder === 0) {
      alert(`총 ${fullBoxes}개의 정규 박스가 나오며, 잔량 박스는 없습니다 (딱 떨어집니다).`);
    } else {
      const confirmApply = confirm(
        `정규 박스: ${fullBoxes}박스\n잔량 박스: 1박스 (${remainder}개 남음)\n\n잔량 스티커 라벨로 수량(${remainder} BOX)을 자동 입력할까요?`
      );
      if (confirmApply) {
        setIsRemainingBox(true);
        setQtyText(`${remainder} BOX`);
      }
    }
  };

  // 실물 서식 기준 100% 일치 라벨 테이블 렌더링 함수
  // isModal = true 이면 모달용(readOnly input으로 렌더링 → 메인화면과 완전히 동일한 박스 모델 유지)
  // isModal = false 이면 메인 화면용(편집 가능 input)
  const renderLabelContent = (isModal: boolean = false) => {
    const itemLines = itemText.split("\n");

    // ─────────────────────────────────────────────────────────────────────
    // 정사각형 규격 기준(460px x 460px) 행 높이 고정 계산
    // 카드 내부 여백(padding 10px × 2 = 20px)을 뺀 실제 테이블 높이 = 440px
    // ─────────────────────────────────────────────────────────────────────
    const tableInnerH = PREVIEW_SIZE - 20;
    const rowH = {
      item: Math.round(tableInnerH * 0.455), // 200px
      unit: Math.round(tableInnerH * 0.192), // 84px
      qty:  Math.round(tableInnerH * 0.178), // 78px
      gw:   Math.round(tableInnerH * 0.175), // 77px
    };

    // ─────────────────────────────────────────────
    // 공통 셀 스타일: 좌측 항목명 열 (ITEM, UNIT, Q'TY, G/W)
    // ─────────────────────────────────────────────
    const leftCellStyle: React.CSSProperties = {
      border: "1.5px solid #000000",
      textAlign: "center",
      verticalAlign: "middle",
      fontWeight: "900",
      fontSize: `${labelFontSize}px`,
      color: "#000000",
      letterSpacing: "0.5px",
      backgroundColor: "#ffffff",
      padding: "4px 2px",
      overflow: "hidden",   // 글자 넘침 방지
    };

    // 좌측 항목명 input 공통 스타일 (메인·모달 동일하게 사용)
    const leftInputStyle: React.CSSProperties = {
      width: "100%",
      textAlign: "center",
      fontWeight: "900",
      fontSize: `${labelFontSize}px`,
      border: "none",
      outline: "none",
      background: "transparent",
      color: "#000000",
      fontFamily: "inherit",
      cursor: isModal ? "default" : "text",
    };

    return (
      <table
        className="square-label-table"
        style={{
          width: "100%",
          height: "100%",
          borderCollapse: "collapse",
          border: "2px solid #000000",
          tableLayout: "fixed",
          fontFamily: "'Noto Sans KR', sans-serif",
          backgroundColor: "#ffffff",
        }}
      >
        <colgroup>
          {/* 좌측 항목 열: 실측 65/278 = 23.4% */}
          <col style={{ width: "23.4%" }} />
          {/* 우측 내용 열: 실측 213/278 = 76.6% */}
          <col style={{ width: "76.6%" }} />
        </colgroup>

        <tbody>
          {/* 1행: ITEM (제품명) - 절대 px 높이로 고정 */}
          <tr style={{ height: `${rowH.item}px`, maxHeight: `${rowH.item}px` }}>
            <td style={leftCellStyle}>
              {/* 모달·메인 모두 input 사용 → 박스 모델 완전 동일 보장. 모달은 readOnly로 편집 차단 */}
              <input
                type="text"
                value={itemLabel}
                onChange={isModal ? undefined : (e) => setItemLabel(e.target.value)}
                readOnly={isModal}
                style={leftInputStyle}
              />
            </td>
            <td
              style={{
                border: "1.5px solid #000000",
                textAlign: "left",
                verticalAlign: "middle",
                padding: "8px 10px",
                fontWeight: "900",
                fontSize: `${contentFontSize}px`,
                color: "#000000",
                overflow: "hidden",   // 글자 크기가 커져도 셀 경계 안에서 클리핑
              }}
            >
              {/* 3줄 사이 위아래 간격(gap)을 정확하게 적용하는 flex 컨테이너 */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "flex-start",
                  gap: `${itemLineGap}px`,
                  width: "100%",
                }}
              >
                {itemLines.map((line, lineIdx) => (
                  <div
                    key={lineIdx}
                    style={{
                      lineHeight: "1.1",
                      whiteSpace: "nowrap",
                      wordBreak: "keep-all",
                      letterSpacing: "0.5px",
                    }}
                  >
                    {line}
                  </div>
                ))}
              </div>
            </td>
          </tr>

          {/* 2행: UNIT (포장단위) - 절대 px 높이로 고정 */}
          <tr style={{ height: `${rowH.unit}px`, maxHeight: `${rowH.unit}px` }}>
            <td style={leftCellStyle}>
              <input
                type="text"
                value={unitLabel}
                onChange={isModal ? undefined : (e) => setUnitLabel(e.target.value)}
                readOnly={isModal}
                style={leftInputStyle}
              />
            </td>
            <td
              style={{
                border: "1.5px solid #000000",
                textAlign: "left",
                verticalAlign: "middle",
                padding: "4px 10px",
                fontWeight: "900",
                fontSize: `${contentFontSize}px`,
                color: "#000000",
                overflow: "hidden",
              }}
            >
              <input
                type="text"
                value={unitText}
                onChange={isModal ? undefined : (e) => setUnitText(e.target.value)}
                readOnly={isModal}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontWeight: "900",
                  fontSize: `${contentFontSize}px`,
                  color: "#000000",
                  fontFamily: "inherit",
                  padding: 0,
                  cursor: isModal ? "default" : "text",
                }}
              />
            </td>
          </tr>

          {/* 3행: Q'TY (수량) - 절대 px 높이로 고정 */}
          <tr style={{ height: `${rowH.qty}px`, maxHeight: `${rowH.qty}px` }}>
            <td style={{ ...leftCellStyle, backgroundColor: "#ffffff" }}>
              <input
                type="text"
                value={qtyLabel}
                onChange={isModal ? undefined : (e) => setQtyLabel(e.target.value)}
                readOnly={isModal}
                style={leftInputStyle}
              />
            </td>
            <td
              style={{
                border: "1.5px solid #000000",
                textAlign: "left",
                verticalAlign: "middle",
                padding: "4px 10px",
                fontWeight: "900",
                fontSize: `${contentFontSize}px`,
                color: isRemainingBox ? "#ea580c" : "#000000",
                overflow: "hidden",
              }}
            >
              <input
                type="text"
                value={qtyText}
                onChange={isModal ? undefined : (e) => setQtyText(e.target.value)}
                readOnly={isModal}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontWeight: "900",
                  fontSize: `${contentFontSize}px`,
                  color: isRemainingBox ? "#ea580c" : "#000000",
                  fontFamily: "inherit",
                  padding: 0,
                  cursor: isModal ? "default" : "text",
                }}
              />
            </td>
          </tr>

          {/* 4행: G/W (총중량) - 절대 px 높이로 고정 */}
          <tr style={{ height: `${rowH.gw}px`, maxHeight: `${rowH.gw}px` }}>
            <td style={leftCellStyle}>
              <input
                type="text"
                value={gwLabel}
                onChange={isModal ? undefined : (e) => setGwLabel(e.target.value)}
                readOnly={isModal}
                style={leftInputStyle}
              />
            </td>
            <td
              style={{
                border: "1.5px solid #000000",
                textAlign: "left",
                verticalAlign: "middle",
                padding: "4px 10px",
                fontWeight: "900",
                fontSize: `${contentFontSize}px`,
                color: "#000000",
                overflow: "hidden",
              }}
            >
              {/* G/W 값도 모달·메인 모두 input 사용 → 완전히 동일한 박스 모델 */}
              <input
                type="text"
                value={gwText}
                onChange={isModal ? undefined : (e) => setGwText(e.target.value)}
                readOnly={isModal}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontWeight: "900",
                  fontSize: `${contentFontSize}px`,
                  color: "#000000",
                  fontFamily: "inherit",
                  padding: 0,
                  cursor: isModal ? "default" : "text",
                }}
              />
            </td>
          </tr>
        </tbody>
      </table>
    );
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f1f5f9", display: "flex", flexDirection: "column" }}>
      {/* 상단 네비게이션 헤더 */}
      <header
        className="no-print"
        style={{
          backgroundColor: "#0f172a",
          color: "#ffffff",
          padding: "1rem 2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
          flexWrap: "wrap",
          gap: "1rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ fontSize: "1.75rem" }}>📦</span>
          <div>
            <h1 style={{ fontSize: "1.25rem", fontWeight: "700", margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              카툰 박스라벨 편집기
              <span
                style={{
                  fontSize: "0.75rem",
                  backgroundColor: "#16a34a",
                  color: "#ffffff",
                  padding: "0.2rem 0.5rem",
                  borderRadius: "0.25rem",
                  fontWeight: "700",
                }}
              >
                실물서식 기준 100% 프린트 일치
              </span>
            </h1>
            <p style={{ fontSize: "0.85rem", color: "#94a3b8", margin: 0 }}>
              화면의 실물 서식 미리보기와 100% 똑같이 라벨프린터로 인쇄됩니다
            </p>
          </div>
        </div>

        {/* 상단 우측 버튼 그룹 */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            onClick={handleResetToDefault}
            style={{
              padding: "0.6rem 1rem",
              backgroundColor: "#334155",
              color: "#f8fafc",
              border: "1px solid #475569",
              borderRadius: "0.5rem",
              fontSize: "0.9rem",
              fontWeight: "600",
              cursor: "pointer",
            }}
            title="기본라벨 원본 상태로 복원합니다"
          >
            🔄 기본값 복원
          </button>

          <button
            onClick={() => setShowPrintPreviewModal(true)}
            style={{
              padding: "0.6rem 1.25rem",
              backgroundColor: "#0ea5e9",
              color: "#ffffff",
              border: "none",
              borderRadius: "0.5rem",
              fontSize: "0.95rem",
              fontWeight: "700",
              cursor: "pointer",
              boxShadow: "0 4px 10px rgba(14,165,233,0.3)",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
            }}
          >
            <span>🔍</span>
            <span>인쇄 미리보기</span>
          </button>

          <button
            onClick={handlePrint}
            style={{
              padding: "0.6rem 1.4rem",
              backgroundColor: "#16a34a",
              color: "#ffffff",
              border: "none",
              borderRadius: "0.5rem",
              fontSize: "0.95rem",
              fontWeight: "700",
              cursor: "pointer",
              boxShadow: "0 4px 10px rgba(22,163,74,0.35)",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
            }}
          >
            <span>🖨️</span>
            <span>실물서식 그대로 인쇄하기</span>
          </button>
        </div>
      </header>

      {/* 메인 작업 영역 */}
      <main
        style={{
          flex: 1,
          maxWidth: "1400px",
          width: "100%",
          margin: "0 auto",
          padding: "2rem 1.5rem",
          display: "flex",
          gap: "2.5rem",
          alignItems: "flex-start",
          flexWrap: "wrap",
        }}
      >
        {/* [좌측 패널]: 텍스트 입력 및 미세 조절 설정창 */}
        <section
          className="no-print"
          style={{
            flex: "1 1 420px",
            backgroundColor: "#ffffff",
            padding: "1.75rem",
            borderRadius: "1rem",
            boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
            <h2 style={{ fontSize: "1.15rem", fontWeight: "700", color: "#1e293b", margin: 0 }}>
              ✏️ 텍스트 및 서식 조절
            </h2>
            <button
              onClick={() => setShowPrintPreviewModal(true)}
              style={{
                fontSize: "0.8rem",
                color: "#0369a1",
                backgroundColor: "#e0f2fe",
                border: "1px solid #bae6fd",
                padding: "0.25rem 0.6rem",
                borderRadius: "0.375rem",
                fontWeight: "700",
                cursor: "pointer",
              }}
            >
              🔍 인쇄 미리보기 열기
            </button>
          </div>

          {/* 1. 자주 쓰는 제품 선택 드롭다운 */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: "600", color: "#475569", marginBottom: "0.4rem" }}>
              📋 자주 쓰는 제품 불러오기
            </label>
            <select
              onChange={(e) => handleSelectPreset(Number(e.target.value))}
              defaultValue="0"
              style={{
                width: "100%",
                padding: "0.65rem 0.85rem",
                borderRadius: "0.5rem",
                border: "1px solid #cbd5e1",
                fontSize: "0.95rem",
                backgroundColor: "#f8fafc",
                color: "#1e293b",
                cursor: "pointer",
              }}
            >
              {DEFAULT_PRESETS.map((preset, idx) => (
                <option key={idx} value={idx}>
                  {preset.name}
                </option>
              ))}
            </select>
          </div>

          {/* 좌측 항목명(ITEM, UNIT, Q'TY, G/W) 글자 크기 조절 상자 */}
          <div
            style={{
              padding: "0.85rem 1rem",
              backgroundColor: "#f0fdf4",
              border: "1px solid #bbf7d0",
              borderRadius: "0.6rem",
              marginBottom: "1.25rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <span style={{ fontSize: "0.85rem", fontWeight: "700", color: "#166534" }}>
                🔤 항목명(ITEM, UNIT 등) 글자크기:
              </span>
              <p style={{ margin: "2px 0 0 0", fontSize: "0.75rem", color: "#15803d" }}>
                좌측 4개 항목명의 글자 크기를 조절합니다
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
              <button
                type="button"
                onClick={() => setLabelFontSize((prev) => Math.max(14, prev - 2))}
                style={{ padding: "0.2rem 0.5rem", fontSize: "0.85rem", fontWeight: "700", cursor: "pointer", borderRadius: "0.3rem", border: "1px solid #86efac", backgroundColor: "#ffffff" }}
              >
                -
              </button>
              <span style={{ fontSize: "0.85rem", fontWeight: "800", minWidth: "40px", textAlign: "center", color: "#166534" }}>
                {labelFontSize}px
              </span>
              <button
                type="button"
                onClick={() => setLabelFontSize((prev) => Math.min(32, prev + 2))}
                style={{ padding: "0.2rem 0.5rem", fontSize: "0.85rem", fontWeight: "700", cursor: "pointer", borderRadius: "0.3rem", border: "1px solid #86efac", backgroundColor: "#ffffff" }}
              >
                +
              </button>
            </div>
          </div>

          {/* 1, 2, 3, 4번 내용 전체 통일 글자 크기 조절 상자 */}
          <div
            style={{
              padding: "0.85rem 1rem",
              backgroundColor: "#fefce8",
              border: "1px solid #fef08a",
              borderRadius: "0.6rem",
              marginBottom: "1.25rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <span style={{ fontSize: "0.85rem", fontWeight: "700", color: "#854d0e" }}>
                📝 내용 글자크기 (1, 2, 3, 4번 통일):
              </span>
              <p style={{ margin: "2px 0 0 0", fontSize: "0.75rem", color: "#a16207" }}>
                제품명, 단위, 수량, 중량 내용의 크기가 항상 같게 통일됩니다
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
              <button
                type="button"
                onClick={() => setContentFontSize((prev) => Math.max(16, prev - 2))}
                style={{ padding: "0.2rem 0.5rem", fontSize: "0.85rem", fontWeight: "700", cursor: "pointer", borderRadius: "0.3rem", border: "1px solid #fde047", backgroundColor: "#ffffff" }}
              >
                -
              </button>
              <span style={{ fontSize: "0.85rem", fontWeight: "800", minWidth: "40px", textAlign: "center", color: "#854d0e" }}>
                {contentFontSize}px
              </span>
              <button
                type="button"
                onClick={() => setContentFontSize((prev) => Math.min(48, prev + 2))}
                style={{ padding: "0.2rem 0.5rem", fontSize: "0.85rem", fontWeight: "700", cursor: "pointer", borderRadius: "0.3rem", border: "1px solid #fde047", backgroundColor: "#ffffff" }}
              >
                +
              </button>
            </div>
          </div>

          <hr style={{ border: "none", borderTop: "1px solid #f1f5f9", margin: "1.25rem 0" }} />

          {/* 2. 제품명 (ITEM) 입력 필드 및 세 줄 사이 간격(Gap) 대폭 확대 컨트롤 */}
          <div style={{ marginBottom: "1.25rem" }}>
            <div style={{ marginBottom: "0.3rem" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: "700", color: "#0f172a" }}>
                1. 제품명 (ITEM)
              </label>
            </div>

            <textarea
              rows={3}
              value={itemText}
              onChange={(e) => setItemText(e.target.value)}
              placeholder="제품명을 입력하세요"
              style={{
                width: "100%",
                padding: "0.65rem 0.85rem",
                borderRadius: "0.5rem",
                border: "1px solid #cbd5e1",
                fontSize: "1rem",
                fontWeight: "700",
                color: "#0f172a",
                resize: "vertical",
                lineHeight: "1.4",
              }}
            />

            {/* 3줄 사이 위아래 간격(Gap) 대폭 조절기 */}
            <div
              style={{
                marginTop: "0.6rem",
                padding: "0.65rem 0.85rem",
                backgroundColor: "#eff6ff",
                borderRadius: "0.5rem",
                border: "1px solid #bfdbfe",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <span style={{ fontSize: "0.85rem", fontWeight: "700", color: "#1e40af" }}>
                  ↕️ 3줄 사이 간격(위아래 벌림):
                </span>
                <p style={{ margin: "2px 0 0 0", fontSize: "0.75rem", color: "#3b82f6" }}>
                  1줄-2줄-3줄 사이의 틈을 큼직하게 벌립니다
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <button
                  type="button"
                  onClick={() => setItemLineGap((prev) => Math.max(4, prev - 3))}
                  style={{ padding: "0.25rem 0.6rem", fontSize: "0.85rem", fontWeight: "700", cursor: "pointer", borderRadius: "0.3rem", border: "1px solid #93c5fd", backgroundColor: "#ffffff", color: "#1e40af" }}
                  title="줄 사이 간격을 좁힙니다"
                >
                  -
                </button>
                <span style={{ fontSize: "0.9rem", fontWeight: "800", color: "#1d4ed8", minWidth: "45px", textAlign: "center" }}>
                  {itemLineGap}px
                </span>
                <button
                  type="button"
                  onClick={() => setItemLineGap((prev) => Math.min(40, prev + 3))}
                  style={{ padding: "0.25rem 0.6rem", fontSize: "0.85rem", fontWeight: "700", cursor: "pointer", borderRadius: "0.3rem", border: "1px solid #93c5fd", backgroundColor: "#ffffff", color: "#1e40af" }}
                  title="줄 사이 간격을 넓힙니다"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* 3. 포장단위 (UNIT) 입력 필드 */}
          <div style={{ marginBottom: "1.1rem" }}>
            <div style={{ marginBottom: "0.3rem" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: "700", color: "#0f172a" }}>
                2. 포장단위 (UNIT)
              </label>
            </div>
            <input
              type="text"
              value={unitText}
              onChange={(e) => setUnitText(e.target.value)}
              placeholder="예: 3mlx5ea/BOX"
              style={{
                width: "100%",
                padding: "0.65rem 0.85rem",
                borderRadius: "0.5rem",
                border: "1px solid #cbd5e1",
                fontSize: "1rem",
                fontWeight: "700",
                color: "#0f172a",
              }}
            />
          </div>

          {/* 4. 포장수량 (Q'TY) 입력 필드 */}
          <div style={{ marginBottom: "1.1rem" }}>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: "700", color: "#0f172a", marginBottom: "0.3rem" }}>
              3. 포장수량 (Q&apos;TY)
            </label>
            <input
              type="text"
              value={qtyText}
              onChange={(e) => setQtyText(e.target.value)}
              placeholder="예: 60 BOX"
              style={{
                width: "100%",
                padding: "0.65rem 0.85rem",
                borderRadius: "0.5rem",
                border: "1px solid #cbd5e1",
                fontSize: "1rem",
                fontWeight: "700",
                color: "#0f172a",
              }}
            />
          </div>

          {/* 5. 총중량 (G/W) 입력 필드 */}
          <div style={{ marginBottom: "1.25rem" }}>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: "700", color: "#0f172a", marginBottom: "0.3rem" }}>
              4. 총중량 (G/W)
            </label>
            <input
              type="text"
              value={gwText}
              onChange={(e) => setGwText(e.target.value)}
              placeholder="예: 8.5KG"
              style={{
                width: "100%",
                padding: "0.65rem 0.85rem",
                borderRadius: "0.5rem",
                border: "1px solid #cbd5e1",
                fontSize: "1rem",
                fontWeight: "700",
                color: "#0f172a",
              }}
            />
          </div>

          {/* 잔량 박스 모드 설정 */}
          <div
            style={{
              padding: "1rem",
              backgroundColor: isRemainingBox ? "#fff7ed" : "#f8fafc",
              border: isRemainingBox ? "2px solid #f97316" : "1px solid #e2e8f0",
              borderRadius: "0.75rem",
              marginBottom: "1.25rem",
              transition: "all 0.2s",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  cursor: "pointer",
                  fontWeight: "700",
                  fontSize: "0.95rem",
                  color: isRemainingBox ? "#c2410c" : "#334155",
                }}
              >
                <input
                  type="checkbox"
                  checked={isRemainingBox}
                  onChange={(e) => setIsRemainingBox(e.target.checked)}
                  style={{ width: "1.1rem", height: "1.1rem", cursor: "pointer" }}
                />
                📦 잔량 박스(단수) 스티커 모드
              </label>

              {isRemainingBox && (
                <span
                  style={{
                    backgroundColor: "#ea580c",
                    color: "#ffffff",
                    fontSize: "0.75rem",
                    padding: "0.2rem 0.5rem",
                    borderRadius: "0.25rem",
                    fontWeight: "700",
                  }}
                >
                  잔량 스티커 ON
                </span>
              )}
            </div>

            {isRemainingBox && (
              <div style={{ marginTop: "0.75rem", paddingTop: "0.75rem", borderTop: "1px dashed #fdba74" }}>
                <p style={{ fontSize: "0.8rem", color: "#9a3412", margin: "0 0 0.5rem 0" }}>
                  💡 잔량 박스는 마지막 남은 소량 박스입니다. 상단에 [잔량] 뱃지가 붙습니다.
                </p>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <span style={{ fontSize: "0.8rem", color: "#475569" }}>표시 문구:</span>
                  <input
                    type="text"
                    value={remainingBadgeText}
                    onChange={(e) => setRemainingBadgeText(e.target.value)}
                    style={{
                      flex: 1,
                      padding: "0.3rem 0.6rem",
                      borderRadius: "0.375rem",
                      border: "1px solid #fdba74",
                      fontSize: "0.85rem",
                      fontWeight: "700",
                      color: "#c2410c",
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 잔량 수량 자동 계산기 */}
          <details
            style={{
              padding: "0.85rem",
              backgroundColor: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "0.5rem",
              marginBottom: "1.25rem",
            }}
          >
            <summary style={{ fontSize: "0.85rem", fontWeight: "600", color: "#475569", cursor: "pointer" }}>
              🔢 잔량 수량 자동 계산 도우미 (클릭하여 열기)
            </summary>
            <div style={{ marginTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: "0.75rem", color: "#64748b" }}>총 생산 수량</label>
                  <input
                    type="number"
                    value={totalProduced}
                    onChange={(e) => setTotalProduced(e.target.value)}
                    placeholder="예: 327"
                    style={{ width: "100%", padding: "0.4rem", borderRadius: "0.375rem", border: "1px solid #cbd5e1" }}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: "0.75rem", color: "#64748b" }}>1박스당 정규 수량</label>
                  <input
                    type="number"
                    value={boxCapacity}
                    onChange={(e) => setBoxCapacity(e.target.value)}
                    placeholder="예: 60"
                    style={{ width: "100%", padding: "0.4rem", borderRadius: "0.375rem", border: "1px solid #cbd5e1" }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={handleCalculateRemaining}
                style={{
                  padding: "0.5rem",
                  backgroundColor: "#475569",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "0.375rem",
                  fontSize: "0.85rem",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                계산 및 잔량 수량 자동 적용
              </button>
            </div>
          </details>

          {/* 출력 매수 설정 */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", paddingTop: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: "600", color: "#475569" }}>
                출력 매수:
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <button
                  type="button"
                  onClick={() => setPrintCopies((prev) => Math.max(1, prev - 1))}
                  style={{ width: "2rem", height: "2rem", borderRadius: "0.375rem", border: "1px solid #cbd5e1", backgroundColor: "#f8fafc", cursor: "pointer", fontWeight: "700" }}
                >
                  -
                </button>
                <span style={{ minWidth: "3rem", textAlign: "center", fontWeight: "700", fontSize: "1rem" }}>
                  {printCopies}장
                </span>
                <button
                  type="button"
                  onClick={() => setPrintCopies((prev) => Math.min(50, prev + 1))}
                  style={{ width: "2rem", height: "2rem", borderRadius: "0.375rem", border: "1px solid #cbd5e1", backgroundColor: "#f8fafc", cursor: "pointer", fontWeight: "700" }}
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* [우측 패널]: 실제 실물 서식 1:1 매칭 미리보기 & 인쇄 기준 영역 */}
        <section
          style={{
            flex: "1 1 500px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          {/* 화면용 미리보기 안내 헤더 */}
          <div
            className="no-print"
            style={{
              width: "100%",
              maxWidth: `${PREVIEW_SIZE}px`,
              marginBottom: "1rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: "0.95rem", fontWeight: "700", color: "#1e293b", display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <span>📐</span>
              <span>실물 서식 1:1 정사각형 미리보기 (인쇄 기준)</span>
            </span>
            <button
              onClick={() => setShowPrintPreviewModal(true)}
              style={{
                fontSize: "0.85rem",
                color: "#0284c7",
                backgroundColor: "#e0f2fe",
                border: "1px solid #bae6fd",
                padding: "0.3rem 0.7rem",
                borderRadius: "0.375rem",
                fontWeight: "700",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.3rem",
              }}
            >
              <span>🔍</span>
              <span>인쇄 미리보기</span>
            </button>
          </div>

          {/* 
            실제 인쇄 시 출력되는 카드 컨테이너:
            화면 우측에서 보고 있는 실물 서식 형태 그대로 출력됩니다.
          */}
          <div className="print-container" style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: "25px" }}>
            {Array.from({ length: printCopies }).map((_, copyIndex) => (
              <div key={copyIndex} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div
                  className="square-label-card"
                  style={{
                    width: `${PREVIEW_SIZE}px`,
                    height: `${PREVIEW_SIZE}px`,
                    backgroundColor: "#ffffff",
                    padding: "10px",
                    borderRadius: "4px",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    boxSizing: "border-box",
                  }}
                >
                  {/* 잔량 박스 모드일 때 스티커 우측 상단 뱃지 표시 */}
                  {isRemainingBox && (
                    <div
                      style={{
                        position: "absolute",
                        top: "-12px",
                        right: "14px",
                        backgroundColor: "#ea580c",
                        color: "#ffffff",
                        padding: "4px 14px",
                        borderRadius: "6px",
                        fontWeight: "900",
                        fontSize: "14px",
                        letterSpacing: "1px",
                        boxShadow: "0 2px 6px rgba(234,88,12,0.4)",
                        zIndex: 10,
                      }}
                    >
                      {remainingBadgeText}
                    </div>
                  )}

                  {/* 실물 일치 라벨 표 (카드 내부에는 오직 라벨 표만 위치하여 모달과 100% 동일한 높이 보장) */}
                  {renderLabelContent()}
                </div>

                {/* 라벨 하단 안내 (카드 외부에 위치시켜 카드의 실제 표 높이가 줄어들지 않도록 분리) */}
                <div
                  className="no-print"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    width: `${PREVIEW_SIZE}px`,
                    marginTop: "8px",
                    fontSize: "11px",
                    color: "#94a3b8",
                  }}
                >
                  <span>프린트 기준 서식 (항목 {labelFontSize}px / 줄간격 {itemLineGap}px)</span>
                  <span>{copyIndex + 1} / {printCopies} 장</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* 
        [인쇄 미리보기 전용 모달]
        우측의 [실물 서식 1:1 매칭 미리보기]와 100% 동일한 규격, 동일한 비율로 렌더링되어
        모달 창에서도 화면 우측과 단 1mm의 오차도 없이 똑같은 형태로 보여줍니다!
      */}
      {showPrintPreviewModal && (
        <div
          className="no-print"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(15, 23, 42, 0.75)",
            backdropFilter: "blur(4px)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1.5rem",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "1rem",
              width: "100%",
              maxWidth: "850px",
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.35)",
              overflow: "hidden",
            }}
          >
            {/* 모달 상단 헤더 */}
            <div
              style={{
                backgroundColor: "#0f172a",
                color: "#ffffff",
                padding: "1rem 1.5rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                <span style={{ fontSize: "1.4rem" }}>🖨️</span>
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700" }}>
                    인쇄 미리보기 (실물 서식 100% 일치)
                  </h3>
                  <p style={{ margin: 0, fontSize: "0.8rem", color: "#94a3b8" }}>
                    화면 우측의 [실물 서식 1:1 매칭 미리보기]와 완전히 동일한 모습으로 인쇄됩니다
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowPrintPreviewModal(false)}
                style={{
                  backgroundColor: "#334155",
                  color: "#cbd5e1",
                  border: "none",
                  width: "2rem",
                  height: "2rem",
                  borderRadius: "0.375rem",
                  fontSize: "1.1rem",
                  fontWeight: "700",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                ✕
              </button>
            </div>

            {/* 인쇄 옵션 및 설정 안내 툴바 */}
            <div
              style={{
                backgroundColor: "#f8fafc",
                borderBottom: "1px solid #e2e8f0",
                padding: "0.75rem 1.5rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "0.75rem",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <span style={{ fontSize: "0.85rem", fontWeight: "700", color: "#334155" }}>
                  출력 규격: <span style={{ color: "#16a34a" }}>실물서식 기준 100% 매칭</span>
                </span>
                <span style={{ fontSize: "0.85rem", color: "#64748b" }}>
                  출력 매수: <b>{printCopies}장</b>
                </span>
                <label style={{ display: "flex", alignItems: "center", gap: "0.3rem", fontSize: "0.85rem", color: "#475569", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={showGuideLines}
                    onChange={(e) => setShowGuideLines(e.target.checked)}
                  />
                  재단선/여백 가이드 표시
                </label>
              </div>

              <div style={{ fontSize: "0.8rem", color: "#15803d", backgroundColor: "#dcfce7", padding: "0.25rem 0.6rem", borderRadius: "0.25rem", fontWeight: "600" }}>
                ✅ 실물 서식과 동일하게 프린터로 출력됩니다
              </div>
            </div>

            {/* 
              모달 시뮬레이션 뷰어:
              화면 우측의 실물 서식 카드와 완전히 동일한 크기(previewScale x exactHeight)로 렌더링!
            */}
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "2rem",
                backgroundColor: "#cbd5e1",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "1.5rem",
              }}
            >
              {Array.from({ length: printCopies }).map((_, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    position: "relative",
                  }}
                >
                  <span style={{ fontSize: "0.75rem", fontWeight: "700", color: "#475569", marginBottom: "0.4rem" }}>
                    [ 출력 스티커 {idx + 1} / {printCopies} ]
                  </span>

                  {/* 화면 우측 실물 서식과 100% 동일한 크기와 스타일의 카드 (정사각형 1:1) */}
                  <div
                    style={{
                      width: `${PREVIEW_SIZE}px`,
                      height: `${PREVIEW_SIZE}px`,
                      backgroundColor: "#ffffff",
                      borderRadius: "4px",
                      padding: "10px",
                      boxShadow: "0 10px 25px rgba(0, 0, 0, 0.15)",
                      position: "relative",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      border: showGuideLines ? "1px dashed #3b82f6" : "none",
                      boxSizing: "border-box",
                    }}
                  >
                    {showGuideLines && (
                      <span
                        style={{
                          position: "absolute",
                          top: "-18px",
                          left: "2px",
                          fontSize: "11px",
                          color: "#2563eb",
                          fontWeight: "700",
                        }}
                      >
                        📐 실물 서식 출력 경계선 (1:1 정사각형 규격)
                      </span>
                    )}

                    {isRemainingBox && (
                      <div
                        style={{
                          position: "absolute",
                          top: "-10px",
                          right: "14px",
                          backgroundColor: "#ea580c",
                          color: "#ffffff",
                          padding: "3px 12px",
                          borderRadius: "4px",
                          fontWeight: "900",
                          fontSize: "13px",
                          letterSpacing: "1px",
                          boxShadow: "0 2px 6px rgba(234,88,12,0.4)",
                          zIndex: 10,
                        }}
                      >
                        {remainingBadgeText}
                      </div>
                    )}

                    {/* 모달에서는 isModal=true 를 넘겨서 읽기 전용 div로 렌더링 (input 충돌 방지) */}
                    {renderLabelContent(true)}
                  </div>
                </div>
              ))}
            </div>

            {/* 모달 하단 버튼 액션 영역 */}
            <div
              style={{
                backgroundColor: "#ffffff",
                borderTop: "1px solid #e2e8f0",
                padding: "1rem 1.5rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <button
                onClick={() => setShowPrintPreviewModal(false)}
                style={{
                  padding: "0.6rem 1.25rem",
                  backgroundColor: "#f1f5f9",
                  color: "#475569",
                  border: "1px solid #cbd5e1",
                  borderRadius: "0.5rem",
                  fontSize: "0.95rem",
                  fontWeight: "600",
                  cursor: "pointer",
                }}
              >
                닫기 (계속 편집하기)
              </button>

              <button
                onClick={() => {
                  setShowPrintPreviewModal(false);
                  setTimeout(() => {
                    window.print();
                  }, 150);
                }}
                style={{
                  padding: "0.7rem 1.75rem",
                  backgroundColor: "#16a34a",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "0.5rem",
                  fontSize: "1rem",
                  fontWeight: "700",
                  cursor: "pointer",
                  boxShadow: "0 4px 12px rgba(22,163,74,0.35)",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                }}
              >
                <span>🖨️</span>
                <span>실물서식 그대로 인쇄하기</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
