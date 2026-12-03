import { api } from "../lib/api.js";

export async function getPublicSettings() {
  const response = await api.get("/settings");
  return response.data;
}
