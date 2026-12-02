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
const DEFAULT_PRINT_SCALE = 65; // 인쇄 시 전체 출력 배율 (%, 기본 65% ≈ 80mm)
const DEFAULT_LABEL_WIDTH_RATIO = 100; // 라벨 가로 폭 비율 (%, 기본 100% = 460px)
const DEFAULT_LABEL_HEIGHT_RATIO = 100; // 라벨 세로 높이 비율 (%, 기본 100% = 460px)
const DEFAULT_COL_LABEL_WIDTH_RATIO = 23.4; // 표 좌측 항목명 칸 너비 비율 (%, 기본 23.4%)
const DEFAULT_ROW_ITEM_HEIGHT_RATIO = 45.5; // 표 1행(ITEM) 칸 높이 비중 (기본 45.5%)
const DEFAULT_ROW_UNIT_HEIGHT_RATIO = 19.2; // 표 2행(UNIT) 칸 높이 비중 (기본 19.2%)
const DEFAULT_ROW_QTY_HEIGHT_RATIO = 17.8;  // 표 3행(Q'TY) 칸 높이 비중 (기본 17.8%)
const DEFAULT_ROW_GW_HEIGHT_RATIO = 17.5;   // 표 4행(G/W) 칸 높이 비중 (기본 17.5%)

// 글자 굵기 선택 옵션 (4단계)
const FONT_WEIGHT_OPTIONS = [
  { value: 400, label: "보통" },
  { value: 500, label: "중간" },
  { value: 700, label: "굵게" },
  { value: 900, label: "매우굵게" },
] as const;

// 로컬 보조 서식 저장소 키 (DB 컬럼 추가 전/오프라인 환경에서도 제품별 서식 보존)
const LOCAL_STYLE_STORAGE_KEY = "jt_label_product_styles_v1";

// 내용 크기·높이·굵기 조절 대상 키 ("all": 전체 통일, "item"~"gw": 1~4번 개별 선택)
type ContentTargetKey = "all" | "item" | "unit" | "qty" | "gw";

const CONTENT_TARGET_OPTIONS: { key: ContentTargetKey; label: string }[] = [
  { key: "all", label: "전체 (1~4)" },
  { key: "item", label: "1. ITEM" },
  { key: "unit", label: "2. UNIT" },
  { key: "qty", label: "3. Q'TY" },
  { key: "gw", label: "4. G/W" },
];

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
  item_font_size?: number;
  unit_font_size?: number;
  qty_font_size?: number;
  gw_font_size?: number;
  item_height_scale?: number;
  unit_height_scale?: number;
  qty_height_scale?: number;
  gw_height_scale?: number;
  item_font_weight?: number;
  unit_font_weight?: number;
  qty_font_weight?: number;
  gw_font_weight?: number;
  print_scale?: number;
  label_width_ratio?: number;
  label_height_ratio?: number;
  col_label_width_ratio?: number;
  row_item_height_ratio?: number;
  row_unit_height_ratio?: number;
  row_qty_height_ratio?: number;
  row_gw_height_ratio?: number;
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
  item_font_size: number;
  unit_font_size: number;
  qty_font_size: number;
  gw_font_size: number;
  item_height_scale: number;
  unit_height_scale: number;
  qty_height_scale: number;
  gw_height_scale: number;
  item_font_weight: number;
  unit_font_weight: number;
  qty_font_weight: number;
  gw_font_weight: number;
  print_scale: number;
  label_width_ratio: number;
  label_height_ratio: number;
  col_label_width_ratio: number;
  row_item_height_ratio: number;
  row_unit_height_ratio: number;
  row_qty_height_ratio: number;
  row_gw_height_ratio: number;
}

// 기본 표준 서식 생성 헬퍼
function createDefaultStyle(): ProductStyle {
  return {
    label_font_size: DEFAULT_LABEL_FONT_SIZE,
    content_font_size: DEFAULT_CONTENT_FONT_SIZE,
    item_line_gap: DEFAULT_ITEM_LINE_GAP,
    label_font_weight: DEFAULT_LABEL_FONT_WEIGHT,
    content_font_weight: DEFAULT_CONTENT_FONT_WEIGHT,
    label_height_scale: DEFAULT_LABEL_HEIGHT_SCALE,
    content_height_scale: DEFAULT_CONTENT_HEIGHT_SCALE,
    item_font_size: DEFAULT_CONTENT_FONT_SIZE,
    unit_font_size: DEFAULT_CONTENT_FONT_SIZE,
    qty_font_size: DEFAULT_CONTENT_FONT_SIZE,
    gw_font_size: DEFAULT_CONTENT_FONT_SIZE,
    item_height_scale: DEFAULT_CONTENT_HEIGHT_SCALE,
    unit_height_scale: DEFAULT_CONTENT_HEIGHT_SCALE,
    qty_height_scale: DEFAULT_CONTENT_HEIGHT_SCALE,
    gw_height_scale: DEFAULT_CONTENT_HEIGHT_SCALE,
    item_font_weight: DEFAULT_CONTENT_FONT_WEIGHT,
    unit_font_weight: DEFAULT_CONTENT_FONT_WEIGHT,
    qty_font_weight: DEFAULT_CONTENT_FONT_WEIGHT,
    gw_font_weight: DEFAULT_CONTENT_FONT_WEIGHT,
    print_scale: DEFAULT_PRINT_SCALE,
    label_width_ratio: DEFAULT_LABEL_WIDTH_RATIO,
    label_height_ratio: DEFAULT_LABEL_HEIGHT_RATIO,
    col_label_width_ratio: DEFAULT_COL_LABEL_WIDTH_RATIO,
    row_item_height_ratio: DEFAULT_ROW_ITEM_HEIGHT_RATIO,
    row_unit_height_ratio: DEFAULT_ROW_UNIT_HEIGHT_RATIO,
    row_qty_height_ratio: DEFAULT_ROW_QTY_HEIGHT_RATIO,
    row_gw_height_ratio: DEFAULT_ROW_GW_HEIGHT_RATIO,
  };
}

