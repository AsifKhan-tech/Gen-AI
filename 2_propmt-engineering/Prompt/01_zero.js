import { OpenAI } from "openai";
import "dotenv/config";
import fs from "fs";

console.log("Current Working Directory:", process.cwd());
console.log(
  "Does .env exist in CWD?",
  fs.existsSync(".env") ? "✅ Yes" : "❌ No",
);
console.log("API Key loaded:", process.env.GEMINI_API_KEY ? "✅ Yes" : "❌ No");

console.log(
  "API Key loaded:",
  process.env.GEMINI_API_KEY
    ? "Yes (length: " + process.env.GEMINI_API_KEY.length + ")"
    : "NO!\n",
);

const client = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});

async function main() {
  const response = await client.chat.completions.create({
    model: "gemini-3.5-flash",
    messages: [
      {
        role: "user",
        content:
          "How to connect frontend application with backend application?",
      },
    ],
  });
  console.log(`Answer from Gemini API: ${response.choices[0].message.content}`);
}
main().catch((error) => {
  console.error("Error:", error);
});
