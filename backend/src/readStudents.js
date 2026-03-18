const fs = require("node:fs/promises");
const path = require("node:path");

const DATA_PATH = path.join(__dirname, "..", "data", "student_data.json");

async function readStudents() {
  const raw = await fs.readFile(DATA_PATH, "utf8");
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) return [];
  return parsed;
}

module.exports = { readStudents };

