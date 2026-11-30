import { test as base, expect } from "@playwright/test";
import { PetApi } from "./petApi";
import { newPet } from "./petBuilder";
import type { Pet } from "./types";

type Fixtures = {
  petApi: PetApi;
  pet: Pet;
};

export const test = base.extend<Fixtures>({
  petApi: async ({ request }, use) => {
    await use(new PetApi(request));
  },

  pet: async ({ petApi }, use) => {
    const pet = newPet();
    await expect(
      await petApi.addPet(pet),
      "Set-up: POST /pet should succeed",
    ).toBeOK();

    await use(pet);

    // Also accept 404 in case the test has deleted the pet itself
    const response = await petApi.deletePet(pet.id);
    expect([200, 404], `Tear-down: DELETE /pet/${pet.id}`).toContain(
      response.status(),
    );
  },
});

export { expect };
