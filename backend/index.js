import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";
import userRoute from "./routes/user.js";
import entryRoute from "./routes/entry.js";
import cookieParser from "cookie-parser";
import cors from "cors"
import { errorHandler } from "./utils/errorHandler.js";

const app = express();
dotenv.config();

const PORT = process.env.PORT || 5500;

mongoose.connection.on("disconnected", () => {
  console.log("mongoDB disconnected!");
});

// Hosts put a proxy in front; without this every visitor shares one address.
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);

//middlewares
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
  credentials: true
}));
app.use(morgan("common"));
app.use(cookieParser());
app.use(express.json());

app.get('/', (req, res) => { res.send('Hello from Express!') });

app.use("/api/users", userRoute);
app.use("/api/entries", entryRoute);

app.use(errorHandler);

// Accept requests only once the database is reachable.
const start = async () => {
  try {
    await mongoose.connect(process.env.MONGO);
    console.log("Connected to mongoDB.");
    app.listen(PORT, () => {
      console.log(`Listening on port ${PORT}`);
    });
  } catch (error) {
    console.error("Could not connect to mongoDB:", error.message);
    process.exit(1);
  }
};

start();
