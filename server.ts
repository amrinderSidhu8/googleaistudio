import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const getGeminiClient = (): GoogleGenAI | null => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// API Route: Public Config (Returns Supabase Client Config without exposing Gemini API key)
app.get("/api/config", (_req, res) => {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim();
  const supabaseAnonKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "").trim();
  const hasGeminiKey = !!process.env.GEMINI_API_KEY;

  res.json({
    supabaseUrl,
    supabaseAnonKey,
    hasGeminiKey,
    isConfigured: !!(supabaseUrl && supabaseAnonKey && supabaseUrl.startsWith("http")),
  });
});

// API Route: AI Triage Endpoint
app.post("/api/triage-ticket", async (req, res) => {
  try {
    const { subject, description, category: userCategory, subcategory, impact, urgency } = req.body;
    if (!subject || !description) {
      return res.status(400).json({ error: "Subject and description are required" });
    }

    const ai = getGeminiClient();

    if (!ai) {
      console.warn("GEMINI_API_KEY is not configured, running smart heuristic triage fallback.");
      // Fallback heuristics if key is not yet provided
      const text = `${subject} ${description} ${userCategory || ''} ${subcategory || ''}`.toLowerCase();
      let category: "feedback" | "comment" | "other" = "other";
      let priority: "Low" | "Medium" | "High" | "Urgent" = "Medium";
      let reply = "";

      if (
        userCategory === "General Inquiry & Feedback" &&
        (text.includes("feedback") ||
          text.includes("suggestion") ||
          text.includes("feature request") ||
          text.includes("praise") ||
          text.includes("great job") ||
          text.includes("kudos") ||
          text.includes("thank you"))
      ) {
        category = "feedback";
        priority = "Low";
        reply = "Thank you for your valuable feedback! We appreciate you taking the time to help us improve.";
      } else if (
        userCategory === "General Inquiry & Feedback" ||
        text.includes("how do i") ||
        text.includes("how can i") ||
        text.includes("where is") ||
        text.includes("question") ||
        text.includes("how does")
      ) {
        category = "comment";
        priority = "Low";
        reply = "Thanks for your inquiry! You can find detailed steps in our knowledge base or account configuration menu.";
      } else {
        category = "other";
        if (impact?.includes("1 - High") || urgency?.includes("1 - Critical") || text.includes("outage") || text.includes("down") || text.includes("critical") || text.includes("crash")) {
          priority = "Urgent";
        } else if (impact?.includes("2 - Medium") || urgency?.includes("2 - Moderate") || text.includes("error") || text.includes("broken") || text.includes("failed") || text.includes("bug")) {
          priority = "High";
        } else {
          priority = "Medium";
        }
      }

      return res.json({
        corrected_priority: priority,
        ai_category: category,
        ai_reply: reply,
      });
    }

    const systemInstruction = `You are an expert AI triage agent for an enterprise ServiceNow-style technical customer support desk.
Your job is to analyze incoming customer support tickets and perform classification and automated resolution.

You must categorize the ticket into exactly one of three ai_category types:
1. "feedback": General user feedback, suggestions, compliments, design praise, or feature recommendations that do NOT require technical troubleshooting or human agent fix.
2. "comment": General informational questions, how-to inquiries, policy/billing questions that can be answered immediately with standard guidance.
3. "other": Actionable technical bugs, system outages, access issues, hardware defects, database problems, or complex support tickets requiring human agent investigation and resolution.

You must also evaluate the issue and determine the "corrected_priority":
- "Low": Minor feedback, aesthetic tweaks, non-urgent general queries, cosmetic items.
- "Medium": Standard feature questions, isolated non-critical bugs, routine requests.
- "High": Significant workflow degradation, multiple users affected, business process blocked.
- "Urgent": Complete system outage, data loss, security compromise, critical blocker.

Also generate "ai_reply":
- If ai_category is "feedback": generate a polite, pleasant one-line acknowledgment thanking the user for their feedback.
- If ai_category is "comment": generate a clear, direct, helpful, and concise answer to their inquiry.
- If ai_category is "other": leave ai_reply as an empty string ("").`;

    const prompt = `Ticket Subject: ${subject}
Ticket Description: ${description}
Incident Category: ${userCategory || 'Not specified'}

Perform triage, assess priority, determine ai_category ('feedback', 'comment', or 'other'), and generate reply if applicable.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            corrected_priority: {
              type: Type.STRING,
              description: "The corrected ticket priority: 'Low', 'Medium', 'High', or 'Urgent'",
              enum: ["Low", "Medium", "High", "Urgent"],
            },
            ai_category: {
              type: Type.STRING,
              description: "The triage classification: 'feedback', 'comment', or 'other'",
              enum: ["feedback", "comment", "other"],
            },
            ai_reply: {
              type: Type.STRING,
              description: "One-line acknowledgment for 'feedback', direct answer for 'comment', or empty string for 'other'",
            },
          },
          required: ["corrected_priority", "ai_category", "ai_reply"],
        },
      },
    });

    const parsed = JSON.parse(response.text || "{}");

    const validPriorities = ["Low", "Medium", "High", "Urgent"];
    const validCategories = ["feedback", "comment", "other"];

    const corrected_priority = validPriorities.includes(parsed.corrected_priority)
      ? parsed.corrected_priority
      : "Medium";

    const ai_category = validCategories.includes(parsed.ai_category)
      ? parsed.ai_category
      : "other";

    const ai_reply = typeof parsed.ai_reply === "string" ? parsed.ai_reply.trim() : "";

    return res.json({
      corrected_priority,
      ai_category,
      ai_reply,
    });
  } catch (err: any) {
    console.error("AI Triage error:", err);
    return res.status(500).json({
      error: err?.message || "Failed to process AI triage",
      corrected_priority: "Medium",
      ai_category: "other",
      ai_reply: "",
    });
  }
});

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", ai_configured: !!process.env.GEMINI_API_KEY });
});

// Vite middleware setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
