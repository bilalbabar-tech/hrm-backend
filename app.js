import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import routes from "./routes/index.route.js";
import errorHandler from "./middlewares/error.middleware.js";
import { globalLimiter } from "./middlewares/expressRateLimiter.middleware.js";
import path from "path";
// import rateLimiter from "./middlewares/customRateLimiter.js";

const app = express();

// Add the following line to trust the proxy
app.set("trust proxy", 1);

app.use(helmet());
app.use(cors({ origin: "*" }));
app.use(express.json());
app.use(morgan("dev"));

// app.use(globalLimiter);
// app.use(rateLimiter);

app.get("/health", (req, res) => res.json({ ok: true }));

app.use(
  "/uploads",
  express.static(
    path.join(process.cwd(), "uploads")
  )
);

app.use("/api", routes);

app.use(errorHandler);

export default app;
