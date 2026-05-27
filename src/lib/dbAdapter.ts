import { createClient } from "@supabase/supabase-js";
import { User, Product, Verification, PlatformSettings } from "../types";

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = !!(supabaseUrl && supabaseKey);

if (isSupabaseConfigured) {
  console.log("⚡ [PROD ENG] Connected to Supabase real-time storage.");
} else {
  console.log("⛺ [SANDBOX ENG] Running custom mock storage driver.");
}

const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseKey) : null;

// ==========================================
// IN-MEMORY FALLBACK STORES FOR STANDALONE RUNTIME
// ==========================================
let memSettings: PlatformSettings = {
  restrict_to_verified_sellers: false,
  categories: ["Phones", "Laptops", "Shoes", "Accessories"],
  cbe_account: "1000452317822",
  telebirr_wallet: "0912345678",
  payment_fee: "200 ETB",
  category_presets: {
    Phones: {
      image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800",
      specs: {
        "Processor": "A15 Bionic",
        "RAM": "8GB RAM",
        "Storage": "128GB",
        "Battery": "4500 mAh",
        "Display": "6.1 inch OLED"
      }
    },
    Laptops: {
      image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=800",
      specs: {
        "Processor": "M3 Apple Silicon",
        "RAM": "16GB Unified RAM",
        "Storage": "512GB SSD",
        "GPU": "10-core GPU"
      }
    },
    Shoes: {
      image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800",
      specs: {
        "Brand": "Nike Air",
        "Size": "42",
        "Color": "Royal Blue",
        "Material": "Breathing Mesh"
      }
    }
  }
};

let memUsers: User[] = [
  {
    id: "user_admin",
    tg_id: "88888",
    username: "miki_admin",
    full_name: "Miki Administrator",
    avatar_url: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200",
    subscription_expiry: "2028-12-31T23:59:59Z",
    can_post: true,
    is_admin: true,
    created_at: "2026-01-10T11:00:00Z"
  },
  {
    id: "user_a",
    tg_id: "12345",
    username: "samson",
    full_name: "Samson Prime",
    avatar_url: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200",
    subscription_expiry: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
    can_post: true,
    is_admin: false,
    created_at: "2026-05-01T15:24:00Z"
  },
  {
    id: "user_b",
    tg_id: "67890",
    username: "selam_store",
    full_name: "Selam Boutique",
    avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200",
    subscription_expiry: null,
    can_post: true,
    is_admin: false,
    created_at: "2026-05-18T09:12:00Z"
  }
];

let memProducts: Product[] = [
  {
    id: "p1",
    seller_id: "user_a",
    seller_username: "@samson",
    name: "iPhone 15 Pro Max",
    description: "Titanium Blue Edition. 256GB SSD Storage, super-retina screen. Unlocked and ready to use.",
    price: 89000,
    priceNumeric: 89000,
    category: "Phones",
    condition: "New",
    image_urls: ["https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800", "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?q=80&w=400"],
    is_featured: true,
    click_count: 54,
    specs: {
      "Processor": "A17 Pro Titanium Hexa-Core",
      "RAM": "8GB LPDDR5X",
      "Storage": "256GB NVMe Mobile SSD",
      "Display": "6.7\" Super Retina XDR OLED"
    },
    created_at: "2026-05-24T10:00:00Z"
  },
  {
    id: "p2",
    seller_id: "user_b",
    seller_username: "@selam_store",
    name: "MacBook Air 13\" M2",
    description: "Midnight Black colorway, ultra-thin 13-inch liquid retina screen. Comes with clean original box and 30W charging port.",
    price: 95000,
    priceNumeric: 95000,
    category: "Laptops",
    condition: "Used",
    image_urls: ["https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=800"],
    is_featured: false,
    click_count: 32,
    specs: {
      "Processor": "Apple M2 Silicon 8-Core",
      "RAM": "16GB Unified RAM Channel",
      "Storage": "512GB SSD Integrated",
      "GPU": "10-Core Integrated GPU"
    },
    created_at: "2026-05-25T14:30:00Z"
  },
  {
    id: "p3",
    seller_id: "user_a",
    seller_username: "@samson",
    name: "Nike Dunk Low Retro",
    description: "Classic black and white sneaker. Size 42, unworn original packaging with authentication slip included.",
    price: 7500,
    priceNumeric: 7500,
    category: "Shoes",
    condition: "New",
    image_urls: ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800"],
    is_featured: true,
    click_count: 112,
    specs: {
      "Brand": "Nike Dunk",
      "Size": "42 EUR / 9 US",
      "Colorway": "Panda Black & White",
      "Material": "Premium Treated Leather"
    },
    created_at: "2026-05-26T08:15:00Z"
  }
];

