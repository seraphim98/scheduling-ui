import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ViewRecipes from "../../../src/components/recipes/View";
import type SchedulerClient from "../../../src/Clients/SchedulerClient";

describe("ViewRecipes", () => {
    it("loads recipes and can refresh the list", async () => {
        const client = {
            list: vi.fn().mockResolvedValue([
                { id: "r1", name: "Lentil soup", type: "Dinner, Soup", ingredients: "Lentils,Carrot" }
            ])
        } as unknown as SchedulerClient;

        render(<ViewRecipes client={client} />);

        expect(await screen.findByText("Lentil soup")).toBeInTheDocument();
        expect(client.list).toHaveBeenCalledWith("Recipes");

        fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
        await waitFor(() => expect(client.list).toHaveBeenCalledTimes(2));
    });

    it("deletes selected recipes", async () => {
        const client = {
            list: vi.fn().mockResolvedValue([
                { id: "r1", name: "Lentil soup", type: "Dinner", ingredients: "Lentils" }
            ]),
            delete: vi.fn().mockResolvedValue(undefined)
        } as unknown as SchedulerClient;

        render(<ViewRecipes client={client} />);
        await screen.findByText("Lentil soup");
        fireEvent.click(screen.getByRole("checkbox", { name: "Items selection r1" }));
        fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);

        await waitFor(() => expect(client.delete).toHaveBeenCalledWith("r1", "Recipes"));
        await waitFor(() => expect(screen.queryByText("Lentil soup")).not.toBeInTheDocument());
    });
});
