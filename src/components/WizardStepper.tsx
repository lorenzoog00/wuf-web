export const STEPS = [
  { key: "cuenta", label: "Cuenta" },
  { key: "perro", label: "El perro" },
  { key: "salud", label: "Salud" },
  { key: "proveedores", label: "Proveedores" },
  { key: "alimentacion", label: "Alimentación" },
] as const;

export type StepKey = (typeof STEPS)[number]["key"];

export function WizardStepper({ current }: { current: StepKey }) {
  const currentIdx = STEPS.findIndex((s) => s.key === current);
  return (
    <ol className="mb-7 flex items-center">
      {STEPS.map((s, i) => {
        const active = i === currentIdx;
        const done = i < currentIdx;
        return (
          <li key={s.key} className="flex items-center">
            <span className="flex items-center gap-2">
              <span
                className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold transition ${
                  active
                    ? "bg-orange-600 text-white shadow-sm"
                    : done
                      ? "bg-orange-200 text-orange-800"
                      : "bg-stone-200 text-stone-400"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span
                className={`hidden text-sm sm:inline ${
                  active ? "font-bold text-stone-900" : "text-stone-400"
                }`}
              >
                {s.label}
              </span>
            </span>
            {i < STEPS.length - 1 && (
              <span className={`mx-2 h-px w-4 sm:w-6 ${done ? "bg-orange-300" : "bg-stone-200"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
