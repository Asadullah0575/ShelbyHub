import express from "express";
import cors from "cors";
import datasetsRouter from "./routes/datasets";

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());
app.use("/api/datasets", datasetsRouter);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", network: "shelby-testnet" });
});

app.listen(PORT, () => {
  console.log(`?? Shelby Hub backend running on http://localhost:${PORT}`);
});
