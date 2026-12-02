import { test, expect } from "../../src/api/fixtures";
import type { ApiError } from "../../src/api/types";
import { uniquePetId } from "../../src/api/petBuilder";

const notFound: ApiError = { code: 1, type: "error", message: "Pet not found" };

test.describe("GET /pet/{petId}", () => {
  test(
    "should return pet that exists",
    { tag: "@smoke" },
    async ({ petApi, pet }) => {
      const response = await petApi.getPetById(pet.id);
      expect(response.status()).toBe(200);
      expect(await response.json()).toEqual(pet);
    },
  );

  test(
    "should return 404 for an id that doesn't exist",
    { tag: "@negative" },
    async ({ petApi }) => {
      // A fresh unique id that doesn't exist
      const response = await petApi.getPetById(uniquePetId());
      expect(response.status()).toBe(404);
      expect(await response.json()).toEqual(notFound);
    },
  );

  test(
    "should return 404 after the pet is deleted",
    { tag: "@negative" },
    async ({ petApi, pet }) => {
      await expect(await petApi.deletePet(pet.id)).toBeOK();

      const response = await petApi.getPetById(pet.id);
      expect(response.status()).toBe(404);
      expect(await response.json()).toEqual(notFound);
    },
  );

  test.fail(
    "should reject a non-numeric id with 400",
    {
      tag: ["@negative", "@known-defect"],
      annotation: {
        type: "Known defect",
        description:
          "The spec says 400 for an invalid id, but the API currently returns 404 with a java.lang.NumberFormatException message.",
      },
    },
    async ({ request }) => {
      // Calls the endpoint directly with an invalid type
      const response = await request.get("pet/invalid-id");
      expect(response.status()).toBe(400);
    },
  );
});
