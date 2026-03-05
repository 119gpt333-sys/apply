import type { VercelRequest, VercelResponse } from "@vercel/node";
import { supabase } from "../../lib/supabase";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "PATCH, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "PATCH") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const id = req.query.id as string;
  const { status } = req.body;

  try {
    const { error } = await supabase
      .from('"101"')
      .update({ status })
      .eq("id", id);
    if (error) throw error;
    return res.json({ success: true });
  } catch (error: unknown) {
    const err = error as { message?: string };
    console.error("Supabase Error (Update Class101 Status):", err);
    return res.status(500).json({ error: err.message || "Failed to update Class 101 status" });
  }
}
