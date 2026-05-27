import { useEffect, useState } from "react";
import { User } from "../types";

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
}

export function useTelegram(onUserSynced?: (user: User) => void) {
  const [tg, setTg] = useState<any>(null);
  const [user, setUser] = useState<TelegramUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Check for global Telegram object
    const webApp = (window as any).Telegram?.WebApp;
    if (webApp) {
      setTg(webApp);
      webApp.ready();
      webApp.expand(); // Expand to full screen inside Telegram client

      // Apply theme sync
      if (webApp.setHeaderColor) {
        webApp.setHeaderColor("header_bg_color");
      }
      if (webApp.setBackgroundColor) {
        webApp.setBackgroundColor("bg_color");
      }

      const tgUser = webApp.initDataUnsafe?.user;
      if (tgUser) {
        setUser(tgUser);
        
        // Auto-login / sync user with backend DB
        const syncUserWithBackend = async () => {
          try {
            const response = await fetch("/api/users/sync", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                tg_id: String(tgUser.id),
                username: tgUser.username || `tg_${tgUser.id}`,
                full_name: `${tgUser.first_name || ""} ${tgUser.last_name || ""}`.trim() || tgUser.username,
                avatar_url: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200`, // fallback default avatar
                is_admin: tgUser.username?.toLowerCase() === "miki_admin" || tgUser.id === 88888
              })
            });
            if (response.ok) {
              const syncedDbUser: User = await response.json();
              if (onUserSynced) {
                onUserSynced(syncedDbUser);
              }
            }
          } catch (error) {
            console.error("[Telegram AutoSync Error]", error);
          }
        };

        syncUserWithBackend();
      }
      setIsReady(true);
    } else {
      console.log("[Telegram SDK] Running outside Telegram Mini App browser container.");
      setIsReady(true);
    }
  }, []);

  // BackButton Controller
  const setupBackButton = (visible: boolean, onClick: () => void) => {
    if (!tg) return;
    try {
      if (visible) {
        tg.BackButton.show();
        // Clear previous click handlers to prevent duplicates
        tg.BackButton.offClick();
        tg.BackButton.onClick(onClick);
      } else {
        tg.BackButton.hide();
      }
    } catch (e) {
      console.error("[Telegram BackButton Error]", e);
    }
  };

  // Haptic feedback adapters
  const triggerHaptic = (type: "light" | "medium" | "heavy" | "success" | "warning" | "error" = "medium") => {
    if (!tg?.HapticFeedback) return;
    try {
      if (["light", "medium", "heavy"].includes(type)) {
        tg.HapticFeedback.impactOccurred(type);
      } else {
        tg.HapticFeedback.notificationOccurred(type);
      }
    } catch (e) {
      console.warn("[Telegram Haptics warning]", e);
    }
  };

  // Close web app helper
  const closeMiniApp = () => {
    if (tg?.close) {
      tg.close();
    }
  };

  return {
    tg,
    user,
    isReady,
    isInTelegram: !!tg,
    setupBackButton,
    triggerHaptic,
    closeMiniApp,
  };
}
