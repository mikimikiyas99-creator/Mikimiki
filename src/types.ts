export interface User {
  id: string; // uuid
  tg_id: string; // telegram dynamic id
  username: string; // telegram handle
  full_name?: string; // telegram display name
  avatar_url?: string; // telegram prof image
  is_admin: boolean;
  subscription_expiry: string | null; // iso date or null
  can_post: boolean;
  created_at: string;
  avatar?: string; // compatibility fallback
  status?: 'active' | 'banned' | 'pending_verification' | 'standard'; // user active check
}

export interface Product {
  id: string | number; // uuid from supabase or numeric mock
  seller_id: string;
  seller_username: string; // telegram handle of seller
  name: string; // marketplace title
  title?: string; // alias for matching legacy schemas
  description: string;
  price: string | number;
  priceNumeric?: number;
  condition: 'New' | 'Used';
  category: string;
  image_urls: string[]; // array of product images
  images?: string[]; // compatibility support
  image?: string; // first element companion
  is_featured: boolean;
  click_count: number;
  available?: boolean; // active/sold state
  specs?: Record<string, string>; // customizable specs templates
  created_at: string;
}

export interface Verification {
  id: string; // uuid
  seller_id: string;
  seller_username: string;
  screenshot_url: string;
  status: 'pending' | 'approved' | 'rejected' | 'Pending' | 'Approved' | 'Rejected';
  created_at: string;
  notes?: string;
  amount?: string;
}

export interface PlatformAnalytics {
  totalUsers: number;
  totalProducts: number;
  totalClicks: number;
  activeSellersCount: number;
  pendingVerifications: number;
  popularCategory?: string;
}

export interface PlatformSettings {
  restrict_to_verified_sellers: boolean;
  categories: string[];
  cbe_account: string;
  telebirr_wallet: string;
  payment_fee: string;
  category_presets?: Record<string, { image: string; specs: Record<string, string> }>;
}

export interface FeatureFlags {
  ENABLE_PAYWALL: boolean;
  ENABLE_POST_LIMITS: boolean;
}
