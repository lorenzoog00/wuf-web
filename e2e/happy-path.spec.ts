import { expect, test } from "@playwright/test";

// Opt-in: needs a running wuf-api + a Supabase project with email auth enabled.
// Run with: npm run e2e
test("register -> onboard -> chat", async ({ page }) => {
  await page.goto("/register");
  const email = `wuf.test.${Date.now()}@gmail.com`;
  await page.getByPlaceholder("Correo").fill(email);
  await page.getByPlaceholder("Contraseña").fill("secret12");
  await page.getByText("Registrarme").click();

  await expect(page).toHaveURL(/onboarding/);

  // Cuenta
  await page.getByPlaceholder("+52 1 55 ...").fill("+5215555555555");
  await page.getByText("Continuar").click();

  // Perro
  await page.getByPlaceholder("Nombre del perro").fill("Fido");
  await page.getByText("Conozco la raza").click();
  await page.getByPlaceholder("Raza").fill("Labrador");
  await page.getByPlaceholder("Edad (años)").fill("3");
  await page.getByPlaceholder("Peso aproximado (kg)").fill("30");
  await page.getByText("Continuar").click();

  // Salud
  await page.getByText("Rabia").click();
  await page.getByText("Continuar").click();

  // Proveedores
  await page.getByPlaceholder("Nombre del veterinario").fill("Dr Pet");
  await page.getByPlaceholder("WhatsApp del veterinario").fill("+5215555555555");
  await page.getByText("Continuar").click();

  // Alimentación
  await page.getByPlaceholder("Marca de croquetas").fill("Acme");
  await page.getByPlaceholder("Tamaño de bolsa").fill("4kg");
  await page.getByPlaceholder("Cada cuánto compras").fill("mensual");
  await page.getByText("Terminar").click();

  await expect(page).toHaveURL(/chat/, { timeout: 30000 });
});
