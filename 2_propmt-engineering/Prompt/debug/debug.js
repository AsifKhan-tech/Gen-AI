import { OpenAI } from "openai";
import dotenv from "dotenv";
import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, ".env") });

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
    : "NO!",
);

// Now  code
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
        content: "Tell me 7 ** 2",
      },
    ],
  });
  console.log(`Answer from Gemini API: ${response.choices[0].message.content}`);
}
main().catch((error) => {
  console.error("Error:", error.message);
});
