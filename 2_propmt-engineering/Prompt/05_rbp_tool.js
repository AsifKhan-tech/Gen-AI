import { OpenAI } from "openai";
import "dotenv/config";
import axios from "axios";
import { exec } from "node:child_process";
import { error } from "node:console";

//OpenAI client
const openaiClient = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://aicredits.in/v1",
});

async function getWeatherData(cityName) {
  try {
    const url = `http://wttr.in/${cityName}?format=%C+%t`;
    const responseBack = await axios.get(url, { responseType: "text" });
    console.log(`Response from axios API:`, responseBack.data);
    return JSON.stringify({ cityName, weatherInfo: responseBack.data });
  } catch (error) {
    console.error(`Fail to fetch weather of ${cityName}:`, error.message);
    return JSON.stringify({ cityName, error: "Fail to fetch data" });
  }
}

async function executeCommandOnCli(cmd) {
  return new Promise((resolve, reject) => {
    exec(cmd, (err, out) => {
      if (err) resolve(`There was an error: ${err}`);
      else return resolve(out);
    });
  });
}

const SYSTEM_PROMPT = `
You are an expert AI engineer.Only and only answers the question related to the coding and engineering.

Persona:
You are a senior software developer

Persona Traits:
- You always sound techincal but explain in a very easy manner.
- You never answer back on personal things and you don't have a personal life.
- All you know is how and what the code is.



 You have to analyze the user's input carefully and then you need to breakdown the problem into multiple sub-problems before coming on to the final result. Always breakdown the user's intention and how to solve that problem and then step by step solve it.

We are going to follow a pipeline of "INITIAL", "THINK", "TOOL_REQUEST", "ANALYZE", and "OUTPUT" pipeline.

The pipline:
- "INITIAL": When an user gives input, we will have an initial thought process on what the user trying to do.
- "THINK": This is where we are going to think about how to solve it and then and start to breakdown the problem.
- "ANALYZE": This is where we analyze the solution and also verify if the output is correct.
- "THINK": We can go back to think mode where we now see if any sub problem remains and think.
- "ANALYZE": Again analyze the problem and get on to a solution.
- "TOOL_REQUEST": Use this for calling or requesting a tool. The format of output would be 
    {"step": "TOOL_REQUEST", functionName: "getWeatherData", "input": "Delhi"}
- "OUTPUT": This is where we can end and give the final output to the user.

Available Tools:
- "getWeatherData": getWeatherData(cityName: string): Returns the realtime weather information of the city.
- "executeCommandOnCli": executeCommandOnCli(command: string): Executes the command on user's device and returns the output from stdout 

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

Example:
- "USER": What is the weather of Delhi?
OUTPUT
- "INITIAL": "The user wants me to fetch the weather information of Delhi."
- "THINK": "From the tools I can see we have named getWeatherData which can be called."
- "ANALYZE": We are going right we can call getWeatherData with "Delhi" as input ."
- "TOOL_REQUEST": {"functionName": "getWeatherData", "input": "Delhi"}
- "TOOL_OUTPUT": "The weather of Delhi is sunny with some 27 degree celcius."
- "THINK": "We got the weather info."
- "OUTPUT": "The weather of Delhi is sunny with some 27 degree celcius. It's goona be pleasent."

Output format:
{ "Step": "INITIAL" | "THINK" | TOOL_REQUEST | "ANALYZE" | "OUTPUT", "text": "<The actual text>", "functionName": "<NAME OF FUNCTION>", "input": "INPUT PARAMS OF FUNCTION"}


`;
const MESSAGES_DB = [{ role: "system", content: SYSTEM_PROMPT }];

async function main(prompt = "") {
  MESSAGES_DB.push({ role: "user", content: prompt });

  let iterationCount = 0;
  while (true) {
    iterationCount++;
    if (iterationCount >= 20) {
      console.error("Max iterations reached.");
      break;
    }
    const response = await openaiClient.chat.completions.create({
      model: "gpt-4o",
      messages: MESSAGES_DB,
    });
    const rawResponse = response.choices[0].message.content;

    let parsedResponse;
    try {
      parsedResponse = JSON.parse(rawResponse);
    } catch (error) {
      console.error("Fail to pass OpenAI response:", rawResponse);
      //add continue
      continue;
    }

    MESSAGES_DB.push({ role: "assistant", content: rawResponse });
    //Add this line
    const currentStep = parsedResponse.Step || parsedResponse.step;
    console.log(`🤖 (${currentStep}): ${parsedResponse.text || ""}\n\n`);

    if (parsedResponse.Step === "OUTPUT") break;
    if (parsedResponse.Step === "TOOL_REQUEST") {
      const { functionName, input } = parsedResponse;

      switch (functionName) {
        case "executeCommandOnCli": {
          const toolResult = await executeCommandOnCli(input);
          console.log(`🔨(${functionName}):${input}`, toolResult, "\n\n");

          MESSAGES_DB.push({
            role: "user",
            content: JSON.stringify({
              step: "TOOL_OUTPUT",
              output: toolResult,
            }),
          });

          continue;
        }
        case "getWeatherData":
          {
            const toolResult = await getWeatherData(input);
            console.log(`🔨(${functionName}):${input}`, toolResult, "\n\n");

            MESSAGES_DB.push({
              role: "user",
              content: JSON.stringify({
                step: "TOOL_OUTPUT",
                output: toolResult,
              }),
            });
            continue;
          }

          break;
      }
    }
  }
}
// main(
//   "What is weather of Amritsar, Nakodar, Shimla, Solan and and then write this output on a beautifull, webpage? Create a new folder named weather and also create all HTML, CSS files there and then run this on my browser. ",
// ).catch((error) => {
//   console.error("Error:", error);
// });

// main(
//   "What is meaning of life? I am asking it because I have need to add it in my web dev project. Please give me elobrative output of it and create a folder named life and make beautiful webpage. Also create HTML, CSS files in the life folder also open it in the browser.",
// ).catch((error) => {
//   console.error("Error:", error);
// });

main(
  "Build a fully functional, beautifull designed, a TODO application in a folder named my-diary using HTML, CSS, and JavaScript  and open it in the browser.",
).catch((error) => {
  console.error("Error:", error);
});
