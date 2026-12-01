-- =====================================================================
-- 003_add_product_height_columns.sql
-- 등록된 제품별로 항목명/내용 글씨의 세로 높이 비율(%)을 저장하기 위한 컬럼 추가
-- =====================================================================

ALTER TABLE public.label_product
    ADD COLUMN IF NOT EXISTS label_height_scale INTEGER DEFAULT 100,
    ADD COLUMN IF NOT EXISTS content_height_scale INTEGER DEFAULT 100;

COMMENT ON COLUMN public.label_product.label_height_scale IS '좌측 항목명(ITEM, UNIT 등) 글씨 세로 높이 비율 (%, 기본 100)';
COMMENT ON COLUMN public.label_product.content_height_scale IS '우측 1~4번 내용 글씨 세로 높이 비율 (%, 기본 100)';
