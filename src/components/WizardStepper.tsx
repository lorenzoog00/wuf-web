export const STEPS = [
  { key: "cuenta", label: "Cuenta" },
  { key: "perro", label: "El perro" },
  { key: "salud", label: "Salud" },
  { key: "proveedores", label: "Proveedores" },
  { key: "alimentacion", label: "Alimentación" },
] as const;

export type StepKey = (typeof STEPS)[number]["key"];

export function WizardStepper({ current }: { current: StepKey }) {
  return (
    <ol className="flex flex-wrap gap-3 text-sm mb-6">
      {STEPS.map((s) => (
        <li
          key={s.key}
          data-active={s.key === current}
          className={s.key === current ? "font-bold" : "text-gray-400"}
        >
          {s.label}
        </li>
      ))}
    </ol>
  );
}
