import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";

dotenv.config({ path: path.resolve("../.env") });
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pdfPath = path.join(__dirname, "Software.pdf");

async function generateVectorEmbeddingsForFile(filePath) {
  //load the file
  const pdfLoader = new PDFLoader(filePath);
  //convert to text and perform chunking page by page
  const document = await pdfLoader.load();

  console.log("ENV Key:", JSON.stringify(process.env.OPENAI_API_KEY));

  //create vector embeddings
  const embeddings = new OpenAIEmbeddings({
    model: "text-embedding-3-small",
    apiKey: process.env.OPENAI_API_KEY,
    configuration: {
      baseURL: "https://api.aicredits.in/v1",
    },
  });

  //The vector store
  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings, //use this embedding model
    {
      url: "http://localhost:6333",
      collectionName: "rag-testing",
    },
  );
  await vectorStore.addDocuments(document);
  console.log("All the documents are indexed...");
}
generateVectorEmbeddingsForFile(pdfPath);
