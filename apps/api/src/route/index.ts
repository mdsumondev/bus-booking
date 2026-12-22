import { Router } from "express";
import { busRouter } from "../modules/buses/bus.route.ts";
import { avialablityRoute } from "../modules/availability/availability.route.ts";
import { paymentRoute } from "../modules/payment/payment.route.ts";

export const router = Router();

router.use("/buses", busRouter);
router.use("/availability", avialablityRoute);
router.use("/payment", paymentRoute);
