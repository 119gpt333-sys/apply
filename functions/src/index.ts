import * as functions from "firebase-functions";
import express from "express";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl || "", supabaseKey || "");

const app = express();
app.use(express.json());

// API Routes (Plans)
app.post("/plans", async (req, res) => {
  const { ai_name, affiliation, user_name, plan_details, cost } = req.body;
  try {
    const { data, error } = await supabase
      .from("plans")
      .insert([{ ai_name, affiliation, user_name, plan_details, cost }])
      .select();
    if (error) throw error;
    res.json(data[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/plans", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("plans")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.patch("/plans/:id/status", async (req, res) => {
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
    res.status(500).json({ error: error.message });
  }
});

// Class 101 API Routes
app.post("/class101", async (req, res) => {
  const { affiliation, user_name, course_name, personal_id, target_date } = req.body;
  try {
    const { data, error } = await supabase
      .from("101")
      .insert([{ affiliation, user_name, course_name, personal_id, target_date }])
      .select();
    if (error) throw error;
    res.json(data[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/class101", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("101")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

app.patch("/class101/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const { error } = await supabase
      .from("101")
      .update({ status })
      .eq("id", id);
    if (error) throw error;
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Admin Password Verification
app.post("/admin/verify", (req, res) => {
  const { password } = req.body;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (password === adminPassword) {
    res.json({ success: true });
  } else {
    res.status(401).json({ success: false, error: "Invalid password" });
  }
});

// Export the Express app as a Firebase Function
export const api = functions.https.onRequest(app);
