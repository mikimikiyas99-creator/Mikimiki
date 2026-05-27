import React, { useState, useEffect } from "react";
import { Product, User, Verification, PlatformAnalytics, PlatformSettings } from "../types";
import { Shield, Sparkles, Check, X, Trash2, ToggleLeft, ToggleRight, Plus, Save } from "lucide-react";
import { motion } from "motion/react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const CATEGORY_PRESETS: Record<string, { image: string; specs: Record<string, string> }> = {
  Phones: {
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800",
    specs: {
      storage: "128GB",
      ram: "8GB",
      battery: "4500 mAh",
      display: "6.1 inch Liquid Retina",
    },
  },
  Laptops: {
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=800",
    specs: {
      cpu: "Intel Core i7",
      ram: "16GB RAM",
      storage: "512GB SSD",
      gpu: "RTX 3050",
    },
  },
  Shoes: {
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800",
    specs: {
      brand: "Nike Air",
      size: "42",
      color: "Scarlet Crimson",
      material: "Mesh Breathing Fibers",
    },
  },
};

interface AdminPanelProps {
  analytics: PlatformAnalytics;
  verifications: Verification[];
  users: User[];
  products: Product[];
  restrictToVerified: boolean;
  onToggleRestrict: (active: boolean) => void;
  onApproveVerification: (id: string) => void;
  onRejectVerification: (id: string, reason: string) => void;
  onDeleteListing: (id: string | number) => void;
  onToggleFeature: (id: string | number) => void;
  onUpdateUserRole: (id: string, updates: Partial<User>) => void;
  settings: PlatformSettings;
  onUpdateSettings: (newSettings: Partial<PlatformSettings>) => void;
  triggerHaptic?: (type?: "light" | "medium" | "heavy" | "success" | "warning" | "error") => void;
  key?: string;
}

