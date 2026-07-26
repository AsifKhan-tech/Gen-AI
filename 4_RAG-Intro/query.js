import dotnv from "dotenv";

import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import OpenAI from "openai";

dotnv.config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.aicredits.in/v1",
});

async function query(userQuery) {
  //convert usery query to vector embedding
  //create vector embeddings
  const embeddings = new OpenAIEmbeddings({
    model: "text-embedding-3-small",
    apiKey: process.env.OPENAI_API_KEY,
    configuration: {
      baseURL: "https://api.aicredits.in/v1",
    },
  });

  //search the vectors in DB(for the similarity search) in this case (qdrant)
  //The vector store
  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings, //use this embedding model
    {
      url: "http://localhost:6333",
      collectionName: "rag-testing",
    },
  );

  //get similar vectors and chuks
  const vectorRetriever = vectorStore.asRetriever({ k: 5 }); //It means retrieve top 5 chunks(max)
  const results = await vectorRetriever.invoke(userQuery); //vectorstore will use the embedding model for vector search for the query

  //feed those chunks to llm model and do a simple chat with {userQuery}
  const SYSTEM_PROMPT = `
  You're expert in answereing user query on the provided context about document.
  Do not answer anything beyond what is not provided in the context.
  Also always answer to user in short and also tell on which page number that content is available and also give the book name.

  User Documents:
  ${results.map((e) => JSON.stringify({ sorceName: e.metadata.source, pageContent: e.pageContent, pageNumber: e.metadata.loc.pageNumber })).join("\n\n")}
  `;
  const llmResponse = await client.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userQuery },
    ],
  });

  console.log("LLM Response:", llmResponse.choices[0].message.content);
}

query("what are the stages of developing a software?");