let memVerifications: Verification[] = [
  {
    id: "v1",
    seller_id: "user_b",
    seller_username: "selam_store",
    screenshot_url: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=400",
    status: "pending",
    amount: "200 ETB",
    notes: "CBE transfer from Selam's mobile account.",
    created_at: "2026-05-27T02:10:00Z"
  }
];

// Helper: Ensure we safely map fields between app structure and DB column requirements
function mapUserFromDb(u: any): User {
  if (!u) return u;
  return {
    id: u.id,
    tg_id: u.tg_id,
    username: u.username,
    full_name: u.full_name || u.username,
    avatar_url: u.avatar_url || u.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200",
    avatar: u.avatar_url || u.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200",
    is_admin: !!u.is_admin,
    subscription_expiry: u.subscription_expiry,
    can_post: u.can_post !== false,
    created_at: u.created_at || u.joined_at || new Date().toISOString()
  };
}

function mapProductFromDb(p: any): Product {
  if (!p) return p;
  const priceParsed = typeof p.price === "number" ? p.price : parseFloat(String(p.price).replace(/[^0-9.]/g, "")) || 0;
  return {
    id: p.id,
    seller_id: p.seller_id,
    seller_username: p.seller_username || `@user_${p.seller_id.slice(0, 5)}`,
    name: p.name || p.title || "Unnamed Listing",
    title: p.name || p.title || "Unnamed Listing",
    description: p.description || "",
    price: p.price,
    priceNumeric: priceParsed,
    condition: p.condition === "USED" || p.condition === "Used" ? "Used" : "New",
    category: p.category || "Phones",
    image_urls: Array.isArray(p.image_urls) ? p.image_urls : (p.images ? p.images : [p.image || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800"]),
    image: Array.isArray(p.image_urls) && p.image_urls.length > 0 ? p.image_urls[0] : (p.image || "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800"),
    is_featured: !!p.is_featured,
    click_count: p.click_count || 0,
    available: p.available !== false,
    specs: p.specs || {},
    created_at: p.created_at || new Date().toISOString()
  };
}

function mapVerificationFromDb(v: any): Verification {
  if (!v) return v;
  return {
    id: v.id,
    seller_id: v.seller_id,
    seller_username: v.seller_username || `seller_${v.seller_id.slice(0, 5)}`,
    screenshot_url: v.screenshot_url,
    status: v.status || "pending",
    notes: v.notes || "",
    amount: v.amount || "200 ETB",
    created_at: v.created_at || new Date().toISOString()
  };
}

// ==========================================
// OUTWARD DATABASE API OPERATIONS
// ==========================================

export async function getSettings(): Promise<PlatformSettings> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("settings")
      .select("*")
      .eq("key", "platform_settings")
      .maybeSingle();

    if (error || !data) {
      console.warn("[DB settings fallback]", error?.message);
      return memSettings;
    }
    return data;
  }
  return memSettings;
}

export async function updateSettings(updates: Partial<PlatformSettings>): Promise<PlatformSettings> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("settings")
      .update(updates)
      .eq("key", "platform_settings")
      .select()
      .single();

    if (error) {
      console.error("[DB settings update error]", error.message);
      throw error;
    }
    return data;
  } else {
    memSettings = { ...memSettings, ...updates };
    return memSettings;
  }
}

