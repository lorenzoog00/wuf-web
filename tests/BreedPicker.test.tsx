import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { BreedPicker } from "@/components/BreedPicker";

describe("BreedPicker", () => {
  it("shows breed text input on 'known' path", () => {
    render(<BreedPicker onChange={vi.fn()} />);
    fireEvent.click(screen.getByText("Conozco la raza"));
    expect(screen.getByPlaceholderText("Raza")).toBeInTheDocument();
  });

  it("emits breed_source when a path is chosen", () => {
    const onChange = vi.fn();
    render(<BreedPicker onChange={onChange} />);
    fireEvent.click(screen.getByText("Es mestizo"));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ breed_source: "mixed_quiz" }),
    );
  });
});
