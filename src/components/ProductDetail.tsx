import React, { useEffect, useState } from "react";
import { Product } from "../types";
import { ArrowLeft, MessageSquare, PhoneCall, Check, Eye, Cpu, HardDrive } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ProductDetailProps {
  product: Product;
  onBack: () => void;
  onIncrementClick: (id: string | number) => void;
  currentUser_username?: string;
  triggerHaptic?: (type?: "light" | "medium" | "heavy" | "success" | "warning" | "error") => void;
  tg?: any;
  key?: string;
}

export default function ProductDetail({
  product,
  onBack,
  onIncrementClick,
  currentUser_username = "miki_buyer",
  triggerHaptic,
  tg,
}: ProductDetailProps) {
  const [hasSendQuery, setHasSendQuery] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: "user" | "seller"; text: string; time: string }>>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Correctly extract product image list
  const imagesList = product.image_urls && product.image_urls.length > 0 
    ? product.image_urls 
    : [product.image || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800"];

  // Increment clicks (passive analytics tracking) immediately on load!
  useEffect(() => {
    onIncrementClick(product.id);
  }, [product.id]);

  // Handle "Is this available?" bubble trigger
  const handleAvailabilityCheck = () => {
    if (triggerHaptic) triggerHaptic("success");
    if (hasSendQuery) return;
    setHasSendQuery(true);

    const userNameClean = String(product.seller_username).replace("@", "");
    const messageTemplate = `Hi, is this still available? Spec: ${product.name || product.title}`;
    const tmeLink = `https://t.me/${userNameClean}?text=${encodeURIComponent(messageTemplate)}`;

    // Try to open directly using Telegram Mini App Client if available
    if (tg?.openTelegramLink) {
      tg.openTelegramLink(tmeLink);
    } else {
      window.open(tmeLink, "_blank");
    }
    
    // Also build a gorgeous visual on-screen chat mock for context
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatMessages([
      {
        sender: "user",
        text: `Salam @${userNameClean}, is the "${product.name || product.title}" still available?`,
        time: timeNow
      }
    ]);

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setChatMessages(prev => [
        ...prev,
        {
          sender: "seller",
          text: `Salam! Yes, the "${product.name || product.title}" is still available! It is in clean ${product.condition} condition. Do you want to meet up for inspection or should I reserve it for you?`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 1200);
  };

  const handleContactSeller = () => {
    if (triggerHaptic) triggerHaptic("medium");
    const userNameClean = String(product.seller_username).replace("@", "");
    const url = `https://t.me/${userNameClean}`;

    if (tg?.openTelegramLink) {
      tg.openTelegramLink(url);
    } else {
      window.open(url, "_blank");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      className="w-full max-w-2xl mx-auto pb-10"
    >
      {/* Navigation Headers */}
      <div className="flex items-center gap-3 mb-5 text-left">
        <button
          onClick={() => {
            if (triggerHaptic) triggerHaptic("light");
            onBack();
          }}
          className="p-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-600 transition-all active:scale-95 cursor-pointer"
        >
          <ArrowLeft size={16} />
        </button>
        <div>
          <span className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">{product.category} Section</span>
          <h2 className="text-xs text-slate-800 font-black uppercase">Product Details</h2>
        </div>
      </div>

      {/* Main Product Card */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm mb-6">
        
        {/* Carousel Block */}
        <div className="w-full relative bg-slate-100 aspect-[4/3] overflow-hidden">
          <img
            src={imagesList[activeImageIndex]}
            alt={product.name || product.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-all duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"></div>

          {/* Condition Tag */}
          <div className="absolute top-4 left-4 z-10">
            <span className={`inline-block text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded-lg text-white shadow-md ${
              product.condition === 'New' || String(product.condition).toLowerCase() === 'new'
                ? 'bg-emerald-600' 
                : 'bg-slate-800'
            }`}>
              {product.condition}
            </span>
          </div>

          {/* Multi-image indicator dots */}
          {imagesList.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 z-10 bg-black/30 px-3 py-1.5 rounded-full backdrop-blur-sm">
              {imagesList.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    if (triggerHaptic) triggerHaptic("light");
                    setActiveImageIndex(i);
                  }}
                  className={`w-2 h-2 rounded-full transition-all ${
                    activeImageIndex === i ? "bg-white scale-120" : "bg-white/40 hover:bg-white/75"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Thumbnail Selector Area */}
        {imagesList.length > 1 && (
          <div className="p-3 bg-slate-50 border-b border-slate-200 overflow-x-auto flex gap-2">
            {imagesList.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  if (triggerHaptic) triggerHaptic("light");
                  setActiveImageIndex(i);
                }}
                className={`w-12 h-12 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                  activeImageIndex === i ? "border-blue-500 scale-102" : "border-slate-200 opacity-60"
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        {/* Core Product Information */}
        <div className="p-5 text-left space-y-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
            <div>
              <h1 className="text-lg font-black text-slate-800 leading-snug">
                {product.name || product.title}
              </h1>
              <p className="text-blue-600 font-extrabold text-sm font-mono mt-1">
                {typeof product.price === "number" ? `${product.price.toLocaleString()} ETB` : product.price}
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-blue-50 border border-blue-105 px-3 py-1 rounded-xl text-blue-600 text-[10px] font-extrabold">
              <Eye size={12} /> {product.click_count || 1} passive leads
            </div>
          </div>

          {/* Meta specs row */}
          <div className="py-2.5 px-4 bg-slate-50 rounded-2xl flex flex-wrap justify-between gap-2.5 text-xs text-slate-600 border border-slate-150">
            <span>👤 Seller Handle: <strong className="text-blue-600">{product.seller_username}</strong></span>
            <span>📂 Category: <strong className="text-slate-800 uppercase text-[10px]">{product.category}</strong></span>
          </div>

          {/* Description Block */}
          <div>
            <h3 className="text-[10px] uppercase text-slate-400 font-black tracking-wider mb-1.5">Description</h3>
            <p className="text-[12px] text-slate-600 leading-relaxed font-normal whitespace-pre-wrap">
              {product.description || "No description was provided for this product advertisement."}
            </p>
          </div>

          {/* Technical specifications */}
          {product.specs && Object.keys(product.specs).length > 0 && (
            <div className="space-y-3">
              <h3 className="text-[10px] uppercase text-slate-400 font-black tracking-wider mb-2">Specifications</h3>
              
              {/* Highlighted RAM and Processor badged cards */}
              {(product.specs["Processor"] || product.specs["processor"] || product.specs["cpu"] || product.specs["RAM"] || product.specs["ram"]) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(product.specs["Processor"] || product.specs["processor"] || product.specs["cpu"]) && (
                    <div className="bg-gradient-to-br from-blue-50 to-blue-100/30 border border-blue-150 p-3.5 rounded-2xl flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
                        <Cpu size={16} />
                      </div>
                      <div className="text-left">
                        <span className="text-[8px] text-blue-500 uppercase font-black block tracking-wider">Processor (CPU)</span>
                        <span className="text-[11px] text-slate-800 font-extrabold">{product.specs["Processor"] || product.specs["processor"] || product.specs["cpu"]}</span>
                      </div>
                    </div>
                  )}
                  {(product.specs["RAM"] || product.specs["ram"]) && (
                    <div className="bg-gradient-to-br from-indigo-50 to-indigo-100/30 border border-indigo-150 p-3.5 rounded-2xl flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
                        <HardDrive size={16} />
                      </div>
                      <div className="text-left">
                        <span className="text-[8px] text-indigo-500 uppercase font-black block tracking-wider">Memory (RAM)</span>
                        <span className="text-[11px] text-slate-800 font-extrabold">{product.specs["RAM"] || product.specs["ram"]}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Other generic parameters */}
              {Object.entries(product.specs).filter(([key]) => !["processor", "ram", "cpu"].includes(key.toLowerCase())).length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(product.specs)
                    .filter(([key]) => !["processor", "ram", "cpu"].includes(key.toLowerCase()))
                    .map(([key, value]) => (
                      <div key={key} className="bg-slate-50 border border-slate-100 p-2.5 rounded-xl flex flex-col text-left">
                        <span className="text-[8px] text-slate-400 uppercase font-black tracking-wider">{key}</span>
                        <span className="text-xs text-slate-800 mt-0.5 font-bold">{value}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* CTAs */}
          <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              id="btn-is-available"
              onClick={handleAvailabilityCheck}
              className={`py-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all duration-200 active:scale-95 ${
                hasSendQuery
                  ? "bg-slate-50 text-slate-400 border border-slate-200 cursor-not-allowed"
                  : "bg-emerald-600 hover:bg-emerald-550 text-white shadow-sm"
              }`}
            >
              <MessageSquare size={13} />
              {hasSendQuery ? "Redirected to Telegram & Sent" : "Is this available?"}
            </button>

            <button
              id="btn-contact-seller"
              onClick={handleContactSeller}
              className="bg-blue-650 bg-blue-600 hover:bg-blue-500 text-white py-3.5 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all shadow-sm"
            >
              <PhoneCall size={13} /> Contact Seller ({product.seller_username})
            </button>
          </div>
        </div>
      </div>

      {/* Telegram Live Simulation Feedback Output */}
      <AnimatePresence>
        {chatMessages.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="bg-white rounded-3xl border border-slate-200 p-4.5 shadow-sm text-left"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 mb-3.5 text-xs font-bold text-slate-600">
              <span className="flex items-center gap-1.5 uppercase tracking-wider text-[9px] text-slate-450">
                💬 Telegram Simulator Logs
              </span>
              <span className="text-[8px] text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full font-black">
                PROMPT LAUNCHED
              </span>
            </div>

            <div className="space-y-3 max-h-56 overflow-y-auto">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col max-w-[85%] ${
                    msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
                  }`}
                >
                  <div
                    className={`p-3 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === "user"
                        ? "bg-blue-600 text-white rounded-tr-none shadow-sm"
                        : "bg-slate-100 text-slate-800 border border-slate-150 rounded-tl-none"
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-[8px] text-slate-400 mt-1 font-mono">{msg.time}</span>
                </div>
              ))}

              {isTyping && (
                <div className="mr-auto w-12 bg-slate-100 border border-slate-150 p-2.5 rounded-2xl rounded-tl-none text-xs flex items-center justify-center gap-1">
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
