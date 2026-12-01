"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

// 제품 정보 타입 정의 (TypeScript)
interface ProductItem {
  id?: string;
  name: string;
  item: string;
  unit: string;
  qty: string;
  gw: string;
  created_at?: string;
}

// Supabase DB 연결 전 또는 오프라인 상태일 때 사용할 기본 제품 목록
const DEFAULT_PRESETS: ProductItem[] = [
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

// 제니트리 디자인 시스템 표준 아이콘 헬퍼 (Google Material Symbols Rounded)
function JtIcon({
  name,
  size = 20,
  fill = false,
  color,
}: {
  name: string;
  size?: number;
  fill?: boolean;
  color?: string;
}) {
  return (
    <span
      className={`material-symbols-rounded${fill ? " fill" : ""}`}
      aria-hidden="true"
      style={{
        fontSize: `${size}px`,
        width: `${size}px`,
        height: `${size}px`,
        color: color || "currentColor",
      }}
    >
      {name}
    </span>
  );
}

// 수치 증감 스텝퍼 공통 컴포넌트 (제니트리 뉴트럴 스타일 + Figtree 숫자 고정)
function StepperControl({
  icon,
  title,
  description,
  value,
  unit = "px",
  onDecrease,
  onIncrease,
  decreaseTitle,
  increaseTitle,
}: {
  icon: string;
  title: string;
  description: string;
  value: number;
  unit?: string;
  onDecrease: () => void;
  onIncrease: () => void;
  decreaseTitle?: string;
  increaseTitle?: string;
}) {
  return (
    <div
      style={{
        padding: "12px 16px",
        backgroundColor: "var(--gray-50)",
        border: "1px solid var(--gray-200)",
        borderRadius: "var(--r-md)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "12px",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
        <span
          style={{
            color: "var(--gray-600)",
            marginTop: "2px",
            display: "inline-flex",
          }}
        >
          <JtIcon name={icon} size={18} />
        </span>
        <div>
          <div
            style={{
              fontSize: "13px",
              fontWeight: 700,
              color: "var(--neutral-900)",
              lineHeight: 1.35,
            }}
          >
            {title}
          </div>
          <p
            style={{
              margin: "2px 0 0 0",
              fontSize: "12px",
              color: "var(--gray-600)",
              lineHeight: 1.4,
            }}
          >
            {description}
          </p>
        </div>
      </div>

      {/* 우측 - / 숫자 / + 조절부 */}
      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
        <button
          type="button"
          onClick={onDecrease}
          title={decreaseTitle}
          className="jt-btn jt-btn-default"
          style={{
            width: "30px",
            height: "30px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "6px",
            border: "1px solid var(--gray-300)",
            backgroundColor: "var(--neutral-0)",
            color: "var(--neutral-800)",
            cursor: "pointer",
          }}
        >
          <JtIcon name="remove" size={16} />
        </button>

        <span
          className="jt-num"
          style={{
            fontSize: "13px",
            fontWeight: 700,
            minWidth: "46px",
            textAlign: "center",
            color: "var(--neutral-900)",
          }}
        >
          {value}
          {unit}
        </span>

        <button
          type="button"
          onClick={onIncrease}
          title={increaseTitle}
          className="jt-btn jt-btn-default"
          style={{
            width: "30px",
            height: "30px",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: "6px",
            border: "1px solid var(--gray-300)",
            backgroundColor: "var(--neutral-0)",
            color: "var(--neutral-800)",
            cursor: "pointer",
          }}
        >
          <JtIcon name="add" size={16} />
        </button>
      </div>
    </div>
  );
}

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

  // 6. 화면 미리보기 및 인쇄 기준 크기: 완벽한 1:1 정사각형 460px 고정 (절대 보존)
  const PREVIEW_SIZE = 460;

  // 7. 인쇄 미리보기 전용 모달 상태
  const [showPrintPreviewModal, setShowPrintPreviewModal] = useState<boolean>(false);
  const [showGuideLines, setShowGuideLines] = useState<boolean>(true);

  // 8. 제품 데이터베이스(Supabase) 연동 상태
  const [products, setProducts] = useState<ProductItem[]>(DEFAULT_PRESETS);
  const [selectedProductIndex, setSelectedProductIndex] = useState<number>(0);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(false);

  // 9. 새 제품 등록 모달 및 입력 폼 상태
  const [showAddProductModal, setShowAddProductModal] = useState<boolean>(false);
  const [newProductName, setNewProductName] = useState<string>("");
  const [newItemText, setNewItemText] = useState<string>("");
  const [newUnitText, setNewUnitText] = useState<string>("3mlx5ea/BOX");
  const [newQtyText, setNewQtyText] = useState<string>("60 BOX");
  const [newGwText, setNewGwText] = useState<string>("8.5KG");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Supabase 데이터베이스에서 제품 목록 불러오기 함수
  const fetchProducts = async () => {
    setIsLoadingProducts(true);
    try {
      const { data, error } = await supabase
        .from("label_product")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) {
        console.warn("Supabase 제품 목록 불러오기 알림:", error.message);
        // Supabase 테이블이 아직 없거나 권한 문제일 경우 기본 프리셋 유지
      } else if (data && data.length > 0) {
        setProducts(data);
      }
    } catch (err) {
      console.error("데이터 조회 중 예외 발생:", err);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  // 컴포넌트 첫 화면 로딩 시 제품 목록 불러오기
  useEffect(() => {
    fetchProducts();
  }, []);

  // 브라우저 인쇄 창 호출 함수
  const handlePrint = () => {
    window.print();
  };

  // 제품 선택 드롭다운에서 선택 시 해당 제품의 정보를 라벨에 채워 넣는 함수
  const handleSelectProduct = (index: number) => {
    setSelectedProductIndex(index);
    const selected = products[index];
    if (selected) {
      setItemText(selected.item);
      setUnitText(selected.unit);
      setQtyText(selected.qty);
      setGwText(selected.gw);
    }
  };

  // 새 제품을 Supabase DB에 등록하고 목록을 갱신하는 함수
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newProductName.trim()) {
      alert("제품명을 입력해 주세요 (예: P-CELL 솔루션).");
      return;
    }
    if (!newItemText.trim()) {
      alert("1. 제품명(ITEM)에 들어갈 텍스트를 입력해 주세요.");
      return;
    }

    setIsSubmitting(true);
    try {
      const newProductData = {
        name: newProductName.trim(),
        // 줄 시작 띄어쓰기를 보존하기 위해 앞뒤 빈 줄바꿈만 정리
        item: newItemText.replace(/^\r?\n+|\r?\n+$/g, ""),
        unit: newUnitText.trim() ? newUnitText : "3mlx5ea/BOX",
        qty: newQtyText.trim() ? newQtyText : "60 BOX",
        gw: newGwText.trim() ? newGwText : "8.5KG",
      };

      // 1) Supabase에 저장 시도
      const { data, error } = await supabase
        .from("label_product")
        .insert([newProductData])
        .select();

      if (error) {
        console.error("Supabase 저장 오류:", error);
        // DB 테이블이 준비되지 않았더라도 화면 목록에 즉시 추가하여 바로 쓸 수 있도록 지원
        const localProduct: ProductItem = {
          ...newProductData,
          id: `local-${Date.now()}`,
        };
        const updatedList = [...products, localProduct];
        setProducts(updatedList);
        setSelectedProductIndex(updatedList.length - 1);
        setItemText(localProduct.item);
        setUnitText(localProduct.unit);
        setQtyText(localProduct.qty);
        setGwText(localProduct.gw);
        alert(`제품 [${newProductName}] 등록이 완료되었습니다! (임시 로컬 적용)`);
      } else if (data && data.length > 0) {
        // DB 저장 성공 시 목록 다시 불러오기
        await fetchProducts();
        // 등록한 새 제품 정보로 라벨 내용 즉시 변경
        setItemText(newProductData.item);
        setUnitText(newProductData.unit);
        setQtyText(newProductData.qty);
        setGwText(newProductData.gw);
        alert(`새 제품 [${newProductName}] 등록이 데이터베이스에 안전하게 저장되었습니다!`);
      }

      // 모달 닫기 및 폼 초기화
      setShowAddProductModal(false);
      setNewProductName("");
      setNewItemText("");
      setNewUnitText("3mlx5ea/BOX");
      setNewQtyText("60 BOX");
      setNewGwText("8.5KG");
    } catch (err) {
      console.error("제품 등록 처리 중 오류:", err);
      alert("제품 등록 중 오류가 발생했습니다. 다시 시도해 주세요.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // 제품 삭제 함수 (Supabase DB 및 로컬 목록에서 삭제)
  const handleDeleteProduct = async (product: ProductItem, index: number) => {
    const confirmDelete = confirm(`정말로 [${product.name}] 제품을 삭제하시겠습니까?`);
    if (!confirmDelete) return;

    try {
      if (product.id && !product.id.startsWith("local-")) {
        const { error } = await supabase
          .from("label_product")
          .delete()
          .eq("id", product.id);

        if (error) {
          alert(`제품 삭제 실패: ${error.message}`);
          return;
        }
      }

      // 화면 목록에서 제거
      const updatedList = products.filter((_, idx) => idx !== index);
      setProducts(updatedList.length > 0 ? updatedList : DEFAULT_PRESETS);
      setSelectedProductIndex(0);
      if (updatedList.length > 0) {
        setItemText(updatedList[0].item);
        setUnitText(updatedList[0].unit);
        setQtyText(updatedList[0].qty);
        setGwText(updatedList[0].gw);
      }
      alert(`[${product.name}] 제품이 성공적으로 삭제되었습니다.`);
    } catch (err) {
      console.error("제품 삭제 오류:", err);
      alert("제품 삭제 처리 중 오류가 발생했습니다.");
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
    setSelectedProductIndex(0);
  };

  // =========================================================================
  // [절대 보존 영역] 실물 서식 기준 100% 일치 라벨 테이블 렌더링 함수
  // isModal = true 이면 모달용(readOnly input으로 렌더링 → 메인화면과 완전히 동일한 박스 모델 유지)
  // isModal = false 이면 메인 화면용(편집 가능 input)
  // =========================================================================
  const renderLabelContent = (isModal: boolean = false) => {
    const itemLines = itemText.split("\n");

    const tableInnerH = PREVIEW_SIZE - 20;
    const rowH = {
      item: Math.round(tableInnerH * 0.455), // 200px
      unit: Math.round(tableInnerH * 0.192), // 84px
      qty:  Math.round(tableInnerH * 0.178), // 78px
      gw:   Math.round(tableInnerH * 0.175), // 77px
    };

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
      overflow: "hidden",
    };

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
                overflow: "hidden",
              }}
            >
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
                      whiteSpace: "pre",
                      wordBreak: "keep-all",
                      letterSpacing: "0.5px",
                    }}
                  >
                    {line.length > 0 ? line : "\u00A0"}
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
            <td style={leftCellStyle}>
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
                color: "#000000",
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
                  color: "#000000",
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
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "var(--color-bg-layout)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* ── 상단 제니트리 공통 헤더 (Charcoal #1F2328) ── */}
      <header
        className="no-print"
        style={{
          backgroundColor: "var(--color-primary)",
          color: "var(--neutral-0)",
          padding: "14px 28px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        {/* 좌측 브랜드 심볼 + 앱 타이틀 */}
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          {/* 생산·물류 도메인(JT_Factory) 전용 Indigo 아이콘 배지 */}
          <div
            style={{
              width: "40px",
              height: "40px",
              borderRadius: "var(--r-md)",
              backgroundColor: "var(--icon-accent-factory)",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <JtIcon name="inventory_2" size={22} fill />
          </div>

          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
              <span
                className="jt-num"
                style={{
                  fontSize: "11px",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: "var(--neutral-400)",
                }}
              >
                JANYTREE FACTORY
              </span>
              <span
                style={{
                  width: "3px",
                  height: "3px",
                  borderRadius: "50%",
                  backgroundColor: "var(--neutral-600)",
                }}
              />
              <span
                style={{
                  fontSize: "11px",
                  backgroundColor: "var(--color-success-bg)",
                  color: "var(--color-success-text)",
                  padding: "2px 8px",
                  borderRadius: "var(--r-sm)",
                  fontWeight: 700,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <JtIcon name="verified" size={14} fill />
                <span>실물서식 기준 100% 프린트 일치</span>
              </span>
            </div>

            <h1
              style={{
                fontSize: "19px",
                fontWeight: 700,
                margin: "2px 0 0 0",
                letterSpacing: "-0.01em",
                color: "var(--neutral-0)",
              }}
            >
              카툰 박스라벨 편집기
            </h1>
          </div>
        </div>

        {/* 상단 우측 액션 버튼 그룹 */}
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={handleResetToDefault}
            title="기본라벨 원본 상태로 복원합니다"
            className="jt-btn jt-btn-ghost-dark"
            style={{
              height: "36px",
              padding: "0 14px",
              backgroundColor: "transparent",
              color: "var(--neutral-200)",
              border: "1px solid var(--neutral-700)",
              borderRadius: "var(--r-md)",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <JtIcon name="refresh" size={17} />
            <span>기본값 복원</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPrintPreviewModal(true)}
            className="jt-btn jt-btn-ghost-dark"
            style={{
              height: "36px",
              padding: "0 14px",
              backgroundColor: "var(--neutral-800)",
              color: "var(--neutral-0)",
              border: "1px solid var(--neutral-700)",
              borderRadius: "var(--r-md)",
              fontSize: "13px",
              fontWeight: 600,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <JtIcon name="visibility" size={17} />
            <span>인쇄 미리보기</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="jt-btn jt-btn-success"
            style={{
              height: "36px",
              padding: "0 16px",
              backgroundColor: "var(--color-success-solid)",
              color: "#FFFFFF",
              border: "none",
              borderRadius: "var(--r-md)",
              fontSize: "13px",
              fontWeight: 700,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <JtIcon name="print" size={18} />
            <span>실물서식 그대로 인쇄하기</span>
          </button>
        </div>
      </header>

      {/* ── 메인 작업 영역 (4px 그리드 기반 여백 및 1200px+ 반응형) ── */}
      <main
        style={{
          flex: 1,
          maxWidth: "1240px",
          width: "100%",
          margin: "0 auto",
          padding: "28px 24px",
          display: "flex",
          gap: "32px",
          alignItems: "flex-start",
          flexWrap: "wrap",
        }}
      >
        {/* [좌측 패널]: 텍스트 입력 및 서식 조절 카드 */}
        <section
          className="no-print"
          style={{
            flex: "1 1 420px",
            backgroundColor: "var(--color-bg-container)",
            padding: "24px",
            borderRadius: "var(--r-lg)",
            boxShadow: "var(--shadow-1)",
            border: "1px solid var(--color-border)",
          }}
        >
          {/* 섹션 타이틀 */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
              paddingBottom: "14px",
              borderBottom: "1px solid var(--color-split)",
            }}
          >
            <h2
              style={{
                fontSize: "16px",
                fontWeight: 700,
                color: "var(--neutral-900)",
                margin: 0,
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <JtIcon name="tune" size={20} color="var(--neutral-700)" />
              <span>텍스트 및 서식 조절</span>
            </h2>

            <button
              type="button"
              onClick={() => setShowPrintPreviewModal(true)}
              className="jt-btn"
              style={{
                fontSize: "13px",
                color: "var(--color-accent)",
                backgroundColor: "var(--color-accent-bg)",
                border: "1px solid var(--color-accent-border)",
                padding: "5px 10px",
                borderRadius: "6px",
                fontWeight: 600,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <JtIcon name="visibility" size={16} />
              <span>미리보기</span>
            </button>
          </div>

          {/* 1. 자주 쓰는 제품 선택 및 신규 제품 등록 영역 */}
          <div
            style={{
              padding: "16px",
              backgroundColor: "var(--gray-50)",
              border: "1px solid var(--gray-200)",
              borderRadius: "var(--r-md)",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "10px",
              }}
            >
              <label
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "var(--neutral-800)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <JtIcon name="list_alt" size={18} color="var(--gray-600)" />
                <span>자주 쓰는 제품 불러오기</span>
              </label>

              <button
                type="button"
                onClick={() => setShowAddProductModal(true)}
                className="jt-btn jt-btn-primary"
                style={{
                  height: "30px",
                  padding: "0 12px",
                  backgroundColor: "var(--color-primary)",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <JtIcon name="add" size={16} />
                <span>새 제품 등록</span>
              </button>
            </div>

            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <select
                value={selectedProductIndex}
                onChange={(e) => handleSelectProduct(Number(e.target.value))}
                className="jt-input"
                style={{
                  flex: 1,
                  height: "38px",
                  padding: "0 12px",
                  borderRadius: "var(--r-md)",
                  border: "1px solid var(--gray-300)",
                  fontSize: "14px",
                  backgroundColor: "var(--neutral-0)",
                  color: "var(--neutral-900)",
                  cursor: "pointer",
                  fontWeight: 600,
                }}
              >
                {products.map((product, idx) => (
                  <option key={product.id || idx} value={idx}>
                    {product.name}
                  </option>
                ))}
              </select>

              {products.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleDeleteProduct(products[selectedProductIndex], selectedProductIndex)}
                  title="선택된 제품 삭제"
                  className="jt-btn jt-btn-danger-soft"
                  style={{
                    width: "38px",
                    height: "38px",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "var(--color-error-bg)",
                    color: "var(--color-error-text)",
                    border: "1px solid var(--color-error-border)",
                    borderRadius: "var(--r-md)",
                    cursor: "pointer",
                    flexShrink: 0,
                  }}
                >
                  <JtIcon name="delete" size={18} />
                </button>
              )}
            </div>

            {isLoadingProducts && (
              <p
                style={{
                  margin: "8px 0 0 0",
                  fontSize: "12px",
                  color: "var(--gray-500)",
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <JtIcon name="sync" size={14} />
                <span>데이터베이스에서 제품 목록을 불러오는 중입니다...</span>
              </p>
            )}
          </div>

          {/* 글자 크기 조절 컨트롤 (뉴트럴 90% 규칙 적용) */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginBottom: "20px" }}>
            <StepperControl
              icon="text_fields"
              title="항목명 글자크기 (ITEM, UNIT 등)"
              description="좌측 4개 항목명의 글자 크기를 조절합니다"
              value={labelFontSize}
              onDecrease={() => setLabelFontSize((prev) => Math.max(14, prev - 2))}
              onIncrease={() => setLabelFontSize((prev) => Math.min(32, prev + 2))}
            />

            <StepperControl
              icon="format_size"
              title="내용 글자크기 (1·2·3·4번 통일)"
              description="제품명, 단위, 수량, 중량 크기가 동일하게 유지됩니다"
              value={contentFontSize}
              onDecrease={() => setContentFontSize((prev) => Math.max(16, prev - 2))}
              onIncrease={() => setContentFontSize((prev) => Math.min(48, prev + 2))}
            />
          </div>

          <hr style={{ border: "none", borderTop: "1px solid var(--color-split)", margin: "20px 0" }} />

          {/* 1. 제품명 (ITEM) 입력 필드 및 3줄 간격 조절기 */}
          <div style={{ marginBottom: "16px" }}>
            <label
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 700,
                color: "var(--neutral-800)",
                marginBottom: "6px",
              }}
            >
              1. 제품명 (ITEM)
            </label>

            <textarea
              rows={3}
              value={itemText}
              onChange={(e) => setItemText(e.target.value)}
              placeholder="제품명을 입력하세요 (Enter로 줄바꿈)"
              className="jt-input"
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: "var(--r-md)",
                border: "1px solid var(--gray-300)",
                backgroundColor: "var(--neutral-0)",
                fontSize: "14px",
                fontWeight: 600,
                color: "var(--neutral-900)",
                resize: "vertical",
                lineHeight: 1.45,
                fontFamily: "var(--font-base)",
              }}
            />

            <div style={{ marginTop: "10px" }}>
              <StepperControl
                icon="format_line_spacing"
                title="3줄 사이 간격 (위아래 벌림)"
                description="1줄–2줄–3줄 사이의 여백을 조절합니다"
                value={itemLineGap}
                onDecrease={() => setItemLineGap((prev) => Math.max(4, prev - 3))}
                onIncrease={() => setItemLineGap((prev) => Math.min(40, prev + 3))}
                decreaseTitle="줄 사이 간격을 좁힙니다"
                increaseTitle="줄 사이 간격을 넓힙니다"
              />
            </div>
          </div>

          {/* 2. 포장단위 (UNIT) 입력 필드 */}
          <div style={{ marginBottom: "16px" }}>
            <label
              style={{
                display: "block",
                fontSize: "13px",
                fontWeight: 700,
                color: "var(--neutral-800)",
                marginBottom: "6px",
              }}
            >
              2. 포장단위 (UNIT)
            </label>
            <input
              type="text"
              value={unitText}
              onChange={(e) => setUnitText(e.target.value)}
              placeholder="예: 3mlx5ea/BOX"
              className="jt-input"
              style={{
                width: "100%",
                height: "38px",
                padding: "0 12px",
                borderRadius: "var(--r-md)",
                border: "1px solid var(--gray-300)",
                backgroundColor: "var(--neutral-0)",
                fontSize: "14px",
                fontWeight: 600,
                color: "var(--neutral-900)",
              }}
            />
          </div>

          {/* 3. 포장수량 (Q'TY) & 4. 총중량 (G/W) 가로 2열 배치 */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "var(--neutral-800)",
                  marginBottom: "6px",
                }}
              >
                3. 포장수량 (Q&apos;TY)
              </label>
              <input
                type="text"
                value={qtyText}
                onChange={(e) => setQtyText(e.target.value)}
                placeholder="예: 60 BOX"
                className="jt-input"
                style={{
                  width: "100%",
                  height: "38px",
                  padding: "0 12px",
                  borderRadius: "var(--r-md)",
                  border: "1px solid var(--gray-300)",
                  backgroundColor: "var(--neutral-0)",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "var(--neutral-900)",
                }}
              />
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "var(--neutral-800)",
                  marginBottom: "6px",
                }}
              >
                4. 총중량 (G/W)
              </label>
              <input
                type="text"
                value={gwText}
                onChange={(e) => setGwText(e.target.value)}
                placeholder="예: 8.5KG"
                className="jt-input"
                style={{
                  width: "100%",
                  height: "38px",
                  padding: "0 12px",
                  borderRadius: "var(--r-md)",
                  border: "1px solid var(--gray-300)",
                  backgroundColor: "var(--neutral-0)",
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "var(--neutral-900)",
                }}
              />
            </div>
          </div>
        </section>

        {/* [우측 패널]: 실제 실물 서식 1:1 매칭 미리보기 & 인쇄 기준 영역 */}
        <section
          style={{
            flex: "1 1 480px",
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
              marginBottom: "14px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontSize: "14px",
                fontWeight: 700,
                color: "var(--neutral-900)",
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <JtIcon name="straighten" size={19} color="var(--gray-600)" />
              <span>실물 서식 1:1 정사각형 미리보기</span>
            </span>

            <button
              type="button"
              onClick={() => setShowPrintPreviewModal(true)}
              className="jt-btn jt-btn-default"
              style={{
                height: "32px",
                fontSize: "12px",
                color: "var(--neutral-800)",
                backgroundColor: "var(--neutral-0)",
                border: "1px solid var(--gray-300)",
                padding: "0 10px",
                borderRadius: "6px",
                fontWeight: 600,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
              }}
            >
              <JtIcon name="visibility" size={15} />
              <span>인쇄 미리보기</span>
            </button>
          </div>

          {/* 
            실제 인쇄 시 출력되는 카드 컨테이너:
            화면 우측에서 보고 있는 실물 서식 형태 그대로 출력됩니다. (규격 100% 보존)
          */}
          <div
            className="print-container"
            style={{
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div
                className="square-label-card"
                style={{
                  width: `${PREVIEW_SIZE}px`,
                  height: `${PREVIEW_SIZE}px`,
                  backgroundColor: "#ffffff",
                  padding: "10px",
                  borderRadius: "var(--r-sm)",
                  border: "1px solid var(--gray-200)",
                  boxShadow: "var(--shadow-2)",
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  boxSizing: "border-box",
                }}
              >
                {/* 실물 일치 라벨 표 */}
                {renderLabelContent()}
              </div>

              {/* 라벨 하단 안내 (인쇄 시 자동 숨김) */}
              <div
                className="no-print"
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  width: `${PREVIEW_SIZE}px`,
                  marginTop: "10px",
                  fontSize: "12px",
                  color: "var(--gray-500)",
                }}
              >
                <span className="jt-num">
                  항목 {labelFontSize}px / 내용 {contentFontSize}px / 줄간격 {itemLineGap}px
                </span>
                <span>실물 서식 1:1 인쇄 규격</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 
        [인쇄 미리보기 전용 모달]
        우측의 [실물 서식 1:1 매칭 미리보기]와 100% 동일한 규격으로 렌더링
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
            backgroundColor: "rgba(20, 23, 26, 0.6)",
            backdropFilter: "blur(4px)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
          }}
        >
          <div
            className="jt-modal-card"
            style={{
              backgroundColor: "var(--color-bg-container)",
              borderRadius: "var(--r-lg)",
              width: "100%",
              maxWidth: "800px",
              maxHeight: "90vh",
              display: "flex",
              flexDirection: "column",
              boxShadow: "var(--shadow-3)",
              overflow: "hidden",
              border: "1px solid var(--color-border)",
            }}
          >
            {/* 모달 상단 헤더 (Charcoal) */}
            <div
              style={{
                backgroundColor: "var(--color-primary)",
                color: "var(--neutral-0)",
                padding: "16px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <JtIcon name="print" size={22} color="#FFFFFF" />
                <div>
                  <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 700 }}>
                    인쇄 미리보기 (실물 서식 100% 일치)
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "var(--neutral-400)" }}>
                    화면 우측의 실물 서식 미리보기와 완전히 동일한 비율로 출력됩니다
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowPrintPreviewModal(false)}
                className="jt-btn jt-btn-ghost-dark"
                style={{
                  backgroundColor: "var(--neutral-800)",
                  color: "var(--neutral-200)",
                  border: "none",
                  width: "32px",
                  height: "32px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <JtIcon name="close" size={18} />
              </button>
            </div>

            {/* 인쇄 옵션 및 상태 바 */}
            <div
              style={{
                backgroundColor: "var(--gray-50)",
                borderBottom: "1px solid var(--gray-200)",
                padding: "12px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                <span style={{ fontSize: "13px", fontWeight: 600, color: "var(--neutral-800)" }}>
                  출력 규격:{" "}
                  <span style={{ color: "var(--color-success-text)", fontWeight: 700 }}>
                    실물서식 1:1 매칭
                  </span>
                </span>

                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "13px",
                    color: "var(--gray-700)",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={showGuideLines}
                    onChange={(e) => setShowGuideLines(e.target.checked)}
                    style={{ accentColor: "var(--color-accent)", width: "15px", height: "15px" }}
                  />
                  <span>재단선·여백 가이드 표시</span>
                </label>
              </div>

              <div
                style={{
                  fontSize: "12px",
                  color: "var(--color-success-text)",
                  backgroundColor: "var(--color-success-bg)",
                  border: "1px solid var(--color-success-border)",
                  padding: "4px 10px",
                  borderRadius: "var(--r-sm)",
                  fontWeight: 600,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <JtIcon name="check_circle" size={15} fill />
                <span>실물 서식과 동일하게 출력됩니다</span>
              </div>
            </div>

            {/* 모달 시뮬레이션 뷰어 */}
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "32px 24px",
                backgroundColor: "var(--neutral-100)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  position: "relative",
                }}
              >
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    color: "var(--gray-600)",
                    marginBottom: "10px",
                  }}
                >
                  실물 서식 라벨 인쇄 규격 (460px × 460px 기준)
                </span>

                {/* 화면 우측 실물 서식과 100% 동일한 크기와 스타일의 카드 */}
                <div
                  style={{
                    width: `${PREVIEW_SIZE}px`,
                    height: `${PREVIEW_SIZE}px`,
                    backgroundColor: "#ffffff",
                    borderRadius: "var(--r-sm)",
                    padding: "10px",
                    boxShadow: "var(--shadow-2)",
                    position: "relative",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    border: showGuideLines ? "1.5px dashed var(--color-accent)" : "1px solid var(--gray-200)",
                    boxSizing: "border-box",
                  }}
                >
                  {showGuideLines && (
                    <span
                      style={{
                        position: "absolute",
                        top: "-22px",
                        left: "0",
                        fontSize: "11px",
                        color: "var(--color-accent-text)",
                        fontWeight: 700,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <JtIcon name="straighten" size={14} />
                      <span>실물 서식 출력 경계선 (1:1 정사각형 규격)</span>
                    </span>
                  )}

                  {renderLabelContent(true)}
                </div>
              </div>
            </div>

            {/* 모달 하단 버튼 액션 영역 */}
            <div
              style={{
                backgroundColor: "var(--color-bg-container)",
                borderTop: "1px solid var(--color-border)",
                padding: "14px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <button
                type="button"
                onClick={() => setShowPrintPreviewModal(false)}
                className="jt-btn jt-btn-default"
                style={{
                  height: "38px",
                  padding: "0 16px",
                  backgroundColor: "var(--neutral-0)",
                  color: "var(--neutral-800)",
                  border: "1px solid var(--gray-300)",
                  borderRadius: "var(--r-md)",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                닫기
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowPrintPreviewModal(false);
                  setTimeout(() => {
                    window.print();
                  }, 150);
                }}
                className="jt-btn jt-btn-success"
                style={{
                  height: "38px",
                  padding: "0 20px",
                  backgroundColor: "var(--color-success-solid)",
                  color: "#FFFFFF",
                  border: "none",
                  borderRadius: "var(--r-md)",
                  fontSize: "14px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <JtIcon name="print" size={18} />
                <span>실물서식 그대로 인쇄하기</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 
        [새 제품 등록 모달]
        제품 정보를 입력하여 Supabase 데이터베이스에 저장하고 즉시 라벨에 적용하는 팝업
      */}
      {showAddProductModal && (
        <div
          className="no-print"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(20, 23, 26, 0.6)",
            backdropFilter: "blur(4px)",
            zIndex: 10000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
          }}
        >
          <div
            className="jt-modal-card"
            style={{
              backgroundColor: "var(--color-bg-container)",
              borderRadius: "var(--r-lg)",
              width: "100%",
              maxWidth: "520px",
              boxShadow: "var(--shadow-3)",
              overflow: "hidden",
              border: "1px solid var(--color-border)",
            }}
          >
            {/* 팝업 헤더 (Charcoal) */}
            <div
              style={{
                backgroundColor: "var(--color-primary)",
                color: "var(--neutral-0)",
                padding: "18px 24px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: "16px",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  <JtIcon name="add_box" size={20} />
                  <span>새 제품 등록</span>
                </h3>
                <p style={{ margin: "4px 0 0 0", fontSize: "12px", color: "var(--neutral-400)" }}>
                  제품 정보를 저장하면 드롭다운에서 바로 불러올 수 있습니다
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddProductModal(false)}
                className="jt-btn jt-btn-ghost-dark"
                style={{
                  backgroundColor: "var(--neutral-800)",
                  color: "var(--neutral-200)",
                  border: "none",
                  width: "32px",
                  height: "32px",
                  borderRadius: "6px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <JtIcon name="close" size={18} />
              </button>
            </div>

            {/* 등록 입력 폼 */}
            <form onSubmit={handleCreateProduct} style={{ padding: "24px" }}>
              {/* 제품 구분명 */}
              <div style={{ marginBottom: "16px" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "var(--neutral-800)",
                    marginBottom: "6px",
                  }}
                >
                  제품 구분명 (목록 표시 이름) <span style={{ color: "var(--color-error)" }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newProductName}
                  onChange={(e) => setNewProductName(e.target.value)}
                  placeholder="예: 벨라딕트 리프팅 앰플"
                  className="jt-input"
                  style={{
                    width: "100%",
                    height: "38px",
                    padding: "0 12px",
                    borderRadius: "var(--r-md)",
                    border: "1px solid var(--gray-300)",
                    fontSize: "14px",
                    color: "var(--neutral-900)",
                  }}
                />
              </div>

              {/* 1. 제품명 (ITEM - 최대 3줄) */}
              <div style={{ marginBottom: "16px" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "var(--neutral-800)",
                    marginBottom: "6px",
                  }}
                >
                  1. 제품명 (ITEM - 라벨 1행 영문/한글){" "}
                  <span style={{ color: "var(--color-error)" }}>*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={newItemText}
                  onChange={(e) => setNewItemText(e.target.value)}
                  placeholder={"Enter로 줄바꿈해 최대 3줄까지 입력하세요\n예: BELLADDICT\nLIFTING AMPOULE"}
                  className="jt-input"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "var(--r-md)",
                    border: "1px solid var(--gray-300)",
                    fontSize: "14px",
                    lineHeight: 1.45,
                    color: "var(--neutral-900)",
                    fontFamily: "var(--font-base)",
                  }}
                />
              </div>

              {/* 2. 포장단위 (UNIT) */}
              <div style={{ marginBottom: "16px" }}>
                <label
                  style={{
                    display: "block",
                    fontSize: "13px",
                    fontWeight: 700,
                    color: "var(--neutral-800)",
                    marginBottom: "6px",
                  }}
                >
                  2. 포장단위 (UNIT)
                </label>
                <input
                  type="text"
                  value={newUnitText}
                  onChange={(e) => setNewUnitText(e.target.value)}
                  placeholder="예: 3mlx5ea/BOX 또는 10ml*5ea/BOX"
                  className="jt-input"
                  style={{
                    width: "100%",
                    height: "38px",
                    padding: "0 12px",
                    borderRadius: "var(--r-md)",
                    border: "1px solid var(--gray-300)",
                    fontSize: "14px",
                    color: "var(--neutral-900)",
                  }}
                />
              </div>

              {/* 3. 포장수량 (Q'TY) & 4. 총중량 (G/W) 가로 2열 배치 */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "24px" }}>
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "var(--neutral-800)",
                      marginBottom: "6px",
                    }}
                  >
                    3. 수량 (Q&apos;TY)
                  </label>
                  <input
                    type="text"
                    value={newQtyText}
                    onChange={(e) => setNewQtyText(e.target.value)}
                    placeholder="예: 60 BOX"
                    className="jt-input"
                    style={{
                      width: "100%",
                      height: "38px",
                      padding: "0 12px",
                      borderRadius: "var(--r-md)",
                      border: "1px solid var(--gray-300)",
                      fontSize: "14px",
                      color: "var(--neutral-900)",
                    }}
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "13px",
                      fontWeight: 700,
                      color: "var(--neutral-800)",
                      marginBottom: "6px",
                    }}
                  >
                    4. 중량 (G/W)
                  </label>
                  <input
                    type="text"
                    value={newGwText}
                    onChange={(e) => setNewGwText(e.target.value)}
                    placeholder="예: 8.5KG"
                    className="jt-input"
                    style={{
                      width: "100%",
                      height: "38px",
                      padding: "0 12px",
                      borderRadius: "var(--r-md)",
                      border: "1px solid var(--gray-300)",
                      fontSize: "14px",
                      color: "var(--neutral-900)",
                    }}
                  />
                </div>
              </div>

              {/* 팝업 하단 버튼 (제니트리 UX Writing: "저장") */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "8px",
                  paddingTop: "16px",
                  borderTop: "1px solid var(--color-split)",
                }}
              >
                <button
                  type="button"
                  onClick={() => setShowAddProductModal(false)}
                  className="jt-btn jt-btn-default"
                  style={{
                    height: "38px",
                    padding: "0 16px",
                    backgroundColor: "var(--neutral-0)",
                    color: "var(--neutral-800)",
                    border: "1px solid var(--gray-300)",
                    borderRadius: "var(--r-md)",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  취소
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="jt-btn jt-btn-primary"
                  style={{
                    height: "38px",
                    padding: "0 18px",
                    backgroundColor: "var(--color-primary)",
                    color: "#FFFFFF",
                    border: "none",
                    borderRadius: "var(--r-md)",
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: isSubmitting ? "not-allowed" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <JtIcon name="save" size={17} />
                  <span>{isSubmitting ? "저장 중..." : "저장"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