export default function AdminPanel({
  analytics,
  verifications,
  users,
  products,
  restrictToVerified,
  onToggleRestrict,
  onApproveVerification,
  onRejectVerification,
  onDeleteListing,
  onToggleFeature,
  onUpdateUserRole,
  settings,
  onUpdateSettings,
  triggerHaptic,
}: AdminPanelProps) {
  const [rejectReason, setRejectReason] = useState<Record<string, string>>({});
  const [activeTab, setActiveTab] = useState<"queue" | "inventory" | "users">("queue");

  // Local settings fields state
  const [newCategory, setNewCategory] = useState("");
  const [cbeAccount, setCbeAccount] = useState(settings?.cbe_account || "");
  const [telebirrWallet, setTelebirrWallet] = useState(settings?.telebirr_wallet || "");
  const [paymentFee, setPaymentFee] = useState(settings?.payment_fee || "");
  const [saveSuccess, setSaveSuccess] = useState(false);

  // States for customizing presets details
  const [selectedCategorySpec, setSelectedCategorySpec] = useState(settings?.categories?.[0] || "Phones");
  const [newSpecKey, setNewSpecKey] = useState("");
  const [newSpecVal, setNewSpecVal] = useState("");

  useEffect(() => {
    if (settings) {
      setCbeAccount(settings.cbe_account || "");
      setTelebirrWallet(settings.telebirr_wallet || "");
      setPaymentFee(settings.payment_fee || "");
      if (settings.categories && settings.categories.length > 0 && !settings.categories.includes(selectedCategorySpec)) {
        setSelectedCategorySpec(settings.categories[0]);
      }
    }
  }, [settings]);

  // Map category data for Recharts bar chart representation
  const rechartsData = (settings?.categories || ["Phones", "Laptops", "Shoes"]).map((cat) => {
    const catProds = products.filter((p) => p.category === cat);
    const totalClicks = catProds.reduce((sum, p) => sum + (p.click_count || 0), 0);
    return {
      name: cat,
      listings: catProds.length,
      clicks: totalClicks,
    };
  });

  const pendingTickets = verifications.filter((v) => v.status === "pending" || v.status === "Pending");

  const handleApprove = (id: string) => {
    if (triggerHaptic) triggerHaptic("success");
    onApproveVerification(id);
  };

  const handleRejectSubmit = (id: string) => {
    if (triggerHaptic) triggerHaptic("warning");
    const reason = rejectReason[id] || "Details did not match bank transfer records.";
    onRejectVerification(id, reason);
    setRejectReason((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleBanToggle = (user: User) => {
    if (triggerHaptic) triggerHaptic("medium");
    const isBanned = user.status === "banned";
    onUpdateUserRole(user.id, {
      status: isBanned ? "standard" : "banned",
      can_post: !isBanned,
    } as any);
  };

  const handleExtendDays = (user: User) => {
    if (triggerHaptic) triggerHaptic("success");
    const currentExpiry = user.subscription_expiry ? new Date(user.subscription_expiry).getTime() : Date.now();
    const newExpiry = new Date(Math.max(currentExpiry, Date.now()) + 30 * 24 * 60 * 60 * 1000).toISOString();
    onUpdateUserRole(user.id, {
      subscription_expiry: newExpiry,
      can_post: true,
      status: "active",
    } as any);
  };

  const handleDeleteProductClick = (id: string | number) => {
    if (triggerHaptic) triggerHaptic("warning");
    if (confirm("Are you sure you want to delete this listing from the feed?")) {
      onDeleteListing(id);
    }
  };

  const handleToggleFeatureClick = (id: string | number) => {
    if (triggerHaptic) triggerHaptic("light");
    onToggleFeature(id);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 text-left pb-12"
    >
      {/* Analytics KPIs Row */}
      <div>
        <h2 className="text-xs font-black text-slate-500 tracking-wider uppercase flex items-center gap-2 mb-3.5">
          <Shield size={14} className="text-blue-600" />
          Miki Market Administrative Oversight
        </h2>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white p-4 rounded-3xl border border-slate-205 shadow-xs flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold">👤</div>
            <div>
              <span className="text-[8px] text-slate-400 block uppercase font-bold">Users</span>
              <span className="text-base font-black font-mono text-slate-800">{analytics.totalUsers || users.length}</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-205 shadow-xs flex items-center gap-3">
            <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center font-bold">📦</div>
            <div>
              <span className="text-[8px] text-slate-400 block uppercase font-bold">Products</span>
              <span className="text-base font-black font-mono text-slate-800">{analytics.totalProducts || products.length}</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-205 shadow-xs flex items-center gap-3">
            <div className="w-8 h-8 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center font-bold">🔥</div>
            <div>
              <span className="text-[8px] text-slate-400 block uppercase font-bold">Click Leads</span>
              <span className="text-base font-black font-mono text-neutral-800">
                {products.reduce((sum, p) => sum + (p.click_count || 0), 0)}
              </span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-3xl border border-slate-205 shadow-xs flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-bold">⏳</div>
            <div>
              <span className="text-[8px] text-slate-400 block uppercase font-bold">Pending verifications</span>
              <span className="text-base font-black font-mono text-slate-800">{pendingTickets.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recharts Analytics Distribution Graph */}
      <div className="bg-white p-5 rounded-3xl border border-slate-202 border-slate-200 shadow-xs space-y-4">
        <div>
          <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-widest block">Core Market Demand Distribution</span>
          <h3 className="text-xs font-black text-slate-800">Product Categories & Click Engagements</h3>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rechartsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="name" fontSize={9} stroke="#94A3B8" tickLine={false} />
              <YAxis fontSize={9} stroke="#94A3B8" tickLine={false} />
              <Tooltip cursor={{ fill: "#F8FAFC" }} />
              <Legend wrapperStyle={{ fontSize: 9, paddingTop: 10 }} />
              <Bar dataKey="clicks" name="Customer Click Leads" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="listings" name="Listed Inventory count" fill="#10B981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* System Paywall Controls Toggle */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="max-w-md">
          <h3 className="text-xs font-black uppercase text-slate-800 flex items-center gap-1.5">
            ⚙️ Enforced Global Posting Paywall Gate
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
            When turned ON, only sellers who paid subscription can post listings. Our simulation mode's feature flags override this logic based on your scenario setup.
          </p>
        </div>

        <button
          id="btn-toggle-paywall"
          onClick={() => {
            if (triggerHaptic) triggerHaptic("light");
            onToggleRestrict(!restrictToVerified);
          }}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all active:scale-95 border cursor-pointer select-none ${
            restrictToVerified
              ? "bg-rose-50 text-rose-650 border-rose-100 hover:bg-rose-100/40"
              : "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100/40"
          }`}
        >
          {restrictToVerified ? (
            <span className="flex items-center gap-1.5">
              <ToggleRight size={18} className="text-rose-600" /> Paywall Gate: ACTIVE (Promo)
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <ToggleLeft size={18} className="text-emerald-500" /> Paywall Gate: BYPASS/FREE
            </span>
          )}
        </button>
      </div>

      {/* Setup Finance bank detail parameters */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Category manager */}
        <div className="space-y-3.5">
          <div>
            <h4 className="text-[10px] uppercase font-black text-slate-400 tracking-wider">🏷️ Category Management</h4>
            <p className="text-[11px] text-slate-500">Insert category tags sellers use on Miki Market listings.</p>
          </div>

          <div className="flex flex-wrap gap-1 bg-slate-50 p-3 rounded-2xl border border-slate-100 min-h-[44px] items-center">
            {settings?.categories?.map((c) => (
              <div key={c} className="bg-white text-slate-700 border border-slate-200 text-[10px] font-bold px-2 py-1 rounded-xl uppercase flex items-center gap-1.5 shadow-xs">
                <span>{c}</span>
                <button
                  type="button"
                  onClick={() => {
                    const updated = settings.categories.filter((x) => x !== c);
                    onUpdateSettings({ categories: updated });
                  }}
                  className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-0.5 rounded"
                >
                  <X size={10} />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="e.g. Tablets, Watches..."
              className="flex-grow bg-slate-50 border border-slate-200 px-3 py-2 text-xs rounded-xl focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                const term = newCategory.trim();
                if (!term) return;
                const updated = [...(settings?.categories || []), term];
                onUpdateSettings({ categories: updated });
                setNewCategory("");
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white gap-1 px-4.5 rounded-xl text-xs font-bold active:scale-95 transition-all flex items-center cursor-pointer"
            >
              <Plus size={14} /> Add
            </button>
          </div>
        </div>

        {/* Bank settings */}
        <div className="space-y-3.5 border-t md:border-t-0 md:border-l border-slate-150 pt-4 md:pt-0 md:pl-5">
          <div>
            <h4 className="text-[10px] uppercase font-black text-slate-400 tracking-wider">🏦 Bank Details Setup</h4>
            <p className="text-[11px] text-slate-500">Receipt upload instructions shown to sellers.</p>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[8px] uppercase text-slate-450 font-bold block mb-1">CBE Account</label>
                <input
                  type="text"
                  value={cbeAccount}
                  onChange={(e) => setCbeAccount(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-205 p-2 text-xs rounded-xl font-mono text-slate-800"
                />
              </div>
              <div>
                <label className="text-[8px] uppercase text-slate-450 font-bold block mb-1">Telebirr Wallet</label>
                <input
                  type="text"
                  value={telebirrWallet}
                  onChange={(e) => setTelebirrWallet(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-205 p-2 text-xs rounded-xl font-mono text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="text-[8px] uppercase text-slate-455 font-bold block mb-1">Subscription Price Fee</label>
              <input
                type="text"
                value={paymentFee}
                onChange={(e) => setPaymentFee(e.target.value)}
                className="w-full bg-slate-50 border border-slate-205 p-2 text-xs rounded-xl text-slate-850"
              />
            </div>

            <div className="flex justify-between items-center text-[10px] font-bold">
              {saveSuccess && <span className="text-emerald-650">Config updated and saved successfully!</span>}
              <button
                type="button"
                onClick={() => {
                  onUpdateSettings({
                    cbe_account: cbeAccount,
                    telebirr_wallet: telebirrWallet,
                    payment_fee: paymentFee,
                  });
                  setSaveSuccess(true);
                  setTimeout(() => setSaveSuccess(false), 3000);
                }}
                className="bg-slate-900 hover:bg-slate-850 text-white gap-1 px-4.5 py-2 rounded-xl text-xs font-bold active:scale-95 transition-all flex items-center ml-auto"
              >
                <Save size={12} /> Save
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Controls Subsection Tabs */}
      <div className="flex border-b border-slate-200 pb-0.5 gap-2.5">
        <button
          onClick={() => setActiveTab("queue")}
          className={`px-3 py-1.5 text-xs font-bold relative transition-all cursor-pointer ${
            activeTab === "queue" ? "text-blue-600" : "text-slate-500"
          }`}
        >
          Pending Verifications ({pendingTickets.length})
          {activeTab === "queue" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />}
        </button>
        <button
          onClick={() => setActiveTab("inventory")}
          className={`px-3 py-1.5 text-xs font-bold relative transition-all cursor-pointer ${
            activeTab === "inventory" ? "text-blue-600" : "text-slate-500"
          }`}
        >
          Feed Management ({products.length})
          {activeTab === "inventory" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />}
        </button>
        <button
          onClick={() => setActiveTab("users")}
          className={`px-3 py-1.5 text-xs font-bold relative transition-all cursor-pointer ${
            activeTab === "users" ? "text-blue-600" : "text-slate-500"
          }`}
        >
          User Accounts Control ({users.length})
          {activeTab === "users" && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />}
        </button>
      </div>

      {/* Screen 1: Verification Queue */}
      {activeTab === "queue" && (
        <div className="space-y-4">
          {pendingTickets.length === 0 ? (
            <div className="bg-white p-10 border border-slate-200 text-center text-xs text-slate-400 rounded-3xl">
              No verification submissions pending overview in the system.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {pendingTickets.map((tc) => (
                <div key={tc.id} className="bg-white border border-slate-200 rounded-3xl overflow-hidden flex flex-col md:flex-row shadow-sm">
                  <div className="w-full md:w-44 aspect-video md:aspect-[4/3] bg-slate-100 overflow-hidden relative">
                    <img src={tc.screenshot_url} alt="" className="w-full h-full object-cover" />
                    <span className="absolute bottom-2 left-2 bg-black/70 px-2 py-0.5 rounded text-[8px] text-white font-mono">Screenshot Slip</span>
                  </div>

                  <div className="p-4 flex-grow flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start text-xs mb-2">
                        <div>
                          <span className="text-[8px] text-slate-400 block uppercase font-bold">Seller</span>
                          <strong className="text-slate-800">@{tc.seller_username}</strong>
                        </div>
                        <div className="text-right">
                          <span className="text-[8px] text-slate-400 block uppercase font-bold">Transfer Amount</span>
                          <span className="text-emerald-600 font-extrabold font-mono">{tc.amount || "200 ETB"}</span>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 rounded-2xl text-[11px] border border-slate-100 mb-3 text-slate-600 whitespace-pre-wrap leading-relaxed">
                        {tc.notes || "No extra reference notes provided by the seller."}
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      <input
                        type="text"
                        placeholder="Rejection details notes (sent if rejected)..."
                        value={rejectReason[tc.id] || ""}
                        onChange={(e) => setRejectReason({ ...rejectReason, [tc.id]: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-xl text-xs"
                      />

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleApprove(tc.id)}
                          className="flex-grow bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-xl text-[11px] font-black uppercase transition-all shadow-xs cursor-pointer"
                        >
                          Approve Verification (Activate subscription)
                        </button>
                        <button
                          onClick={() => handleRejectSubmit(tc.id)}
                          className="bg-rose-50 hover:bg-rose-100 text-rose-650 border border-rose-150 px-4 py-2.5 rounded-xl text-[11px] font-bold transition-all cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Screen 2: Feed Moderation */}
      {activeTab === "inventory" && (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-655 text-slate-600">
              <thead className="bg-slate-50 text-[8px] uppercase tracking-wider text-slate-405 text-slate-500 border-b border-slate-200 font-black">
                <tr>
                  <th className="p-3">Cover</th>
                  <th className="p-3">Details</th>
                  <th className="p-3">Seller</th>
                  <th className="p-3">Impressions</th>
                  <th className="p-3">Featured Accent</th>
                  <th className="p-3 text-center">Mod Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => {
                  const imageSrc = p.image_urls && p.image_urls.length > 0 
                    ? p.image_urls[0] 
                    : (p.image || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800");

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3">
                        <img src={imageSrc} alt="" className="w-8 h-8 object-cover rounded-xl border border-slate-100 bg-slate-100" />
                      </td>
                      <td className="p-3">
                        <span className="font-extrabold text-slate-800 block truncate max-w-[120px]">{p.name || p.title}</span>
                        <span className="font-bold text-blue-600 text-[10px] font-mono">{typeof p.price === "number" ? `${p.price.toLocaleString()} ETB` : p.price}</span>
                      </td>
                      <td className="p-3 text-slate-500 font-medium">@{String(p.seller_username).replace("@", "")}</td>
                      <td className="p-3 font-mono font-bold text-slate-600">🔥 {p.click_count || 0} clicks</td>
                      <td className="p-3">
                        {p.is_featured ? (
                          <span className="bg-blue-50 text-blue-600 text-[8px] font-black uppercase px-2 py-0.5 border border-blue-105 rounded-lg flex items-center gap-0.5 w-max">
                            <Sparkles size={8} /> Featured
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[9px]">Normal Feed</span>
                        )}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleToggleFeatureClick(p.id)}
                            className={`px-2 py-1.5 rounded-xl border text-[9px] font-black uppercase transition-all ${
                              p.is_featured ? "bg-slate-100 border-slate-200 text-slate-500" : "bg-blue-50 border-blue-100 text-blue-600"
                            }`}
                          >
                            Toggle Featured
                          </button>
                          <button
                            onClick={() => handleDeleteProductClick(p.id)}
                            className="p-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 rounded-xl transition-all"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Screen 3: Users moderation status */}
      {activeTab === "users" && (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[8px] uppercase tracking-wider text-slate-500 border-b border-slate-200 font-black">
                <tr>
                  <th className="p-3">User Profile</th>
                  <th className="p-3">Post Permissions</th>
                  <th className="p-3">Subscription End</th>
                  <th className="p-3 text-center">Subscription Controls</th>
                  <th className="p-3 text-center">Security Options</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const checkPrime = u.subscription_expiry && new Date(u.subscription_expiry).getTime() > Date.now();
                  const isBanned = u.status === "banned" || u.status === "standard" && !u.can_post && !u.subscription_expiry; // mock check compatibility
                  
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/30 transition-colors">
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <img src={u.avatar_url || u.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200"} alt="" className="w-6 h-6 rounded-full border border-slate-100" />
                          <div>
                            <span className="font-extrabold text-slate-800 block">@{u.username}</span>
                            <span className="text-[9px] text-slate-400 block font-mono">TG_ID: {u.tg_id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        {u.is_admin ? (
                          <span className="text-[9px] text-rose-600 font-black uppercase flex items-center gap-0.5"><Shield size={10} /> Owner</span>
                        ) : isBanned ? (
                          <span className="text-[9px] text-rose-550 border border-rose-100 bg-rose-50 px-1.5 py-0.5 rounded-md font-bold uppercase">BANNED</span>
                        ) : u.can_post ? (
                          <span className="text-[9px] text-emerald-600 font-bold uppercase">Posting allowed</span>
                        ) : (
                          <span className="text-[9px] text-amber-500 font-bold uppercase">Posting Denied</span>
                        )}
                      </td>
                      <td className="p-3 font-mono font-semibold text-[10px]">
                        {checkPrime ? (
                          <span className="text-emerald-600 font-bold">{new Date(u.subscription_expiry!).toLocaleDateString()}</span>
                        ) : u.subscription_expiry ? (
                          <span className="text-rose-500 font-semibold text-[9px]">EXPIRED ({new Date(u.subscription_expiry).toLocaleDateString()})</span>
                        ) : (
                          <span className="text-slate-400">None</span>
                        )}
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => handleExtendDays(u)}
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-100 text-[10px] font-extrabold px-2.5 py-1 rounded-xl transition-all cursor-pointer"
                        >
                          Extend +30 Days
                        </button>
                      </td>
                      <td className="p-3 text-center">
                        {!u.is_admin && (
                          <button
                            onClick={() => handleBanToggle(u)}
                            className={`px-2.5 py-1.5 rounded-xl border text-[9px] font-black uppercase transition-all cursor-pointer ${
                              isBanned ? "bg-slate-100 border-slate-200 text-slate-500" : "bg-red-50 hover:bg-red-100 text-red-500 border-red-100"
                            }`}
                          >
                            {isBanned ? "Unban" : "Ban Seller"}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </motion.div>
  );
}
