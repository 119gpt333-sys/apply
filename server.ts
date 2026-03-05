import express from "express";
import { createServer as createViteServer } from "vite";
import { createClient } from "@supabase/supabase-js";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

// Supabase Client Initialization
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("❌ Error: SUPABASE_URL or SUPABASE_ANON_KEY is missing in environment variables.");
  console.error("Please add them to the Secrets panel in AI Studio.");
}

const supabase = createClient(supabaseUrl || "https://placeholder.supabase.co", supabaseKey || "placeholder");

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/plans", async (req, res) => {
    const { ai_name, affiliation, user_name, plan_details, cost } = req.body;
    try {
      const { data, error } = await supabase
        .from("plans")
        .insert([{ ai_name, affiliation, user_name, plan_details, cost }])
        .select();
      
      if (error) throw error;
      res.json(data[0]);
    } catch (error: any) {
      console.error("Supabase Error (Plans):", error);
      res.status(500).json({ error: error.message || "Failed to save plan to Supabase" });
    }
  });

  app.get("/api/plans", async (req, res) => {
    try {
      const { data, error } = await supabase
        .from("plans")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      res.json(data);
    } catch (error: any) {
      console.error("Supabase Error (Fetch Plans):", error);
      res.status(500).json({ error: error.message || "Failed to fetch plans from Supabase" });
    }
  });

  app.patch("/api/plans/:id/status", async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
      const { error } = await supabase
        .from("plans")
        .update({ status })
        .eq("id", id);
      
      if (error) throw error;
      res.json({ success: true });
    } catch (error: any) {
      console.error("Supabase Error (Update Status):", error);
      res.status(500).json({ error: error.message || "Failed to update status in Supabase" });
    }
  });

  // Class 101 API Routes
  app.post("/api/class101", async (req, res) => {
    const { affiliation, user_name, course_name, email, target_date } = req.body;
    console.log("Class 101 Submission Data:", { affiliation, user_name, course_name, email, target_date });
    try {
      const { data, error } = await supabase
        .from('"101"')
        .insert([{ 
          affiliation, 
          user_name, 
          course_name, 
          personal_id: email, 
          target_date,
          status: 'pending' // Explicitly set status
        }])
        .select();
      
      if (error) {
        console.error("Supabase Error Object Details:", {
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint
        });
        throw error;
      }
      if (!data || data.length === 0) {
        throw new Error("No data returned from Supabase after insert");
      }
      res.json(data[0]);
    } catch (error: any) {
      // Improved logging to capture non-enumerable properties of Error objects
      const errorDetails = {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
        stack: error.stack,
        ...error
      };
      console.error("DEBUG_SUPABASE_ERROR_101:", errorDetails);
      res.status(500).json({ 
        error: "Class 101 저장 실패 (DEBUG_101)",
        message: error.message,
        details: errorDetails
      });
    }
  });

  app.get("/api/class101", async (req, res) => {
    try {
      const { data, error } = await supabase
        .from('"101"')
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) throw error;
      const mappedData = data.map((item: any) => {
        const { personal_id, ...rest } = item;
        return { ...rest, email: personal_id };
      });
      res.json(mappedData);
    } catch (error: any) {
      console.error("Supabase Error (Fetch Class101):", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      res.status(500).json({ error: error.message || "Failed to fetch Class 101 applications" });
    }
  });

  app.patch("/api/class101/:id/status", async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
      const { error } = await supabase
        .from('"101"')
        .update({ status })
        .eq("id", id);
      
      if (error) throw error;
      res.json({ success: true });
    } catch (error: any) {
      console.error("Supabase Error (Update Class101 Status):", {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      res.status(500).json({ error: error.message || "Failed to update Class 101 status" });
    }
  });

  // Admin Password Verification
  app.post("/api/admin/verify", (req, res) => {
    const { password } = req.body;
    const adminPassword = process.env.ADMIN_PASSWORD;
    
    if (!adminPassword) {
      return res.status(500).json({ error: "Admin password not configured in server." });
    }

    if (password === adminPassword) {
      res.json({ success: true });
    } else {
      res.status(401).json({ success: false, error: "Invalid password" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist/index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
