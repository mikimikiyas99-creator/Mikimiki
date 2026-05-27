import React, { useState } from "react";
import { Product, User, Verification, PlatformSettings, FeatureFlags } from "../types";
import { Sparkles, BarChart2, Trash2, Landmark, HelpCircle, Activity, LayoutList } from "lucide-react";
import { motion } from "motion/react";

interface SellerDashboardProps {
  currentUser: User | null;
  products: Product[];
  onDeleteProduct: (id: string | number) => void;
  onSubmitVerification: (data: { screenshot_url: string; amount: string; notes: string }) => void;
  verifications: Verification[];
  settings?: PlatformSettings;
  onOpenAddModal: () => void;
  showSandbox: boolean;
  features: FeatureFlags;
  triggerHaptic?: (type?: "light" | "medium" | "heavy" | "success" | "warning" | "error") => void;
  key?: string;
}

export default function SellerDashboard({
  currentUser,
  products,
  onDeleteProduct,
  onSubmitVerification,
  verifications,
  settings,
  onOpenAddModal,
  showSandbox,
  features,
  triggerHaptic,
}: SellerDashboardProps) {
  const [formAmount, setFormAmount] = useState(settings?.payment_fee || "200 ETB");
  const [formNotes, setFormNotes] = useState("");
  const [formScreenshot, setFormScreenshot] = useState("");
  const [useSimulatedImage, setUseSimulatedImage] = useState(true);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  if (!currentUser) return null;

  // Filter listings belonging to the current user
  const sellerProducts = products.filter((p) => p.seller_id === currentUser.id);

  // Calculate stats
  const totalMyClicks = sellerProducts.reduce((sum, p) => sum + (p.click_count || 0), 0);
  const mostViewedProduct = [...sellerProducts].sort((a, b) => (b.click_count || 0) - (a.click_count || 0))[0];

  // Get matching verification tickets for this user
  const myTickets = verifications.filter((v) => v.seller_id === currentUser.id);

  // Auto-generate simulation CBE receipt
  const loadSimulatedReceipt = () => {
    if (triggerHaptic) triggerHaptic("light");
    const randomTx = Math.floor(Math.random() * 89999 + 10000);
    const feeVal = settings?.payment_fee || "200 ETB";
    setFormNotes(`CBE Transfer Ref: CC-${randomTx} - Transferred ${feeVal} via mobile banking app for Miki Market.`);
    setFormScreenshot("https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=400"); // Standard mock screenshot
    setUseSimulatedImage(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (triggerHaptic) triggerHaptic("success");
    
    onSubmitVerification({
      screenshot_url: formScreenshot || "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?q=80&w=400",
      amount: formAmount,
      notes: formNotes || "Simulated transaction receipt details.",
    });

    setSubmitSuccess(true);
    setTimeout(() => {
      setSubmitSuccess(false);
      setFormNotes("");
      setFormScreenshot("");
    }, 3000);
  };

  const handleDeleteClick = (id: string | number) => {
    if (triggerHaptic) triggerHaptic("warning");
    if (confirm("Are you sure you want to delete this listing permanently?")) {
      onDeleteProduct(id);
    }
  };

  // Check subscription expiry
  const isPremiumActive = currentUser.subscription_expiry && 
    new Date(currentUser.subscription_expiry).getTime() > Date.now();

  const formattedExpiry = currentUser.subscription_expiry
    ? new Date(currentUser.subscription_expiry).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 text-left pb-12"
    >
      {/* KPI Stats Grid */}
      <div className="bg-white p-4.5 rounded-3xl border border-slate-200">
        <h2 className="text-[10px] font-black text-slate-400 tracking-wider uppercase flex items-center gap-2 mb-3.5">
          <BarChart2 size={13} className="text-blue-600" />
          Seller Hub Realtime Analytics
        </h2>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100 text-center">
            <span className="text-[8px] text-slate-400 block mb-0.5 font-bold uppercase tracking-wider">My Advertisements</span>
            <span className="text-lg font-black font-mono text-slate-800">{sellerProducts.length}</span>
          </div>
          <div className="bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100 text-center">
            <span className="text-[8px] text-slate-400 block mb-0.5 font-bold uppercase tracking-wider">Cumulative Clicks</span>
            <span className="text-lg font-black font-mono text-blue-600">🔥 {totalMyClicks}</span>
          </div>
          <div className="bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100 text-center flex flex-col justify-center">
            <span className="text-[8px] text-slate-400 block mb-0.5 font-bold uppercase tracking-wider">Average Reach</span>
            <span className="text-xs font-mono font-black text-emerald-650">
              {sellerProducts.length > 0 ? (totalMyClicks / sellerProducts.length).toFixed(1) : "0"}
            </span>
          </div>
        </div>

        {mostViewedProduct && (
          <div className="mt-3 py-2 px-3 bg-blue-50/30 border border-blue-100/50 rounded-xl flex items-center justify-between text-[10px]">
            <span className="text-slate-500 font-bold truncate max-w-[70%]">
              📈 Best performing: <strong>{mostViewedProduct.name || mostViewedProduct.title}</strong>
            </span>
            <span className="font-extrabold text-blue-650 font-mono">
              🔥 {mostViewedProduct.click_count} impressions
            </span>
          </div>
        )}
      </div>

      {/* Subscription Card & Forms */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-50 flex justify-between items-center border-b border-slate-200 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
              <Sparkles size={12} className={isPremiumActive ? "text-amber-500" : "text-blue-600"} />
            </div>
            <div>
              <h3 className="text-xs font-black uppercase text-slate-800 tracking-wide">Premium Badge & Verification</h3>
              <p className="text-[8px] text-slate-450 uppercase tracking-widest font-black">Subscription Gate</p>
            </div>
          </div>

          <div>
            {isPremiumActive ? (
              <span className="bg-emerald-50 text-emerald-700 border border-emerald-150 px-2.5 py-1 rounded-xl text-[8px] font-black uppercase tracking-wider">
                PRO ACTIVE: EXP {formattedExpiry}
              </span>
            ) : myTickets.some(t => t.status?.toLowerCase() === "pending" || t.status === "Pending") ? (
              <span className="bg-amber-50 text-amber-600 border border-amber-200 px-2.5 py-1 rounded-xl text-[8px] font-black uppercase tracking-wider animate-pulse">
                Under Admin Review
              </span>
            ) : (
              <span className="bg-slate-100 text-slate-500 border border-slate-200 px-2.5 py-1 rounded-xl text-[8px] font-black uppercase tracking-wider">
                Standard Seller Limit ({features.ENABLE_PAYWALL ? "Gated" : "Unrestricted Sandbox"})
              </span>
            )}
          </div>
        </div>

        <div className="p-5 space-y-4">
          
          {/* Wire Bank Accounts Instruction Box */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-[11px] leading-relaxed relative overflow-hidden">
            <h4 className="font-black text-slate-700 flex items-center gap-1 uppercase tracking-wide text-[9px] mb-1.5 font-mono">
              🏦 Bank Wire Account Details to Activate Verification
            </h4>
            <div className="space-y-1 text-slate-500 font-sans">
              <p>Execute your <strong>{settings?.payment_fee || "200 ETB"}</strong> transfer and upload verification screenshot below:</p>
              
              <div className="grid grid-cols-2 gap-2 font-mono text-slate-805 pt-2">
                <div className="bg-white p-2 rounded-xl border border-slate-200 text-center">
                  <span className="text-[7.5px] text-slate-400 block uppercase font-bold">CBE Account</span>
                  <span className="text-xs font-bold text-slate-800 select-all">{settings?.cbe_account || "1000452317822"}</span>
                </div>
                <div className="bg-white p-2 rounded-xl border border-slate-200 text-center">
                  <span className="text-[7.5px] text-slate-400 block uppercase font-bold">Telebirr Wallet</span>
                  <span className="text-xs font-bold text-slate-800 select-all">{settings?.telebirr_wallet || "0912345678"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* User's Previous Verification Receipts Log */}
          {myTickets.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-[9px] font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Activity size={12} className="text-blue-500" /> Upload History status logs
              </h4>
              <div className="grid grid-cols-1 gap-2">
                {myTickets.map((t) => {
                  const statusVal = String(t.status).toLowerCase();
                  return (
                    <div key={t.id} className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex items-center justify-between text-xs">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-black text-[10px] text-slate-700">Ref: #{t.id.slice(0, 8)}</span>
                          <span className="text-[8px] text-slate-400">{new Date(t.created_at).toLocaleDateString()}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 italic mt-0.5 truncate max-w-[200px]">{t.notes || "Receipt uploaded"}</p>
                      </div>

                      <span className={`text-[9px] font-black uppercase tracking-wide px-2 py-0.5 rounded-lg border ${
                        statusVal === "approved" || statusVal === "Approved"
                          ? "bg-emerald-50 text-emerald-600 border-emerald-150"
                          : statusVal === "rejected" || statusVal === "Rejected"
                          ? "bg-rose-50 text-rose-600 border-rose-150"
                          : "bg-amber-50 text-amber-600 border-amber-150 animate-pulse"
                      }`}>
                        {t.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Form wrapper */}
          {!isPremiumActive && !myTickets.some(t => t.status === "pending" || t.status === "Pending") && (
            <form onSubmit={handleFormSubmit} className="space-y-3.5 pt-2 border-t border-slate-100">
              <div className="flex justify-between items-center gap-2 flex-wrap">
                <h4 className="text-[9px] font-black uppercase tracking-widest text-slate-400">Request PRO Verification Badge</h4>
                {showSandbox && (
                  <button
                    type="button"
                    onClick={loadSimulatedReceipt}
                    className="bg-blue-50 text-blue-600 hover:bg-blue-100 text-[8px] font-black uppercase px-2 py-1 rounded border border-blue-150 cursor-pointer"
                  >
                    🪄 Simulate Mobile Bank Receipt
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[8px] uppercase text-slate-400 font-extrabold block mb-1">Payer Amount (ETB)</label>
                  <input
                    type="text"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
                    placeholder="200 ETB"
                    required
                  />
                </div>
                <div>
                  <label className="text-[8px] uppercase text-slate-400 font-extrabold block mb-1">Receipt Screenshot link</label>
                  <input
                    type="text"
                    value={formScreenshot}
                    onChange={(e) => {
                      setFormScreenshot(e.target.value);
                      setUseSimulatedImage(false);
                    }}
                    className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-slate-500"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div>
                <label className="text-[8px] uppercase text-slate-400 font-extrabold block mb-1">Transaction Ref details</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 p-2.5 text-xs rounded-xl h-14"
                  placeholder="Insert transaction reference notes..."
                  required
                />
              </div>

              {submitSuccess && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl text-xs font-bold leading-normal">
                  🚀 payment receipt submitted successfully! Pending verification review.
                </div>
              )}

              <button
                type="submit"
                id="btn-submit-verification"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black text-xs py-3.5 rounded-xl transition-all cursor-pointer"
              >
                Upload & Request Verification
              </button>
            </form>
          )}

        </div>
      </div>

      {/* Listings Management Feed Section */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200">
        <div className="flex justify-between items-center pb-2.5 border-b border-slate-100 mb-3 flex-wrap gap-2">
          <h3 className="text-xs uppercase text-slate-800 font-black tracking-wide flex items-center gap-1.5 font-sans">
            <LayoutList size={13} className="text-blue-600" />
            Manage My Live listings ({sellerProducts.length})
          </h3>
          <button
            type="button"
            onClick={() => {
              if (triggerHaptic) triggerHaptic("light");
              onOpenAddModal();
            }}
            className="bg-blue-600 hover:bg-blue-500 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl cursor-pointer"
          >
            Post Advertisement
          </button>
        </div>

        {sellerProducts.length === 0 ? (
          <div className="p-10 text-center bg-slate-50 border-2 border-dashed border-slate-150 rounded-2xl text-[11px] text-slate-400">
            No live advertisements located on your seller profile. Click 'Post Advertisement' to load item details.
          </div>
        ) : (
          <div className="space-y-2.5">
            {sellerProducts.map((p) => {
              const imageToRender = p.image_urls && p.image_urls.length > 0 
                ? p.image_urls[0] 
                : (p.image || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800");

              return (
                <div key={p.id} className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={imageToRender} alt="" className="w-10 h-10 object-cover rounded-xl bg-slate-200 border border-slate-100" />
                    <div className="min-w-0">
                      <h4 className="text-xs font-extrabold text-slate-800 truncate max-w-[120px] lg:max-w-[200px]">
                        {p.name || p.title}
                      </h4>
                      <p className="text-[10px] text-blue-600 font-bold font-mono">
                        {typeof p.price === "number" ? `${p.price.toLocaleString()} ETB` : p.price}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="bg-white border border-slate-200 text-slate-550 text-[9px] font-extrabold px-2.5 py-1 rounded-xl">
                      🔥 {p.click_count || 0} Click Leads
                    </span>
                    <button
                      onClick={() => handleDeleteClick(p.id)}
                      className="p-1.5 bg-white border border-slate-200 text-slate-400 hover:text-red-500 rounded-xl hover:border-red-200 cursor-pointer active:scale-90 transition-all"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </motion.div>
  );
}
