export const API_URL = process.env.API_URL ?? "https://api.stack-ai.com";
export const AUTH_URL = process.env.AUTH_URL ?? "https://sb.stack-ai.com";
export const AUTH_KEY = process.env.AUTH_KEY ?? "";
export const AUTH_EMAIL = process.env.AUTH_EMAIL ?? "";
export const AUTH_PASSWORD = process.env.AUTH_PASSWORD ?? "";

export const DEFAULT_INDEXING_PARAMS = {
  ocr: false,
  unstructured: true,
  embedding_params: {
    embedding_model: "openai.text-embedding-ada-002",
    api_key: null,
  },
  chunker_params: {
    chunk_size: 1500,
    chunk_overlap: 500,
    chunker: "sentence",
  },
} as const;
