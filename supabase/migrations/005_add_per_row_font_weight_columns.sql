-- =====================================================================
-- 005_add_per_row_font_weight_columns.sql
-- 내용 1~4번(ITEM, UNIT, Q'TY, G/W)을 개별적으로 글자 굵기 조절 및 저장하기 위한 컬럼 추가
-- =====================================================================

ALTER TABLE public.label_product
    ADD COLUMN IF NOT EXISTS item_font_weight INTEGER DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS unit_font_weight INTEGER DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS qty_font_weight INTEGER DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS gw_font_weight INTEGER DEFAULT NULL;

COMMENT ON COLUMN public.label_product.item_font_weight IS '1번(ITEM) 내용 개별 글자 굵기 (400/500/700/900, NULL이면 content_font_weight 사용)';
COMMENT ON COLUMN public.label_product.unit_font_weight IS '2번(UNIT) 내용 개별 글자 굵기 (400/500/700/900, NULL이면 content_font_weight 사용)';
COMMENT ON COLUMN public.label_product.qty_font_weight IS '3번(Q''TY) 내용 개별 글자 굵기 (400/500/700/900, NULL이면 content_font_weight 사용)';
COMMENT ON COLUMN public.label_product.gw_font_weight IS '4번(G/W) 내용 개별 글자 굵기 (400/500/700/900, NULL이면 content_font_weight 사용)';
