import React, { useEffect, useState } from "react";
import { User, Product, Verification, PlatformAnalytics, PlatformSettings, FeatureFlags } from "../types";
import SessionSimulator from "../components/SessionSimulator";
import BuyerHome from "../components/BuyerHome";
import ProductDetail from "../components/ProductDetail";
import SellerDashboard from "../components/SellerDashboard";
import AdminPanel from "../components/AdminPanel";
import AddProductModal from "../components/AddProductModal";
import { useTelegram } from "../hooks/useTelegram";
import { Home, LayoutDashboard, Shield, Landmark, X, Sparkles, RefreshCw } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [verifications, setVerifications] = useState<Verification[]>([]);
  const [restrictToVerified, setRestrictToVerified] = useState(false);
  const [settings, setSettings] = useState<PlatformSettings>({
    restrict_to_verified_sellers: false,
    categories: ["Phones", "Laptops", "Shoes"],
    cbe_account: "1000452317822",
    telebirr_wallet: "0912345678",
    payment_fee: "200 ETB",
    category_presets: {},
  });
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [analytics, setAnalytics] = useState<PlatformAnalytics>({
    totalUsers: 0,
    totalProducts: 4,
    totalClicks: 0,
    activeSellersCount: 1,
    pendingVerifications: 1,
  });

  const [features, setFeatures] = useState<FeatureFlags>({
    ENABLE_PAYWALL: false,
    ENABLE_POST_LIMITS: false,
  });

  const [activeTab, setActiveTab] = useState<"buyer" | "seller" | "admin" | "detail">("buyer");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showPaywallAlert, setShowPaywallAlert] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showSandbox, setShowSandbox] = useState<boolean>(() => {
    const saved = localStorage.getItem("miki_sandbox_visible");
    return saved === null ? true : saved === "true";
  });

  // Telegram Integration
  const { triggerHaptic, setupBackButton } = useTelegram((syncedUser) => {
    // Auto-login or select the Telegram synced user profile
    setCurrentUser(syncedUser);
    if (syncedUser.is_admin) {
      setActiveTab("admin");
    }
  });

  // Back Button Support for Details Screen Overlay
  useEffect(() => {
    if (selectedProduct) {
      setupBackButton(true, () => {
        triggerHaptic("light");
        setSelectedProduct(null);
      });
    } else {
      setupBackButton(false, () => {});
    }
  }, [selectedProduct]);

  const handleToggleSandbox = (val: boolean) => {
    if (triggerHaptic) triggerHaptic("light");
    setShowSandbox(val);
    localStorage.setItem("miki_sandbox_visible", String(val));
  };

  // Synchronize dynamic state from Express backend APIs
  const refreshData = async () => {
    try {
      setIsLoading(true);
      const [pRes, uRes, vRes, sRes, aRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/users"),
        fetch("/api/verifications"),
        fetch("/api/settings"),
        fetch("/api/analytics"),
      ]);

      if (pRes.ok) setProducts(await pRes.json());
      if (uRes.ok) {
        const usersList: User[] = await uRes.json();
        setUsers(usersList);
        
        // Retain current session representation
        if (currentUser) {
          const freshUser = usersList.find(u => u.id === currentUser.id);
          if (freshUser) {
            setCurrentUser(freshUser);
          }
        } else {
          // Default to the Guest Buyer
          const defaultBuyer = usersList.find(u => u.id === "user_buyer");
          if (defaultBuyer) setCurrentUser(defaultBuyer);
        }
      }
      if (vRes.ok) setVerifications(await vRes.json());
      if (sRes.ok) {
        const settingsData = await sRes.json();
        setRestrictToVerified(settingsData.restrict_to_verified_sellers);
        setSettings(settingsData);
        
        // Keep simulated paywall feature flag in sync with settings DB
        setFeatures(prev => ({
          ...prev,
          ENABLE_PAYWALL: settingsData.restrict_to_verified_sellers,
        }));
      }
      if (aRes.ok) setAnalytics(await aRes.json());
      
      setIsLoading(false);
    } catch (err) {
      console.error("API Fetch Error:", err);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleSelectUser = (user: User) => {
    if (triggerHaptic) triggerHaptic("medium");
    setCurrentUser(user);
    if (user.is_admin) {
      setActiveTab("admin");
    } else {
      setActiveTab("buyer");
    }
    setSelectedProduct(null);
  };

  const handleFeatureChange = (newFeatures: FeatureFlags) => {
    if (triggerHaptic) triggerHaptic("light");
    setFeatures(newFeatures);
    // Sync simulated paywall flag to platform gate settings DB!
    handleToggleRestrict(newFeatures.ENABLE_PAYWALL);
  };

  // 1. ADD NEW PRODUCT ACTION
  const handlePublishProduct = async (productData: Partial<Product>) => {
    try {
      const resp = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productData),
      });

      if (resp.ok) {
        setIsAddModalOpen(false);
        await refreshData();
        setActiveTab("buyer");
      } else {
        const err = await resp.json();
        console.error("Post failed:", err);
        if (err.code === "VERIFICATION_REQUIRED") {
          setIsAddModalOpen(false);
          setShowPaywallAlert(true);
        } else {
          alert(`Could not save listing: ${err.error}`);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 2. LEAD ENGAGEMENT / CLICKS LOGGER
  const handleIncrementClick = async (productId: string | number) => {
    try {
      const resp = await fetch(`/api/products/${productId}/click`, { method: "POST" });
      if (resp.ok) {
        const updatedProduct: Product = await resp.json();
        // Update product list
        setProducts((prev) =>
          prev.map((p) => (p.id === productId ? updatedProduct : p))
        );
        // Sync analytical indices on back-end
        const aRes = await fetch("/api/analytics");
        if (aRes.ok) setAnalytics(await aRes.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 3. SELLER PROOFS SUBMISSION ticket
  const handleSubmitVerification = async (data: { screenshot_url: string; amount: string; notes: string }) => {
    if (!currentUser) return;
    try {
      const resp = await fetch("/api/verifications/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          seller_id: currentUser.id,
          seller_username: `@${currentUser.username}`,
          screenshot_url: data.screenshot_url,
          amount: data.amount,
          notes: data.notes,
        }),
      });

      if (resp.ok) {
        await refreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 4. ADMIN VERIFICATION ACTIONS
  const handleApproveVerification = async (ticketId: string) => {
    try {
      const resp = await fetch(`/api/verifications/${ticketId}/approve`, { method: "POST" });
      if (resp.ok) {
        await refreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectVerification = async (ticketId: string, reason: string) => {
    try {
      const resp = await fetch(`/api/verifications/${ticketId}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });
      if (resp.ok) {
        await refreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 5. ADMIN INVENTORY ACTIONS
  const handleDeleteListing = async (productId: string | number) => {
    try {
      const resp = await fetch(`/api/products/${productId}`, { method: "DELETE" });
      if (resp.ok) {
        await refreshData();
        if (selectedProduct?.id === productId) {
          setSelectedProduct(null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleFeature = async (productId: string | number) => {
    try {
      const resp = await fetch(`/api/products/${productId}/toggle-feature`, { method: "POST" });
      if (resp.ok) {
        await refreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateUserRole = async (userId: string, updates: Partial<User>) => {
    try {
      const resp = await fetch("/api/users/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: userId, ...updates }),
      });
      if (resp.ok) {
        await refreshData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 6. ADMIN-TOGGLE SYSTEM CONTROL
  const handleUpdateSettings = async (updates: Partial<PlatformSettings>) => {
    try {
      const resp = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (resp.ok) {
        await refreshData();
      }
    } catch (err) {
      console.error("Error updating settings:", err);
    }
  };

  const handleToggleRestrict = (newValue: boolean) => {
    handleUpdateSettings({ restrict_to_verified_sellers: newValue });
  };

  return (
    <div className="min-h-screen bg-white text-slate-800 font-sans flex flex-col items-center scrollbar-hide antialiased selection:bg-blue-600/10">
      
      {/* 1. TMA CLIENT SANDBOX INTERACTIVE TOOLBAR */}
      {showSandbox && (
        <SessionSimulator
          currentUser={currentUser}
          users={users}
          onSelectUser={handleSelectUser}
          restrictToVerified={restrictToVerified}
          onRefreshData={refreshData}
          onHide={() => handleToggleSandbox(false)}
          features={features}
          onChangeFeatures={handleFeatureChange}
        />
      )}

      {/* MAIN LAYOUT CANVAS */}
      <div className="w-full max-w-4xl px-4 py-6 md:py-8 flex-grow">
        
        {/* APP BRAND HEADER & NAVIGATION CONTAINER */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 pb-5 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-[#2563EB] to-[#1E40AF] rounded-xl flex items-center justify-center shadow-md border border-blue-500/20">
              <span className="text-xl font-black text-white">M</span>
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black tracking-tight bg-gradient-to-r from-blue-600 to-indigo-650 bg-clip-text text-transparent italic select-none">
                  MIKI MARKET
                </h1>
                <span className="text-[8px] bg-blue-105 text-blue-600 bg-blue-50 font-black px-1.5 py-0.5 rounded border border-blue-150">
                  TMA
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 font-bold uppercase tracking-wider">
                MEMBER MARKETPLACE & ENGAGEMENT TRENDS
              </p>
            </div>
          </div>

          {/* Navigation controls */}
          <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 justify-start items-center gap-1 w-full sm:w-auto shadow-inner">
            <button
              id="tab-btn-buyer"
              onClick={() => {
                if (triggerHaptic) triggerHaptic("light");
                setActiveTab("buyer");
                setSelectedProduct(null);
              }}
              className={`flex-grow sm:flex-grow-0 px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all select-none cursor-pointer duration-200 active:scale-95 ${
                activeTab === "buyer" && !selectedProduct
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-205"
              }`}
            >
              <Home size={13} /> Home
            </button>
            <button
              id="tab-btn-seller"
              onClick={() => {
                if (triggerHaptic) triggerHaptic("light");
                setActiveTab("seller");
                setSelectedProduct(null);
              }}
              className={`flex-grow sm:flex-grow-0 px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all select-none cursor-pointer duration-200 active:scale-95 ${
                activeTab === "seller" && !selectedProduct
                  ? "bg-blue-600 text-white shadow-md"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-205"
              }`}
            >
              <LayoutDashboard size={13} /> Seller Hub
            </button>
            
            {currentUser?.is_admin && (
              <button
                id="tab-btn-admin"
                onClick={() => {
                  if (triggerHaptic) triggerHaptic("light");
                  setActiveTab("admin");
                  setSelectedProduct(null);
                }}
                className={`flex-grow sm:flex-grow-0 px-4 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all select-none cursor-pointer duration-200 active:scale-95 ${
                  activeTab === "admin" && !selectedProduct
                    ? "bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md"
                    : "text-slate-500 hover:text-red-600"
                }`}
              >
                <Shield size={13} /> Control Admin
              </button>
            )}
          </div>
        </div>

        {/* LOADING VIEWS */}
        {isLoading && products.length === 0 ? (
          <div className="py-24 text-center space-y-4">
            <RefreshCw size={28} className="mx-auto text-blue-500 animate-spin" />
            <p className="text-xs text-slate-450 font-mono tracking-wider uppercase font-black">Connecting Database...</p>
          </div>
        ) : (
          <main className="pb-16">
            <AnimatePresence mode="wait">
              {selectedProduct ? (
                <ProductDetail
                  key="detail-screen"
                  product={selectedProduct}
                  onBack={() => {
                    if (triggerHaptic) triggerHaptic("light");
                    setSelectedProduct(null);
                  }}
                  onIncrementClick={handleIncrementClick}
                  currentUser_username={currentUser?.username}
                  triggerHaptic={triggerHaptic}
                />
              ) : activeTab === "buyer" ? (
                <BuyerHome
                  key="buyer-screen"
                  products={products}
                  currentUser={currentUser}
                  onOpenAddModal={() => {
                    if (triggerHaptic) triggerHaptic("light");
                    setIsAddModalOpen(true);
                  }}
                  onSelectProduct={(p) => {
                    if (triggerHaptic) triggerHaptic("light");
                    setSelectedProduct(p);
                  }}
                  restrictToVerified={restrictToVerified}
                  onTriggerPaywall={() => {
                    if (triggerHaptic) triggerHaptic("warning");
                    setShowPaywallAlert(true);
                  }}
                  categories={settings.categories}
                  triggerHaptic={triggerHaptic}
                />
              ) : activeTab === "seller" ? (
                <SellerDashboard
                  key="seller-screen"
                  currentUser={currentUser}
                  products={products}
                  onDeleteProduct={handleDeleteListing}
                  onSubmitVerification={handleSubmitVerification}
                  verifications={verifications}
                  settings={settings}
                  onOpenAddModal={() => {
                    if (triggerHaptic) triggerHaptic("light");
                    setIsAddModalOpen(true);
                  }}
                  showSandbox={showSandbox}
                  features={features}
                  triggerHaptic={triggerHaptic}
                />
              ) : (
                <AdminPanel
                  key="admin-screen"
                  analytics={analytics}
                  verifications={verifications}
                  users={users}
                  products={products}
                  restrictToVerified={restrictToVerified}
                  onToggleRestrict={handleToggleRestrict}
                  onApproveVerification={handleApproveVerification}
                  onRejectVerification={handleRejectVerification}
                  onDeleteListing={handleDeleteListing}
                  onToggleFeature={handleToggleFeature}
                  onUpdateUserRole={handleUpdateUserRole}
                  settings={settings}
                  onUpdateSettings={handleUpdateSettings}
                  triggerHaptic={triggerHaptic}
                />
              )}
            </AnimatePresence>
          </main>
        )}
      </div>

      {/* ADD ADVERTISEMENT MODAL */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handlePublishProduct}
        currentUser={currentUser}
        categories={settings.categories}
        settings={settings}
        triggerHaptic={triggerHaptic}
      />

      {/* PAYWALL TOAST/BANNER MODAL INSIGHTS */}
      <AnimatePresence>
        {showPaywallAlert && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 z-50">
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 10 }}
              className="bg-white border border-slate-200 p-6 rounded-3xl max-w-sm text-left shadow-2xl relative"
            >
              <button
                onClick={() => {
                  if (triggerHaptic) triggerHaptic("light");
                  setShowPaywallAlert(false);
                }}
                className="absolute top-4 right-4 p-1.5 hover:bg-slate-100 text-slate-400 hover:text-slate-705 rounded-xl transition-all"
              >
                <X size={14} />
              </button>

              <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-4 border border-blue-100">
                <Sparkles size={20} className="animate-pulse" />
              </div>

              <h2 className="text-sm font-extrabold text-slate-900 mb-2 tracking-tight">
                Premium Verification Gate
              </h2>
              
              <p className="text-[11px] text-slate-500 leading-relaxed mb-4">
                The administrator of Miki Market limits feed listing privileges to verified subscriber members only. Free post slot counts have expired.
              </p>

              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 mb-5 text-[11px] leading-relaxed text-slate-600">
                <p className="font-extrabold text-slate-800 pb-1.5 flex items-center gap-1.5 border-b border-slate-200 mb-2 font-sans text-[10px] uppercase tracking-wide">
                  🏦 Wire Bank Accounts Details
                </p>
                <div className="space-y-1 font-mono text-[10px] text-slate-700">
                  <p>Promo Access Price Fee: <span className="text-emerald-600 font-bold">{settings.payment_fee}</span></p>
                  <p>Bank CBE Account: <span className="text-slate-900 font-bold select-all">{settings.cbe_account}</span></p>
                  <p>Wallet Telebirr Num: <span className="text-slate-900 font-bold select-all">{settings.telebirr_wallet}</span></p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    if (triggerHaptic) triggerHaptic("success");
                    setShowPaywallAlert(false);
                    setActiveTab("seller");
                  }}
                  className="bg-[#2563EB] hover:bg-blue-500 text-white py-3 rounded-xl text-xs font-bold text-center transition-all cursor-pointer"
                >
                  Confirm & Request Pro
                </button>
                <button
                  onClick={() => {
                    if (triggerHaptic) triggerHaptic("light");
                    setShowPaywallAlert(false);
                  }}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl text-xs font-bold border border-slate-200"
                >
                  Bypass/Dismiss
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* FLOAT BUTTON: TRIGGER IF COLLAPSED */}
      {!showSandbox && (
        <button
          onClick={() => handleToggleSandbox(true)}
          className="fixed bottom-6 left-6 z-40 bg-slate-950 hover:bg-slate-900 text-[10px] text-slate-205 border border-slate-850 hover:text-white px-3.5 py-3 rounded-2xl font-bold uppercase tracking-wider shadow-2xl active:scale-95 transition-transform flex items-center gap-1.5"
        >
          ⚙️ Sandbox Simulation
        </button>
      )}
    </div>
  );
}
