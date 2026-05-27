import React from "react";
import { User, FeatureFlags } from "../types";
import { Shield, Sparkles, UserCheck, Eye, ToggleLeft, ToggleRight, Radio, RefreshCw, X, HelpCircle } from "lucide-react";

interface SessionSimulatorProps {
  currentUser: User | null;
  users: User[];
  onSelectUser: (user: User) => void;
  restrictToVerified: boolean;
  onRefreshData: () => void;
  onHide: () => void;
  features: FeatureFlags;
  onChangeFeatures: (features: FeatureFlags) => void;
}

export default function SessionSimulator({
  currentUser,
  users,
  onSelectUser,
  restrictToVerified,
  onRefreshData,
  onHide,
  features,
  onChangeFeatures,
}: SessionSimulatorProps) {
  if (!currentUser) return null;

  const togglePaywall = () => {
    onChangeFeatures({
      ...features,
      ENABLE_PAYWALL: !features.ENABLE_PAYWALL,
    });
  };

  const toggleLimits = () => {
    onChangeFeatures({
      ...features,
      ENABLE_POST_LIMITS: !features.ENABLE_POST_LIMITS,
    });
  };

  return (
    <div className="bg-slate-900 text-slate-100 border-b border-slate-800 p-4 sticky top-0 z-50 shadow-2xl">
      <div className="max-w-4xl mx-auto space-y-3.5">
        
        {/* Row 1: Status & Switcher Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            <div>
              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">TMA Client Sandbox:</span>{" "}
              <span className="font-extrabold text-blue-450 font-mono">@{currentUser.username}</span>
            </div>
            <div className="bg-slate-800 border border-slate-705 px-2.5 py-0.5 rounded-full text-[10px]">
              {currentUser.is_admin ? (
                <span className="flex items-center gap-1 text-rose-450 font-extrabold uppercase tracking-wide text-[9px]">
                  <Shield size={10} /> Admin Setup
                </span>
              ) : currentUser.subscription_expiry && new Date(currentUser.subscription_expiry).getTime() > Date.now() ? (
                <span className="flex items-center gap-1 text-emerald-400 font-extrabold uppercase tracking-wide text-[9px]">
                  <Sparkles size={10} /> Paid Seller
                </span>
              ) : currentUser.can_post ? (
                <span className="flex items-center gap-1 text-blue-400 font-extrabold uppercase tracking-wide text-[9px]">
                  <UserCheck size={10} /> Verified Standard
                </span>
              ) : (
                <span className="flex items-center gap-1 text-slate-400 font-extrabold uppercase tracking-wide text-[9px]">
                  <Eye size={10} /> Buyer / Guest
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button 
              onClick={onRefreshData}
              className="text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 rounded-lg transition-all active:scale-95 duration-150 text-[10px] font-bold cursor-pointer flex items-center gap-1"
            >
              <RefreshCw size={11} className="animate-spin-hover" /> Sync Data
            </button>
            <button 
              onClick={onHide}
              className="text-rose-400 hover:text-rose-350 bg-rose-950/30 hover:bg-rose-950/50 border border-rose-900/40 px-2.5 py-1 rounded-lg transition-all active:scale-95 duration-150 text-[10px] font-bold cursor-pointer flex items-center gap-1"
              title="Collapse Sandbox Test Panel for Live Preview"
            >
              <X size={11} /> Hide Sandbox
            </button>
          </div>
        </div>

        {/* Row 2: User Role Switches */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-slate-400 text-[10px] uppercase font-black tracking-wider">Test Account:</span>
            {users.map((u) => {
              const isSelected = u.id === currentUser.id;
              const isPremium = u.subscription_expiry && new Date(u.subscription_expiry).getTime() > Date.now();
              return (
                <button
                  key={u.id}
                  onClick={() => onSelectUser(u)}
                  className={`px-2.5 py-1 rounded-xl border text-[10px] font-bold uppercase transition-all active:scale-95 cursor-pointer ${
                    isSelected 
                      ? "border-blue-500 bg-blue-600 text-white font-extrabold shadow-md"
                      : "border-slate-800 text-slate-300 bg-slate-850 hover:bg-slate-800"
                  }`}
                >
                  {u.is_admin ? "🛡️ Admin (Miki)" : isPremium ? "⭐️ Pro Seller" : u.id === "user_b" ? "⏳ Unpaid Seller" : "🛒 Standard Buyer"}
                </button>
              );
            })}
          </div>

          {/* Feature Flags Controls */}
          <div className="flex flex-wrap items-center gap-4 text-[10px] font-bold">
            <div className="flex items-center gap-2">
              <span className="text-slate-400 uppercase tracking-widest text-[9px]">Gated Paywall:</span>
              <button 
                onClick={togglePaywall}
                className="flex items-center gap-1 cursor-pointer transition-colors hover:text-white"
              >
                {features.ENABLE_PAYWALL ? (
                  <span className="text-rose-400 flex items-center gap-1">
                    <ToggleRight size={18} className="text-rose-400" /> ON
                  </span>
                ) : (
                  <span className="text-slate-500 flex items-center gap-1">
                    <ToggleLeft size={18} /> OFF
                  </span>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-slate-400 uppercase tracking-widest text-[9px]">Post Limits:</span>
              <button 
                onClick={toggleLimits}
                className="flex items-center gap-1 cursor-pointer transition-colors hover:text-white"
              >
                {features.ENABLE_POST_LIMITS ? (
                  <span className="text-amber-400 flex items-center gap-1">
                    <ToggleRight size={18} className="text-amber-400" /> ON
                  </span>
                ) : (
                  <span className="text-slate-500 flex items-center gap-1">
                    <ToggleLeft size={18} /> OFF
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Informative Warning */}
        <p className="text-[10px] text-slate-400 italic">
          💡 <strong>Notice:</strong> As requested, and currently configured, <strong>ENABLE_PAYWALL is ({features.ENABLE_PAYWALL ? "Active" : "Disabled/Muted"})</strong>. Anyone can post listings without checks {features.ENABLE_PAYWALL ? "unless they have posting access revoked!" : "."}
        </p>

      </div>
    </div>
  );
}
