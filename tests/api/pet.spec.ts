import { test, expect } from "@playwright/test";
import { PetApi } from "../../src/api/petApi";
import { newPet } from "../../src/api/petBuilder";

test.describe("GET /pet/{petId}", () => {
  test("should return pet that exists", async ({ request }) => {
    const petApi = new PetApi(request);
    const pet = newPet();

    expect(await petApi.addPet(pet)).toBeOK();

    const response = await petApi.getPetById(pet.id);
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(pet);

    await petApi.deletePet(pet.id);
  });
});
