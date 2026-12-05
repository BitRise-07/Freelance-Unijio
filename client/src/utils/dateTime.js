const INDIA_TIME_ZONE = "Asia/Kolkata";

function asValidDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatIndiaDate(value) {
  const date = asValidDate(value);
  return date
    ? new Intl.DateTimeFormat("en-IN", {
        timeZone: INDIA_TIME_ZONE,
        dateStyle: "medium",
      }).format(date)
    : "—";
}

export function formatIndiaDateTime(value) {
  const date = asValidDate(value);
  return date
    ? new Intl.DateTimeFormat("en-IN", {
        timeZone: INDIA_TIME_ZONE,
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date)
    : "—";
}

export function toIndiaDateTimeInput(value) {
  const date = asValidDate(value);
  if (!date) return "";

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: INDIA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.filter((part) => part.type !== "literal").map(({ type, value }) => [type, value]),
  );
  return `${values.year}-${values.month}-${values.day}T${values.hour}:${values.minute}`;
}

export function indiaDateTimeInputToIso(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const date = new Date(`${value}:00+05:30`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function indiaDayBoundaryToIso(value, time) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T${time}+05:30`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function indiaDateStartToIso(value) {
  return indiaDayBoundaryToIso(value, "00:00:00.000");
}

export function indiaDateEndToIso(value) {
  return indiaDayBoundaryToIso(value, "23:59:59.999");
}
