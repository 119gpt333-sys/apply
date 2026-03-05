import type { VercelRequest, VercelResponse } from "@vercel/node";
import { supabase } from "./lib/supabase";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method === "GET") {
    try {
      const { data, error } = await supabase
        .from("plans")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return res.json(data);
    } catch (error: unknown) {
      const err = error as { message?: string };
      console.error("Supabase Error (Fetch Plans):", err);
      return res.status(500).json({ error: err.message || "Failed to fetch plans from Supabase" });
    }
  }

  if (req.method === "POST") {
    const { ai_name, affiliation, user_name, plan_details, cost } = req.body;
    try {
      const { data, error } = await supabase
        .from("plans")
        .insert([{ ai_name, affiliation, user_name, plan_details, cost }])
        .select();
      if (error) throw error;
      return res.json(data[0]);
    } catch (error: unknown) {
      const err = error as { message?: string };
      console.error("Supabase Error (Plans):", err);
      return res.status(500).json({ error: err.message || "Failed to save plan to Supabase" });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
