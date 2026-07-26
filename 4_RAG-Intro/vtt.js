import fs from "node:fs";

const content = fs.readFileSync("subtitle.vtt", "utf8");

const lines = content.split("\n").filter((line) => line.trim() !== "");

const subtitles = [];
let current = null;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];

  if (line.startsWith("WEBVTT")) continue;

  if (line.includes("-->")) {
    const [start, end] = line.split("-->");
    current = { start: start.trim(), end: end.trim(), text: "" };
  } else if (current) {
    current.text += (current.text ? " " : "") + line;
    subtitles.push(current);
    current = null;
  }
}

console.log(subtitles);
