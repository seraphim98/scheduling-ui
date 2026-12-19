import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ShoppingList from "../../../src/components/recipes/ShoppingList";
import Recipe from "../../../src/models/Recipe";

describe("ShoppingList", () => {
    it("combines matching ingredients from selected recipes", () => {
        const recipes = [
            new Recipe("r1", "Soup", "Dinner", "Carrot,Onion"),
            new Recipe("r2", "Roast", "Dinner", "carrot,Potato")
        ];

        render(
            <ShoppingList
                visible
                selectedRecipes={recipes}
                setVisible={vi.fn()}
                setSelectedRecipes={vi.fn()}
            />
        );

        expect(screen.getByText("Carrot x 2")).toBeInTheDocument();
        expect(screen.getByText("Onion x 1")).toBeInTheDocument();
        expect(screen.getByText("Potato x 1")).toBeInTheDocument();
    });
});
