import { db } from "../../config/db.ts";

import { ObjectId } from "mongodb";

export interface IPayment {
  bookingId: ObjectId;
  userId: ObjectId;
  operatorId: ObjectId;
  provider: "SSLCOMMERZ" | "BKASH" | "NAGAD";
  providerPaymentRef?: string;
  providerInvoiceId?: string;
  idempotencyKey: string;
  status:
    | "INITIATED"
    | "PENDING"
    | "VERIFIED"
    | "FAILED"
    | "MISMATCH"
    | "CANCELLED"
    | "EXPIRED";
  amountPaisa: number;
  paidAmountPaisa?: number;
  currency: "BDT";
  method?: string;
  gatewayResponse?: Record<string, unknown>;
  verification?: {
    verifiedAt?: Date;
    verifiedBy: "SYSTEM";
    providerStatus?: string;
    valId?: string;
    rawHash?: string;
  };
  failureReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export const paymentCollection = db.collection<IPayment>("payment");
