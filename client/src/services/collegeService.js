import { api } from "../lib/api.js";

export async function getColleges(params = {}) {
  const response = await api.get("/colleges", { params });
  return response.data;
}

export async function getCollege(slug) {
  const response = await api.get(`/colleges/${encodeURIComponent(slug)}`);
  return response.data;
}
