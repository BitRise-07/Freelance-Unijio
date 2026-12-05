import { api } from "../lib/api.js";

export async function createEnquiry(data, idempotencyKey) {
  const retryDelays = [500, 1_000, 2_000, 4_000, 8_000];

  for (let attempt = 0; ; attempt += 1) {
    try {
      const response = await api.post("/enquiries", data, {
        headers: { "Idempotency-Key": idempotencyKey },
      });
      return response.data;
    } catch (error) {
      const status = error.response?.status;
      const transientFailure =
        !error.response || [502, 503, 504].includes(status);
      if (!transientFailure || attempt >= retryDelays.length) throw error;

      await new Promise((resolve) => setTimeout(resolve, retryDelays[attempt]));
    }
  }
}
