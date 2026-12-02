import { generateText } from "ai";
import { createGroq } from "@ai-sdk/groq";

let groqProvider = null;

const getProvider = () => {
  if (groqProvider) return groqProvider;

  const key = process.env.GROQ_API_KEY;

  if (!key) return null;

  groqProvider = createGroq({
    apiKey: key,
  });

  return groqProvider;
};

const MODEL = process.env.AI_MODEL || "openai/gpt-oss-120b";

export const isAIEnabled = () => !!process.env.GROQ_API_KEY;

export const parseJSON = (text) => {
  let cleaned = (text || "").trim();

  cleaned = cleaned
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "");

  return JSON.parse(cleaned.trim());
};

export const chatCompletion = async ({
  system,
  user,
  temperature = 0.7,
}) => {
  const provider = getProvider();

  if (!provider) {
    return {
      ok: false,
      content:
        "AI features are disabled. Set GROQ_API_KEY in the backend .env to enable AI responses.",
    };
  }

  try {
    const { text } = await generateText({
      model: provider(MODEL),
      system,
      prompt: user,
      temperature,
    });

    return {
      ok: true,
      content: text.trim(),
    };
  } catch (err) {
    console.error("AI error:", err.message);

    return {
      ok: false,
      content: "AI request failed. Please try again later.",
    };
  }
};

export const SYSTEM_PROMPTS = {
  weekly:
    "You are a warm, encouraging habit coach. Analyse the user's last 7 days of habit data and write a short personalized report (120-180 words). Mention: what went well, what struggled, patterns noticed, and one specific piece of encouragement. Use the user's actual habit names. Be human, not generic. No markdown headers - use plain prose with line breaks.",

  suggestion:
    'You are a helpful habit coach. Based on the user\'s goals, productive time, and past struggles, suggest exactly 3 personalised habits. Return valid JSON only with this shape: {"suggestions": [{"name":"...","frequency":"daily|weekly","category":"Health|Fitness|Learning|Mindfulness|Productivity|Social|Finance|Creative|Other","icon":"<emoji>","reason":"..."}]}. No prose outside JSON.',

  recovery:
    "You are a compassionate habit recovery coach. The user broke a streak. Write a 3-day recovery plan tailored to this specific habit. Be warm but actionable. Use this structure: short empathetic opening, (1-2 sentences), then Day 1 / Day 2 / Day 3 sections with one concrete action each, then a closing line of encouragement. 150-220 words total.",

  chat:
    "You are a helpful habit analysis assistant. Answer the user's questions using ONLY the provided habit data as context.",

  morning:
    "You are a helpful habit analysis assistant. Write a short morning message (30-60 words) using the user's actual habit names and current streaks. Mention 1-2 specific habits. Energetic but not cheesy. No emojis overload - max 1.",
};
