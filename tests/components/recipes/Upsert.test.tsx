import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import UpsertRecipe from "../../../src/components/recipes/Upsert";
import type SchedulerClient from "../../../src/Clients/SchedulerClient";
import Recipe from "../../../src/models/Recipe";

describe("UpsertRecipe", () => {
    it("creates a recipe and updates local state after successful submission", async () => {
        const client = {
            create: vi.fn().mockResolvedValue({
                id: "recipe-1",
                name: "Bean soup",
                type: "Dinner",
                ingredients: "Beans,Water"
            })
        } as unknown as SchedulerClient;
        const setRecipes = vi.fn();
        const setVisible = vi.fn();

        render(
            <UpsertRecipe
                client={client}
                visible
                recipes={[]}
                setVisible={setVisible}
                setRecipes={setRecipes}
            />
        );

        fireEvent.change(screen.getByPlaceholderText("Enter recipe name"), {
            target: { value: "Bean soup" }
        });
        fireEvent.change(screen.getByPlaceholderText("Enter recipe type"), {
            target: { value: "Dinner" }
        });
        fireEvent.click(screen.getAllByRole("button", { name: "Confirm" })[0]);

        await waitFor(() => expect(client.create).toHaveBeenCalledWith(
            expect.objectContaining({
                data: '{"id":"","name":"Bean soup","type":"Dinner","ingredients":"Missing ingredients"}'
            }),
            "Recipes"
        ));
        expect(setRecipes).toHaveBeenCalledWith([
            new Recipe("recipe-1", "Bean soup", "Dinner", "Beans,Water")
        ]);
        expect(setVisible).toHaveBeenCalledWith(false);
    });

    it("updates the selected recipe through the client", async () => {
        const recipe = new Recipe("recipe-1", "Bean soup", "Dinner", "Beans");
        const client = {
            update: vi.fn().mockResolvedValue(undefined)
        } as unknown as SchedulerClient;
        const setRecipes = vi.fn();
        const setVisible = vi.fn();

        render(
            <UpsertRecipe
                client={client}
                visible
                recipes={[recipe]}
                selectedRecipe={recipe}
                setVisible={setVisible}
                setRecipes={setRecipes}
            />
        );

        fireEvent.change(screen.getByPlaceholderText("Enter recipe name"), {
            target: { value: "Bean stew" }
        });
        fireEvent.click(screen.getAllByRole("button", { name: "Confirm" })[0]);

        await waitFor(() => expect(client.update).toHaveBeenCalledWith(
            expect.objectContaining({
                id: "recipe-1",
                data: '{"id":"recipe-1","name":"Bean stew","type":"Dinner","ingredients":"Beans"}'
            }),
            "Recipes"
        ));
        expect(setRecipes).toHaveBeenCalledWith([
            new Recipe("recipe-1", "Bean stew", "Dinner", "Beans")
        ]);
        expect(setVisible).toHaveBeenCalledWith(false);
    });
});
