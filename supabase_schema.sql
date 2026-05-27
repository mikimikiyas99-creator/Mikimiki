-- ==========================================
-- SUPABASE POSTGRESQL DATABASE & STORAGE SCHEMA
-- Copy and paste this directly into the Supabase SQL Editor
-- ==========================================

-- Enable extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. SETTINGS TABLE
CREATE TABLE IF NOT EXISTS public.settings (
    key TEXT PRIMARY KEY DEFAULT 'platform_settings',
    restrict_to_verified_sellers BOOLEAN DEFAULT FALSE,
    categories TEXT[] DEFAULT ARRAY['Phones', 'Laptops', 'Shoes'],
    cbe_account TEXT DEFAULT '1000452317822',
    telebirr_wallet TEXT DEFAULT '0912345678',
    payment_fee TEXT DEFAULT '200 ETB',
    category_presets JSONB DEFAULT '{
        "Phones": {
            "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800",
            "specs": {
                "storage": "128GB",
                "ram": "8GB",
                "battery": "4500 mAh",
                "display": "6.1 inch Liquid Retina"
            }
        },
        "Laptops": {
            "image": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=800",
            "specs": {
                "cpu": "Intel Core i7",
                "ram": "16GB RAM",
                "storage": "512GB SSD",
                "gpu": "RTX 3050"
            }
        },
        "Shoes": {
            "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800",
            "specs": {
                "brand": "Nike Air",
                "size": "42",
                "color": "Scarlet Crimson",
                "material": "Mesh Breathing Fibers"
            }
        }
    }'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default settings if they do not exist
INSERT INTO public.settings (key, restrict_to_verified_sellers, categories, cbe_account, telebirr_wallet, payment_fee)
VALUES ('platform_settings', FALSE, ARRAY['Phones', 'Laptops', 'Shoes'], '1000452317822', '0912345678', '200 ETB')
ON CONFLICT (key) DO NOTHING;


-- 2. USERS TABLE
CREATE TABLE IF NOT EXISTS public.users (
    id TEXT PRIMARY KEY,
    tg_id TEXT UNIQUE NOT NULL,
    username TEXT NOT NULL,
    avatar TEXT,
    subscription_expiry TIMESTAMPTZ,
    can_post BOOLEAN DEFAULT TRUE,
    is_admin BOOLEAN DEFAULT FALSE,
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    status TEXT DEFAULT 'standard' CHECK (status IN ('active', 'banned', 'pending_verification', 'standard'))
);


-- 3. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    price TEXT NOT NULL,
    "priceNumeric" INTEGER DEFAULT 0,
    category TEXT NOT NULL,
    condition TEXT DEFAULT 'New' CHECK (condition IN ('New', 'Used')),
    available BOOLEAN DEFAULT TRUE,
    description TEXT DEFAULT '',
    is_featured BOOLEAN DEFAULT FALSE,
    click_count INTEGER DEFAULT 0,
    seller_id TEXT REFERENCES public.users(id) ON DELETE CASCADE,
    seller_username TEXT NOT NULL,
    image TEXT NOT NULL,
    images JSONB DEFAULT '[]'::jsonb,
    specs JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- 4. VERIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.verifications (
    id TEXT PRIMARY KEY,
    seller_id TEXT REFERENCES public.users(id) ON DELETE CASCADE,
    seller_username TEXT NOT NULL,
    screenshot_url TEXT NOT NULL,
    amount TEXT NOT NULL,
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Rejected')),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);


-- 5. RLS SECURITY POLICIES (Row-Level Security)
-- Grant select/insert /update access to public dynamically
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow read access to anyone" ON public.settings FOR SELECT USING (true);
CREATE POLICY "Allow read access to users" ON public.users FOR SELECT USING (true);
CREATE POLICY "Allow read access to products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Allow read access to verifications" ON public.verifications FOR SELECT USING (true);

CREATE POLICY "Insert products trigger admin or public" ON public.products FOR ALL USING (true);
CREATE POLICY "Insert users trigger admin or public" ON public.users FOR ALL USING (true);
CREATE POLICY "Insert verifications trigger admin or public" ON public.verifications FOR ALL USING (true);
CREATE POLICY "Update settings policy" ON public.settings FOR ALL USING (true);


-- 6. SEED INITIAL DEVELOPMENT ACCOUNTS matching mock demo state
INSERT INTO public.users (id, tg_id, username, avatar, subscription_expiry, can_post, is_admin, joined_at, status)
VALUES 
('user_admin', '88888', 'miki_admin', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200', '2027-12-31T23:59:59Z', TRUE, TRUE, '2026-01-10T11:00:00Z', 'active'),
('user_a', '12345', 'samson_shoes', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200', '2026-06-23T11:00:00Z', TRUE, FALSE, '2026-05-01T15:24:00Z', 'active'),
('user_b', '67890', 'selam_phones', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200', NULL, FALSE, FALSE, '2026-05-18T09:12:00Z', 'standard'),
('user_buyer', '11111', 'miki_buyer', 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200', NULL, FALSE, FALSE, '2026-05-20T10:10:00Z', 'standard')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.products (id, title, price, "priceNumeric", category, condition, available, description, is_featured, click_count, seller_id, seller_username, image, images, specs, created_at)
VALUES 
(1, 'iPhone Pro Max 13', '45,000 ETB', 45000, 'Phones', 'Used', TRUE, 'Mint condition iPhone 13 Pro Max. 88% Battery health, face ID working. Comes with charger.', TRUE, 142, 'user_b', '@selam_phones', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800', '["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800", "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=400"]'::jsonb, '{"storage": "128GB", "ram": "6GB", "battery": "4352 mAh", "display": "6.7 inch Super Retina"}'::jsonb, NOW()),
(2, 'Acer Nitro Gaming Laptop', '85,000 ETB', 85000, 'Laptops', 'New', FALSE, 'High-performance gaming laptop with RTX graphics card. Ideal for video editing, design and gaming.', FALSE, 98, 'user_a', '@samson_shoes', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=800', '["https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=800", "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=400"]'::jsonb, '{"cpu": "Intel Core i7-12700H", "ram": "16GB DDR5", "storage": "512GB NVMe SSD", "gpu": "NVIDIA RTX 3060"}'::jsonb, NOW()),
(3, 'Nike Air Max 270', '6,500 ETB', 6500, 'Shoes', 'New', TRUE, 'Original Nike Air Max sneakers. Stylish, lightweight and comfortable for daily wear.', TRUE, 215, 'user_a', '@samson_shoes', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800', '["https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800", "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=400"]'::jsonb, '{"brand": "Nike", "size": "42", "color": "Hot Crimson", "material": "Mesh / Synthetic"}'::jsonb, NOW())
ON CONFLICT (id) DO NOTHING;


-- 7. HOW TO CONFIGURE SUPABASE STORAGE BUCKETS
-- Create 2 public buckets in your Supabase admin Storage dashboard:
-- 1. "listings" (Set to public, folders allowed)
-- 2. "receipts" (Set to public, folders allowed)
-- You can use the Supabase JS client function helper to upload with bucket.upload()
