import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import AddPerson from "../../src/components/AddPerson";
import type SchedulerClient from "../../src/Clients/SchedulerClient";
import type Person from "../../src/models/Person";

describe("AddPerson", () => {
    it("creates a person and updates the list after valid details are submitted", async () => {
        const createdPerson = { id: "person-1", firstName: "Ada", lastName: "Lovelace" };
        const client = {
            create: vi.fn().mockResolvedValue(createdPerson)
        } as unknown as SchedulerClient;
        const people: Person[] = [];
        const setPeople = vi.fn();
        const setVisible = vi.fn();

        render(
            <AddPerson
                client={client}
                people={people}
                setPeople={setPeople}
                visible
                setVisible={setVisible}
            />
        );

        const submit = screen.getByRole("button", { name: "Submit" });
        expect(submit).toBeDisabled();
        fireEvent.change(screen.getByPlaceholderText("Enter the persons first name"), {
            target: { value: "Ada" }
        });
        fireEvent.change(screen.getByPlaceholderText("Enter the persons last name"), {
            target: { value: "Lovelace" }
        });
        expect(submit).toBeEnabled();

        fireEvent.click(submit);

        await waitFor(() => {
            expect(client.create).toHaveBeenCalledWith(
                expect.objectContaining({ data: '{"firstName":"Ada","lastName":"Lovelace"}' }),
                "People"
            );
        });
        expect(setPeople).toHaveBeenCalledWith([createdPerson]);
        expect(setVisible).toHaveBeenCalledWith(false);
    });
});
