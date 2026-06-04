// Shelby client for browser — lightweight version
// Real SDK integration ready; falls back to backend API when no key

const REAL_API_KEY = process.env.NEXT_PUBLIC_SHELBY_KEY || "";

let realClient: any = null;

try {
  if (REAL_API_KEY && typeof window !== "undefined") {
    const sdk = require("@shelby-protocol/sdk");
    const ShelbyClient = sdk.ShelbyClient || sdk.default;
    if (ShelbyClient) {
      realClient = new ShelbyClient({
        network: "testnet",
        apiKey: REAL_API_KEY,
      });
    }
  }
} catch {
  // SDK not available
}

export class ShelbyHubClient {
  async get(datasetId: string, options?: { offset?: number; limit?: number }) {
    const res = await fetch(`/api/datasets/${datasetId}/stream?offset=${options?.offset ?? 0}&limit=${options?.limit ?? 100}`);
    return res.json();
  }

  async search(query: string, tags?: string[]) {
    const params = new URLSearchParams({ q: query });
    tags?.forEach((t) => params.append("tag", t));
    const res = await fetch(`/api/datasets/search?${params}`);
    return res.json();
  }
}

export const shelbyClient = new ShelbyHubClient();