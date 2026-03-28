import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const isObject = (obj: unknown) =>
  obj === Object(obj) && !Array.isArray(obj) && typeof obj !== "function";

const toCamel = (arg: string) =>
  arg.replace(/([-_][a-z])/gi, ($1) => {
    return $1.toUpperCase().replace("-", "").replace("_", "");
  });

const toSnake = (str: string): string => {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
};

export const keysToCamel = (obj: unknown): unknown => {
  if (isObject(obj)) {
    const aux: Record<string, unknown> = {};
    Object.keys(obj as Record<string, unknown>).forEach((key) => {
      aux[toCamel(key)] = keysToCamel((obj as Record<string, unknown>)[key]);
    });
    return aux;
  }
  if (Array.isArray(obj)) {
    return obj.map((el: unknown) => keysToCamel(el));
  }
  return obj;
};

export const keysToSnake = (obj: unknown): unknown => {
  if (isObject(obj)) {
    const aux: Record<string, unknown> = {};
    Object.keys(obj as Record<string, unknown>).forEach((key) => {
      aux[toSnake(key)] = keysToSnake((obj as Record<string, unknown>)[key]);
    });
    return aux;
  }
  if (Array.isArray(obj)) {
    return obj.map((el: unknown) => keysToSnake(el));
  }
  return obj;
};
