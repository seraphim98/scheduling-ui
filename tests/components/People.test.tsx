import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import People from "../../src/components/People";
import type SchedulerClient from "../../src/Clients/SchedulerClient";
import type Person from "../../src/models/Person";

describe("People", () => {
    it("loads people and refreshes the list on request", async () => {
        const client = {
            list: vi.fn().mockResolvedValue([
                { id: "person-1", firstName: "Ada", lastName: "Lovelace", eventNames: [] }
            ])
        } as unknown as SchedulerClient;

        render(<People client={client} />);

        expect(await screen.findByText("Ada Lovelace")).toBeInTheDocument();
        expect(client.list).toHaveBeenCalledWith("People");

        fireEvent.click(screen.getByRole("button", { name: "Refresh" }));
        await waitFor(() => expect(client.list).toHaveBeenCalledTimes(2));
    });

    it("deletes selected people", async () => {
        const person: Person = {
            id: "person-1",
            firstName: "Ada",
            lastName: "Lovelace",
            eventNames: []
        };
        const client = {
            list: vi.fn().mockResolvedValue([person]),
            delete: vi.fn().mockResolvedValue(undefined)
        } as unknown as SchedulerClient;

        render(<People client={client} />);
        await screen.findByText("Ada Lovelace");
        fireEvent.click(screen.getByRole("checkbox", { name: "Items selection person-1" }));
        fireEvent.click(screen.getByRole("button", { name: "Delete" }));

        await waitFor(() => expect(client.delete).toHaveBeenCalledWith("person-1", "People"));
        await waitFor(() => expect(screen.queryByText("Ada Lovelace")).not.toBeInTheDocument());
    });
});
