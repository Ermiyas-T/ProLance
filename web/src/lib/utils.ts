import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Merge Tailwind classes cleanly without style conflicts.
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