// Supabase DB 연결 전 또는 오프라인 상태일 때 사용할 기본 제품 목록
const DEFAULT_PRESETS: ProductItem[] = [
  {
    name: "기본라벨 (P-CELL 솔루션)",
    item: "P-CELL SOLUTI\nON ESSENCE_\nDJ",
    unit: "3mlx5ea/BOX",
    qty: "60 BOX",
    gw: "8.5KG",
    ...createDefaultStyle(),
  },
  {
    name: "HAYYAN 솔루션",
    item: "HAYYAN SOLU\nTION ESSENCE",
    unit: "3mlx5ea/BOX",
    qty: "60 BOX",
    gw: "8.5KG",
    ...createDefaultStyle(),
  },
  {
    name: "더레드 (THE RED)",
    item: "THE RED",
    unit: "10ml*5ea/BOX",
    qty: "50 BOX",
    gw: "7.8KG",
    ...createDefaultStyle(),
  },
  {
    name: "레몬보틀 (LEMONBOTTLE)",
    item: "LEMONBOTTLE\nAMPOULE",
    unit: "10ml*5ea/BOX",
    qty: "60 BOX",
    gw: "8.2KG",
    ...createDefaultStyle(),
  },
  {
    name: "벨라딕트 브이앤에스",
    item: "BELLADDICT\nVNS",
    unit: "10ml*5ea/BOX",
    qty: "60 BOX",
    gw: "8.5KG",
    ...createDefaultStyle(),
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
  const baseSize = product.content_font_size ?? localStyle?.content_font_size ?? DEFAULT_CONTENT_FONT_SIZE;
  const baseHeight = product.content_height_scale ?? localStyle?.content_height_scale ?? DEFAULT_CONTENT_HEIGHT_SCALE;
  const baseWeight = product.content_font_weight ?? localStyle?.content_font_weight ?? DEFAULT_CONTENT_FONT_WEIGHT;

  return {
    label_font_size: product.label_font_size ?? localStyle?.label_font_size ?? DEFAULT_LABEL_FONT_SIZE,
    content_font_size: baseSize,
    item_line_gap: product.item_line_gap ?? localStyle?.item_line_gap ?? DEFAULT_ITEM_LINE_GAP,
    label_font_weight: product.label_font_weight ?? localStyle?.label_font_weight ?? DEFAULT_LABEL_FONT_WEIGHT,
    content_font_weight: baseWeight,
    label_height_scale: product.label_height_scale ?? localStyle?.label_height_scale ?? DEFAULT_LABEL_HEIGHT_SCALE,
    content_height_scale: baseHeight,
    item_font_size: product.item_font_size ?? localStyle?.item_font_size ?? baseSize,
    unit_font_size: product.unit_font_size ?? localStyle?.unit_font_size ?? baseSize,
    qty_font_size: product.qty_font_size ?? localStyle?.qty_font_size ?? baseSize,
    gw_font_size: product.gw_font_size ?? localStyle?.gw_font_size ?? baseSize,
    item_height_scale: product.item_height_scale ?? localStyle?.item_height_scale ?? baseHeight,
    unit_height_scale: product.unit_height_scale ?? localStyle?.unit_height_scale ?? baseHeight,
    qty_height_scale: product.qty_height_scale ?? localStyle?.qty_height_scale ?? baseHeight,
    gw_height_scale: product.gw_height_scale ?? localStyle?.gw_height_scale ?? baseHeight,
    item_font_weight: product.item_font_weight ?? localStyle?.item_font_weight ?? baseWeight,
    unit_font_weight: product.unit_font_weight ?? localStyle?.unit_font_weight ?? baseWeight,
    qty_font_weight: product.qty_font_weight ?? localStyle?.qty_font_weight ?? baseWeight,
    gw_font_weight: product.gw_font_weight ?? localStyle?.gw_font_weight ?? baseWeight,
    print_scale: product.print_scale ?? localStyle?.print_scale ?? DEFAULT_PRINT_SCALE,
    label_width_ratio: product.label_width_ratio ?? localStyle?.label_width_ratio ?? DEFAULT_LABEL_WIDTH_RATIO,
    label_height_ratio: product.label_height_ratio ?? localStyle?.label_height_ratio ?? DEFAULT_LABEL_HEIGHT_RATIO,
    col_label_width_ratio:
      Number(product.col_label_width_ratio ?? localStyle?.col_label_width_ratio ?? DEFAULT_COL_LABEL_WIDTH_RATIO) ||
      DEFAULT_COL_LABEL_WIDTH_RATIO,
    row_item_height_ratio:
      Number(product.row_item_height_ratio ?? localStyle?.row_item_height_ratio ?? DEFAULT_ROW_ITEM_HEIGHT_RATIO) ||
      DEFAULT_ROW_ITEM_HEIGHT_RATIO,
    row_unit_height_ratio:
      Number(product.row_unit_height_ratio ?? localStyle?.row_unit_height_ratio ?? DEFAULT_ROW_UNIT_HEIGHT_RATIO) ||
      DEFAULT_ROW_UNIT_HEIGHT_RATIO,
    row_qty_height_ratio:
      Number(product.row_qty_height_ratio ?? localStyle?.row_qty_height_ratio ?? DEFAULT_ROW_QTY_HEIGHT_RATIO) ||
      DEFAULT_ROW_QTY_HEIGHT_RATIO,
    row_gw_height_ratio:
      Number(product.row_gw_height_ratio ?? localStyle?.row_gw_height_ratio ?? DEFAULT_ROW_GW_HEIGHT_RATIO) ||
      DEFAULT_ROW_GW_HEIGHT_RATIO,
  };
}

// 라벨 표 내부의 열(좌우) 너비와 행(1~4번) 높이 비율을 합계 100% 기준으로 계산하는 헬퍼
function computeTableCellRatios(style: ProductStyle) {
  const colLabelWidth = Math.min(40, Math.max(14, Number(style.col_label_width_ratio) || DEFAULT_COL_LABEL_WIDTH_RATIO));
  const colContentWidth = Number((100 - colLabelWidth).toFixed(1));

  const wItem = Math.max(5, Number(style.row_item_height_ratio) || DEFAULT_ROW_ITEM_HEIGHT_RATIO);
  const wUnit = Math.max(5, Number(style.row_unit_height_ratio) || DEFAULT_ROW_UNIT_HEIGHT_RATIO);
  const wQty = Math.max(5, Number(style.row_qty_height_ratio) || DEFAULT_ROW_QTY_HEIGHT_RATIO);
  const wGw = Math.max(5, Number(style.row_gw_height_ratio) || DEFAULT_ROW_GW_HEIGHT_RATIO);
  const totalWeight = wItem + wUnit + wQty + wGw;

  return {
    colLabelWidth,
    colContentWidth,
    itemRatio: wItem / totalWeight,
    unitRatio: wUnit / totalWeight,
    qtyRatio: wQty / totalWeight,
    gwRatio: wGw / totalWeight,
    itemPct: Math.round((wItem / totalWeight) * 100),
    unitPct: Math.round((wUnit / totalWeight) * 100),
    qtyPct: Math.round((wQty / totalWeight) * 100),
    gwPct: Math.round((wGw / totalWeight) * 100),
  };
}

// 라벨 기준 크기(460px)에 가로·세로 비율과 인쇄 배율을 곱해 실측 px 및 예상 mm를 계산하는 헬퍼
function computeLabelMetrics(style: ProductStyle, basePreviewSize = 460) {
  const widthRatio = style.label_width_ratio ?? DEFAULT_LABEL_WIDTH_RATIO;
  const heightRatio = style.label_height_ratio ?? DEFAULT_LABEL_HEIGHT_RATIO;
  const printScale = style.print_scale ?? DEFAULT_PRINT_SCALE;

  const cardWidth = Math.round(basePreviewSize * (widthRatio / 100));
  const cardHeight = Math.round(basePreviewSize * (heightRatio / 100));
  const printZoom = Number((printScale / 100).toFixed(2));
  // 기본 100%(460px) × 65% 인쇄 시 약 80mm 기준 비례 계산
  const approxWidthMm = Math.round(80 * (widthRatio / 100) * (printScale / DEFAULT_PRINT_SCALE));
  const approxHeightMm = Math.round(80 * (heightRatio / 100) * (printScale / DEFAULT_PRINT_SCALE));

  return {
    cardWidth,
    cardHeight,
    printZoom,
    printScale,
    widthRatio,
    heightRatio,
    approxWidthMm,
    approxHeightMm,
  };
}

// Supabase 업데이트 시 아직 실행되지 않은 마이그레이션 컬럼이 있어도 안전하게 저장하는 계층형 헬퍼
async function updateProductInSupabaseSafe(
  productId: string,
  basePayload: Record<string, unknown>,
  style: ProductStyle
) {
  const fullPayload = { ...basePayload, ...style, updated_at: new Date().toISOString() };
  let res = await supabase.from("label_product").update(fullPayload).eq("id", productId);

  if (res.error && res.error.message.toLowerCase().includes("column")) {
    // 007(표 칸 비율) 미적용 시 006(인쇄 배율/비율)까지 저장 시도
    const tier006 = {
      ...basePayload,
      label_font_size: style.label_font_size,
      content_font_size: style.content_font_size,
      item_line_gap: style.item_line_gap,
      label_font_weight: style.label_font_weight,
      content_font_weight: style.content_font_weight,
      label_height_scale: style.label_height_scale,
      content_height_scale: style.content_height_scale,
      item_font_size: style.item_font_size,
      unit_font_size: style.unit_font_size,
      qty_font_size: style.qty_font_size,
      gw_font_size: style.gw_font_size,
      item_height_scale: style.item_height_scale,
      unit_height_scale: style.unit_height_scale,
      qty_height_scale: style.qty_height_scale,
      gw_height_scale: style.gw_height_scale,
      item_font_weight: style.item_font_weight,
      unit_font_weight: style.unit_font_weight,
      qty_font_weight: style.qty_font_weight,
      gw_font_weight: style.gw_font_weight,
      print_scale: style.print_scale,
      label_width_ratio: style.label_width_ratio,
      label_height_ratio: style.label_height_ratio,
      updated_at: new Date().toISOString(),
    };
    res = await supabase.from("label_product").update(tier006).eq("id", productId);
  }

  if (res.error && res.error.message.toLowerCase().includes("column")) {
    // 006(인쇄 배율/비율) 미적용 시 005(개별 굵기)까지 저장 시도
    const tier005 = {
      ...basePayload,
      label_font_size: style.label_font_size,
      content_font_size: style.content_font_size,
      item_line_gap: style.item_line_gap,
      label_font_weight: style.label_font_weight,
      content_font_weight: style.content_font_weight,
      label_height_scale: style.label_height_scale,
      content_height_scale: style.content_height_scale,
      item_font_size: style.item_font_size,
      unit_font_size: style.unit_font_size,
      qty_font_size: style.qty_font_size,
      gw_font_size: style.gw_font_size,
      item_height_scale: style.item_height_scale,
      unit_height_scale: style.unit_height_scale,
      qty_height_scale: style.qty_height_scale,
      gw_height_scale: style.gw_height_scale,
      item_font_weight: style.item_font_weight,
      unit_font_weight: style.unit_font_weight,
      qty_font_weight: style.qty_font_weight,
      gw_font_weight: style.gw_font_weight,
      updated_at: new Date().toISOString(),
    };
    res = await supabase.from("label_product").update(tier005).eq("id", productId);
  }

  if (res.error && res.error.message.toLowerCase().includes("column")) {
    // 005(개별 굵기) 미적용 시 004(개별 크기/높이)까지 저장 시도
    const tier004 = {
      ...basePayload,
      label_font_size: style.label_font_size,
      content_font_size: style.content_font_size,
      item_line_gap: style.item_line_gap,
      label_font_weight: style.label_font_weight,
      content_font_weight: style.content_font_weight,
      label_height_scale: style.label_height_scale,
      content_height_scale: style.content_height_scale,
      item_font_size: style.item_font_size,
      unit_font_size: style.unit_font_size,
      qty_font_size: style.qty_font_size,
      gw_font_size: style.gw_font_size,
      item_height_scale: style.item_height_scale,
      unit_height_scale: style.unit_height_scale,
      qty_height_scale: style.qty_height_scale,
      gw_height_scale: style.gw_height_scale,
      updated_at: new Date().toISOString(),
    };
    res = await supabase.from("label_product").update(tier004).eq("id", productId);
  }

  if (res.error && res.error.message.toLowerCase().includes("column")) {
    // 004 미적용 시 003 수준까지 저장 시도
    const tier003 = {
      ...basePayload,
      label_font_size: style.label_font_size,
      content_font_size: style.content_font_size,
      item_line_gap: style.item_line_gap,
      label_font_weight: style.label_font_weight,
      content_font_weight: style.content_font_weight,
      label_height_scale: style.label_height_scale,
      content_height_scale: style.content_height_scale,
      updated_at: new Date().toISOString(),
    };
    res = await supabase.from("label_product").update(tier003).eq("id", productId);
  }

  if (res.error && res.error.message.toLowerCase().includes("column") && Object.keys(basePayload).length > 0) {
    res = await supabase
      .from("label_product")
      .update({ ...basePayload, updated_at: new Date().toISOString() })
      .eq("id", productId);
  }
  return res;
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

// 수치 증감 스텝퍼 공통 컴포넌트
function StepperControl({
  icon,
  title,
  value,
  unit = "px",
  onDecrease,
  onIncrease,
}: {
  icon: string;
  title: string;
  value: number;
  unit?: string;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <div
      style={{
        padding: "10px 12px",
        backgroundColor: "var(--gray-50)",
        border: "1px solid var(--gray-200)",
        borderRadius: "var(--r-md)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "10px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <JtIcon name={icon} size={18} color="var(--gray-600)" />
        <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--neutral-900)" }}>{title}</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
        <button
          type="button"
          onClick={onDecrease}
          className="jt-btn jt-btn-default"
          style={{
            width: "28px",
            height: "28px",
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
          <JtIcon name="remove" size={15} />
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
          className="jt-btn jt-btn-default"
          style={{
            width: "28px",
            height: "28px",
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
          <JtIcon name="add" size={15} />
        </button>
      </div>
    </div>
  );
}

// 글자 굵기 4단계 선택 컴포넌트
function WeightSelector({
  icon,
  title,
  value,
  onChange,
}: {
  icon: string;
  title: string;
  value: number;
  onChange: (weight: number) => void;
}) {
  return (
    <div
      style={{
        padding: "10px 12px",
        backgroundColor: "var(--gray-50)",
        border: "1px solid var(--gray-200)",
        borderRadius: "var(--r-md)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "8px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <JtIcon name={icon} size={18} color="var(--gray-600)" />
        <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--neutral-900)" }}>{title}</span>
      </div>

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

// 내용(1~4번) 전체 일괄 또는 개별(1~4번 중 1개) 글자크기·글씨높이·글자굵기 조절 공용 컴포넌트
function ContentStyleControl({
  target,
  onChangeTarget,
  styleValues,
  onChangeStyle,
  onHoverTarget,
}: {
  target: ContentTargetKey;
  onChangeTarget: (t: ContentTargetKey) => void;
  styleValues: ProductStyle;
  onChangeStyle: (patch: Partial<ProductStyle>) => void;
  onHoverTarget?: (field: "contents" | "item" | "unit" | "qty" | "gw" | null) => void;
}) {
  const sizeByKey: Record<"item" | "unit" | "qty" | "gw", number> = {
    item: styleValues.item_font_size,
    unit: styleValues.unit_font_size,
    qty: styleValues.qty_font_size,
    gw: styleValues.gw_font_size,
  };
  const heightByKey: Record<"item" | "unit" | "qty" | "gw", number> = {
    item: styleValues.item_height_scale,
    unit: styleValues.unit_height_scale,
    qty: styleValues.qty_height_scale,
    gw: styleValues.gw_height_scale,
  };
  const weightByKey: Record<"item" | "unit" | "qty" | "gw", number> = {
    item: styleValues.item_font_weight,
    unit: styleValues.unit_font_weight,
    qty: styleValues.qty_font_weight,
    gw: styleValues.gw_font_weight,
  };

  const activeSize = target === "all" ? styleValues.content_font_size : sizeByKey[target];
  const activeHeight = target === "all" ? styleValues.content_height_scale : heightByKey[target];
  const activeWeight = target === "all" ? styleValues.content_font_weight : weightByKey[target];

  const handleStepSize = (delta: number) => {
    const next = Math.max(16, Math.min(48, activeSize + delta));
    if (target === "all") {
      onChangeStyle({
        content_font_size: next,
        item_font_size: next,
        unit_font_size: next,
        qty_font_size: next,
        gw_font_size: next,
      });
    } else {
      onChangeStyle({ [`${target}_font_size`]: next } as Partial<ProductStyle>);
    }
  };

  const handleStepHeight = (delta: number) => {
    const next = Math.max(70, Math.min(150, activeHeight + delta));
    if (target === "all") {
      onChangeStyle({
        content_height_scale: next,
        item_height_scale: next,
        unit_height_scale: next,
        qty_height_scale: next,
        gw_height_scale: next,
      });
    } else {
      onChangeStyle({ [`${target}_height_scale`]: next } as Partial<ProductStyle>);
    }
  };

  const handleChangeWeight = (nextWeight: number) => {
    if (target === "all") {
      onChangeStyle({
        content_font_weight: nextWeight,
        item_font_weight: nextWeight,
        unit_font_weight: nextWeight,
        qty_font_weight: nextWeight,
        gw_font_weight: nextWeight,
      });
    } else {
      onChangeStyle({ [`${target}_font_weight`]: nextWeight } as Partial<ProductStyle>);
    }
  };

  const targetTitle =
    target === "all"
      ? "전체 (1~4번)"
      : CONTENT_TARGET_OPTIONS.find((o) => o.key === target)?.label || "";

  return (
    <div
      style={{
        padding: "12px",
        backgroundColor: "var(--gray-50)",
        border: "1px solid var(--gray-200)",
        borderRadius: "var(--r-md)",
        display: "flex",
        flexDirection: "column",
        gap: "10px",
      }}
      onMouseLeave={() => onHoverTarget?.(null)}
    >
      {/* 상단: 조절 대상 선택 (전체 vs 1~4번 개별 선택) */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "8px",
            gap: "8px",
            flexWrap: "wrap",
          }}
        >
          <span
            style={{
              fontSize: "13px",
              fontWeight: 700,
              color: "var(--neutral-900)",
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <JtIcon name="format_size" size={18} color="var(--gray-600)" />
            <span>내용 크기·높이·굵기 조절 대상</span>
          </span>
          <span style={{ fontSize: "11px", fontWeight: 700, color: "var(--color-accent)" }}>
            {targetTitle} 적용 중
          </span>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
            backgroundColor: "var(--neutral-100)",
            padding: "3px",
            borderRadius: "var(--r-md)",
            gap: "3px",
          }}
        >
          {CONTENT_TARGET_OPTIONS.map((opt) => {
            const isActive = target === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onChangeTarget(opt.key)}
                onMouseEnter={() => onHoverTarget?.(opt.key === "all" ? "contents" : opt.key)}
                className="jt-btn"
                style={{
                  height: "30px",
                  padding: "0 4px",
                  borderRadius: "6px",
                  border: "none",
                  fontSize: "11px",
                  fontWeight: isActive ? 700 : 600,
                  backgroundColor: isActive ? "var(--color-accent)" : "transparent",
                  color: isActive ? "#FFFFFF" : "var(--gray-700)",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 중단: 선택된 대상의 크기 / 높이 / 굵기 조절기 */}
      <div
        style={{ display: "flex", flexDirection: "column", gap: "8px" }}
        onMouseEnter={() => onHoverTarget?.(target === "all" ? "contents" : target)}
      >
        {/* 글자 크기 스텝퍼 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "var(--neutral-0)",
            border: "1px solid var(--gray-200)",
            borderRadius: "6px",
            padding: "8px 10px",
          }}
        >
          <div>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--neutral-900)" }}>
              글자 크기 ({targetTitle})
            </div>
            <div style={{ fontSize: "11px", color: "var(--gray-500)" }}>
              {target === "all" ? "1·2·3·4번을 한꺼번에 같은 크기로 맞춤" : "선택한 항목만 단독 크기 조정"}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <button
              type="button"
              onClick={() => handleStepSize(-2)}
              className="jt-btn jt-btn-default"
              style={{
                width: "28px",
                height: "28px",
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
              <JtIcon name="remove" size={15} />
            </button>
            <span className="jt-num" style={{ fontSize: "13px", fontWeight: 700, minWidth: "44px", textAlign: "center" }}>
              {activeSize}px
            </span>
            <button
              type="button"
              onClick={() => handleStepSize(2)}
              className="jt-btn jt-btn-default"
              style={{
                width: "28px",
                height: "28px",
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
              <JtIcon name="add" size={15} />
            </button>
          </div>
        </div>

        {/* 글씨 높이 스텝퍼 */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            backgroundColor: "var(--neutral-0)",
            border: "1px solid var(--gray-200)",
            borderRadius: "6px",
            padding: "8px 10px",
          }}
        >
          <div>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--neutral-900)" }}>
              글씨 높이 ({targetTitle})
            </div>
            <div style={{ fontSize: "11px", color: "var(--gray-500)" }}>
              {target === "all" ? "1·2·3·4번 세로 높이를 한꺼번에 맞춤" : "선택한 항목만 세로 높이 조정"}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <button
              type="button"
              onClick={() => handleStepHeight(-5)}
              className="jt-btn jt-btn-default"
              style={{
                width: "28px",
                height: "28px",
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
              <JtIcon name="remove" size={15} />
            </button>
            <span className="jt-num" style={{ fontSize: "13px", fontWeight: 700, minWidth: "44px", textAlign: "center" }}>
              {activeHeight}%
            </span>
            <button
              type="button"
              onClick={() => handleStepHeight(5)}
              className="jt-btn jt-btn-default"
              style={{
                width: "28px",
                height: "28px",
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
              <JtIcon name="add" size={15} />
            </button>
          </div>
        </div>

        {/* 내용 글자 굵기 선택기 (전체 또는 개별 선택) */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "8px",
            backgroundColor: "var(--neutral-0)",
            border: "1px solid var(--gray-200)",
            borderRadius: "6px",
            padding: "8px 10px",
          }}
        >
          <div>
            <div style={{ fontSize: "12px", fontWeight: 700, color: "var(--neutral-900)" }}>
              글자 굵기 ({targetTitle})
            </div>
            <div style={{ fontSize: "11px", color: "var(--gray-500)" }}>
              {target === "all" ? "1·2·3·4번 굵기를 한꺼번에 통일" : "선택한 항목만 단독 굵기 조정"}
            </div>
          </div>

          <div
            style={{
              display: "inline-flex",
              backgroundColor: "var(--neutral-100)",
              padding: "3px",
              borderRadius: "6px",
              gap: "2px",
            }}
          >
            {FONT_WEIGHT_OPTIONS.map((opt) => {
              const isActive = activeWeight === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleChangeWeight(opt.value)}
                  className="jt-btn"
                  style={{
                    height: "26px",
                    padding: "0 8px",
                    borderRadius: "5px",
                    border: "none",
                    fontSize: "11px",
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
      </div>

      {/* 하단: 1~4번 현재 수치 요약 칩 (크기·높이·굵기 한눈에 확인 및 클릭 시 즉시 선택) */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "4px" }}>
        {(["item", "unit", "qty", "gw"] as const).map((key, idx) => {
          const isSelected = target === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChangeTarget(key)}
              onMouseEnter={() => onHoverTarget?.(key)}
              className="jt-num"
              style={{
                padding: "5px 2px",
                fontSize: "10.5px",
                fontWeight: isSelected ? 700 : 500,
                borderRadius: "4px",
                border: isSelected ? "1px solid var(--color-accent)" : "1px solid var(--gray-200)",
                backgroundColor: isSelected ? "var(--color-accent-bg)" : "var(--neutral-0)",
                color: isSelected ? "var(--color-accent-text)" : "var(--gray-600)",
                cursor: "pointer",
                textAlign: "center",
                lineHeight: 1.3,
              }}
            >
              <div>{idx + 1}번 {sizeByKey[key]}px</div>
              <div>{heightByKey[key]}% · w{weightByKey[key]}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function SquareLabelMakerPage() {
  // 좌측 라벨 항목명 (ITEM, UNIT, Q'TY, G/W 텍스트 자체 수정 가능)
  const [itemLabel, setItemLabel] = useState("ITEM");
  const [unitLabel, setUnitLabel] = useState("UNIT");
  const [qtyLabel, setQtyLabel] = useState("Q'TY");
  const [gwLabel, setGwLabel] = useState("G/W");

  // 화면 미리보기 및 인쇄 기준 크기: 완벽한 1:1 정사각형 460px 고정 (절대 보존)
  const PREVIEW_SIZE = 460;

  // 인쇄 미리보기 전용 모달 상태
  const [showPrintPreviewModal, setShowPrintPreviewModal] = useState<boolean>(false);
  const [showGuideLines, setShowGuideLines] = useState<boolean>(true);

  // 제품 목록 및 통합 단일 편집 상태
  const [products, setProducts] = useState<ProductItem[]>(DEFAULT_PRESETS);
  const [productSearchQuery, setProductSearchQuery] = useState<string>("");
  const [managedProductIndex, setManagedProductIndex] = useState<number>(0);
  const [contentTarget, setContentTarget] = useState<ContentTargetKey>("all");
  const [hoveredProductIndex, setHoveredProductIndex] = useState<number | null>(null);
  const [hoveredEditField, setHoveredEditField] = useState<
    "labels" | "contents" | "item" | "unit" | "qty" | "gw" | null
  >(null);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(false);
  const [savingProductId, setSavingProductId] = useState<string | null>(null);

  // 새 제품 등록 모달 및 입력 폼 상태
  const [showAddProductModal, setShowAddProductModal] = useState<boolean>(false);
  const [newProductName, setNewProductName] = useState<string>("");
  const [newItemText, setNewItemText] = useState<string>("");
  const [newUnitText, setNewUnitText] = useState<string>("3mlx5ea/BOX");
  const [newQtyText, setNewQtyText] = useState<string>("60 BOX");
  const [newGwText, setNewGwText] = useState<string>("8.5KG");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // 제니트리 Toast 알림 상태 (3초 자동 소멸)
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Supabase 데이터베이스에서 제품 목록 불러오기 + 로컬 서식 병합
  const fetchProducts = async (selectIndex?: number) => {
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
        if (typeof selectIndex === "number" && mergedList[selectIndex]) {
          setManagedProductIndex(selectIndex);
        }
      }
    } catch (err) {
      console.error("데이터 조회 중 예외 발생:", err);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const safeManagedIndex = Math.min(managedProductIndex, Math.max(0, products.length - 1));
  const managedProduct = products[safeManagedIndex];
  const isHoveringOtherProduct =
    hoveredProductIndex !== null &&
    hoveredProductIndex !== safeManagedIndex &&
    Boolean(products[hoveredProductIndex]);
  const previewProduct =
    isHoveringOtherProduct && hoveredProductIndex !== null
      ? products[hoveredProductIndex]
      : managedProduct;

  const localMap = loadLocalStylesMap();
  const managedStyle = managedProduct ? resolveProductStyle(managedProduct, localMap) : createDefaultStyle();
  const managedMetrics = computeLabelMetrics(managedStyle, PREVIEW_SIZE);
  const managedCellRatios = computeTableCellRatios(managedStyle);
  const previewStyle = previewProduct ? resolveProductStyle(previewProduct, localMap) : managedStyle;
  const previewMetrics = computeLabelMetrics(previewStyle, PREVIEW_SIZE);

  // 검색어로 제품 목록 필터링 (원본 인덱스를 함께 보존해 선택/호버 시 인덱스 어긋남 방지)
  const trimmedSearch = productSearchQuery.trim().toLowerCase();
  const filteredProductEntries = products
    .map((product, originalIndex) => ({ product, originalIndex }))
    .filter(({ product }) => {
      if (!trimmedSearch) return true;
      return (
        product.name.toLowerCase().includes(trimmedSearch) ||
        product.item.toLowerCase().includes(trimmedSearch) ||
        product.unit.toLowerCase().includes(trimmedSearch)
      );
    });

  // 제품 목록 내 특정 제품 필드/서식 수정
  const updateProductInList = (index: number, patch: Partial<ProductItem>) => {
    setProducts((prev) => prev.map((p, idx) => (idx === index ? { ...p, ...patch } : p)));
  };

  // 현재 선택된 제품의 서식·비율만 기본값(26px/40px/24px/100%/배율 65%)으로 복원
  const handleResetToDefault = () => {
    setItemLabel("ITEM");
    setUnitLabel("UNIT");
    setQtyLabel("Q'TY");
    setGwLabel("G/W");
    if (managedProduct) {
      updateProductInList(safeManagedIndex, createDefaultStyle());
      showToast(`[${managedProduct.name}] 서식과 인쇄 비율을 기본값으로 되돌렸습니다 (저장 시 DB 반영).`);
    }
  };

  // 브라우저 인쇄 창 호출
  const handlePrint = () => {
    window.print();
  };

  // 선택한 제품의 텍스트(name, item, unit, qty, gw) + 서식(전체·개별 크기, 높이, 굵기, 간격) 일괄 저장
  const handleSaveProductAll = async (targetProduct: ProductItem, index: number) => {
    if (!targetProduct.name.trim()) {
      alert("제품 구분명을 입력해 주세요.");
      return;
    }
    if (!targetProduct.item.trim()) {
      alert("1. 제품명(ITEM)을 입력해 주세요.");
      return;
    }

    const styleToSave = resolveProductStyle(targetProduct, loadLocalStylesMap());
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

    saveLocalProductStyle(cleanedProduct, styleToSave);
    setProducts((prev) => prev.map((p, idx) => (idx === index ? cleanedProduct : p)));

    try {
      if (cleanedProduct.id && !cleanedProduct.id.startsWith("local-")) {
        const basePayload = {
          name: cleanedProduct.name,
          item: cleanedProduct.item,
          unit: cleanedProduct.unit,
          qty: cleanedProduct.qty,
          gw: cleanedProduct.gw,
        };

        const { error } = await updateProductInSupabaseSafe(cleanedProduct.id, basePayload, styleToSave);
        if (error) {
          console.warn("Supabase 제품 저장 오류:", error.message);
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
      const currentStyle = managedStyle;
      const baseProductData = {
        name: newProductName.trim(),
        item: newItemText.replace(/^\r?\n+|\r?\n+$/g, ""),
        unit: newUnitText.trim() ? newUnitText : "3mlx5ea/BOX",
        qty: newQtyText.trim() ? newQtyText : "60 BOX",
        gw: newGwText.trim() ? newGwText : "8.5KG",
      };

      let insertResult = await supabase
        .from("label_product")
        .insert([{ ...baseProductData, ...currentStyle }])
        .select();

      if (insertResult.error && insertResult.error.message.toLowerCase().includes("column")) {
        insertResult = await supabase
          .from("label_product")
          .insert([
            {
              ...baseProductData,
              label_font_size: currentStyle.label_font_size,
              content_font_size: currentStyle.content_font_size,
              item_line_gap: currentStyle.item_line_gap,
              label_font_weight: currentStyle.label_font_weight,
              content_font_weight: currentStyle.content_font_weight,
              label_height_scale: currentStyle.label_height_scale,
              content_height_scale: currentStyle.content_height_scale,
            },
          ])
          .select();
      }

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
        setManagedProductIndex(updatedList.length - 1);
        showToast(`새 제품 [${newProductName}] 등록 완료 (로컬 적용)`);
      } else if (data && data.length > 0) {
        const createdItem = data[0] as ProductItem;
        saveLocalProductStyle(createdItem, currentStyle);
        await fetchProducts(products.length);
        showToast(`새 제품 [${newProductName}] 이 데이터베이스에 저장되었습니다!`);
      }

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
      setManagedProductIndex(0);
      showToast(`[${product.name}] 제품이 삭제되었습니다.`);
    } catch (err) {
      console.error("제품 삭제 오류:", err);
      alert("제품 삭제 처리 중 오류가 발생했습니다.");
    }
  };

  // =========================================================================
  // [실물 서식 100% 일치 라벨 테이블 렌더링 함수]
  // - 1~4번 각각의 글자 크기, 글씨 높이, 글자 굵기 모두 반영
  // - 소문자 'l' 직선 일자 보장 (Roboto + Arial + Malgun Gothic)
  // - 460px × 460px 정사각형 규격 및 행 높이 100% 유지
  // =========================================================================
  const renderLabelContent = (
    productData: ProductItem,
    options?: {
      readOnly?: boolean;
      highlightField?: "labels" | "contents" | "item" | "unit" | "qty" | "gw" | null;
    }
  ) => {
    const isReadOnly = options?.readOnly ?? false;
    const activeHighlight = options?.highlightField ?? null;
    const style = resolveProductStyle(productData, localMap);

    // 편집 항목 위 호버 시 라벨 미리보기의 해당 칸 강조 헬퍼 (인쇄 시에는 CSS로 자동 무효화됨)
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

    const itemLines = productData.item.split("\n");
    const { cardHeight } = computeLabelMetrics(style, PREVIEW_SIZE);
    const cellRatios = computeTableCellRatios(style);

    const tableInnerH = cardHeight - 20;
    const rowH = {
      item: Math.round(tableInnerH * cellRatios.itemRatio), // 기본 200px (세로 비율·칸 비율에 맞춰 자동 조정)
      unit: Math.round(tableInnerH * cellRatios.unitRatio), // 기본 84px
      qty:  Math.round(tableInnerH * cellRatios.qtyRatio),  // 기본 78px
      gw:   Math.round(tableInnerH * cellRatios.gwRatio),   // 기본 77px
    };

    // 숫자(0~9)는 1 아래 바가 있는 IBM Plex Sans 사용, 영문(소문자 'l' 일자) 및 한글은 Roboto/Arial/Malgun Gothic 사용
    const labelFontFamily = "'IBM Plex Sans', 'Roboto', 'Arial', 'Malgun Gothic', 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif";

    const leftCellStyle: React.CSSProperties = {
      border: "1.5px solid #000000",
      textAlign: "center",
      verticalAlign: "middle",
      fontWeight: style.label_font_weight,
      fontSize: `${style.label_font_size}px`,
      color: "#000000",
      letterSpacing: "0.3px",
      padding: "4px 2px",
      overflow: "hidden",
      ...getHighlightStyle("labels"),
    };

    const leftInputStyle: React.CSSProperties = {
      width: "100%",
      textAlign: "center",
      fontWeight: style.label_font_weight,
      fontSize: `${style.label_font_size}px`,
      border: "none",
      outline: "none",
      background: "transparent",
      color: "#000000",
      fontFamily: "inherit",
      cursor: isReadOnly ? "default" : "text",
      transform: style.label_height_scale !== 100 ? `scaleY(${style.label_height_scale / 100})` : undefined,
      transformOrigin: "center center",
    };

    const makeRightInputStyle = (fontSize: number, heightScale: number, fontWeight: number): React.CSSProperties => ({
      width: "100%",
      border: "none",
      outline: "none",
      background: "transparent",
      fontWeight,
      fontSize: `${fontSize}px`,
      color: "#000000",
      fontFamily: "inherit",
      padding: 0,
      cursor: "default",
      transform: heightScale !== 100 ? `scaleY(${heightScale / 100})` : undefined,
      transformOrigin: "left center",
    });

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
          <col style={{ width: `${cellRatios.colLabelWidth}%` }} />
          <col style={{ width: `${cellRatios.colContentWidth}%` }} />
        </colgroup>

        <tbody>
          {/* 1행: ITEM (제품명) */}
          <tr style={{ height: `${rowH.item}px`, maxHeight: `${rowH.item}px` }}>
            <td style={leftCellStyle}>
              <input
                type="text"
                value={itemLabel}
                onChange={isReadOnly ? undefined : (e) => setItemLabel(e.target.value)}
                readOnly={isReadOnly}
                style={leftInputStyle}
              />
            </td>
            <td
              style={{
                border: "1.5px solid #000000",
                textAlign: "left",
                verticalAlign: "middle",
                padding: "8px 10px",
                fontWeight: style.item_font_weight,
                fontSize: `${style.item_font_size}px`,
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
                  gap: `${style.item_line_gap}px`,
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
                      transform: style.item_height_scale !== 100 ? `scaleY(${style.item_height_scale / 100})` : undefined,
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
                onChange={isReadOnly ? undefined : (e) => setUnitLabel(e.target.value)}
                readOnly={isReadOnly}
                style={leftInputStyle}
              />
            </td>
            <td
              style={{
                border: "1.5px solid #000000",
                textAlign: "left",
                verticalAlign: "middle",
                padding: "4px 10px",
                fontWeight: style.unit_font_weight,
                fontSize: `${style.unit_font_size}px`,
                color: "#000000",
                overflow: "hidden",
                ...getHighlightStyle("unit"),
              }}
            >
              <input
                type="text"
                value={productData.unit}
                readOnly
                style={makeRightInputStyle(style.unit_font_size, style.unit_height_scale, style.unit_font_weight)}
              />
            </td>
          </tr>

          {/* 3행: Q'TY (수량) */}
          <tr style={{ height: `${rowH.qty}px`, maxHeight: `${rowH.qty}px` }}>
            <td style={leftCellStyle}>
              <input
                type="text"
                value={qtyLabel}
                onChange={isReadOnly ? undefined : (e) => setQtyLabel(e.target.value)}
                readOnly={isReadOnly}
                style={leftInputStyle}
              />
            </td>
            <td
              style={{
                border: "1.5px solid #000000",
                textAlign: "left",
                verticalAlign: "middle",
                padding: "4px 10px",
                fontWeight: style.qty_font_weight,
                fontSize: `${style.qty_font_size}px`,
                color: "#000000",
                overflow: "hidden",
                ...getHighlightStyle("qty"),
              }}
            >
              <input
                type="text"
                value={productData.qty}
                readOnly
                style={makeRightInputStyle(style.qty_font_size, style.qty_height_scale, style.qty_font_weight)}
              />
            </td>
          </tr>

          {/* 4행: G/W (총중량) */}
          <tr style={{ height: `${rowH.gw}px`, maxHeight: `${rowH.gw}px` }}>
            <td style={leftCellStyle}>
              <input
                type="text"
                value={gwLabel}
                onChange={isReadOnly ? undefined : (e) => setGwLabel(e.target.value)}
                readOnly={isReadOnly}
                style={leftInputStyle}
              />
            </td>
            <td
              style={{
                border: "1.5px solid #000000",
                textAlign: "left",
                verticalAlign: "middle",
                padding: "4px 10px",
                fontWeight: style.gw_font_weight,
                fontSize: `${style.gw_font_size}px`,
                color: "#000000",
                overflow: "hidden",
                ...getHighlightStyle("gw"),
              }}
            >
              <input
                type="text"
                value={productData.gw}
                readOnly
                style={makeRightInputStyle(style.gw_font_size, style.gw_height_scale, style.gw_font_weight)}
              />
            </td>
          </tr>
        </tbody>
      </table>
    );
  };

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
            title="선택한 제품의 글자 크기·굵기·높이를 기본값으로 되돌립니다"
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
            <span>서식 기본값</span>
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

      {/* ── 통합 단일 메인 작업 화면 (제품별 서식 관리 + 직접 편집 + 실시간 1:1 인쇄) ── */}
      {managedProduct && (
        <main
          style={{
            flex: 1,
            maxWidth: "1440px",
            width: "100%",
            margin: "0 auto",
            padding: "24px",
          }}
        >
          {/* 상단 안내 카드 (인쇄 시 숨김) */}
          <div
            className="no-print"
            style={{
              backgroundColor: "var(--color-bg-container)",
              padding: "16px 24px",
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
                  fontSize: "16px",
                  fontWeight: 700,
                  color: "var(--neutral-900)",
                  margin: 0,
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <JtIcon name="tune" size={20} color="var(--color-accent)" />
                <span>제품별 내용·서식 관리 및 바로 인쇄</span>
              </h2>
              <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "var(--gray-600)" }}>
                왼쪽 목록에서 제품을 선택해 품명·단위·수량·중량 및 1~4번 글자 크기·높이·굵기를 조정하고 바로 저장·인쇄하세요.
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

          {/* 좌측 제품 목록 + 우측(편집 폼 + 실시간 1:1 미리보기) */}
          <div
            style={{
              display: "flex",
              gap: "24px",
              alignItems: "flex-start",
              flexWrap: "wrap",
            }}
          >
            {/* [좌측 목록 사이드바]: 등록된 제품 목록 (높이 고정·스크롤 + 검색, 인쇄 시 숨김) */}
            <aside
              className="no-print"
              style={{
                flex: "0 0 270px",
                minWidth: "240px",
                position: "sticky",
                top: "20px",
                alignSelf: "flex-start",
                backgroundColor: "var(--color-bg-container)",
                borderRadius: "var(--r-lg)",
                border: "1px solid var(--color-border)",
                boxShadow: "var(--shadow-1)",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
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
                  {trimmedSearch
                    ? `검색 ${filteredProductEntries.length} / ${products.length}개`
                    : `총 ${products.length}개`}
                </span>
              </div>

              {/* 제품 실시간 검색 입력창 */}
              <div
                style={{
                  position: "relative",
                  marginBottom: "10px",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    left: "10px",
                    display: "inline-flex",
                    alignItems: "center",
                    pointerEvents: "none",
                  }}
                >
                  <JtIcon name="search" size={16} color="var(--gray-500)" />
                </span>
                <input
                  type="text"
                  value={productSearchQuery}
                  onChange={(e) => setProductSearchQuery(e.target.value)}
                  placeholder="제품명·품명 검색..."
                  className="jt-input"
                  style={{
                    width: "100%",
                    height: "34px",
                    paddingLeft: "32px",
                    paddingRight: productSearchQuery ? "28px" : "10px",
                    fontSize: "12px",
                    borderRadius: "var(--r-md)",
                    border: "1px solid var(--gray-300)",
                    backgroundColor: "var(--gray-50)",
                    color: "var(--neutral-900)",
                  }}
                />
                {productSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setProductSearchQuery("")}
                    title="검색어 지우기"
                    style={{
                      position: "absolute",
                      right: "6px",
                      width: "22px",
                      height: "22px",
                      border: "none",
                      backgroundColor: "transparent",
                      color: "var(--gray-500)",
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: "4px",
                    }}
                  >
                    <JtIcon name="close" size={15} />
                  </button>
                )}
              </div>

              {/* 내부 스크롤 가능한 제품 목록 영역 */}
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "6px",
                  maxHeight: "min(520px, calc(100vh - 240px))",
                  minHeight: "200px",
                  overflowY: "auto",
                  paddingRight: "4px",
                }}
              >
                {filteredProductEntries.length > 0 ? (
                  filteredProductEntries.map(({ product, originalIndex }) => {
                    const isActive = originalIndex === safeManagedIndex;
                    const isHovered = originalIndex === hoveredProductIndex;
                    const pStyle = resolveProductStyle(product, localMap);
                    return (
                      <button
                        key={product.id || originalIndex}
                        type="button"
                        onClick={() => setManagedProductIndex(originalIndex)}
                        onMouseEnter={() => setHoveredProductIndex(originalIndex)}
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
                          flexShrink: 0,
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
                          항목 {pStyle.label_font_size}px · 내용 {pStyle.item_font_size}px
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div
                    style={{
                      padding: "24px 12px",
                      textAlign: "center",
                      color: "var(--gray-500)",
                      fontSize: "12px",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span>&ldquo;{productSearchQuery}&rdquo; 검색 결과가 없습니다.</span>
                    <button
                      type="button"
                      onClick={() => setProductSearchQuery("")}
                      style={{
                        height: "28px",
                        padding: "0 10px",
                        fontSize: "11px",
                        fontWeight: 600,
                        borderRadius: "6px",
                        border: "1px solid var(--gray-300)",
                        backgroundColor: "var(--neutral-0)",
                        color: "var(--neutral-800)",
                        cursor: "pointer",
                      }}
                    >
                      전체 목록 보기
                    </button>
                  </div>
                )}
              </div>

              {isLoadingProducts && (
                <p
                  style={{
                    margin: "10px 0 0 0",
                    fontSize: "12px",
                    color: "var(--gray-500)",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <JtIcon name="sync" size={14} />
                  <span>불러오는 중...</span>
                </p>
              )}
            </aside>

            {/* [우측 편집 & 실시간 미리보기 영역] (내부 .print-container 만 인쇄됨) */}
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
              {/* 상단 액션 바 (인쇄 시 숨김) */}
              <div
                className="no-print"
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
                    현재 편집 및 인쇄 대상
                  </span>
                  <h3 style={{ margin: "2px 0 0 0", fontSize: "18px", fontWeight: 700, color: "var(--neutral-900)" }}>
                    {managedProduct.name || "이름 없는 제품"}
                  </h3>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    onClick={handlePrint}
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

              {/* 내부 2열: 좌측 입력 폼(인쇄 시 숨김) / 우측 실시간 1:1 미리보기(인쇄 대상) */}
              <div
                style={{
                  display: "flex",
                  gap: "28px",
                  alignItems: "flex-start",
                  flexWrap: "wrap",
                }}
              >
                {/* [중앙 편집 폼 영역 - 인쇄 시 숨김] */}
                <div
                  className="no-print"
                  style={{ flex: "1 1 340px", display: "flex", flexDirection: "column", gap: "14px" }}
                >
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

                  {/* 서식 조절 영역 */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <div
                      onMouseEnter={() => setHoveredEditField("labels")}
                      onMouseLeave={() => setHoveredEditField(null)}
                    >
                      <StepperControl
                        icon="text_fields"
                        title="항목명 글자크기"
                        value={managedStyle.label_font_size}
                        onDecrease={() =>
                          updateProductInList(safeManagedIndex, {
                            label_font_size: Math.max(14, managedStyle.label_font_size - 2),
                          })
                        }
                        onIncrease={() =>
                          updateProductInList(safeManagedIndex, {
                            label_font_size: Math.min(32, managedStyle.label_font_size + 2),
                          })
                        }
                      />
                    </div>
                    <div
                      onMouseEnter={() => setHoveredEditField("labels")}
                      onMouseLeave={() => setHoveredEditField(null)}
                    >
                      <StepperControl
                        icon="height"
                        title="항목명 글씨높이"
                        value={managedStyle.label_height_scale}
                        unit="%"
                        onDecrease={() =>
                          updateProductInList(safeManagedIndex, {
                            label_height_scale: Math.max(70, managedStyle.label_height_scale - 5),
                          })
                        }
                        onIncrease={() =>
                          updateProductInList(safeManagedIndex, {
                            label_height_scale: Math.min(150, managedStyle.label_height_scale + 5),
                          })
                        }
                      />
                    </div>
                    <div
                      onMouseEnter={() => setHoveredEditField("labels")}
                      onMouseLeave={() => setHoveredEditField(null)}
                    >
                      <WeightSelector
                        icon="format_bold"
                        title="항목명 굵기"
                        value={managedStyle.label_font_weight}
                        onChange={(w) => updateProductInList(safeManagedIndex, { label_font_weight: w })}
                      />
                    </div>

                    {/* 내용 1~4번 전체 일괄 또는 개별 선택 크기·높이·굵기 조절기 */}
                    <ContentStyleControl
                      target={contentTarget}
                      onChangeTarget={setContentTarget}
                      styleValues={managedStyle}
                      onChangeStyle={(patch) => updateProductInList(safeManagedIndex, patch)}
                      onHoverTarget={(field) => setHoveredEditField(field)}
                    />

                    <div
                      onMouseEnter={() => setHoveredEditField("item")}
                      onMouseLeave={() => setHoveredEditField(null)}
                    >
                      <StepperControl
                        icon="format_line_spacing"
                        title="제품명 3줄 간격"
                        value={managedStyle.item_line_gap}
                        onDecrease={() =>
                          updateProductInList(safeManagedIndex, {
                            item_line_gap: Math.max(4, managedStyle.item_line_gap - 3),
                          })
                        }
                        onIncrease={() =>
                          updateProductInList(safeManagedIndex, {
                            item_line_gap: Math.min(40, managedStyle.item_line_gap + 3),
                          })
                        }
                      />
                    </div>

                    {/* 인쇄 크기 배율(%) 및 라벨 가로×세로 모양 비율(%) 조절 패널 */}
                    <div
                      style={{
                        padding: "12px",
                        backgroundColor: "var(--gray-50)",
                        border: "1px solid var(--gray-200)",
                        borderRadius: "var(--r-md)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "6px",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <JtIcon name="aspect_ratio" size={18} color="var(--color-accent)" />
                          <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--neutral-900)" }}>
                            인쇄 크기 배율 &amp; 라벨 비율
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            updateProductInList(safeManagedIndex, {
                              print_scale: DEFAULT_PRINT_SCALE,
                              label_width_ratio: DEFAULT_LABEL_WIDTH_RATIO,
                              label_height_ratio: DEFAULT_LABEL_HEIGHT_RATIO,
                            })
                          }
                          className="jt-btn jt-btn-default"
                          style={{
                            height: "24px",
                            padding: "0 8px",
                            fontSize: "11px",
                            fontWeight: 600,
                            borderRadius: "5px",
                            border: "1px solid var(--gray-300)",
                            backgroundColor: "var(--neutral-0)",
                            color: "var(--gray-700)",
                            cursor: "pointer",
                          }}
                        >
                          1:1 (65%) 복원
                        </button>
                      </div>

                      {/* 예상 출력 크기(mm) 안내 배지 */}
                      <div
                        style={{
                          fontSize: "11px",
                          color: "var(--color-accent-text)",
                          backgroundColor: "var(--color-accent-bg)",
                          border: "1px solid var(--color-accent-border)",
                          padding: "5px 9px",
                          borderRadius: "var(--r-sm)",
                          fontWeight: 600,
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <span>용지 예상 출력 크기</span>
                        <span className="jt-num">
                          약 {managedMetrics.approxWidthMm} × {managedMetrics.approxHeightMm} mm
                        </span>
                      </div>

                      {/* 1) 전체 인쇄 크기 배율 (%) */}
                      <StepperControl
                        icon="zoom_in"
                        title="인쇄 크기 배율"
                        value={managedStyle.print_scale}
                        unit="%"
                        onDecrease={() =>
                          updateProductInList(safeManagedIndex, {
                            print_scale: Math.max(40, managedStyle.print_scale - 5),
                          })
                        }
                        onIncrease={() =>
                          updateProductInList(safeManagedIndex, {
                            print_scale: Math.min(120, managedStyle.print_scale + 5),
                          })
                        }
                      />

                      {/* 인쇄 배율 빠른 프리셋 버튼 */}
                      <div style={{ display: "flex", gap: "4px" }}>
                        {[50, 65, 80, 100].map((preset) => {
                          const isActive = managedStyle.print_scale === preset;
                          return (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => updateProductInList(safeManagedIndex, { print_scale: preset })}
                              style={{
                                flex: 1,
                                height: "26px",
                                fontSize: "11px",
                                fontWeight: isActive ? 700 : 600,
                                borderRadius: "5px",
                                border: isActive ? "1px solid var(--color-accent)" : "1px solid var(--gray-300)",
                                backgroundColor: isActive ? "var(--color-accent)" : "var(--neutral-0)",
                                color: isActive ? "#FFFFFF" : "var(--gray-700)",
                                cursor: "pointer",
                              }}
                            >
                              {preset === 65 ? "표준 65%" : `${preset}%`}
                            </button>
                          );
                        })}
                      </div>

                      {/* 2) 라벨 가로 폭 비율 (%) */}
                      <StepperControl
                        icon="width"
                        title="라벨 가로 비율"
                        value={managedStyle.label_width_ratio}
                        unit="%"
                        onDecrease={() =>
                          updateProductInList(safeManagedIndex, {
                            label_width_ratio: Math.max(70, managedStyle.label_width_ratio - 5),
                          })
                        }
                        onIncrease={() =>
                          updateProductInList(safeManagedIndex, {
                            label_width_ratio: Math.min(130, managedStyle.label_width_ratio + 5),
                          })
                        }
                      />

                      {/* 3) 라벨 세로 높이 비율 (%) */}
                      <StepperControl
                        icon="height"
                        title="라벨 세로 비율"
                        value={managedStyle.label_height_ratio}
                        unit="%"
                        onDecrease={() =>
                          updateProductInList(safeManagedIndex, {
                            label_height_ratio: Math.max(70, managedStyle.label_height_ratio - 5),
                          })
                        }
                        onIncrease={() =>
                          updateProductInList(safeManagedIndex, {
                            label_height_ratio: Math.min(130, managedStyle.label_height_ratio + 5),
                          })
                        }
                      />
                    </div>

                    {/* 표 내부 칸 비율 조절 패널 (텍스트 크기·높이는 그대로 두고 칸 경계선 비율만 조절) */}
                    <div
                      style={{
                        padding: "12px",
                        backgroundColor: "var(--gray-50)",
                        border: "1px solid var(--gray-200)",
                        borderRadius: "var(--r-md)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "6px",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <JtIcon name="grid_on" size={18} color="var(--color-accent)" />
                          <span style={{ fontSize: "13px", fontWeight: 700, color: "var(--neutral-900)" }}>
                            표 내부 칸 비율 (텍스트 크기 유지)
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            updateProductInList(safeManagedIndex, {
                              col_label_width_ratio: DEFAULT_COL_LABEL_WIDTH_RATIO,
                              row_item_height_ratio: DEFAULT_ROW_ITEM_HEIGHT_RATIO,
                              row_unit_height_ratio: DEFAULT_ROW_UNIT_HEIGHT_RATIO,
                              row_qty_height_ratio: DEFAULT_ROW_QTY_HEIGHT_RATIO,
                              row_gw_height_ratio: DEFAULT_ROW_GW_HEIGHT_RATIO,
                            })
                          }
                          className="jt-btn jt-btn-default"
                          style={{
                            height: "24px",
                            padding: "0 8px",
                            fontSize: "11px",
                            fontWeight: 600,
                            borderRadius: "5px",
                            border: "1px solid var(--gray-300)",
                            backgroundColor: "var(--neutral-0)",
                            color: "var(--gray-700)",
                            cursor: "pointer",
                          }}
                        >
                          칸 비율 복원
                        </button>
                      </div>

                      <div
                        style={{
                          fontSize: "11px",
                          color: "var(--gray-600)",
                          backgroundColor: "var(--neutral-0)",
                          border: "1px solid var(--gray-200)",
                          padding: "5px 9px",
                          borderRadius: "var(--r-sm)",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <span>좌측 항목 칸 : 우측 내용 칸</span>
                        <span className="jt-num" style={{ fontWeight: 700, color: "var(--color-accent-text)" }}>
                          {managedCellRatios.colLabelWidth}% : {managedCellRatios.colContentWidth}%
                        </span>
                      </div>

                      {/* 좌우 칸 너비 비율 (%) */}
                      <div
                        onMouseEnter={() => setHoveredEditField("labels")}
                        onMouseLeave={() => setHoveredEditField(null)}
                      >
                        <StepperControl
                          icon="view_column"
                          title="좌측 항목 칸 너비"
                          value={managedCellRatios.colLabelWidth}
                          unit="%"
                          onDecrease={() =>
                            updateProductInList(safeManagedIndex, {
                              col_label_width_ratio: Math.max(
                                14,
                                Math.ceil(managedStyle.col_label_width_ratio) - 1
                              ),
                            })
                          }
                          onIncrease={() =>
                            updateProductInList(safeManagedIndex, {
                              col_label_width_ratio: Math.min(
                                40,
                                Math.floor(managedStyle.col_label_width_ratio) + 1
                              ),
                            })
                          }
                        />
                      </div>

                      {/* 위아래 4개 행 칸 높이 비율 (합계 자동 100% 맞춤) */}
                      <div
                        onMouseEnter={() => setHoveredEditField("item")}
                        onMouseLeave={() => setHoveredEditField(null)}
                      >
                        <StepperControl
                          icon="table_rows"
                          title="1행 (ITEM) 칸 높이"
                          value={managedCellRatios.itemPct}
                          unit="%"
                          onDecrease={() =>
                            updateProductInList(safeManagedIndex, {
                              row_item_height_ratio: Math.max(8, Math.round(managedStyle.row_item_height_ratio) - 2),
                            })
                          }
                          onIncrease={() =>
                            updateProductInList(safeManagedIndex, {
                              row_item_height_ratio: Math.min(120, Math.round(managedStyle.row_item_height_ratio) + 2),
                            })
                          }
                        />
                      </div>

                      <div
                        onMouseEnter={() => setHoveredEditField("unit")}
                        onMouseLeave={() => setHoveredEditField(null)}
                      >
                        <StepperControl
                          icon="table_rows"
                          title="2행 (UNIT) 칸 높이"
                          value={managedCellRatios.unitPct}
                          unit="%"
                          onDecrease={() =>
                            updateProductInList(safeManagedIndex, {
                              row_unit_height_ratio: Math.max(6, Math.round(managedStyle.row_unit_height_ratio) - 2),
                            })
                          }
                          onIncrease={() =>
                            updateProductInList(safeManagedIndex, {
                              row_unit_height_ratio: Math.min(80, Math.round(managedStyle.row_unit_height_ratio) + 2),
                            })
                          }
                        />
                      </div>

                      <div
                        onMouseEnter={() => setHoveredEditField("qty")}
                        onMouseLeave={() => setHoveredEditField(null)}
                      >
                        <StepperControl
                          icon="table_rows"
                          title="3행 (Q'TY) 칸 높이"
                          value={managedCellRatios.qtyPct}
                          unit="%"
                          onDecrease={() =>
                            updateProductInList(safeManagedIndex, {
                              row_qty_height_ratio: Math.max(6, Math.round(managedStyle.row_qty_height_ratio) - 2),
                            })
                          }
                          onIncrease={() =>
                            updateProductInList(safeManagedIndex, {
                              row_qty_height_ratio: Math.min(80, Math.round(managedStyle.row_qty_height_ratio) + 2),
                            })
                          }
                        />
                      </div>

                      <div
                        onMouseEnter={() => setHoveredEditField("gw")}
                        onMouseLeave={() => setHoveredEditField(null)}
                      >
                        <StepperControl
                          icon="table_rows"
                          title="4행 (G/W) 칸 높이"
                          value={managedCellRatios.gwPct}
                          unit="%"
                          onDecrease={() =>
                            updateProductInList(safeManagedIndex, {
                              row_gw_height_ratio: Math.max(6, Math.round(managedStyle.row_gw_height_ratio) - 2),
                            })
                          }
                          onIncrease={() =>
                            updateProductInList(safeManagedIndex, {
                              row_gw_height_ratio: Math.min(80, Math.round(managedStyle.row_gw_height_ratio) + 2),
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* [우측 실시간 1:1 미리보기 및 실제 인쇄 대상 영역 — 스크롤 시 화면 오른쪽에 계속 고정 표시] */}
                <div
                  className="sticky-preview-panel"
                  style={{
                    flex: "0 0 auto",
                    position: "sticky",
                    top: "20px",
                    alignSelf: "flex-start",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    margin: "0 auto",
                  }}
                >
                  {/* 미리보기 상단 안내 (인쇄 시 숨김) */}
                  <div
                    className="no-print"
                    style={{
                      width: `${previewMetrics.cardWidth}px`,
                      minWidth: "340px",
                      maxWidth: "100%",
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
                      <span>
                        {previewMetrics.widthRatio === 100 && previewMetrics.heightRatio === 100
                          ? `실물 서식 1:1 정사각형 미리보기 (인쇄 ${previewMetrics.printScale}%)`
                          : `실물 서식 ${previewMetrics.widthRatio}%×${previewMetrics.heightRatio}% 미리보기 (인쇄 ${previewMetrics.printScale}%)`}
                      </span>
                    </span>

                    {isHoveringOtherProduct && previewProduct ? (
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
                    ) : (
                      <button
                        type="button"
                        onClick={() => setShowPrintPreviewModal(true)}
                        className="jt-btn jt-btn-default"
                        style={{
                          height: "30px",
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
                          gap: "4px",
                        }}
                      >
                        <JtIcon name="visibility" size={15} />
                        <span>인쇄 미리보기</span>
                      </button>
                    )}
                  </div>

                  {/* 실제 인쇄 시 A4 좌측 상단에 출력되는 컨테이너 */}
                  <div className="print-container" style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div className="print-label-wrapper" style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                      <div
                        className="square-label-card"
                        style={
                          {
                            width: `${previewMetrics.cardWidth}px`,
                            height: `${previewMetrics.cardHeight}px`,
                            "--label-card-w": `${previewMetrics.cardWidth}px`,
                            "--label-card-h": `${previewMetrics.cardHeight}px`,
                            "--print-zoom": `${previewMetrics.printZoom}`,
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
                            transition: "border-color 160ms ease, width 160ms ease, height 160ms ease",
                          } as React.CSSProperties
                        }
                      >
                        {previewProduct &&
                          renderLabelContent(previewProduct, {
                            readOnly: isHoveringOtherProduct,
                            highlightField: isHoveringOtherProduct ? null : hoveredEditField,
                          })}
                      </div>

                      {/* 하단 안내 (인쇄 시 숨김) */}
                      <div
                        className="no-print"
                        style={{
                          width: `${previewMetrics.cardWidth}px`,
                          minWidth: "340px",
                          maxWidth: "100%",
                          marginTop: "8px",
                          fontSize: "12px",
                          color: "var(--gray-500)",
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "8px",
                        }}
                      >
                        <span>좌측 항목명(ITEM 등)도 클릭해서 수정 가능</span>
                        <span>
                          예상 인쇄 약 {previewMetrics.approxWidthMm}×{previewMetrics.approxHeightMm}mm · [변경사항 저장]
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>
      )}

      {/* ── [인쇄 미리보기 전용 모달] ── */}
      {showPrintPreviewModal && managedProduct && (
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
                    인쇄 미리보기 — {managedProduct.name}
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
                  실물 서식 라벨 인쇄 규격 ({managedMetrics.cardWidth}px × {managedMetrics.cardHeight}px · 인쇄 배율{" "}
                  {managedMetrics.printScale}% · 약 {managedMetrics.approxWidthMm}×{managedMetrics.approxHeightMm}mm)
                </span>

                <div
                  style={{
                    width: `${managedMetrics.cardWidth}px`,
                    height: `${managedMetrics.cardHeight}px`,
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
                      <span>
                        실물 서식 출력 경계선 ({managedMetrics.widthRatio}%×{managedMetrics.heightRatio}% 비율 규격)
                      </span>
                    </span>
                  )}

                  {renderLabelContent(managedProduct, { readOnly: true })}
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
                  현재 설정된 서식({managedStyle.label_font_size}px/{managedStyle.content_font_size}px)이 함께 적용됩니다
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
