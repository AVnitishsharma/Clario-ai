import dotenv from "dotenv";
import express from "express";
dotenv.config();
import authRouter from "./routes/auth.routes.js";


const app = express();

app.use(express.json());

// Health check route
app.get("/", (req, res) => {
  res.send("Welcome to the backend server!");
});

app.use("/api/auth", authRouter);

export default app;
