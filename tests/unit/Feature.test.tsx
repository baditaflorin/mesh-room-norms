import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { createMockRoom } from "@baditaflorin/mesh-common/testing";
import { countWords, Feature } from "../../src/Feature";
import { config } from "../../src/config";

describe("Feature (component)", () => {
  it("renders a usable shared agreement launch when connected", () => {
    const room = createMockRoom();
    render(<Feature room={room} config={config} />);
    expect(screen.getByRole("heading", { name: "Make the room feel right." })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Start with one useful agreement" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Launch actions" })).toBeInTheDocument();
  });

  it("shows a connecting state when room is null", () => {
    render(<Feature room={null} config={config} />);
    expect(screen.getByText(/joining the room now/i)).toBeInTheDocument();
    expect(screen.getByText(/agreement board stays visible/i)).toBeInTheDocument();
  });

  it("counts words, not letters", () => {
    expect(countWords("ok!")).toBe(1);
    expect(countWords("  No   phones ")).toBe(2);
    expect(countWords("Step up, step back.")).toBe(4);
  });

  it("asks for three words and then shows every rule at the top, not only three", () => {
    render(<Feature room={createMockRoom()} config={config} />);
    const share = (text: string) => {
      fireEvent.change(screen.getByRole("textbox", { name: "What would help this group?" }), {
        target: { value: text },
      });
      fireEvent.click(screen.getByRole("button", { name: "Share norm" }));
    };
    share("ok!");
    expect(screen.getByText(/at least three words/i)).toBeInTheDocument();
    expect(screen.getByText("0 saved")).toBeInTheDocument();

    for (const n of ["one", "two", "three", "four"]) share(`This is rule ${n}`);
    const preview = screen.getByRole("region", { name: "What this room has agreed to" });
    expect(within(preview).getAllByRole("listitem")).toHaveLength(4);
  });
});
