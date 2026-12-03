import { api } from "../lib/api.js";

export async function createEnquiry(data, idempotencyKey) {
  const response = await api.post("/enquiries", data, {
    headers: { "Idempotency-Key": idempotencyKey },
  });
  return response.data;
}
