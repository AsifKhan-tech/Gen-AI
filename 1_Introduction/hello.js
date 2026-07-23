import { OpenAI } from "openai";
import "dotenv/config";

const client = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

const DEFAULT_PROMPT =
  "Hey, act as a software engineer and mentor me how can I do good in software engineering and what are the best practices to follow in software engineering.";

export async function getSoftwareAdvice(prompt = DEFAULT_PROMPT) {
  const response = await client.chat.completions.create({
    model: "gemini-3.5-flash",
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return response.choices[0].message.content;
}
