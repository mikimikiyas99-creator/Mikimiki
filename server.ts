import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import {
  getSettings,
  updateSettings,
  getProducts,
  insertProduct,
  incrementProductClicks,
  toggleProductFeature,
  deleteProduct,
  getUsers,
  syncUser,
  updateUser,
  getVerifications,
  submitVerification,
  approveVerification,
  rejectVerification,
} from "./src/lib/dbAdapter";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Enable JSON request body parsing
  app.use(express.json());

  // API Log middleware logger
  app.use((req, res, next) => {
    console.log(`[API ${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
  });

  // --- SETTINGS ENDPOINTS ---
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await getSettings();
      return res.json(settings);
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Failed to fetch settings" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const { restrict_to_verified_sellers, categories, cbe_account, telebirr_wallet, payment_fee, category_presets } = req.body;
      const updates: any = {};
      
      if (typeof restrict_to_verified_sellers === "boolean") {
        updates.restrict_to_verified_sellers = restrict_to_verified_sellers;
      }
      if (Array.isArray(categories)) {
        updates.categories = categories;
      }
      if (typeof cbe_account === "string") {
        updates.cbe_account = cbe_account;
      }
      if (typeof telebirr_wallet === "string") {
        updates.telebirr_wallet = telebirr_wallet;
      }
      if (typeof payment_fee === "string") {
        updates.payment_fee = payment_fee;
      }
      if (category_presets && typeof category_presets === "object") {
        updates.category_presets = category_presets;
      }

      const updated = await updateSettings(updates);
      console.log(`[Admin Settings Updated] Updates applied successfully`);
      return res.json({ success: true, settings: updated });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Failed to update settings" });
    }
  });

  // --- PRODUCTS ENDPOINTS ---
  app.get("/api/products", async (req, res) => {
    try {
      const products = await getProducts();
      return res.json(products);
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Failed to fetch products" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const { title, price, priceNumeric, category, condition, description, image, images, specs, seller_id, seller_username } = req.body;

      if (!title || !price || !category || !seller_id) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      // Check user permission
      const usersList = await getUsers();
      const user = usersList.find(u => u.id === seller_id);
      if (!user) {
        return res.status(404).json({ error: "Seller account not found" });
      }

      // Enforced paywall verification checks
      const settings = await getSettings();
      if (settings.restrict_to_verified_sellers) {
        const isVerified = user.can_post && user.subscription_expiry && new Date(user.subscription_expiry).getTime() > Date.now();
        if (!isVerified) {
          return res.status(403).json({ 
            error: "Verification Required", 
            code: "VERIFICATION_REQUIRED",
            message: "Enforced Paywall: Adding products is restricted to verified sellers only. Please submit payment verification on your Dashboard." 
          });
        }
      }

      const freshProduct = await insertProduct({
        title,
        price,
        priceNumeric: priceNumeric || 0,
        category,
        condition: condition || "New",
        description: description || "",
        seller_id,
        seller_username,
        image,
        images,
        specs: specs || {}
      });

      return res.status(201).json(freshProduct);
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Failed to create product" });
    }
  });

  app.post("/api/products/:id/click", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const product = await incrementProductClicks(id);
      return res.json(product);
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Failed to increment clicks" });
    }
  });

  app.post("/api/products/:id/toggle-feature", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const product = await toggleProductFeature(id);
      return res.json(product);
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Failed to toggle feature status" });
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await deleteProduct(id);
      if (!success) {
        return res.status(404).json({ error: "Product not found under your active catalogs" });
      }
      return res.json({ success: true, message: "Listing deleted successfully" });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Failed to delete listing" });
    }
  });

  // --- USERS ENDPOINTS ---
  app.get("/api/users", async (req, res) => {
    try {
      const users = await getUsers();
      return res.json(users);
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Failed to fetch user directory" });
    }
  });

  app.post("/api/users/sync", async (req, res) => {
    try {
      const { tg_id, username, is_admin } = req.body;
      if (!tg_id || !username) {
        return res.status(400).json({ error: "Telegram User Telegram ID (tg_id) and username/handle required" });
      }
      const user = await syncUser({ tg_id, username, is_admin });
      return res.json(user);
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Failed to sync telegram user info" });
    }
  });

  app.post("/api/users/update", async (req, res) => {
    try {
      const { id, status, is_admin, subscription_expiry, can_post } = req.body;
      const updates: any = {};
      
      if (status !== undefined) updates.status = status;
      if (is_admin !== undefined) updates.is_admin = is_admin;
      if (subscription_expiry !== undefined) updates.subscription_expiry = subscription_expiry;
      if (can_post !== undefined) updates.can_post = can_post;

      const updatedUser = await updateUser(id, updates);
      return res.json(updatedUser);
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Failed to apply user account modifications" });
    }
  });

  // --- VERIFICATIONS ENDPOINTS ---
  app.get("/api/verifications", async (req, res) => {
    try {
      const verifications = await getVerifications();
      return res.json(verifications);
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Failed to fetch verifications log" });
    }
  });

  app.post("/api/verifications/submit", async (req, res) => {
    try {
      const { seller_id, seller_username, screenshot_url, amount, notes } = req.body;
      if (!seller_id || !screenshot_url) {
        return res.status(400).json({ error: "seller_id and screenshot_url are mandatory to apply verification ticket" });
      }
      const ticket = await submitVerification({ seller_id, seller_username, screenshot_url, amount, notes });
      return res.status(201).json(ticket);
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Failed to process receipt submission" });
    }
  });

  app.post("/api/verifications/:id/approve", async (req, res) => {
    try {
      const id = req.params.id;
      const ticket = await approveVerification(id);
      return res.json({ success: true, ticket });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Approval logic failed to compute" });
    }
  });

  app.post("/api/verifications/:id/reject", async (req, res) => {
    try {
      const id = req.params.id;
      const { reason } = req.body;
      const ticket = await rejectVerification(id, reason);
      return res.json({ success: true, ticket });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Rejection status assignment failed" });
    }
  });

  // --- ANALYTICS ENDPOINT ---
  app.get("/api/analytics", async (req, res) => {
    try {
      const users = await getUsers();
      const products = await getProducts();
      const verifications = await getVerifications();

      const totalUsers = users.length;
      const totalProducts = products.length;
      const totalClicks = products.reduce((sum, p) => sum + p.click_count, 0);
      const activeSellersCount = users.filter(u => u.status === "active" && u.subscription_expiry && new Date(u.subscription_expiry).getTime() > Date.now()).length;
      const pendingVerifications = verifications.filter(v => v.status === "Pending").length;

      return res.json({
        totalUsers,
        totalProducts,
        totalClicks,
        activeSellersCount,
        pendingVerifications,
      });
    } catch (error: any) {
      return res.status(500).json({ error: error.message || "Could not synthesize platform metrics reports" });
    }
  });

  // --- VITE MIDDLEWARE SETUP ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serving built files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Universal API Broker] Server listening on port ${PORT} (${process.env.NODE_ENV || 'development'} mode)`);
  });
}

startServer().catch((error) => {
  console.error("Fatal startup breakdown:", error);
});
