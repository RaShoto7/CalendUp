import { ExtractResponse } from "./types";

const STORAGE_KEY = "calendup-extracted";

export const saveExtracted = (payload: ExtractResponse) => {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
};

export const loadExtracted = (): ExtractResponse | null => {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ExtractResponse;
  } catch (err) {
    console.error("Failed to parse stored extraction", err);
    return null;
  }
};

export const clearExtracted = () => {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(STORAGE_KEY);
};
