import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "../src/App";

describe("App", () => {
    it("renders the scheduler inside the application router", () => {
        render(<App />);

        expect(screen.getByText("Welcome to my demo site!")).toBeInTheDocument();
        expect(screen.getByText("Events")).toBeInTheDocument();
        expect(screen.getByText("People")).toBeInTheDocument();
        expect(screen.getByText("Recipes")).toBeInTheDocument();
    });
});