export async function getProducts(): Promise<Product[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[DB products fetch error]", error.message);
      return memProducts.map(mapProductFromDb);
    }
    return (data || []).map(mapProductFromDb);
  }
  
  // Return descending sorted memory listings (featured products first)
  return [...memProducts].map(mapProductFromDb).sort((a, b) => {
    if (a.is_featured && !b.is_featured) return -1;
    if (!a.is_featured && b.is_featured) return 1;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });
}

export async function insertProduct(productData: Partial<Product>): Promise<Product> {
  // Parse clean numerical values
  const numericPrice = typeof productData.price === "number" 
    ? productData.price 
    : parseFloat(String(productData.price).replace(/[^0-9.]/g, "")) || 0;

  const resolvedImages = productData.image_urls && productData.image_urls.length > 0
    ? productData.image_urls
    : [productData.image || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800"];

  if (isSupabaseConfigured && supabase) {
    // Generate UUID or let Supabase make it
    const { data, error } = await supabase
      .from("products")
      .insert({
        seller_id: productData.seller_id,
        seller_username: productData.seller_username,
        name: productData.name || productData.title,
        description: productData.description || "",
        price: numericPrice,
        condition: productData.condition || "New",
        category: productData.category || "Phones",
        image_urls: resolvedImages,
        is_featured: !!productData.is_featured,
        click_count: 0,
        specs: productData.specs || {},
        created_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error("[DB product insertion error]", error.message);
      throw error;
    }
    return mapProductFromDb(data);
  } else {
    const newProduct: Product = {
      id: `mock_p_${Date.now()}`,
      seller_id: productData.seller_id || "user_a",
      seller_username: productData.seller_username || "@samson",
      name: productData.name || productData.title || "Custom product",
      title: productData.name || productData.title || "Custom product",
      description: productData.description || "",
      price: numericPrice,
      priceNumeric: numericPrice,
      category: productData.category || "Phones",
      condition: productData.condition || "New",
      image_urls: resolvedImages,
      image: resolvedImages[0],
      is_featured: !!productData.is_featured,
      click_count: 0,
      specs: productData.specs || {},
      created_at: new Date().toISOString()
    };
    memProducts.unshift(newProduct);
    return mapProductFromDb(newProduct);
  }
}

export async function incrementProductClicks(productId: string | number): Promise<Product> {
  if (isSupabaseConfigured && supabase) {
    // Let's do a reliable increment RPC or read-update
    const { data: current } = await supabase
      .from("products")
      .select("click_count")
      .eq("id", productId)
      .maybeSingle();

    const newClicks = (current?.click_count || 0) + 1;

    const { data, error } = await supabase
      .from("products")
      .update({ click_count: newClicks })
      .eq("id", productId)
      .select()
      .single();

    if (error) {
      console.error("[DB click increment update error]", error.message);
      throw error;
    }
    return mapProductFromDb(data);
  } else {
    const product = memProducts.find(p => p.id === productId);
    if (!product) throw new Error("Product metadata not found in transient database");
    product.click_count = (product.click_count || 0) + 1;
    return mapProductFromDb(product);
  }
}

export async function toggleProductFeature(productId: string | number): Promise<Product> {
  if (isSupabaseConfigured && supabase) {
    const { data: current } = await supabase
      .from("products")
      .select("is_featured")
      .eq("id", productId)
      .single();

    const { data, error } = await supabase
      .from("products")
      .update({ is_featured: !current?.is_featured })
      .eq("id", productId)
      .select()
      .single();

    if (error) {
      console.error("[DB feature toggler error]", error.message);
      throw error;
    }
    return mapProductFromDb(data);
  } else {
    const product = memProducts.find(p => p.id === productId);
    if (!product) throw new Error("Listing not matched in mock index");
    product.is_featured = !product.is_featured;
    return mapProductFromDb(product);
  }
}

export async function deleteProduct(productId: string | number): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", productId);

    if (error) {
      console.error("[DB product deletion fail]", error.message);
      return false;
    }
    return true;
  } else {
    const index = memProducts.findIndex(p => p.id === productId);
    if (index === -1) return false;
    memProducts.splice(index, 1);
    return true;
  }
}

