import type { APIRequestContext, APIResponse } from "@playwright/test";
import type { Pet } from "./types";

export class PetApi {
  constructor(private readonly request: APIRequestContext) {}

  addPet(pet: Pet): Promise<APIResponse> {
    return this.request.post("pet", { data: pet });
  }

  getPetById(id: number): Promise<APIResponse> {
    return this.request.get(`pet/${id}`);
  }

  updatePet(pet: Pet): Promise<APIResponse> {
    return this.request.put("pet", { data: pet });
  }

  deletePet(id: number): Promise<APIResponse> {
    return this.request.delete(`pet/${id}`);
  }
}
