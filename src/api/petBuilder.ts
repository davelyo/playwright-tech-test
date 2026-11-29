import type { Pet } from "./types";

export function uniquePetId(): number {
  return Date.now() * 1000 + Math.floor(Math.random() * 1000);
}

export function newPet(overrides?: Partial<Pet>): Pet {
  return {
    id: uniquePetId(),
    name: `qa-pet-${new Date().toISOString()}`,
    category: { id: 1, name: "Dogs" },
    photoUrls: ["http://example.com/photo.jpg"],
    tags: [{ id: 1, name: "qa" }],
    status: "available",
    ...overrides,
  };
}
