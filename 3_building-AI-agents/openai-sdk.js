import "dotenv/config";
import { z } from "zod";

import { zodTextFormat } from "openai/helpers/zod";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.aicredits.in/v1",
});

const RiskSchema = z.object({
  title: z.string().describe("the actual title for risk"),
  tags: z.array(z.string()).describe("3-5 tags for this risk"),
  score: z.number().min(1).max(5).describe("risk level out of 5"),
});

const outputSchema = z.object({
  risks: z.array(RiskSchema).describe("array of risks"),
});

// It automatically reads the API key if the variable name is OPENAI_API_KEY
async function init() {
  try {
    const result = await client.responses.parse({
      model: "gpt-4.1-mini",
      text: {
        format: zodTextFormat(outputSchema, "risks"),
      },
      input: `
      Extract the risks from the following document:

      Document:
      The BrightWave technology startup launched a new driverless shuttle service across the downtown business district. During early trials, engineers noticed intermittent GPS signal loss near tall glass buildings, and the safety team reported occasional braking delays in heavy rain. The company plans to deploy the shuttles within six months, but regulators have raised questions about emergency stop redundancy, passenger evacuation procedures, and data privacy for video monitoring systems.
      `,
    });

    console.log(result.output_parsed);
  } catch (error) {
    console.error("Error while calling OpenAI:", error);
  }
}

await init();
