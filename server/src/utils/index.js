export { nextError } from "./errors.js";
export const escapeRegex = (value) =>
  value.replace(/[.*+?^$|()[\]{}\\]/g, "\\$&");
