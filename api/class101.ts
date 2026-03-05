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
        .from('"101"')
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      const mappedData = (data || []).map((item: { personal_id?: string; [key: string]: unknown }) => {
        const { personal_id, ...rest } = item;
        return { ...rest, email: personal_id };
      });
      return res.json(mappedData);
    } catch (error: unknown) {
      const err = error as { message?: string };
      console.error("Supabase Error (Fetch Class101):", err);
      return res.status(500).json({ error: err.message || "Failed to fetch Class 101 applications" });
    }
  }

  if (req.method === "POST") {
    const { affiliation, user_name, course_name, email, target_date } = req.body;
    try {
      const { data, error } = await supabase
        .from('"101"')
        .insert([{
          affiliation,
          user_name,
          course_name,
          personal_id: email,
          target_date,
          status: "pending",
        }])
        .select();
      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error("No data returned from Supabase after insert");
      }
      return res.json(data[0]);
    } catch (error: unknown) {
      const err = error as { message?: string };
      console.error("Supabase Error (Class 101):", err);
      return res.status(500).json({
        error: "Class 101 저장 실패",
        message: err.message,
      });
    }
  }

  return res.status(405).json({ error: "Method not allowed" });
}
