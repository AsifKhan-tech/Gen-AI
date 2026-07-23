const promptInput = document.getElementById("prompt");
const resultEl = document.getElementById("result");
const statusEl = document.getElementById("status");
const askBtn = document.getElementById("askBtn");
const themeToggle = document.getElementById("themeToggle");

const savedTheme = localStorage.getItem("theme");
if (savedTheme === "light") {
  document.body.classList.add("light");
  themeToggle.textContent = "☀️ Light";
}

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  const isLight = document.body.classList.contains("light");
  localStorage.setItem("theme", isLight ? "light" : "dark");
  themeToggle.textContent = isLight ? "☀️ Light" : "🌙 Dark";
});

function cleanMarkdown(text) {
  return text
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/^-\s+/gm, "")
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[`>]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function createCards(text) {
  const cleaned = cleanMarkdown(text);
  const chunks = cleaned
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  if (chunks.length === 0) {
    return ["No response received."];
  }

  return chunks.length > 1 ? chunks : [cleaned];
}

function renderCards(content) {
  const cards = createCards(content);
  resultEl.innerHTML = "";

  cards.forEach((cardText, index) => {
    const card = document.createElement("div");
    card.className = "result-card";
    card.style.animationDelay = `${index * 0.08}s`;

    const title = document.createElement("h3");
    title.innerHTML = `✨ ${["Best Practices", "Growth Tips", "Mindset", "Execution"][index % 4]}`;

    const text = document.createElement("div");
    text.className = "result-text collapsed";
    text.textContent = cardText;

    const button = document.createElement("button");
    button.className = "read-more";
    button.textContent = "Read more...";
    button.addEventListener("click", () => {
      const isCollapsed = text.classList.contains("collapsed");
      text.classList.toggle("collapsed", !isCollapsed);
      button.textContent = isCollapsed ? "Show less" : "Read more...";
    });

    card.append(title, text, button);
    resultEl.appendChild(card);
  });
}

askBtn.addEventListener("click", async () => {
  const prompt = promptInput.value.trim();
  if (!prompt) {
    statusEl.textContent = "Please enter a question.";
    return;
  }

  statusEl.textContent = "Thinking...";
  resultEl.innerHTML = "";
  resultEl.className = "results loading";

  try {
    const response = await fetch("/api/advice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Request failed");

    renderCards(data.advice || "No response received.");
    statusEl.textContent = "Response ready.";
  } catch (error) {
    resultEl.className = "results";
    resultEl.innerHTML = `<div class="result-card"><h3>Notice</h3><div class="result-text">${error.message}</div></div>`;
    statusEl.textContent = error.message;
  }
});
