import { busCollection, type IBusType } from "./bus.model.ts";

const allBuses = async (): Promise<IBusType[]> => {
  const cursor = busCollection.find({});

  return cursor.toArray();
};

// const buses: IBusType[] = [
//   {
//     _id: "676a12bc34de567890123457",
//     operatorId: "676a12bc34de567890123456",
//     busName: "Hanif Enterprise",
//     busNumber: "DHAKA-BA-123456",
//     busType: "AC",
//     totalSeats: 40,
//     seatLayout: "2+2",
//     amenities: ["AC", "WiFi", "Charging Port", "Reclining Seat"],
//     registrationNumber: "DHA-TA-2024-12345",
//     model: "Volvo B11R",
//     manufacturer: "Volvo",
//     manufacturingYear: 2024,
//     status: "ACTIVE",
//     createdAt: "2026-01-10",
//     updatedAt: "2026-01-10",
//   },
//   {
//     _id: "676a12bc34de567890123458",
//     operatorId: "676a12bc34de567890123456",
//     busName: "Green Line Paribahan",
//     busNumber: "DHAKA-BA-789012",
//     busType: "BUSINESS_CLASS",
//     totalSeats: 30,
//     seatLayout: "2+1",
//     amenities: ["AC", "WiFi", "Charging Port", "Entertainment"],
//     registrationNumber: "DHA-TA-2023-67890",
//     model: "Scania K410",
//     manufacturer: "Scania",
//     manufacturingYear: 2023,
//     status: "ACTIVE",
//     createdAt: "2026-02-15",
//     updatedAt: "2026-02-15",
//   },
//   {
//     _id: "676a12bc34de567890123459",
//     operatorId: "676a12bc34de567890123460",
//     busName: "Ena Transport",
//     busNumber: "DHAKA-BA-345678",
//     busType: "NON_AC",
//     totalSeats: 40,
//     seatLayout: "2+2",
//     amenities: ["Charging Port", "Reclining Seat"],
//     registrationNumber: "DHA-TA-2022-54321",
//     model: "Hino RM2",
//     manufacturer: "Hino",
//     manufacturingYear: 2022,
//     status: "MAINTENANCE",
//     createdAt: "2026-03-01",
//     updatedAt: "2026-03-01",
//   },
// ];

export default {
  allBuses,
};
