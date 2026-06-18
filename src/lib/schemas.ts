import { z } from "zod";

export const cuentaSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
  whatsapp_number: z.string().min(8),
});

export const perroSchema = z
  .object({
    name: z.string().min(1),
    breed_source: z.enum(["known", "photo_ai", "mixed_quiz"]),
    breed: z.string().optional(),
    breed_traits: z.record(z.string(), z.any()).optional(),
    breed_photo_url: z.string().optional(),
    age_years: z.number().positive().optional(),
    birthdate: z.string().optional(),
    weight_kg: z.number().positive(),
    activity_level: z.enum(["sedentario", "normal", "muy_activo"]),
  })
  .refine((d) => d.age_years != null || d.birthdate != null, {
    message: "Edad o fecha de nacimiento requerida",
    path: ["age_years"],
  });

export const saludSchema = z.object({
  vaccines: z
    .array(
      z.object({
        vaccine_name: z.string(),
        last_applied_date: z.string().optional(),
      }),
    )
    .default([]),
  conditions: z.string().optional(),
});

export const proveedoresSchema = z.object({
  vet_name: z.string().min(1),
  vet_whatsapp: z.string().min(8),
  groomer_name: z.string().optional(),
  groomer_whatsapp: z.string().optional(),
});

export const alimentacionSchema = z.object({
  food_brand: z.string().min(1),
  bag_size: z.string().min(1),
  purchase_frequency: z.string().min(1),
  preferred_store: z.enum(["amazon", "costco", "petco", "otra"]),
});

export const VACCINE_OPTIONS = [
  "Rabia",
  "Parvovirus",
  "Moquillo",
  "Hepatitis",
  "Leptospirosis",
  "Bordetella",
  "Parainfluenza",
] as const;
