-- =====================================================================
-- 004_add_per_row_content_style_columns.sql
-- 내용 1~4번(ITEM, UNIT, Q'TY, G/W)을 개별적으로 글자 크기·높이 조절 및 저장하기 위한 컬럼 추가
-- =====================================================================

ALTER TABLE public.label_product
    ADD COLUMN IF NOT EXISTS item_font_size INTEGER DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS unit_font_size INTEGER DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS qty_font_size INTEGER DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS gw_font_size INTEGER DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS item_height_scale INTEGER DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS unit_height_scale INTEGER DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS qty_height_scale INTEGER DEFAULT NULL,
    ADD COLUMN IF NOT EXISTS gw_height_scale INTEGER DEFAULT NULL;

COMMENT ON COLUMN public.label_product.item_font_size IS '1번(ITEM) 내용 개별 글자 크기(px, NULL이면 content_font_size 사용)';
COMMENT ON COLUMN public.label_product.unit_font_size IS '2번(UNIT) 내용 개별 글자 크기(px, NULL이면 content_font_size 사용)';
COMMENT ON COLUMN public.label_product.qty_font_size IS '3번(Q''TY) 내용 개별 글자 크기(px, NULL이면 content_font_size 사용)';
COMMENT ON COLUMN public.label_product.gw_font_size IS '4번(G/W) 내용 개별 글자 크기(px, NULL이면 content_font_size 사용)';
COMMENT ON COLUMN public.label_product.item_height_scale IS '1번(ITEM) 내용 개별 글씨 높이(%, NULL이면 content_height_scale 사용)';
COMMENT ON COLUMN public.label_product.unit_height_scale IS '2번(UNIT) 내용 개별 글씨 높이(%, NULL이면 content_height_scale 사용)';
COMMENT ON COLUMN public.label_product.qty_height_scale IS '3번(Q''TY) 내용 개별 글씨 높이(%, NULL이면 content_height_scale 사용)';
COMMENT ON COLUMN public.label_product.gw_height_scale IS '4번(G/W) 내용 개별 글씨 높이(%, NULL이면 content_height_scale 사용)';
