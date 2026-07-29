import "dotenv/config";

import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.aicredits.in/v1",
});

// It automatically reads the API key if the variable name is OPENAI_API_KEY
async function init() {
  try {
    const result = await client.responses.create({
      model: "gpt-4.1-mini",
      input: "What is 2 + 2",
    });

    console.log(result.output_text);
  } catch (error) {
    console.error("Error while calling OpenAI:", error);
  }
}

await init();
