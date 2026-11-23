import { describe, it, expect } from "vitest";
import { createTestStore } from "../../testing/tests-environment";
describe("store", () => {
    it("se créé avec personne de connecté", () => {
        const store = createTestStore();
        expect(store.getState()).toEqual({ auth: { user: null } })
    })
})
