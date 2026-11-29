import { test, expect } from "../../src/api/fixtures";

test.describe("GET /pet/{petId}", () => {
  test("should return pet that exists", async ({ petApi, pet }) => {
    const response = await petApi.getPetById(pet.id);
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(pet);
  });
});
