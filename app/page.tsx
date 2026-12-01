"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

// 제품별 서식 기본값 (첫 번째 실물 인쇄본 기준: 항목 중간 500, 내용 굵게 700, 세로 높이 100%)
const DEFAULT_LABEL_FONT_SIZE = 26;
const DEFAULT_CONTENT_FONT_SIZE = 40;
const DEFAULT_ITEM_LINE_GAP = 24;
const DEFAULT_LABEL_FONT_WEIGHT = 500;
const DEFAULT_CONTENT_FONT_WEIGHT = 700;
const DEFAULT_LABEL_HEIGHT_SCALE = 100;
const DEFAULT_CONTENT_HEIGHT_SCALE = 100;

// 글자 굵기 선택 옵션 (4단계)
const FONT_WEIGHT_OPTIONS = [
  { value: 400, label: "보통" },
  { value: 500, label: "중간" },
  { value: 700, label: "굵게" },
  { value: 900, label: "매우굵게" },
] as const;

// 로컬 보조 서식 저장소 키 (DB 컬럼 추가 전/오프라인 환경에서도 제품별 서식 보존)
const LOCAL_STYLE_STORAGE_KEY = "jt_label_product_styles_v1";

// 제품 정보 및 개별 서식 타입 정의
interface ProductItem {
  id?: string;
  name: string;
  item: string;
  unit: string;
  qty: string;
  gw: string;
  label_font_size?: number;
  content_font_size?: number;
  item_line_gap?: number;
  label_font_weight?: number;
  content_font_weight?: number;
  label_height_scale?: number;
  content_height_scale?: number;
  created_at?: string;
}

// 제품별 서식만 따로 묶은 타입
interface ProductStyle {
  label_font_size: number;
  content_font_size: number;
  item_line_gap: number;
  label_font_weight: number;
  content_font_weight: number;
  label_height_scale: number;
  content_height_scale: number;
}

// Supabase DB 연결 전 또는 오프라인 상태일 때 사용할 기본 제품 목록
const DEFAULT_PRESETS: ProductItem[] = [
  {
    name: "기본라벨 (P-CELL 솔루션)",
    item: "P-CELL SOLUTI\nON ESSENCE_\nDJ",
    unit: "3mlx5ea/BOX",
    qty: "60 BOX",
    gw: "8.5KG",
    label_font_size: DEFAULT_LABEL_FONT_SIZE,
    content_font_size: DEFAULT_CONTENT_FONT_SIZE,
    item_line_gap: DEFAULT_ITEM_LINE_GAP,
    label_font_weight: DEFAULT_LABEL_FONT_WEIGHT,
    content_font_weight: DEFAULT_CONTENT_FONT_WEIGHT,
  },
  {
    name: "HAYYAN 솔루션",
    item: "HAYYAN SOLU\nTION ESSENCE",
    unit: "3mlx5ea/BOX",
    qty: "60 BOX",
    gw: "8.5KG",
    label_font_size: DEFAULT_LABEL_FONT_SIZE,
    content_font_size: DEFAULT_CONTENT_FONT_SIZE,
    item_line_gap: DEFAULT_ITEM_LINE_GAP,
    label_font_weight: DEFAULT_LABEL_FONT_WEIGHT,
    content_font_weight: DEFAULT_CONTENT_FONT_WEIGHT,
  },
  {
    name: "더레드 (THE RED)",
    item: "THE RED",
    unit: "10ml*5ea/BOX",
    qty: "50 BOX",
    gw: "7.8KG",
    label_font_size: DEFAULT_LABEL_FONT_SIZE,
    content_font_size: DEFAULT_CONTENT_FONT_SIZE,
    item_line_gap: DEFAULT_ITEM_LINE_GAP,
    label_font_weight: DEFAULT_LABEL_FONT_WEIGHT,
    content_font_weight: DEFAULT_CONTENT_FONT_WEIGHT,
  },
  {
    name: "레몬보틀 (LEMONBOTTLE)",
    item: "LEMONBOTTLE\nAMPOULE",
    unit: "10ml*5ea/BOX",
    qty: "60 BOX",
    gw: "8.2KG",
    label_font_size: DEFAULT_LABEL_FONT_SIZE,
    content_font_size: DEFAULT_CONTENT_FONT_SIZE,
    item_line_gap: DEFAULT_ITEM_LINE_GAP,
    label_font_weight: DEFAULT_LABEL_FONT_WEIGHT,
    content_font_weight: DEFAULT_CONTENT_FONT_WEIGHT,
  },
  {
    name: "벨라딕트 브이앤에스",
    item: "BELLADDICT\nVNS",
    unit: "10ml*5ea/BOX",
    qty: "60 BOX",
    gw: "8.5KG",
    label_font_size: DEFAULT_LABEL_FONT_SIZE,
    content_font_size: DEFAULT_CONTENT_FONT_SIZE,
    item_line_gap: DEFAULT_ITEM_LINE_GAP,
    label_font_weight: DEFAULT_LABEL_FONT_WEIGHT,
    content_font_weight: DEFAULT_CONTENT_FONT_WEIGHT,
  },
];

// 로컬 저장소에서 제품별 서식 맵 불러오기
function loadLocalStylesMap(): Record<string, ProductStyle> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_STYLE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

