import { paymentCollection, type IPayment } from "./payment.mode.ts";

const allPayment = async (): Promise<IPayment[]> => {
  const cursor = await paymentCollection.find({});

  return cursor.toArray();
};

export default {
  allPayment,
};
