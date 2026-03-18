const express = require("express");
const cors = require("cors");
const { readStudents } = require("./readStudents");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/students/search", async (req, res) => {
  try {
    const qRaw = typeof req.query.q === "string" ? req.query.q : "";
    const q = qRaw.trim();

    if (q.length < 3) {
      return res.json({ query: q, count: 0, results: [] });
    }

    const students = await readStudents();
    const qLower = q.toLowerCase();

    const results = students
      .filter((s) => typeof s?.name === "string" && s.name.toLowerCase().includes(qLower))
      .slice(0, 5);

    res.json({ query: q, count: results.length, results });
  } catch (err) {
    res.status(500).json({ error: "Failed to search students." });
  }
});

const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend running on http://localhost:${PORT}`);
});

