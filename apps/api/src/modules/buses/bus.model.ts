import { db } from "../../config/db.ts";

export interface IBusType {
  _id: string;
  operatorId: string;
  busName: string;
  busNumber: string;
  busType: "AC" | "NON_AC" | "SLEEPER" | "BUSINESS_CLASS";
  totalSeats: number;
  seatLayout: string;
  amenities: string[];
  registrationNumber: string;
  model: string;
  manufacturer: string;
  manufacturingYear: number;
  status: "ACTIVE" | "INACTIVE" | "MAINTENANCE";
  createdAt: string;
  updatedAt: string;
}

export const busCollection = db.collection<IBusType>("buses");