export async function getUsers(): Promise<User[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[DB users query error]", error.message);
      return memUsers.map(mapUserFromDb);
    }
    return (data || []).map(mapUserFromDb);
  }
  return memUsers.map(mapUserFromDb);
}

export async function syncUser(userObj: { tg_id: string; username: string; full_name?: string; avatar_url?: string; is_admin?: boolean }): Promise<User> {
  if (isSupabaseConfigured && supabase) {
    // Check if user exists by tg_id
    const { data: existing, error: findError } = await supabase
      .from("users")
      .select("*")
      .eq("tg_id", userObj.tg_id)
      .maybeSingle();

    if (existing) {
      // Update info in case they changed it in telegram clients
      const updates: any = {};
      if (userObj.username && existing.username !== userObj.username) updates.username = userObj.username;
      if (userObj.full_name && existing.full_name !== userObj.full_name) updates.full_name = userObj.full_name;
      if (userObj.avatar_url && existing.avatar_url !== userObj.avatar_url) {
        updates.avatar_url = userObj.avatar_url;
        updates.avatar = userObj.avatar_url;
      }
      
      if (Object.keys(updates).length > 0) {
        const { data: updated } = await supabase
          .from("users")
          .update(updates)
          .eq("id", existing.id)
          .select()
          .single();
        return mapUserFromDb(updated || existing);
      }
      return mapUserFromDb(existing);
    }

    // Insert new user
    const newUserUuid = crypto.randomUUID ? crypto.randomUUID() : `u_${Date.now()}`;
    const insertObj = {
      id: newUserUuid,
      tg_id: userObj.tg_id,
      username: userObj.username,
      full_name: userObj.full_name || userObj.username,
      avatar_url: userObj.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200",
      is_admin: userObj.is_admin || false,
      subscription_expiry: null,
      can_post: true,
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from("users")
      .insert(insertObj)
      .select()
      .single();

    if (error) {
      console.error("[DB user registration signup error]", error.message);
      throw error;
    }
    return mapUserFromDb(data);
  } else {
    let user = memUsers.find(u => u.tg_id === userObj.tg_id);
    if (!user) {
      user = {
        id: `user_${Date.now()}`,
        tg_id: userObj.tg_id,
        username: userObj.username,
        full_name: userObj.full_name || userObj.username,
        avatar_url: userObj.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200",
        avatar: userObj.avatar_url || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200",
        subscription_expiry: null,
        can_post: true,
        is_admin: userObj.is_admin || false,
        created_at: new Date().toISOString()
      };
      memUsers.push(user);
    }
    return mapUserFromDb(user);
  }
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User> {
  if (isSupabaseConfigured && supabase) {
    const dbUpdates: any = {};
    if (updates.can_post !== undefined) dbUpdates.can_post = updates.can_post;
    if (updates.is_admin !== undefined) dbUpdates.is_admin = updates.is_admin;
    if (updates.subscription_expiry !== undefined) dbUpdates.subscription_expiry = updates.subscription_expiry;
    if (updates.full_name !== undefined) dbUpdates.full_name = updates.full_name;
    if (updates.avatar_url !== undefined) dbUpdates.avatar_url = updates.avatar_url;

    const { data, error } = await supabase
      .from("users")
      .update(dbUpdates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      console.error("[DB user modifier update error]", error.message);
      throw error;
    }
    return mapUserFromDb(data);
  } else {
    const user = memUsers.find(u => u.id === id);
    if (!user) throw new Error("Target user account not verified in persistent adapter catalog");
    
    if (updates.can_post !== undefined) user.can_post = updates.can_post;
    if (updates.is_admin !== undefined) user.is_admin = updates.is_admin;
    if (updates.subscription_expiry !== undefined) user.subscription_expiry = updates.subscription_expiry;
    if (updates.full_name !== undefined) user.full_name = updates.full_name;
    if (updates.avatar_url !== undefined) {
      user.avatar_url = updates.avatar_url;
      user.avatar = updates.avatar_url;
    }
    return mapUserFromDb(user);
  }
}

export async function getVerifications(): Promise<Verification[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("verifications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[DB fetch verifications failure]", error.message);
      return memVerifications.map(mapVerificationFromDb);
    }
    return (data || []).map(mapVerificationFromDb);
  }
  return memVerifications.map(mapVerificationFromDb);
}

