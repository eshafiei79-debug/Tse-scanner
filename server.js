const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/market", async (req, res) => {
  const url = "https://webgw.tse.ir/InstrumentProvider/api/v1/MarketWatch/MarketWatchCash/fa";

  const headers = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36",
    "Accept": "application/json,text/plain,*/*",
    "Referer": "https://www.tsetmc.com/",
    "Origin": "https://www.tsetmc.com"
  };

  let error;

  for (let i = 1; i <= 3; i++) {
    try {
      const response = await fetch(url, { headers });
      const body = await response.text();

      if (!response.ok) {
        error = "TSETMC HTTP " + response.status;
      } else {
        const data = JSON.parse(body);
        if (Array.isArray(data.Items)) {
          return res.json(data);
        }
        error = "Invalid API response";
      } catch (e) {
  console.error("FETCH ERROR:", e);
  console.error("CAUSE:", e.cause);
  error = e.message;
    }

    await new Promise(r => setTimeout(r, i * 1000));
  }

  console.error(error);
  res.status(502).json({ error });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => console.log("TSE scanner listening on " + PORT));
