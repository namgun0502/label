-- 006: 인쇄 크기 배율(%) 및 라벨 가로·세로 모양 비율(%) 컬럼 추가 마이그레이션
-- 대상 테이블: public.label_product
-- 기본값: print_scale = 65 (%), label_width_ratio = 100 (%), label_height_ratio = 100 (%)

ALTER TABLE public.label_product
  ADD COLUMN IF NOT EXISTS print_scale INTEGER DEFAULT 65,
  ADD COLUMN IF NOT EXISTS label_width_ratio INTEGER DEFAULT 100,
  ADD COLUMN IF NOT EXISTS label_height_ratio INTEGER DEFAULT 100;

-- 기존 행에 NULL이 남아있지 않도록 기본값 채우기
UPDATE public.label_product
SET
  print_scale = COALESCE(print_scale, 65),
  label_width_ratio = COALESCE(label_width_ratio, 100),
  label_height_ratio = COALESCE(label_height_ratio, 100);
