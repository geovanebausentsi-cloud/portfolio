import express from "express";
import helmet from "helmet";

const app = express();

app.use(helmet());
app.disable("x-powered-by");
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

export default app;