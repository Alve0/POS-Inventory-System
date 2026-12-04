import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import cors from "cors";
import dotenv from "dotenv";
import { AppRouter } from "./router/route";

const app: Application = express();

app.use(cors());
app.use(express.json());
dotenv.config();

app.use("/api/v1", AppRouter);

export default app;