// 로컬 저장소에 특정 제품의 서식 저장하기 (id 우선, 없으면 name 키 사용)
function saveLocalProductStyle(product: ProductItem, style: ProductStyle) {
  if (typeof window === "undefined") return;
  try {
    const map = loadLocalStylesMap();
    if (product.id) map[product.id] = style;
    map[product.name] = style;
    window.localStorage.setItem(LOCAL_STYLE_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // 저장 공간 제한 등 예외 무시
  }
}

// DB 데이터와 로컬 저장소 서식을 안전하게 병합해 완전한 ProductStyle 추출
function resolveProductStyle(product: ProductItem, localMap: Record<string, ProductStyle>): ProductStyle {
  const localStyle = (product.id ? localMap[product.id] : undefined) || localMap[product.name];
  return {
    label_font_size: product.label_font_size ?? localStyle?.label_font_size ?? DEFAULT_LABEL_FONT_SIZE,
    content_font_size: product.content_font_size ?? localStyle?.content_font_size ?? DEFAULT_CONTENT_FONT_SIZE,
    item_line_gap: product.item_line_gap ?? localStyle?.item_line_gap ?? DEFAULT_ITEM_LINE_GAP,
    label_font_weight: product.label_font_weight ?? localStyle?.label_font_weight ?? DEFAULT_LABEL_FONT_WEIGHT,
    content_font_weight: product.content_font_weight ?? localStyle?.content_font_weight ?? DEFAULT_CONTENT_FONT_WEIGHT,
    label_height_scale: product.label_height_scale ?? localStyle?.label_height_scale ?? DEFAULT_LABEL_HEIGHT_SCALE,
    content_height_scale: product.content_height_scale ?? localStyle?.content_height_scale ?? DEFAULT_CONTENT_HEIGHT_SCALE,
  };
}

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
  compact = false,
}: {
  icon: string;
  title: string;
  description?: string;
  value: number;
  unit?: string;
  onDecrease: () => void;
  onIncrease: () => void;
  decreaseTitle?: string;
  increaseTitle?: string;
  compact?: boolean;
}) {
  return (
    <div
      style={{
        padding: compact ? "10px 12px" : "12px 16px",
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
          {description && (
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
          )}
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

// 글자 굵기 4단계 선택 컴포넌트
function WeightSelector({
  icon,
  title,
  description,
  value,
  onChange,
  compact = false,
}: {
  icon: string;
  title: string;
  description?: string;
  value: number;
  onChange: (weight: number) => void;
  compact?: boolean;
}) {
  return (
    <div
      style={{
        padding: compact ? "10px 12px" : "12px 16px",
        backgroundColor: "var(--gray-50)",
        border: "1px solid var(--gray-200)",
        borderRadius: "var(--r-md)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "10px",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
        <span style={{ color: "var(--gray-600)", marginTop: "2px", display: "inline-flex" }}>
          <JtIcon name={icon} size={18} />
        </span>
        <div>
          <div style={{ fontSize: "13px", fontWeight: 700, color: "var(--neutral-900)", lineHeight: 1.35 }}>
            {title}
          </div>
          {description && (
            <p style={{ margin: "2px 0 0 0", fontSize: "12px", color: "var(--gray-600)", lineHeight: 1.4 }}>
              {description}
            </p>
          )}
        </div>
      </div>

      {/* 4단계 굵기 세그먼트 버튼 */}
      <div
        style={{
          display: "inline-flex",
          backgroundColor: "var(--neutral-100)",
          padding: "3px",
          borderRadius: "var(--r-md)",
          gap: "3px",
        }}
      >
        {FONT_WEIGHT_OPTIONS.map((opt) => {
          const isActive = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              className="jt-btn"
              style={{
                height: "28px",
                padding: "0 10px",
                borderRadius: "6px",
                border: "none",
                fontSize: "12px",
                fontWeight: isActive ? 700 : 500,
                backgroundColor: isActive ? "var(--color-primary)" : "transparent",
                color: isActive ? "#FFFFFF" : "var(--gray-700)",
                cursor: "pointer",
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function SquareLabelMakerPage() {
  // 상단 탭 상태 ("editor": 라벨 편집 & 인쇄 / "styles": 제품별 서식 관리)
  const [activeTab, setActiveTab] = useState<"editor" | "styles">("editor");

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

  // 3. 라벨 글자 크기, 굵기, 높이 비율, 줄 간격 상태
  const [labelFontSize, setLabelFontSize] = useState<number>(DEFAULT_LABEL_FONT_SIZE);
  const [contentFontSize, setContentFontSize] = useState<number>(DEFAULT_CONTENT_FONT_SIZE);
  const [itemLineGap, setItemLineGap] = useState<number>(DEFAULT_ITEM_LINE_GAP);
  const [labelFontWeight, setLabelFontWeight] = useState<number>(DEFAULT_LABEL_FONT_WEIGHT);
  const [contentFontWeight, setContentFontWeight] = useState<number>(DEFAULT_CONTENT_FONT_WEIGHT);
  const [labelHeightScale, setLabelHeightScale] = useState<number>(DEFAULT_LABEL_HEIGHT_SCALE);
  const [contentHeightScale, setContentHeightScale] = useState<number>(DEFAULT_CONTENT_HEIGHT_SCALE);

  // 4. 화면 미리보기 및 인쇄 기준 크기: 완벽한 1:1 정사각형 460px 고정 (절대 보존)
  const PREVIEW_SIZE = 460;

  // 5. 인쇄 미리보기 전용 모달 상태
  const [showPrintPreviewModal, setShowPrintPreviewModal] = useState<boolean>(false);
  const [showGuideLines, setShowGuideLines] = useState<boolean>(true);

  // 6. 제품 데이터베이스(Supabase) 연동 상태
  const [products, setProducts] = useState<ProductItem[]>(DEFAULT_PRESETS);
  const [selectedProductIndex, setSelectedProductIndex] = useState<number>(0);
  const [managedProductIndex, setManagedProductIndex] = useState<number>(0);
  const [hoveredProductIndex, setHoveredProductIndex] = useState<number | null>(null);
  const [hoveredEditField, setHoveredEditField] = useState<
    "labels" | "contents" | "item" | "unit" | "qty" | "gw" | null
  >(null);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(false);
  const [savingProductId, setSavingProductId] = useState<string | null>(null);

  // 7. 새 제품 등록 모달 및 입력 폼 상태
  const [showAddProductModal, setShowAddProductModal] = useState<boolean>(false);
  const [newProductName, setNewProductName] = useState<string>("");
  const [newItemText, setNewItemText] = useState<string>("");
  const [newUnitText, setNewUnitText] = useState<string>("3mlx5ea/BOX");
  const [newQtyText, setNewQtyText] = useState<string>("60 BOX");
  const [newGwText, setNewGwText] = useState<string>("8.5KG");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // 8. 제니트리 Toast 알림 상태 (3초 자동 소멸)
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // 제품 객체의 서식을 현재 편집기 상태에 반영하는 헬퍼
  const applyProductToEditor = (product: ProductItem) => {
    const localMap = loadLocalStylesMap();
    const style = resolveProductStyle(product, localMap);
    setItemText(product.item);
    setUnitText(product.unit);
    setQtyText(product.qty);
    setGwText(product.gw);
    setLabelFontSize(style.label_font_size);
    setContentFontSize(style.content_font_size);
    setItemLineGap(style.item_line_gap);
    setLabelFontWeight(style.label_font_weight);
    setContentFontWeight(style.content_font_weight);
    setLabelHeightScale(style.label_height_scale);
    setContentHeightScale(style.content_height_scale);
  };

  // Supabase 데이터베이스에서 제품 목록 불러오기 + 로컬 서식 병합
  const fetchProducts = async (applyIndex?: number) => {
    setIsLoadingProducts(true);
    try {
      const localMap = loadLocalStylesMap();
      const { data, error } = await supabase
        .from("label_product")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) {
        console.warn("Supabase 제품 목록 불러오기 알림:", error.message);
        const mergedPresets = DEFAULT_PRESETS.map((p) => ({
          ...p,
          ...resolveProductStyle(p, localMap),
        }));
        setProducts(mergedPresets);
      } else if (data && data.length > 0) {
        const mergedList: ProductItem[] = data.map((p: ProductItem) => ({
          ...p,
          ...resolveProductStyle(p, localMap),
        }));
        setProducts(mergedList);
        if (typeof applyIndex === "number" && mergedList[applyIndex]) {
          applyProductToEditor(mergedList[applyIndex]);
        } else if (mergedList[0]) {
          // 첫 로드 시 첫 번째 제품 서식도 자연스럽게 반영
          const firstStyle = resolveProductStyle(mergedList[0], localMap);
          setLabelFontSize(firstStyle.label_font_size);
          setContentFontSize(firstStyle.content_font_size);
          setItemLineGap(firstStyle.item_line_gap);
          setLabelFontWeight(firstStyle.label_font_weight);
          setContentFontWeight(firstStyle.content_font_weight);
          setLabelHeightScale(firstStyle.label_height_scale);
          setContentHeightScale(firstStyle.content_height_scale);
        }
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 브라우저 인쇄 창 호출 (항상 편집 탭으로 맞춘 뒤 인쇄해 빈 화면 출력 방지)
  const handlePrint = () => {
    if (activeTab !== "editor") {
      setActiveTab("editor");
      setTimeout(() => {
        window.print();
      }, 120);
    } else {
      window.print();
    }
  };

  // 제품 선택 드롭다운 변경 시 해당 제품의 텍스트 + 개별 저장된 서식까지 한 번에 적용
  const handleSelectProduct = (index: number) => {
    setSelectedProductIndex(index);
    const selected = products[index];
    if (selected) {
      applyProductToEditor(selected);
    }
  };

  // 특정 제품(또는 현재 선택된 제품)의 서식(글자크기, 굵기, 높이, 줄간격)을 DB 및 로컬에 저장
  const handleSaveProductStyle = async (targetProduct: ProductItem, index: number, customStyle?: ProductStyle) => {
    const styleToSave: ProductStyle = customStyle || {
      label_font_size: targetProduct.label_font_size ?? labelFontSize,
      content_font_size: targetProduct.content_font_size ?? contentFontSize,
      item_line_gap: targetProduct.item_line_gap ?? itemLineGap,
      label_font_weight: targetProduct.label_font_weight ?? labelFontWeight,
      content_font_weight: targetProduct.content_font_weight ?? contentFontWeight,
      label_height_scale: targetProduct.label_height_scale ?? labelHeightScale,
      content_height_scale: targetProduct.content_height_scale ?? contentHeightScale,
    };

    const keyId = targetProduct.id || targetProduct.name;
    setSavingProductId(keyId);

    // 1) 브라우저 로컬 저장소에 즉시 백업 저장
    saveLocalProductStyle(targetProduct, styleToSave);

    // 2) 화면 상태 즉시 업데이트
    const updatedProducts = products.map((p, idx) =>
      idx === index ? { ...p, ...styleToSave } : p
    );
    setProducts(updatedProducts);

    // 현재 편집 중인 제품이라면 편집기 수치도 동기화
    if (index === selectedProductIndex) {
      setLabelFontSize(styleToSave.label_font_size);
      setContentFontSize(styleToSave.content_font_size);
      setItemLineGap(styleToSave.item_line_gap);
      setLabelFontWeight(styleToSave.label_font_weight);
      setContentFontWeight(styleToSave.content_font_weight);
      setLabelHeightScale(styleToSave.label_height_scale);
      setContentHeightScale(styleToSave.content_height_scale);
    }

    // 3) Supabase DB에 실제 저장 시도
    try {
      if (targetProduct.id && !targetProduct.id.startsWith("local-")) {
        let updateResult = await supabase
          .from("label_product")
          .update({
            label_font_size: styleToSave.label_font_size,
            content_font_size: styleToSave.content_font_size,
            item_line_gap: styleToSave.item_line_gap,
            label_font_weight: styleToSave.label_font_weight,
            content_font_weight: styleToSave.content_font_weight,
            label_height_scale: styleToSave.label_height_scale,
            content_height_scale: styleToSave.content_height_scale,
            updated_at: new Date().toISOString(),
          })
          .eq("id", targetProduct.id);

        // 아직 003 높이 컬럼 미실행 시 기존 5개 서식 컬럼만으로 재시도
        if (updateResult.error && updateResult.error.message.toLowerCase().includes("column")) {
          updateResult = await supabase
            .from("label_product")
            .update({
              label_font_size: styleToSave.label_font_size,
              content_font_size: styleToSave.content_font_size,
              item_line_gap: styleToSave.item_line_gap,
              label_font_weight: styleToSave.label_font_weight,
              content_font_weight: styleToSave.content_font_weight,
              updated_at: new Date().toISOString(),
            })
            .eq("id", targetProduct.id);
        }

        const { error } = updateResult;

        if (error) {
          console.warn("Supabase 서식 컬럼 업데이트 알림:", error.message);
          showToast(`[${targetProduct.name}] 서식이 이 브라우저에 저장되었습니다.`);
        } else {
          showToast(`[${targetProduct.name}] 전용 글자 크기·굵기가 데이터베이스에 저장되었습니다!`);
        }
      } else {
        showToast(`[${targetProduct.name}] 전용 서식이 저장되었습니다.`);
      }
    } catch (err) {
      console.error("서식 저장 중 오류:", err);
      showToast(`[${targetProduct.name}] 서식이 이 브라우저에 저장되었습니다.`);
    } finally {
      setSavingProductId(null);
    }
  };

  // 제품별 서식 관리 탭에서 특정 제품의 텍스트(이름/품명/단위/수량/중량) 및 서식을 함께 수정하는 함수
  const updateProductInList = (index: number, patch: Partial<ProductItem>) => {
    setProducts((prev) =>
      prev.map((p, idx) => (idx === index ? { ...p, ...patch } : p))
    );
  };

  // 제품별 서식 관리 탭에서 수정한 제품 텍스트(name, item, unit, qty, gw) + 서식(크기, 굵기, 간격)을 일괄 저장
  const handleSaveProductAll = async (targetProduct: ProductItem, index: number) => {
    if (!targetProduct.name.trim()) {
      alert("제품 구분명을 입력해 주세요.");
      return;
    }
    if (!targetProduct.item.trim()) {
      alert("1. 제품명(ITEM)을 입력해 주세요.");
      return;
    }

    const styleToSave: ProductStyle = {
      label_font_size: targetProduct.label_font_size ?? DEFAULT_LABEL_FONT_SIZE,
      content_font_size: targetProduct.content_font_size ?? DEFAULT_CONTENT_FONT_SIZE,
      item_line_gap: targetProduct.item_line_gap ?? DEFAULT_ITEM_LINE_GAP,
      label_font_weight: targetProduct.label_font_weight ?? DEFAULT_LABEL_FONT_WEIGHT,
      content_font_weight: targetProduct.content_font_weight ?? DEFAULT_CONTENT_FONT_WEIGHT,
      label_height_scale: targetProduct.label_height_scale ?? DEFAULT_LABEL_HEIGHT_SCALE,
      content_height_scale: targetProduct.content_height_scale ?? DEFAULT_CONTENT_HEIGHT_SCALE,
    };

    const cleanedProduct: ProductItem = {
      ...targetProduct,
      name: targetProduct.name.trim(),
      item: targetProduct.item.replace(/^\r?\n+|\r?\n+$/g, ""),
      unit: targetProduct.unit.trim() ? targetProduct.unit : "3mlx5ea/BOX",
      qty: targetProduct.qty.trim() ? targetProduct.qty : "60 BOX",
      gw: targetProduct.gw.trim() ? targetProduct.gw : "8.5KG",
      ...styleToSave,
    };

    const keyId = targetProduct.id || targetProduct.name;
    setSavingProductId(keyId);

    // 1) 로컬 서식 백업 저장 및 목록 상태 갱신
    saveLocalProductStyle(cleanedProduct, styleToSave);
    setProducts((prev) => prev.map((p, idx) => (idx === index ? cleanedProduct : p)));

    // 현재 편집 탭에서 선택된 제품이라면 편집 탭 상태도 즉시 동기화
    if (index === selectedProductIndex) {
      applyProductToEditor(cleanedProduct);
    }

    // 2) Supabase DB에 텍스트 + 서식 일괄 업데이트 시도
    try {
      if (cleanedProduct.id && !cleanedProduct.id.startsWith("local-")) {
        const basePayload = {
          name: cleanedProduct.name,
          item: cleanedProduct.item,
          unit: cleanedProduct.unit,
          qty: cleanedProduct.qty,
          gw: cleanedProduct.gw,
          updated_at: new Date().toISOString(),
        };

        let updateResult = await supabase
          .from("label_product")
          .update({ ...basePayload, ...styleToSave })
          .eq("id", cleanedProduct.id);

        // 아직 002 SQL 미실행으로 서식 컬럼이 없으면 기본 텍스트 컬럼만이라도 저장
        if (updateResult.error && updateResult.error.message.toLowerCase().includes("column")) {
          updateResult = await supabase
            .from("label_product")
            .update(basePayload)
            .eq("id", cleanedProduct.id);
        }

        if (updateResult.error) {
          console.warn("Supabase 제품 저장 오류:", updateResult.error.message);
          showToast(`[${cleanedProduct.name}] 변경사항이 이 브라우저에 저장되었습니다.`);
        } else {
          showToast(`[${cleanedProduct.name}] 제품 정보와 서식이 저장되었습니다!`);
        }
      } else {
        showToast(`[${cleanedProduct.name}] 변경사항이 저장되었습니다.`);
      }
    } catch (err) {
      console.error("제품 일괄 저장 중 오류:", err);
      showToast(`[${cleanedProduct.name}] 변경사항이 이 브라우저에 저장되었습니다.`);
    } finally {
      setSavingProductId(null);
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
      const currentStyle: ProductStyle = {
        label_font_size: labelFontSize,
        content_font_size: contentFontSize,
        item_line_gap: itemLineGap,
        label_font_weight: labelFontWeight,
        content_font_weight: contentFontWeight,
        label_height_scale: labelHeightScale,
        content_height_scale: contentHeightScale,
      };

      const baseProductData = {
        name: newProductName.trim(),
        // 줄 시작 띄어쓰기를 보존하기 위해 앞뒤 빈 줄바꿈만 정리
        item: newItemText.replace(/^\r?\n+|\r?\n+$/g, ""),
        unit: newUnitText.trim() ? newUnitText : "3mlx5ea/BOX",
        qty: newQtyText.trim() ? newQtyText : "60 BOX",
        gw: newGwText.trim() ? newGwText : "8.5KG",
      };

      // 서식 컬럼 포함 데이터로 먼저 저장 시도
      let insertResult = await supabase
        .from("label_product")
        .insert([{ ...baseProductData, ...currentStyle }])
        .select();

      // 아직 002 마이그레이션 SQL 실행 전이라 스타일 컬럼이 없는 경우 기본 컬럼만으로 재시도
      if (insertResult.error && insertResult.error.message.toLowerCase().includes("column")) {
        insertResult = await supabase
          .from("label_product")
          .insert([baseProductData])
          .select();
      }

      const { data, error } = insertResult;

      if (error) {
        console.error("Supabase 저장 오류:", error);
        const localProduct: ProductItem = {
          ...baseProductData,
          ...currentStyle,
          id: `local-${Date.now()}`,
        };
        saveLocalProductStyle(localProduct, currentStyle);
        const updatedList = [...products, localProduct];
        setProducts(updatedList);
        setSelectedProductIndex(updatedList.length - 1);
        applyProductToEditor(localProduct);
        showToast(`새 제품 [${newProductName}] 등록 완료 (로컬 적용)`);
      } else if (data && data.length > 0) {
        const createdItem = data[0] as ProductItem;
        saveLocalProductStyle(createdItem, currentStyle);
        await fetchProducts();
        setItemText(baseProductData.item);
        setUnitText(baseProductData.unit);
        setQtyText(baseProductData.qty);
        setGwText(baseProductData.gw);
        showToast(`새 제품 [${newProductName}] 이 데이터베이스에 저장되었습니다!`);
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

      const updatedList = products.filter((_, idx) => idx !== index);
      const nextList = updatedList.length > 0 ? updatedList : DEFAULT_PRESETS;
      setProducts(nextList);
      setSelectedProductIndex(0);
      setManagedProductIndex(0);
      if (nextList[0]) {
        applyProductToEditor(nextList[0]);
      }
      showToast(`[${product.name}] 제품이 삭제되었습니다.`);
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
    setLabelFontSize(DEFAULT_LABEL_FONT_SIZE);
    setContentFontSize(DEFAULT_CONTENT_FONT_SIZE);
    setItemLineGap(DEFAULT_ITEM_LINE_GAP);
    setLabelFontWeight(DEFAULT_LABEL_FONT_WEIGHT);
    setContentFontWeight(DEFAULT_CONTENT_FONT_WEIGHT);
    setLabelHeightScale(DEFAULT_LABEL_HEIGHT_SCALE);
    setContentHeightScale(DEFAULT_CONTENT_HEIGHT_SCALE);
    setSelectedProductIndex(0);
    showToast("기본 라벨 설정으로 복원되었습니다.");
  };

  // =========================================================================
  // [실물 서식 100% 일치 라벨 테이블 렌더링 함수]
  // - overrideData 가 전달되면 관리 탭 등에서 해당 제품 데이터 기준으로 실시간 미리보기 렌더링
  // - 소문자 'l' 이 아래가 꺾이지 않고 일자로 나오도록 Roboto + Arial + Malgun Gothic 우선 적용
  // - 460px × 460px 정사각형 규격 및 행 높이 100% 유지
  // =========================================================================
  const renderLabelContent = (
    isModal: boolean = false,
    overrideData?: {
      item: string;
      unit: string;
      qty: string;
      gw: string;
      labelFontSize: number;
      contentFontSize: number;
      itemLineGap: number;
      labelFontWeight: number;
      contentFontWeight: number;
      labelHeightScale?: number;
      contentHeightScale?: number;
      highlightField?: "labels" | "contents" | "item" | "unit" | "qty" | "gw" | null;
    }
  ) => {
    const activeItem = overrideData ? overrideData.item : itemText;
    const activeUnit = overrideData ? overrideData.unit : unitText;
    const activeQty = overrideData ? overrideData.qty : qtyText;
    const activeGw = overrideData ? overrideData.gw : gwText;
    const activeLabelSize = overrideData ? overrideData.labelFontSize : labelFontSize;
    const activeContentSize = overrideData ? overrideData.contentFontSize : contentFontSize;
    const activeGap = overrideData ? overrideData.itemLineGap : itemLineGap;
    const activeLabelWeight = overrideData ? overrideData.labelFontWeight : labelFontWeight;
    const activeContentWeight = overrideData ? overrideData.contentFontWeight : contentFontWeight;
    const activeLabelHeight = overrideData?.labelHeightScale ?? labelHeightScale;
    const activeContentHeight = overrideData?.contentHeightScale ?? contentHeightScale;
    const activeHighlight = overrideData?.highlightField ?? null;

    // 편집 항목 위 호버 시 라벨 미리보기의 해당 칸 강조 헬퍼
    const getHighlightStyle = (target: "labels" | "item" | "unit" | "qty" | "gw"): React.CSSProperties => {
      const isHighlighted =
        target === "labels"
          ? activeHighlight === "labels"
          : activeHighlight === "contents" || activeHighlight === target;
      return isHighlighted
        ? {
            backgroundColor: "#EEF3FE",
            boxShadow: "inset 0 0 0 2px #305CDE",
            transition: "background-color 160ms ease, box-shadow 160ms ease",
          }
        : {
            backgroundColor: "#ffffff",
            transition: "background-color 160ms ease, box-shadow 160ms ease",
          };
    };

    const itemLines = activeItem.split("\n");

    const tableInnerH = PREVIEW_SIZE - 20;
    const rowH = {
      item: Math.round(tableInnerH * 0.455), // 200px
      unit: Math.round(tableInnerH * 0.192), // 84px
      qty:  Math.round(tableInnerH * 0.178), // 78px
      gw:   Math.round(tableInnerH * 0.175), // 77px
    };

    // 숫자(0~9)만 돋움 계열('JTLabelNumber')로 표시하고, 영문 소문자 'l' 은 Roboto/Arial 일자 유지
    const labelFontFamily = "'JTLabelNumber', 'Roboto', 'Arial', 'Malgun Gothic', 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif";

    const leftCellStyle: React.CSSProperties = {
      border: "1.5px solid #000000",
      textAlign: "center",
      verticalAlign: "middle",
      fontWeight: activeLabelWeight,
      fontSize: `${activeLabelSize}px`,
      color: "#000000",
      letterSpacing: "0.3px",
      padding: "4px 2px",
      overflow: "hidden",
      ...getHighlightStyle("labels"),
    };

    const leftInputStyle: React.CSSProperties = {
      width: "100%",
      textAlign: "center",
      fontWeight: activeLabelWeight,
      fontSize: `${activeLabelSize}px`,
      border: "none",
      outline: "none",
      background: "transparent",
      color: "#000000",
      fontFamily: "inherit",
      cursor: isModal ? "default" : "text",
      transform: activeLabelHeight !== 100 ? `scaleY(${activeLabelHeight / 100})` : undefined,
      transformOrigin: "center center",
    };

    const rightInputStyle: React.CSSProperties = {
      width: "100%",
      border: "none",
      outline: "none",
      background: "transparent",
      fontWeight: activeContentWeight,
      fontSize: `${activeContentSize}px`,
      color: "#000000",
      fontFamily: "inherit",
      padding: 0,
      cursor: isModal ? "default" : "text",
      transform: activeContentHeight !== 100 ? `scaleY(${activeContentHeight / 100})` : undefined,
      transformOrigin: "left center",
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
          fontFamily: labelFontFamily,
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
          {/* 1행: ITEM (제품명) */}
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
                fontWeight: activeContentWeight,
                fontSize: `${activeContentSize}px`,
                color: "#000000",
                overflow: "hidden",
                ...getHighlightStyle("item"),
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  alignItems: "flex-start",
                  gap: `${activeGap}px`,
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
                      letterSpacing: "0.3px",
                      transform: activeContentHeight !== 100 ? `scaleY(${activeContentHeight / 100})` : undefined,
                      transformOrigin: "left center",
                    }}
                  >
                    {line.length > 0 ? line : "\u00A0"}
                  </div>
                ))}
              </div>
            </td>
          </tr>

          {/* 2행: UNIT (포장단위) */}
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
                fontWeight: activeContentWeight,
                fontSize: `${activeContentSize}px`,
                color: "#000000",
                overflow: "hidden",
                ...getHighlightStyle("unit"),
              }}
            >
              <input
                type="text"
                value={activeUnit}
                onChange={isModal ? undefined : (e) => setUnitText(e.target.value)}
                readOnly={isModal}
                style={rightInputStyle}
              />
            </td>
          </tr>

          {/* 3행: Q'TY (수량) */}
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
                fontWeight: activeContentWeight,
                fontSize: `${activeContentSize}px`,
                color: "#000000",
                overflow: "hidden",
                ...getHighlightStyle("qty"),
              }}
            >
              <input
                type="text"
                value={activeQty}
                onChange={isModal ? undefined : (e) => setQtyText(e.target.value)}
                readOnly={isModal}
                style={rightInputStyle}
              />
            </td>
          </tr>

          {/* 4행: G/W (총중량) */}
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
                fontWeight: activeContentWeight,
                fontSize: `${activeContentSize}px`,
                color: "#000000",
                overflow: "hidden",
                ...getHighlightStyle("gw"),
              }}
            >
              <input
                type="text"
                value={activeGw}
                onChange={isModal ? undefined : (e) => setGwText(e.target.value)}
                readOnly={isModal}
                style={rightInputStyle}
              />
            </td>
          </tr>
        </tbody>
      </table>
    );
  };

  const currentProduct = products[selectedProductIndex];
  const safeManagedIndex = Math.min(managedProductIndex, Math.max(0, products.length - 1));
  const managedProduct = products[safeManagedIndex];
  const isHoveringOtherProduct = hoveredProductIndex !== null && hoveredProductIndex !== safeManagedIndex && Boolean(products[hoveredProductIndex]);
  const previewProduct = isHoveringOtherProduct && hoveredProductIndex !== null ? products[hoveredProductIndex] : managedProduct;

  return (
    <div
      className="app-root"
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

      {/* ── 제니트리 표준 탭 네비게이션 바 (활성 탭 밑줄 Info Blue #305CDE) ── */}
      <nav
        className="no-print"
        style={{
          backgroundColor: "var(--color-bg-container)",
          borderBottom: "1px solid var(--color-border)",
          padding: "0 28px",
        }}
      >
        <div
          style={{
            maxWidth: "1240px",
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            gap: "24px",
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab("editor")}
            style={{
              height: "46px",
              padding: "0 4px",
              border: "none",
              borderBottom: activeTab === "editor" ? "2.5px solid var(--color-accent)" : "2.5px solid transparent",
              backgroundColor: "transparent",
              color: activeTab === "editor" ? "var(--color-accent)" : "var(--gray-600)",
              fontSize: "14px",
              fontWeight: activeTab === "editor" ? 700 : 500,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              transition: "color 160ms ease, border-color 160ms ease",
            }}
          >
            <JtIcon name="edit_square" size={18} fill={activeTab === "editor"} />
            <span>라벨 편집 &amp; 인쇄</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("styles")}
            style={{
              height: "46px",
              padding: "0 4px",
              border: "none",
              borderBottom: activeTab === "styles" ? "2.5px solid var(--color-accent)" : "2.5px solid transparent",
              backgroundColor: "transparent",
              color: activeTab === "styles" ? "var(--color-accent)" : "var(--gray-600)",
              fontSize: "14px",
              fontWeight: activeTab === "styles" ? 700 : 500,
              cursor: "pointer",
              display: "inline-flex",
              alignItems: "center",
              gap: "7px",
              transition: "color 160ms ease, border-color 160ms ease",
            }}
          >
            <JtIcon name="tune" size={18} fill={activeTab === "styles"} />
            <span>제품별 서식 관리</span>
            <span
              className="jt-num"
              style={{
                fontSize: "11px",
                fontWeight: 700,
                padding: "1px 7px",
                borderRadius: "var(--r-full)",
                backgroundColor: activeTab === "styles" ? "var(--color-accent-bg)" : "var(--gray-100)",
                color: activeTab === "styles" ? "var(--color-accent-text)" : "var(--gray-600)",
              }}
            >
              {products.length}
            </span>
          </button>
        </div>
      </nav>

      {/* ── [탭 1] 라벨 편집 & 인쇄 ── */}
      {activeTab === "editor" && (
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
              flex: "1 1 440px",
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
                  gap: "8px",
                  flexWrap: "wrap",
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

              {/* 현재 조절한 글자 크기/굵기를 선택된 제품에 바로 저장하는 버튼 */}
              {currentProduct && (
                <div
                  style={{
                    marginTop: "10px",
                    paddingTop: "10px",
                    borderTop: "1px dashed var(--gray-300)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  <span style={{ fontSize: "12px", color: "var(--gray-600)" }}>
                    지금 조절한 글자 크기·굵기를 이 제품에 기억할 수 있습니다
                  </span>
                  <button
                    type="button"
                    disabled={savingProductId === (currentProduct.id || currentProduct.name)}
                    onClick={() =>
                      handleSaveProductStyle(currentProduct, selectedProductIndex, {
                        label_font_size: labelFontSize,
                        content_font_size: contentFontSize,
                        item_line_gap: itemLineGap,
                        label_font_weight: labelFontWeight,
                        content_font_weight: contentFontWeight,
                        label_height_scale: labelHeightScale,
                        content_height_scale: contentHeightScale,
                      })
                    }
                    className="jt-btn jt-btn-accent"
                    style={{
                      height: "28px",
                      padding: "0 10px",
                      backgroundColor: "var(--color-accent)",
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
                    <JtIcon name="save" size={14} />
                    <span>현재 서식 이 제품에 저장</span>
                  </button>
                </div>
              )}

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

            {/* 글자 크기, 굵기, 높이 조절 컨트롤 */}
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
                icon="height"
                title="항목명 글씨높이 (세로 비율)"
                description="좌측 항목명의 글씨 키를 위아래로 조절합니다"
                value={labelHeightScale}
                unit="%"
                onDecrease={() => setLabelHeightScale((prev) => Math.max(70, prev - 5))}
                onIncrease={() => setLabelHeightScale((prev) => Math.min(150, prev + 5))}
              />

              <WeightSelector
                icon="format_bold"
                title="항목명 글자굵기"
                description="ITEM, UNIT, Q'TY, G/W 두께 선택"
                value={labelFontWeight}
                onChange={setLabelFontWeight}
              />

              <StepperControl
                icon="format_size"
                title="내용 글자크기 (1·2·3·4번 통일)"
                description="제품명, 단위, 수량, 중량 크기가 동일하게 유지됩니다"
                value={contentFontSize}
                onDecrease={() => setContentFontSize((prev) => Math.max(16, prev - 2))}
                onIncrease={() => setContentFontSize((prev) => Math.min(48, prev + 2))}
              />

              <StepperControl
                icon="height"
                title="내용 글씨높이 (1·2·3·4번 통일)"
                description="가로는 유지하고 글씨의 세로 높이만 조절합니다"
                value={contentHeightScale}
                unit="%"
                onDecrease={() => setContentHeightScale((prev) => Math.max(70, prev - 5))}
                onIncrease={() => setContentHeightScale((prev) => Math.min(150, prev + 5))}
              />

              <WeightSelector
                icon="format_bold"
                title="내용 글자굵기 (1·2·3·4번 통일)"
                description="우측 입력 내용의 두께 선택"
                value={contentFontWeight}
                onChange={setContentFontWeight}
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
                placeholder="제품명을 입력하세요 (Enter로 줄바꿈, 줄 시작 띄어쓰기 가능)"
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

            {/* 실제 인쇄 시 출력되는 카드 컨테이너 */}
            <div
              className="print-container"
              style={{
                width: "100%",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div className="print-label-wrapper" style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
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
                    항목 {labelFontSize}px({labelFontWeight}) / 내용 {contentFontSize}px({contentFontWeight}) / 간격 {itemLineGap}px
                  </span>
                  <span>실물 서식 1:1 인쇄 규격</span>
                </div>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ── [탭 2] 제품별 서식 관리 전용 탭 (직접 텍스트/서식 수정 + 실시간 미리보기 + 저장) ── */}
      {activeTab === "styles" && managedProduct && (
        <main
          className="no-print"
          style={{
            flex: 1,
            maxWidth: "1360px",
            width: "100%",
            margin: "0 auto",
            padding: "28px 24px",
          }}
        >
          {/* 상단 안내 카드 */}
          <div
            style={{
              backgroundColor: "var(--color-bg-container)",
              padding: "18px 24px",
              borderRadius: "var(--r-lg)",
              border: "1px solid var(--color-border)",
              boxShadow: "var(--shadow-1)",
              marginBottom: "20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "16px",
            }}
          >
            <div>
              <h2
                style={{
                  fontSize: "17px",
                  fontWeight: 700,
                  color: "var(--neutral-900)",
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <JtIcon name="tune" size={20} color="var(--color-accent)" />
                <span>제품별 내용·서식 직접 편집 관리</span>
              </h2>
              <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "var(--gray-600)" }}>
                라벨 편집 탭으로 이동하지 않고 여기서 바로 제품 내용(품명·단위·수량·중량)과 글자 크기·굵기를 고치고 저장할 수 있습니다.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowAddProductModal(true)}
              className="jt-btn jt-btn-primary"
              style={{
                height: "36px",
                padding: "0 16px",
                backgroundColor: "var(--color-primary)",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "var(--r-md)",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <JtIcon name="add" size={18} />
              <span>새 제품 등록</span>
            </button>
          </div>

          {/* 좌측 제품 목록 + 우측 편집 & 실시간 미리보기 2단 컨테이너 */}
          <div
            style={{
              display: "flex",
              gap: "24px",
              alignItems: "flex-start",
              flexWrap: "wrap",
            }}
          >
            {/* [좌측 목록 사이드바]: 등록된 제품 목록 */}
            <aside
              style={{
                flex: "0 0 270px",
                minWidth: "240px",
                backgroundColor: "var(--color-bg-container)",
                borderRadius: "var(--r-lg)",
                border: "1px solid var(--color-border)",
                boxShadow: "var(--shadow-1)",
                padding: "16px",
              }}
            >
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 700,
                  color: "var(--neutral-800)",
                  paddingBottom: "10px",
                  marginBottom: "10px",
                  borderBottom: "1px solid var(--color-split)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span>등록된 제품 목록</span>
                <span className="jt-num" style={{ fontSize: "12px", color: "var(--gray-500)" }}>
                  총 {products.length}개
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {products.map((product, idx) => {
                  const isActive = idx === safeManagedIndex;
                  const isHovered = idx === hoveredProductIndex;
                  const pLabelSize = product.label_font_size ?? DEFAULT_LABEL_FONT_SIZE;
                  const pContentSize = product.content_font_size ?? DEFAULT_CONTENT_FONT_SIZE;
                  return (
                    <button
                      key={product.id || idx}
                      type="button"
                      onClick={() => setManagedProductIndex(idx)}
                      onMouseEnter={() => setHoveredProductIndex(idx)}
                      onMouseLeave={() => setHoveredProductIndex(null)}
                      className="jt-btn"
                      style={{
                        width: "100%",
                        textAlign: "left",
                        padding: "10px 12px",
                        borderRadius: "var(--r-md)",
                        border: isActive
                          ? "1.5px solid var(--color-accent)"
                          : isHovered
                          ? "1.5px solid var(--color-accent-hover)"
                          : "1px solid transparent",
                        backgroundColor: isActive
                          ? "var(--color-accent-bg)"
                          : isHovered
                          ? "#F3F6FE"
                          : "var(--gray-50)",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        gap: "4px",
                      }}
                    >
                      <div
                        style={{
                          fontSize: "13px",
                          fontWeight: isActive ? 700 : 600,
                          color: isActive ? "var(--color-accent-text)" : "var(--neutral-900)",
                          lineHeight: 1.35,
                        }}
                      >
                        {product.name}
                      </div>
                      <div
                        className="jt-num"
                        style={{
                          fontSize: "11px",
                          color: isActive ? "var(--color-accent)" : "var(--gray-500)",
                        }}
                      >
                        항목 {pLabelSize}px · 내용 {pContentSize}px
                      </div>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* [우측 편집 & 실시간 미리보기 영역] */}
            <section
              style={{
                flex: "1 1 680px",
                backgroundColor: "var(--color-bg-container)",
                borderRadius: "var(--r-lg)",
                border: "1px solid var(--color-border)",
                boxShadow: "var(--shadow-1)",
                padding: "24px",
              }}
            >
              {/* 우측 상단 바: 선택 제품 제목 + 저장/인쇄/삭제 버튼 */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                  paddingBottom: "16px",
                  marginBottom: "20px",
                  borderBottom: "1px solid var(--color-split)",
                }}
              >
                <div>
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 700,
                      color: "var(--color-accent)",
                      letterSpacing: "0.02em",
                    }}
                  >
                    직접 편집 중
                  </span>
                  <h3 style={{ margin: "2px 0 0 0", fontSize: "18px", fontWeight: 700, color: "var(--neutral-900)" }}>
                    {managedProduct.name || "이름 없는 제품"}
                  </h3>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedProductIndex(safeManagedIndex);
                      applyProductToEditor(managedProduct);
                      setActiveTab("editor");
                      setTimeout(() => {
                        window.print();
                      }, 150);
                    }}
                    className="jt-btn jt-btn-success"
                    style={{
                      height: "36px",
                      padding: "0 14px",
                      backgroundColor: "var(--color-success-solid)",
                      color: "#FFFFFF",
                      border: "none",
                      borderRadius: "var(--r-md)",
                      fontSize: "13px",
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <JtIcon name="print" size={16} />
                    <span>바로 인쇄</span>
                  </button>

                  <button
                    type="button"
                    disabled={savingProductId === (managedProduct.id || managedProduct.name)}
                    onClick={() => handleSaveProductAll(managedProduct, safeManagedIndex)}
                    className="jt-btn jt-btn-primary"
                    style={{
                      height: "36px",
                      padding: "0 16px",
                      backgroundColor: "var(--color-primary)",
                      color: "#FFFFFF",
                      border: "none",
                      borderRadius: "var(--r-md)",
                      fontSize: "13px",
                      fontWeight: 700,
                      cursor:
                        savingProductId === (managedProduct.id || managedProduct.name)
                          ? "not-allowed"
                          : "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    <JtIcon name="save" size={16} />
                    <span>
                      {savingProductId === (managedProduct.id || managedProduct.name)
                        ? "저장 중..."
                        : "변경사항 저장"}
                    </span>
                  </button>

                  {products.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(managedProduct, safeManagedIndex)}
                      title="제품 삭제"
                      className="jt-btn jt-btn-danger-soft"
                      style={{
                        width: "36px",
                        height: "36px",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "var(--color-error-bg)",
                        color: "var(--color-error-text)",
                        border: "1px solid var(--color-error-border)",
                        borderRadius: "var(--r-md)",
                        cursor: "pointer",
                      }}
                    >
                      <JtIcon name="delete" size={18} />
                    </button>
                  )}
                </div>
              </div>

              {/* 내부 2열: 좌측 입력 폼(텍스트+서식) / 우측 실시간 1:1 미리보기 */}
              <div
                style={{
                  display: "flex",
                  gap: "28px",
                  alignItems: "flex-start",
                  flexWrap: "wrap",
                }}
              >
                {/* [편집 폼 영역] */}
                <div style={{ flex: "1 1 380px", display: "flex", flexDirection: "column", gap: "14px" }}>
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
                      제품 구분명 (목록 표시 이름)
                    </label>
                    <input
                      type="text"
                      value={managedProduct.name}
                      onChange={(e) => updateProductInList(safeManagedIndex, { name: e.target.value })}
                      className="jt-input"
                      style={{
                        width: "100%",
                        height: "38px",
                        padding: "0 12px",
                        borderRadius: "var(--r-md)",
                        border: "1px solid var(--gray-300)",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "var(--neutral-900)",
                      }}
                    />
                  </div>

                  <div
                    onMouseEnter={() => setHoveredEditField("item")}
                    onMouseLeave={() => setHoveredEditField(null)}
                  >
                    <label
                      style={{
                        display: "block",
                        fontSize: "13px",
                        fontWeight: 700,
                        color: "var(--neutral-800)",
                        marginBottom: "6px",
                      }}
                    >
                      1. 제품명 (ITEM - 줄 시작 띄어쓰기·엔터 반영)
                    </label>
                    <textarea
                      rows={3}
                      value={managedProduct.item}
                      onChange={(e) => updateProductInList(safeManagedIndex, { item: e.target.value })}
                      className="jt-input"
                      style={{
                        width: "100%",
                        padding: "10px 12px",
                        borderRadius: "var(--r-md)",
                        border: "1px solid var(--gray-300)",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "var(--neutral-900)",
                        lineHeight: 1.45,
                        fontFamily: "var(--font-base)",
                      }}
                    />
                  </div>

                  <div
                    onMouseEnter={() => setHoveredEditField("unit")}
                    onMouseLeave={() => setHoveredEditField(null)}
                  >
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
                      value={managedProduct.unit}
                      onChange={(e) => updateProductInList(safeManagedIndex, { unit: e.target.value })}
                      className="jt-input"
                      style={{
                        width: "100%",
                        height: "38px",
                        padding: "0 12px",
                        borderRadius: "var(--r-md)",
                        border: "1px solid var(--gray-300)",
                        fontSize: "14px",
                        fontWeight: 600,
                        color: "var(--neutral-900)",
                      }}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <div
                      onMouseEnter={() => setHoveredEditField("qty")}
                      onMouseLeave={() => setHoveredEditField(null)}
                    >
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
                        value={managedProduct.qty}
                        onChange={(e) => updateProductInList(safeManagedIndex, { qty: e.target.value })}
                        className="jt-input"
                        style={{
                          width: "100%",
                          height: "38px",
                          padding: "0 12px",
                          borderRadius: "var(--r-md)",
                          border: "1px solid var(--gray-300)",
                          fontSize: "14px",
                          fontWeight: 600,
                          color: "var(--neutral-900)",
                        }}
                      />
                    </div>
                    <div
                      onMouseEnter={() => setHoveredEditField("gw")}
                      onMouseLeave={() => setHoveredEditField(null)}
                    >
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
                        value={managedProduct.gw}
                        onChange={(e) => updateProductInList(safeManagedIndex, { gw: e.target.value })}
                        className="jt-input"
                        style={{
                          width: "100%",
                          height: "38px",
                          padding: "0 12px",
                          borderRadius: "var(--r-md)",
                          border: "1px solid var(--gray-300)",
                          fontSize: "14px",
                          fontWeight: 600,
                          color: "var(--neutral-900)",
                        }}
                      />
                    </div>
                  </div>

                  <hr style={{ border: "none", borderTop: "1px solid var(--color-split)", margin: "4px 0" }} />

                  {/* 서식 조절 7종 (항목 위 마우스 호버 시 미리보기의 해당 셀 강조) */}
                  {(() => {
                    const pLabelSize = managedProduct.label_font_size ?? DEFAULT_LABEL_FONT_SIZE;
                    const pContentSize = managedProduct.content_font_size ?? DEFAULT_CONTENT_FONT_SIZE;
                    const pGap = managedProduct.item_line_gap ?? DEFAULT_ITEM_LINE_GAP;
                    const pLabelWeight = managedProduct.label_font_weight ?? DEFAULT_LABEL_FONT_WEIGHT;
                    const pContentWeight = managedProduct.content_font_weight ?? DEFAULT_CONTENT_FONT_WEIGHT;
                    const pLabelHeight = managedProduct.label_height_scale ?? DEFAULT_LABEL_HEIGHT_SCALE;
                    const pContentHeight = managedProduct.content_height_scale ?? DEFAULT_CONTENT_HEIGHT_SCALE;

                    return (
                      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                        <div
                          onMouseEnter={() => setHoveredEditField("labels")}
                          onMouseLeave={() => setHoveredEditField(null)}
                        >
                          <StepperControl
                            compact
                            icon="text_fields"
                            title="항목명 글자크기"
                            value={pLabelSize}
                            onDecrease={() =>
                              updateProductInList(safeManagedIndex, { label_font_size: Math.max(14, pLabelSize - 2) })
                            }
                            onIncrease={() =>
                              updateProductInList(safeManagedIndex, { label_font_size: Math.min(32, pLabelSize + 2) })
                            }
                          />
                        </div>
                        <div
                          onMouseEnter={() => setHoveredEditField("labels")}
                          onMouseLeave={() => setHoveredEditField(null)}
                        >
                          <StepperControl
                            compact
                            icon="height"
                            title="항목명 글씨높이"
                            value={pLabelHeight}
                            unit="%"
                            onDecrease={() =>
                              updateProductInList(safeManagedIndex, { label_height_scale: Math.max(70, pLabelHeight - 5) })
                            }
                            onIncrease={() =>
                              updateProductInList(safeManagedIndex, { label_height_scale: Math.min(150, pLabelHeight + 5) })
                            }
                          />
                        </div>
                        <div
                          onMouseEnter={() => setHoveredEditField("labels")}
                          onMouseLeave={() => setHoveredEditField(null)}
                        >
                          <WeightSelector
                            compact
                            icon="format_bold"
                            title="항목명 굵기"
                            value={pLabelWeight}
                            onChange={(w) => updateProductInList(safeManagedIndex, { label_font_weight: w })}
                          />
                        </div>
                        <div
                          onMouseEnter={() => setHoveredEditField("contents")}
                          onMouseLeave={() => setHoveredEditField(null)}
                        >
                          <StepperControl
                            compact
                            icon="format_size"
                            title="내용 글자크기 (1~4번)"
                            value={pContentSize}
                            onDecrease={() =>
                              updateProductInList(safeManagedIndex, { content_font_size: Math.max(16, pContentSize - 2) })
                            }
                            onIncrease={() =>
                              updateProductInList(safeManagedIndex, { content_font_size: Math.min(48, pContentSize + 2) })
                            }
                          />
                        </div>
                        <div
                          onMouseEnter={() => setHoveredEditField("contents")}
                          onMouseLeave={() => setHoveredEditField(null)}
                        >
                          <StepperControl
                            compact
                            icon="height"
                            title="내용 글씨높이 (1~4번)"
                            value={pContentHeight}
                            unit="%"
                            onDecrease={() =>
                              updateProductInList(safeManagedIndex, { content_height_scale: Math.max(70, pContentHeight - 5) })
                            }
                            onIncrease={() =>
                              updateProductInList(safeManagedIndex, { content_height_scale: Math.min(150, pContentHeight + 5) })
                            }
                          />
                        </div>
                        <div
                          onMouseEnter={() => setHoveredEditField("contents")}
                          onMouseLeave={() => setHoveredEditField(null)}
                        >
                          <WeightSelector
                            compact
                            icon="format_bold"
                            title="내용 굵기"
                            value={pContentWeight}
                            onChange={(w) => updateProductInList(safeManagedIndex, { content_font_weight: w })}
                          />
                        </div>
                        <div
                          onMouseEnter={() => setHoveredEditField("item")}
                          onMouseLeave={() => setHoveredEditField(null)}
                        >
                          <StepperControl
                            compact
                            icon="format_line_spacing"
                            title="제품명 3줄 간격"
                            value={pGap}
                            onDecrease={() =>
                              updateProductInList(safeManagedIndex, { item_line_gap: Math.max(4, pGap - 3) })
                            }
                            onIncrease={() =>
                              updateProductInList(safeManagedIndex, { item_line_gap: Math.min(40, pGap + 3) })
                            }
                          />
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* [우측 실시간 1:1 미리보기] */}
                <div
                  style={{
                    flex: "0 0 auto",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    margin: "0 auto",
                  }}
                >
                  <div
                    style={{
                      width: `${PREVIEW_SIZE}px`,
                      marginBottom: "10px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: 700,
                        color: "var(--neutral-800)",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <JtIcon name="straighten" size={18} color="var(--gray-600)" />
                      <span>실시간 라벨 미리보기 (1:1 규격)</span>
                    </span>

                    {isHoveringOtherProduct && previewProduct && (
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: 700,
                          color: "var(--color-accent-text)",
                          backgroundColor: "var(--color-accent-bg)",
                          border: "1px solid var(--color-accent-border)",
                          padding: "2px 8px",
                          borderRadius: "var(--r-sm)",
                        }}
                      >
                        미리보기: {previewProduct.name}
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      width: `${PREVIEW_SIZE}px`,
                      height: `${PREVIEW_SIZE}px`,
                      backgroundColor: "#ffffff",
                      padding: "10px",
                      borderRadius: "var(--r-sm)",
                      border: isHoveringOtherProduct ? "1.5px solid var(--color-accent)" : "1px solid var(--gray-200)",
                      boxShadow: "var(--shadow-2)",
                      position: "relative",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      boxSizing: "border-box",
                      transition: "border-color 160ms ease",
                    }}
                  >
                    {renderLabelContent(true, {
                      item: previewProduct.item,
                      unit: previewProduct.unit,
                      qty: previewProduct.qty,
                      gw: previewProduct.gw,
                      labelFontSize: previewProduct.label_font_size ?? DEFAULT_LABEL_FONT_SIZE,
                      contentFontSize: previewProduct.content_font_size ?? DEFAULT_CONTENT_FONT_SIZE,
                      itemLineGap: previewProduct.item_line_gap ?? DEFAULT_ITEM_LINE_GAP,
                      labelFontWeight: previewProduct.label_font_weight ?? DEFAULT_LABEL_FONT_WEIGHT,
                      contentFontWeight: previewProduct.content_font_weight ?? DEFAULT_CONTENT_FONT_WEIGHT,
                      labelHeightScale: previewProduct.label_height_scale ?? DEFAULT_LABEL_HEIGHT_SCALE,
                      contentHeightScale: previewProduct.content_height_scale ?? DEFAULT_CONTENT_HEIGHT_SCALE,
                      highlightField: isHoveringOtherProduct ? null : hoveredEditField,
                    })}
                  </div>

                  <div
                    className="jt-num"
                    style={{
                      width: `${PREVIEW_SIZE}px`,
                      marginTop: "8px",
                      fontSize: "12px",
                      color: "var(--gray-500)",
                      display: "flex",
                      justifyContent: "space-between",
                    }}
                  >
                    <span>
                      항목 {previewProduct.label_font_size ?? DEFAULT_LABEL_FONT_SIZE}px(
                      {previewProduct.label_font_weight ?? DEFAULT_LABEL_FONT_WEIGHT}) / 내용{" "}
                      {previewProduct.content_font_size ?? DEFAULT_CONTENT_FONT_SIZE}px(
                      {previewProduct.content_font_weight ?? DEFAULT_CONTENT_FONT_WEIGHT})
                    </span>
                    <span>수정 후 반드시 [변경사항 저장] 클릭</span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>
      )}

      {/* ── [인쇄 미리보기 전용 모달] ── */}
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
                    handlePrint();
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

      {/* ── [새 제품 등록 모달] ── */}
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
                  현재 설정한 글자 크기·굵기({labelFontSize}px/{contentFontSize}px)도 함께 저장됩니다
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

            <form onSubmit={handleCreateProduct} style={{ padding: "24px" }}>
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

      {/* ── 제니트리 Toast 알림 (저장 완료 등 짧은 피드백) ── */}
      {toastMessage && (
        <div
          className="no-print"
          style={{
            position: "fixed",
            bottom: "24px",
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "var(--color-primary)",
            color: "#FFFFFF",
            padding: "10px 18px",
            borderRadius: "var(--r-md)",
            boxShadow: "var(--shadow-3)",
            fontSize: "13px",
            fontWeight: 600,
            zIndex: 11000,
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <JtIcon name="check_circle" size={18} fill color="#14A870" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
