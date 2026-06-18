import { describe, expect, it } from "vitest";

import { alimentacionSchema, cuentaSchema, perroSchema } from "@/lib/schemas";

describe("schemas", () => {
  it("rejects perro without name", () => {
    expect(perroSchema.safeParse({ activity_level: "normal" }).success).toBe(false);
  });

  it("accepts a valid perro with known breed", () => {
    const r = perroSchema.safeParse({
      name: "Fido", breed_source: "known", breed: "Labrador",
      age_years: 3, weight_kg: 30, activity_level: "normal",
    });
    expect(r.success).toBe(true);
  });

  it("requires age or birthdate on perro", () => {
    const r = perroSchema.safeParse({
      name: "Fido", breed_source: "known", weight_kg: 30, activity_level: "normal",
    });
    expect(r.success).toBe(false);
  });

  it("requires store enum in alimentacion", () => {
    expect(alimentacionSchema.safeParse({
      food_brand: "Acme", bag_size: "4kg", purchase_frequency: "mensual",
      preferred_store: "walmart",
    }).success).toBe(false);
  });

  it("requires email + password in cuenta", () => {
    expect(cuentaSchema.safeParse({
      email: "a@b.com", password: "secret12", whatsapp_number: "+525555555555",
    }).success).toBe(true);
  });
});
