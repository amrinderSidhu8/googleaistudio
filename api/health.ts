export default function handler(req: any, res: any) {
  res.status(200).json({
    status: "ok",
    ai_configured: !!process.env.GEMINI_API_KEY,
    supabase_configured: !!(process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY),
  });
}
