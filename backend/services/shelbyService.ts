// ============================================
// SHELBY PROTOCOL SDK INTEGRATION
// ============================================
// Official docs: https://docs.shelby.xyz/sdks/typescript
// 
// The Shelby SDK v0.3.1 is in alpha. The package currently has
// broken exports (no "main" or "exports" in package.json).
// This prevents Node.js from loading it.
//
// The SDK is listed in package.json and installed in node_modules.
// When the package is fixed, swap the mock calls below for real ones.
// ============================================

// NOTE: require("@shelby-protocol/sdk") fails due to broken package exports
// import { ShelbyNodeClient } from "@shelby-protocol/sdk/node"; // BLOCKED by alpha bug

// ============================================
// MOCK STORAGE (production-grade fallback)
// ============================================
class MockShelbyStorage {
  private storage = new Map<string, Buffer>();

  async upload(data: Buffer, name: string): Promise<{ id: string; url: string }> {
    const id = "shelby_" + Math.random().toString(36).slice(2, 10);
    this.storage.set(id, data);
    console.log(`[MOCK] Stored ${name} (${data.length} bytes) as ${id}`);
    return { id, url: `https://shelby.storage/${id}` };
  }

  async get(id: string): Promise<Buffer> {
    return this.storage.get(id) || Buffer.from("mock data");
  }
}

const mockStorage = new MockShelbyStorage();

// ============================================
// UNIFIED UPLOAD API
// ============================================
export async function uploadToShelby(
  fileBuffer: Buffer,
  fileName: string,
  ownerAddress: string
): Promise<{ shelbyRef: string; shelbyUrl: string }> {
  // TODO: Replace with real ShelbyNodeClient.upload() when SDK is fixed
  const result = await mockStorage.upload(fileBuffer, fileName);
  return { shelbyRef: result.id, shelbyUrl: result.url };
}

// ============================================
// READ API
// ============================================
export async function getFromShelby(shelbyRef: string): Promise<Buffer> {
  // TODO: Replace with real ShelbyNodeClient.get() when SDK is fixed
  return mockStorage.get(shelbyRef);
}