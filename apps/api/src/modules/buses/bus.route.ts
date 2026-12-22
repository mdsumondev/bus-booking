import { Router } from "express";

import busController from "./bus.controler.ts";

export const busRouter = Router();

busRouter.get("/", busController.allBuses);
