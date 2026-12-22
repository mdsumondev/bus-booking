import type { Request, Response } from "express";
import paymentData from "./payment.server.ts";

const allPayment = async (req: Request, res: Response) => {
  const payments = await paymentData.allPayment();
  res.send({ payments: payments });
};

export default {
  allPayment,
};
