-- =====================================================================
-- 001_create_products_table.sql
-- 카툰 박스라벨 제품 정보 저장 및 관리를 위한 테이블 생성
-- =====================================================================

-- 1. 제품(products) 테이블 생성
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,          -- 화면 표시용 제품명 (예: 기본라벨 (P-CELL 솔루션))
    item TEXT NOT NULL,                  -- 라벨 1번 ITEM 내용 (줄바꿈 포함)
    unit VARCHAR(100) NOT NULL,          -- 라벨 2번 UNIT 내용 (예: 3mlx5ea/BOX)
    qty VARCHAR(100) NOT NULL,           -- 라벨 3번 Q'TY 내용 (예: 60 BOX)
    gw VARCHAR(100) NOT NULL,            -- 라벨 4번 G/W 내용 (예: 8.5KG)
    created_at TIMESTAMPTZ DEFAULT NOW(),-- 등록 일시
    updated_at TIMESTAMPTZ DEFAULT NOW() -- 최종 수정 일시
);

-- 2. 테이블 코멘트 및 권한 설정
COMMENT ON TABLE public.products IS '카툰 박스라벨 제품 마스터 정보 테이블';
COMMENT ON COLUMN public.products.name IS '제품 식별 및 검색용 이름';
COMMENT ON COLUMN public.products.item IS '라벨 출력용 1번 제품명 (줄바꿈 지원)';
COMMENT ON COLUMN public.products.unit IS '라벨 출력용 2번 포장단위';
COMMENT ON COLUMN public.products.qty IS '라벨 출력용 3번 포장수량';
COMMENT ON COLUMN public.products.gw IS '라벨 출력용 4번 총중량';

-- 3. RLS (Row Level Security) 활성화 및 누구나 읽기/등록/삭제 가능한 정책 생성
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 조회(SELECT) 허용 정책
CREATE POLICY "Allow public read access on products"
ON public.products
FOR SELECT
TO public
USING (true);

-- 등록(INSERT) 허용 정책
CREATE POLICY "Allow public insert access on products"
ON public.products
FOR INSERT
TO public
WITH CHECK (true);

-- 수정(UPDATE) 허용 정책
CREATE POLICY "Allow public update access on products"
ON public.products
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

-- 삭제(DELETE) 허용 정책
CREATE POLICY "Allow public delete access on products"
ON public.products
FOR DELETE
TO public
USING (true);

-- 4. 초기 대표 제품 5개 샘플 데이터 삽입
INSERT INTO public.products (name, item, unit, qty, gw)
VALUES
    ('기본라벨 (P-CELL 솔루션)', E'P-CELL SOLUTI\nON ESSENCE_\nDJ', '3mlx5ea/BOX', '60 BOX', '8.5KG'),
    ('HAYYAN 솔루션', E'HAYYAN SOLU\nTION ESSENCE', '3mlx5ea/BOX', '60 BOX', '8.5KG'),
    ('더레드 (THE RED)', 'THE RED', '10ml*5ea/BOX', '50 BOX', '7.8KG'),
    ('레몬보틀 (LEMONBOTTLE)', E'LEMONBOTTLE\nAMPOULE', '10ml*5ea/BOX', '60 BOX', '8.2KG'),
    ('벨라딕트 브이앤에스', E'BELLADDICT\nVNS', '10ml*5ea/BOX', '60 BOX', '8.5KG')
ON CONFLICT DO NOTHING;
