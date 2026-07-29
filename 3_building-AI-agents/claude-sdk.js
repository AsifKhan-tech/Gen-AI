import "dotenv/config";

import { Anthropic } from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  baseURL: "https://api.aicredits.in",
  defaultHeaders: {
    Authorization: `Bearer ${process.env.ANTHROPIC_API_KEY}`,
  },
});

async function init() {
  const result = await client.messages.create({
    max_tokens: 1024,
    messages: [{ role: "user", content: "Hey, name is Asif Khan" }],
    model: "anthropic/claude-sonnet-4.5",
  });

  for (const block of result.content) {
    if (block.type === "text") {
      console.log(block.text);
    }
  }
}
await init();
