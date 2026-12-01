-- =====================================================================
-- 002_add_product_style_columns.sql
-- 등록된 제품별로 글자 크기, 굵기, 줄 간격 서식을 개별 저장하기 위한 컬럼 추가
-- =====================================================================

ALTER TABLE public.label_product
    ADD COLUMN IF NOT EXISTS label_font_size INTEGER DEFAULT 26,
    ADD COLUMN IF NOT EXISTS content_font_size INTEGER DEFAULT 40,
    ADD COLUMN IF NOT EXISTS item_line_gap INTEGER DEFAULT 24,
    ADD COLUMN IF NOT EXISTS label_font_weight INTEGER DEFAULT 700,
    ADD COLUMN IF NOT EXISTS content_font_weight INTEGER DEFAULT 700;

COMMENT ON COLUMN public.label_product.label_font_size IS '좌측 항목명(ITEM, UNIT 등) 글자 크기(px)';
COMMENT ON COLUMN public.label_product.content_font_size IS '우측 1~4번 내용 통일 글자 크기(px)';
COMMENT ON COLUMN public.label_product.item_line_gap IS '제품명(ITEM) 3줄 사이 간격(px)';
COMMENT ON COLUMN public.label_product.label_font_weight IS '좌측 항목명 글자 굵기 (400, 500, 700, 900)';
COMMENT ON COLUMN public.label_product.content_font_weight IS '우측 내용 글자 굵기 (400, 500, 700, 900)';