export async function submitVerification(vObj: {
  seller_id: string;
  seller_username: string;
  screenshot_url: string;
  amount?: string;
  notes?: string;
}): Promise<Verification> {
  if (isSupabaseConfigured && supabase) {
    const newVerificationUuid = crypto.randomUUID ? crypto.randomUUID() : `v_${Date.now()}`;
    const insertObj = {
      id: newVerificationUuid,
      seller_id: vObj.seller_id,
      screenshot_url: vObj.screenshot_url,
      status: "pending",
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabase
      .from("verifications")
      .insert(insertObj)
      .select()
      .single();

    if (error) {
      console.error("[DB verification record write failure]", error.message);
      throw error;
    }
    return mapVerificationFromDb(data);
  } else {
    const newVerification: Verification = {
      id: `v_${Date.now()}`,
      seller_id: vObj.seller_id,
      seller_username: vObj.seller_username,
      screenshot_url: vObj.screenshot_url,
      status: "pending",
      notes: vObj.notes || "",
      amount: vObj.amount || "200 ETB",
      created_at: new Date().toISOString()
    };
    memVerifications.unshift(newVerification);
    return mapVerificationFromDb(newVerification);
  }
}

export async function approveVerification(id: string): Promise<Verification> {
  if (isSupabaseConfigured && supabase) {
    const { data: ticket, error: ticketError } = await supabase
      .from("verifications")
      .update({ status: "approved" })
      .eq("id", id)
      .select()
      .single();

    if (ticketError) {
      console.error("[DB approval stage ticket error]", ticketError.message);
      throw ticketError;
    }

    // Check associated seller user row and extend subscription by 30 days
    const { data: user } = await supabase
      .from("users")
      .select("*")
      .eq("id", ticket.seller_id)
      .single();

    if (user) {
      const currentExpiry = user.subscription_expiry ? new Date(user.subscription_expiry).getTime() : Date.now();
      const newExpiry = new Date(Math.max(currentExpiry, Date.now()) + 30 * 24 * 60 * 60 * 1000).toISOString();
      await supabase
        .from("users")
        .update({
          can_post: true,
          subscription_expiry: newExpiry
        })
        .eq("id", ticket.seller_id);
    }

    return mapVerificationFromDb(ticket);
  } else {
    const ticket = memVerifications.find(v => v.id === id);
    if (!ticket) throw new Error("Ticket was not registered in mock logs folder");
    ticket.status = "approved";

    const user = memUsers.find(u => u.id === ticket.seller_id);
    if (user) {
      user.can_post = true;
      const currentExpiry = user.subscription_expiry ? new Date(user.subscription_expiry).getTime() : Date.now();
      const newExpiry = new Date(Math.max(currentExpiry, Date.now()) + 30 * 24 * 60 * 60 * 1000).toISOString();
      user.subscription_expiry = newExpiry;
    }
    return mapVerificationFromDb(ticket);
  }
}

export async function rejectVerification(id: string, reason?: string): Promise<Verification> {
  if (isSupabaseConfigured && supabase) {
    const { data: ticket, error: ticketError } = await supabase
      .from("verifications")
      .update({ status: "rejected" })
      .eq("id", id)
      .select()
      .single();

    if (ticketError) {
      console.error("[DB reject stage write failed]", ticketError.message);
      throw ticketError;
    }
    return mapVerificationFromDb(ticket);
  } else {
    const ticket = memVerifications.find(v => v.id === id);
    if (!ticket) throw new Error("Ticket row does not exist.");
    ticket.status = "rejected";
    if (reason) ticket.notes = `Rejected: ${reason}`;
    return mapVerificationFromDb(ticket);
  }
}
