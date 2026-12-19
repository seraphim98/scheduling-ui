import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Scheduler from "../../src/components/Scheduler";

describe("Scheduler", () => {
    it("renders the welcome page and primary navigation", () => {
        render(
            <MemoryRouter>
                <Scheduler />
            </MemoryRouter>
        );

        expect(screen.getByText("Welcome to my demo site!")).toBeInTheDocument();
        expect(screen.getAllByText("Scheduling App").length).toBeGreaterThan(0);
        expect(screen.getByText("Events")).toBeInTheDocument();
        expect(screen.getByText("People")).toBeInTheDocument();
        expect(screen.getByText("Recipes")).toBeInTheDocument();
    });
});
