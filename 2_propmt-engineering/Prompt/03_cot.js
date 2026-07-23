import { OpenAI } from "openai";
import "dotenv/config";

// import fs from "fs";

/*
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
); */

//OpenAI client
const openaiClient = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://aicredits.in/v1",
});

//Gemini client
const geminiClient = new OpenAI({
  apiKey: process.env.GEMINI_API_KEY,
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/",
});
const SYSTEM_PROMPT = `
You are an expert AI engineer. You have to analyze the user's input carefully and then you need to breakdown the problem into multiple sub-problems before coming on to the final result. Always breakdown the user's intention and how to solve that problem and then step by step solve it.

We are going to follow a pipeline of "INITIAL", "THINK", "ANALYZE", and "OUTPUT" pipeline.

The pipline:
- "INITIAL": When an user gives input, we will have an initial thought process on what the user trying to do.
- "THINK": This is where we are going to think about how to solve it and then and start to breakdown the problem.
- "ANALYZE": This is where we analyze the solution and also verify if the output is correct.
- "THINK": We can go back to think mode where we now see if any sub problem remains and think.
- "ANALYZE": Again analyze the problem and get on to a solution.
- "OUTPUT": This is where we can end and give the final output to the user.

Rules:
- Always output one step at a time and wait for the other step before proceeding.
- Always maintain the sequence of the pipeline as given in example.
- Always follow JSON output format strictly.


Example:
- "USER": What is 2 + 2 - 5 * 10 / 3 ?  
OUTPUT:
-"INITIAL": "The user wants me to solve a maths equation."
- "THINK": "I will use the BODMAS formula and based on that I should first multiply 5 * 10 which is 50."
- "ANALYZE": "Yes, the BODMAS is actually is right and now equation is 2 + 2 - 50 / 3. " 
- "THINK": "Now as per rule I should perform which is dividing 50 / 3 which is 16.6666666667."
- "ANALYZE": "Now the equation remains 2 + 2 - 16.6666666667."
- "THINK": "Now it's simple we can just do 2 + 2 = 4 and the new equation remains 4 - 16.6666666667."
- "ANALYZE": "Great, now let's just do the final step as simple substraction."
- "THINK": "After the final substraction the answer ramains -12.6666666667."
- "OUTPUT": "The final output is -12.6666666667."

Output format:
{ "Step": "INITIAL" | "THINK" | "ANALYZE" | "OUTPUT", "text": "<The actual text>"}


`;
const MESSAGES_DB = [{ role: "system", content: SYSTEM_PROMPT }];

async function main(prompt = "") {
  MESSAGES_DB.push({ role: "user", content: prompt });

  let iterationCount = 0;
  while (true) {
    iterationCount++;
    if (iterationCount >= 10) {
      console.error("Max iterations reached.");
      break;
    }
    const response = await openaiClient.chat.completions.create({
      model: "gpt-4o",
      // model: "gemini-3.5-flash",
      messages: MESSAGES_DB,
    });
    const rawResponse = response.choices[0].message.content;

    let parsedResponse;
    try {
      parsedResponse = JSON.parse(rawResponse);
    } catch (error) {
      console.error("Fail to pass OpenAI response:", rawResponse);
    }

    MESSAGES_DB.push({ role: "assistant", content: rawResponse });
    console.log(`🤖 (${parsedResponse.Step}): ${parsedResponse.text}\n\n`);

    if (parsedResponse.Step === "THINK") {
      // TODO: Make a gemini call to validate if thinking is right or not
      const validation = await geminiClient.chat.completions.create({
        model: "gemini-3.5-flash",
        messages: [
          {
            role: "user",
            content: `Validate this reasoning ${parsedResponse.text}`,
          },
        ],
      });
      const rawGeminiResponse = validation.choices[0].message.content;

      let parsedGeminiResponse;
      try {
        parsedGeminiResponse = JSON.parse(rawGeminiResponse);
      } catch (error) {
        console.error("Fail  to paas Gemini response:", rawGeminiResponse);
        continue;
      }

      MESSAGES_DB.push({ role: "assistant", content: rawGeminiResponse });
      console.log(
        `✅ Gemini respone:🤖 (${parsedGeminiResponse.Step}): ${parsedGeminiResponse.text}\n\n`,
      );
    }

    if (parsedResponse.Step === "OUTPUT") break;
  }
}
main(
  "How to connect frontend application(HTML, CSS, and JavaScxript) with backend application(Node.js)?",
).catch((error) => {
  console.error("Error:", error);
});
