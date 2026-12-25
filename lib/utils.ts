import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}


export function ellipsify(address: string) {
  if (address.length > 10) {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }
  return address;
}


export async function copyToClipboard(text: string): Promise<void> {
  await navigator.clipboard.writeText(text);
}

export { parseProfileData } from "./onboarding";
