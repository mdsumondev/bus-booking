import express, { type Express, type Request, type Response } from "express";
import { avialablityRoute } from "./modules/availability/availability.route.ts";
import { busRouter } from "./modules/buses/bus.route.ts";
import { router } from "./route/index.ts";

const app: Express = express();

app.use("/api/v1", router);

app.get("/", (req: Request, res: Response) => {
  res.send("Hello World!");
});

// app.listen(5000);
export default app;
