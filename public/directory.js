import { fitsMap } from "./geography.js";

export const specialtyTags = {
  "Pour-over": "pour", "Roasts on-site": "bean", "Single origin": "globe",
  "Producer sourcing": "leaf", "Seasonal sourcing": "leaf", "Coffee flights": "cup",
  "Experimental processing": "bean", "Roast profile": "bean", "Multi-roaster": "cup",
};
export const tagIcons = { ...specialtyTags, Espresso: "cup", Decaf: "leaf", Food: "food" };
export const isSignal = tag => Object.hasOwn(specialtyTags, tag);
export const branchLabel = cafe => [cafe.name, cafe.address].filter(Boolean).join(" · ");
export const sources = cafe => [cafe.source, ...(cafe.additionalSources ?? [])];

export function validLink(value) {
  if (typeof value !== "string" || !/^https:\/\/[^\s"<>]+$/.test(value)) return false;
  try {
    const url = new URL(value);
    return !!url.hostname && !url.username && !url.password;
  } catch {
    return false;
  }
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(value);
}

const text = value => typeof value === "string" && value.trim().length > 0;
const uniqueList = values => Array.isArray(values) && values.length && new Set(values).size === values.length;

function problems(cafe) {
  const errors = [];
  if (!text(cafe.id) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(cafe.id)) errors.push("invalid id");
  for (const key of ["name", "address", "neighborhood", "description"]) {
    if (!text(cafe[key])) errors.push(`missing ${key}`);
  }
  if (!fitsMap(cafe)) errors.push("check city, state and map coordinates");
  if (!uniqueList(cafe.tags) || !cafe.tags.every(tag => text(tag) && Object.hasOwn(tagIcons, tag))) {
    errors.push("missing, duplicate or unsupported tags");
  }
  if (!uniqueList(cafe.highlights) || !cafe.highlights.every(text)) errors.push("invalid highlights");
  if (!validLink(cafe.website)) errors.push("invalid website");
  const links = Array.isArray(cafe.additionalSources ?? []) ? sources(cafe) : [];
  if (!uniqueList(links) || !links.every(validLink)) errors.push("invalid or duplicate sources");
  if (!validDate(cafe.checkedOn)) errors.push("invalid checkedOn date");
  return errors;
}

export function reviewReason(cafe, now = Date.now()) {
  const ageDays = Math.floor((now - Date.parse(cafe.checkedOn)) / 86400000);
  if (ageDays < 0) return "Check date is in the future";
  if (ageDays >= 90) return "Due for review";
  return "";
}

// The browser can keep showing good entries. The review command fails on any error.
export function checkDirectory(rows) {
  const cafes = [], errors = [];
  if (!Array.isArray(rows) || !rows.length) return { cafes, errors: ["Expected a nonempty array of cafés"] };

  const ids = new Set(), locations = new Set();
  for (const [index, row] of rows.entries()) {
    const cafe = row ?? {};
    const issues = problems(cafe);
    const location = [cafe.city, cafe.address].join(" ").toLowerCase().replace(/[\s.,]+/g, "");
    if (ids.has(cafe.id)) issues.push("duplicate id");
    if (locations.has(location)) issues.push("duplicate street address");
    if (issues.length) {
      errors.push(`Row ${index + 1} (${cafe.id ?? "no id"}) — ${issues.join(", ")}`);
      continue;
    }
    ids.add(cafe.id);
    locations.add(location);
    cafes.push(cafe);
  }
  return { cafes, errors };
}
