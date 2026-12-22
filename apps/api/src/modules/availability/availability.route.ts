import express, { type Request, type Response } from "express";
import app from "../../app.ts";

export const avialablityRoute = express.Router();

avialablityRoute.get("/", (req: Request, res: Response) => {
  res.send("events");
});
