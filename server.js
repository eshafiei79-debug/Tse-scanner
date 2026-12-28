const express = require("express");
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.static(path.join(__dirname, "public")));
app.get("/api/market", async (req, res) => {
  try {
    const upstream = "https://webgw.tse.ir/InstrumentProvider/api/v1/MarketWatch/MarketWatchCash/fa";
    const r = await fetch(upstream, {headers: {"User-Agent":"Mozilla/5.0","Accept":"application/json"}});
    if (!r.ok) throw new Error("TSETMC HTTP " + r.status);
    res.set("Cache-Control", "no-store").status(200).send(await r.text());
  } catch (e) {
    res.status(502).json({error:"market_data_unavailable", detail:e.message});
  }
});
app.get("*", (req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT, ()=>console.log("TSE scanner listening on "+PORT));
