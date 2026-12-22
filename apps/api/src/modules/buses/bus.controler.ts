import { type Request, type Response } from "express";

import busData from "./bus.server.ts";

const allBuses = async (req: Request, res: Response) => {
  const buses = await busData.allBuses();
  res.send({ buses: buses });
};

export default {
  allBuses,
};
