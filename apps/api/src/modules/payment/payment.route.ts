import { Router } from "express";
import paymentController from "./payment.controler.ts";

export const paymentRoute = Router();

paymentRoute.get("/", paymentController.allPayment);
