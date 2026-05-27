import React, { useState } from "react";
import { Product, User, FeatureFlags } from "../types";
import { Search, Sparkles, AlertCircle, Layers } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface BuyerHomeProps {
  products: Product[];
  currentUser: User | null;
  onOpenAddModal: () => void;
  onSelectProduct: (product: Product) => void;
  restrictToVerified: boolean;
  onTriggerPaywall: () => void;
  categories: string[];
  features?: FeatureFlags;
  triggerHaptic?: (type?: "light" | "medium" | "heavy" | "success" | "warning" | "error") => void;
  key?: string;
}

export default function BuyerHome({
  products,
  currentUser,
  onOpenAddModal,
  onSelectProduct,
  restrictToVerified,
  onTriggerPaywall,
  categories = ["Phones", "Laptops", "Shoes"],
  features = { ENABLE_PAYWALL: false, ENABLE_POST_LIMITS: false },
  triggerHaptic,
}: BuyerHomeProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortBy, setSortBy] = useState<"recent" | "clicks">("recent");
  
  const categoryList = ["All", ...categories];

  const query = searchQuery.trim().toLowerCase();
  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === "All" || product.category === selectedCategory;
    const nameToMatch = (product.name || product.title || "").toLowerCase();
    const descToMatch = (product.description || "").toLowerCase();
    const catToMatch = (product.category || "").toLowerCase();

    const matchesSearch = query === "" || 
      nameToMatch.includes(query) || 
      descToMatch.includes(query) ||
      catToMatch.includes(query);
    return matchesCategory && matchesSearch;
  });

  // Sort calculations
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    // Featured listings float to top
    if (a.is_featured && !b.is_featured) return -1;
    if (!a.is_featured && b.is_featured) return 1;

    if (sortBy === "clicks") {
      return (b.click_count || 0) - (a.click_count || 0);
    }
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const handleAddProductClick = () => {
    if (triggerHaptic) triggerHaptic("light");
    if (!currentUser) {
      alert("No active test user detected. Select a role in the Sandbox Simulator Suite!");
      return;
    }

    // Checking dynamic Paywall config (both state flag or settings attribute)
    if (features.ENABLE_PAYWALL || restrictToVerified) {
      const isVerified = currentUser.subscription_expiry && 
        new Date(currentUser.subscription_expiry).getTime() > Date.now();
      
      const allowed = currentUser.can_post;

      if (!isVerified && !currentUser.is_admin && !allowed) {
        if (triggerHaptic) triggerHaptic("warning");
        onTriggerPaywall();
        return;
      }
    }
    
    onOpenAddModal();
  };

  const handleProductSelection = (p: Product) => {
    if (triggerHaptic) triggerHaptic("light");
    onSelectProduct(p);
  };

  const handleCategorySelection = (cat: string) => {
    if (triggerHaptic) triggerHaptic("light");
    setSelectedCategory(cat);
  };

  return (
    <div className="w-full">
      {/* Search Bar */}
      <div className="mb-5 relative text-left">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
          <Search size={15} />
        </div>
        <input
          id="search-input"
          type="text"
          placeholder="Search products, brands, condition details..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full bg-slate-50 border border-slate-200/80 rounded-2xl py-3.5 pl-11 pr-12 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500/40 focus:bg-white transition-all shadow-xs"
        />
        {searchQuery.trim() !== "" && (
          <button
            onClick={() => {
              if (triggerHaptic) triggerHaptic("light");
              setSearchQuery("");
            }}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-slate-700 text-[10px] font-black uppercase"
          >
            Clear
          </button>
        )}
      </div>

      {/* Category Selection Filter Pills */}
      <div className="mb-6 overflow-hidden">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide select-none -mx-1 px-1">
          {categoryList.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                id={`cat-btn-${cat}`}
                onClick={() => handleCategorySelection(cat)}
                className={`flex-shrink-0 px-4 py-2 rounded-2xl text-[11px] font-bold cursor-pointer transition-all active:scale-95 border ${
                  isActive
                    ? "bg-blue-600 text-white border-blue-500 shadow-xs"
                    : "bg-white hover:bg-slate-50 text-slate-600 border-slate-200"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Stats Header and Sorting */}
      <div className="flex justify-between items-center mb-5 text-left">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-blue-50 rounded-lg flex items-center justify-center border border-blue-100">
            <Layers size={11} className="text-blue-600" />
          </div>
          <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
            {selectedCategory === "All" ? "Member Feed listings" : `Category: ${selectedCategory}`}
          </h2>
          <span className="bg-blue-50 text-blue-600 border border-blue-100 text-[9px] font-bold px-2.0 px-1.5 py-0.5 rounded-full">
            {sortedProducts.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200 text-[9px] font-black uppercase text-slate-500">
            <button
              onClick={() => {
                if (triggerHaptic) triggerHaptic("light");
                setSortBy("recent");
              }}
              className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${sortBy === "recent" ? "bg-white text-blue-600 shadow-xs" : "hover:text-slate-800"}`}
            >
              Recent
            </button>
            <button
              onClick={() => {
                if (triggerHaptic) triggerHaptic("light");
                setSortBy("clicks");
              }}
              className={`px-2 py-1 rounded-lg transition-all cursor-pointer ${sortBy === "clicks" ? "bg-white text-blue-600 shadow-xs" : "hover:text-slate-800"}`}
            >
              Clicks
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid View */}
      {sortedProducts.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center">
          <AlertCircle size={24} className="mx-auto text-slate-300 mb-2" />
          <h3 className="text-xs font-black text-slate-705 uppercase mb-1">No Matching Items</h3>
          <p className="text-[10px] text-slate-450 max-w-xs mx-auto mb-4">
            No live listings match your filter parameters at the moment.
          </p>
          <button 
            onClick={() => { 
              if (triggerHaptic) triggerHaptic("light");
              setSelectedCategory("All"); 
              setSearchQuery(""); 
            }}
            className="text-[10px] font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-4 py-2 rounded-xl border border-blue-100"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5 items-start">
          <AnimatePresence mode="popLayout">
            {sortedProducts.map((product) => {
              const mainImage = product.image_urls && product.image_urls.length > 0 
                ? product.image_urls[0] 
                : (product.image || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800");

              return (
                <motion.div
                  key={product.id}
                  layoutId={`product-wrapper-${product.id}`}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.15 }}
                  className={`group relative flex flex-col w-full bg-white rounded-2xl overflow-hidden border cursor-pointer select-none ${
                    product.is_featured
                      ? "border-blue-500/40 shadow-xs bg-gradient-to-b from-blue-50/5 to-white"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                  onClick={() => handleProductSelection(product)}
                >
                  {/* FEATURED RIBBON SPARK */}
                  {product.is_featured && (
                    <span className="absolute top-2.5 left-2.5 bg-blue-600 text-white text-[7px] font-black uppercase tracking-widest py-0.5 px-2.0 px-1.5 rounded flex items-center gap-0.5 z-10 shadow-xs">
                      <Sparkles size={7} /> Featured
                    </span>
                  )}

                  {/* CONDITION TAG */}
                  <span className={`absolute top-2.5 right-2.5 z-10 text-[7px] font-black uppercase px-2 py-0.5 rounded text-white shadow-xs ${
                    product.condition === 'New' || String(product.condition).toLowerCase() === 'new' ? 'bg-emerald-600' : 'bg-slate-700'
                  }`}>
                    {product.condition}
                  </span>

                  {/* PRODUCT HERO IMAGE */}
                  <div className="w-full aspect-[4/3] relative bg-slate-50 border-b border-slate-100 overflow-hidden">
                    <img
                      src={mainImage}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-103 duration-300 transition-transform"
                    />
                    {product.available === false && (
                      <div className="absolute inset-0 bg-white/90 backdrop-blur-[1px] flex items-center justify-center font-black text-[9px] text-rose-600 uppercase">
                        SOLD OUT
                      </div>
                    )}
                  </div>

                  {/* DESCRIPTIVE FOOTER */}
                  <div className="p-3 bg-white flex flex-col justify-between flex-grow text-left">
                    <div>
                      <h3 className="font-extrabold text-slate-805 text-xs truncate max-w-full">
                        {product.name || product.title}
                      </h3>
                      <p className="text-blue-600 font-black text-[11px] font-mono mt-0.5">
                        {typeof product.price === "number" ? `${product.price.toLocaleString()} ETB` : product.price}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 text-[9px] text-slate-400">
                      <span className="font-black uppercase tracking-wider text-[8px] text-slate-400">{product.category}</span>
                      <span className="font-mono font-bold text-slate-500">
                        🔥 {product.click_count || 0} Leads
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* UNIVERSAL FLOATING ADD (+) ACTION BUTTON */}
      <div className="fixed bottom-6 right-6 z-30">
        <button
          id="btn-universal-add"
          onClick={handleAddProductClick}
          className="w-14 h-14 bg-blue-600 hover:bg-blue-500 rounded-full shadow-2xl flex items-center justify-center text-white cursor-pointer active:scale-90 transition-transform border-4 border-white"
        >
          <span className="text-2xl font-light leading-none">+</span>
          {restrictToVerified && (!currentUser?.subscription_expiry && !currentUser?.is_admin) && (
            <span className="absolute -top-1 -right-1 bg-amber-500 font-sans text-[8px] font-black w-5 h-5 rounded-full flex items-center justify-center border border-white text-white">
              💎
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
