const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 10000;

app.use(express.static(path.join(__dirname, "public")));

app.get("/api/market", async (req, res) => {
  const url = "https://webgw.tse.ir/InstrumentProvider/api/v1/MarketWatch/MarketWatchCash/fa";

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        "Accept": "application/json",
        "Referer": "https://www.tsetmc.com/"
      },
      signal: AbortSignal.timeout(15000)
    });

    const body = await response.text();

    if (!response.ok) {
      throw new Error("TSETMC HTTP " + response.status);
    }

    res.type("application/json").send(body);

  } catch (e) {
    console.error("FETCH ERROR:", e);
    console.error("CAUSE:", e.cause);

    res.status(502).json({
      error: e.message,
      cause: e.cause?.message || null
    });
  }
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("Server running on port " + PORT);
});
