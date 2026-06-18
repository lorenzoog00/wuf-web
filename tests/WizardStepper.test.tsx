import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { WizardStepper } from "@/components/WizardStepper";

describe("WizardStepper", () => {
  it("marks the current step active", () => {
    render(<WizardStepper current="salud" />);
    expect(screen.getByText("Salud")).toHaveAttribute("data-active", "true");
  });

  it("does not mark other steps active", () => {
    render(<WizardStepper current="salud" />);
    expect(screen.getByText("Cuenta")).toHaveAttribute("data-active", "false");
  });
});
