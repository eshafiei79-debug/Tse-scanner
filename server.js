const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 10000;

app.use(express.json({ limit: "10mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/save", async (req, res) => {
  try {
    const token = process.env.GITHUB_TOKEN;
    const repo = process.env.GITHUB_REPO;

    if (!token || !repo) {
      return res.status(500).json({
        error: "GitHub configuration missing"
      });
    }

    const data = req.body;

    if (!data || !Array.isArray(data.items) || data.items.length === 0) {
      return res.status(400).json({
        error: "No market data received"
      });
    }

    const now = new Date();
    const stamp = now.toISOString().replace(/[:.]/g, "-");
    const filePath = `market-data/${stamp}.json`;

    const content = Buffer.from(
      JSON.stringify({
        collectedAt: now.toISOString(),
        count: data.items.length,
        items: data.items
      }, null, 2)
    ).toString("base64");

    const response = await fetch(
      `https://api.github.com/repos/${repo}/contents/${filePath}`,
      {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Accept": "application/vnd.github+json",
          "X-GitHub-Api-Version": "2022-11-28",
          "Content-Type": "application/json",
          "User-Agent": "TSE-Queue-Scanner"
        },
        body: JSON.stringify({
          message: `Market data ${now.toISOString()}`,
          content
        })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error("GitHub error:", result);

      return res.status(502).json({
        error: "GitHub save failed",
        detail: result.message
      });
    }

    res.json({
      success: true,
      file: filePath,
      count: data.items.length
    });

  } catch (error) {
    console.error("Save error:", error);

    res.status(500).json({
      error: error.message
    });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("Scanner running on port " + PORT);
});
