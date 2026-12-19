import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Events from "../../src/components/Events";
import type SchedulerClient from "../../src/Clients/SchedulerClient";
import type Event from "../../src/models/Event";

describe("Events", () => {
    it("loads and displays events active on the current date and deletes selected events", async () => {
        const date = new Date().toISOString().split("T")[0];
        const events: Event[] = [{
            id: "event-1",
            name: "Planning",
            startTime: `${date}T09:00:00.000Z`,
            endTime: `${date}T10:00:00.000Z`,
            people: [{ id: "person-1", firstName: "Ada", lastName: "Lovelace", eventNames: [] }]
        }];
        const client = {
            list: vi.fn().mockResolvedValue(events),
            delete: vi.fn()
        } as unknown as SchedulerClient;

        render(<Events client={client} />);

        expect(await screen.findByText("Planning")).toBeInTheDocument();
        expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
        expect(client.list).toHaveBeenCalledWith("Events");

        fireEvent.click(screen.getByRole("checkbox", { name: "Items selection Planning" }));
        fireEvent.click(screen.getByRole("button", { name: "Delete" }));

        await waitFor(() => expect(client.delete).toHaveBeenCalledWith("event-1", "Events"));
        await waitFor(() => expect(screen.queryByText("Planning")).not.toBeInTheDocument());
    });
});
