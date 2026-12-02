-- 007: 라벨 표 내부 좌우 칸 너비 및 1~4행 높이 비율(%) 컬럼 추가 마이그레이션
-- 대상 테이블: public.label_product
-- 기본값: col_label_width_ratio = 23.4, row_item_height_ratio = 45.5, row_unit_height_ratio = 19.2, row_qty_height_ratio = 17.8, row_gw_height_ratio = 17.5

ALTER TABLE public.label_product
  ADD COLUMN IF NOT EXISTS col_label_width_ratio NUMERIC(5,1) DEFAULT 23.4,
  ADD COLUMN IF NOT EXISTS row_item_height_ratio NUMERIC(5,1) DEFAULT 45.5,
  ADD COLUMN IF NOT EXISTS row_unit_height_ratio NUMERIC(5,1) DEFAULT 19.2,
  ADD COLUMN IF NOT EXISTS row_qty_height_ratio NUMERIC(5,1) DEFAULT 17.8,
  ADD COLUMN IF NOT EXISTS row_gw_height_ratio NUMERIC(5,1) DEFAULT 17.5;

-- 기존 행에 NULL이 남아있지 않도록 기본값 채우기
UPDATE public.label_product
SET
  col_label_width_ratio = COALESCE(col_label_width_ratio, 23.4),
  row_item_height_ratio = COALESCE(row_item_height_ratio, 45.5),
  row_unit_height_ratio = COALESCE(row_unit_height_ratio, 19.2),
  row_qty_height_ratio = COALESCE(row_qty_height_ratio, 17.8),
  row_gw_height_ratio = COALESCE(row_gw_height_ratio, 17.5);
