export default function handler(req: any, res: any) {
  // Read environment variables directly on the server (Vercel Serverless Function)
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
  const hasGeminiKey = !!process.env.GEMINI_API_KEY;

  // Never expose GEMINI_API_KEY to the client
  res.status(200).json({
    supabaseUrl,
    supabaseAnonKey,
    hasGeminiKey,
    isConfigured: !!(supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith('http')),
  });
}
