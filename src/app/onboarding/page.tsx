import { WizardStepper, type StepKey } from "@/components/WizardStepper";

import { AlimentacionStep } from "./steps/AlimentacionStep";
import { CuentaStep } from "./steps/CuentaStep";
import { PerroStep } from "./steps/PerroStep";
import { ProveedoresStep } from "./steps/ProveedoresStep";
import { SaludStep } from "./steps/SaludStep";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ step?: StepKey }>;
}) {
  const { step = "cuenta" } = await searchParams;
  const map: Record<StepKey, React.ReactNode> = {
    cuenta: <CuentaStep />,
    perro: <PerroStep />,
    salud: <SaludStep />,
    proveedores: <ProveedoresStep />,
    alimentacion: <AlimentacionStep />,
  };
  return (
    <>
      <WizardStepper current={step} />
      {map[step]}
    </>
  );
}
