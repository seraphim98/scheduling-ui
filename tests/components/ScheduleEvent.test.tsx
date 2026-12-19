import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ScheduleEvent from "../../src/components/ScheduleEvent";
import type SchedulerClient from "../../src/Clients/SchedulerClient";
import type Event from "../../src/models/Event";

vi.mock("@cloudscape-design/components/multiselect", () => ({
    default: ({
        options,
        selectedOptions,
        onChange,
        placeholder
    }: {
        options: ReadonlyArray<{ label?: string; value?: string }>;
        selectedOptions: ReadonlyArray<{ label?: string; value?: string }>;
        onChange: (event: {
            detail: { selectedOptions: ReadonlyArray<{ label?: string; value?: string }> }
        }) => void;
        placeholder: string;
    }) => (
        <div aria-label={placeholder}>
            {options.map(option => (
                <button
                    key={option.value}
                    type="button"
                    onClick={() => onChange({ detail: { selectedOptions: [...selectedOptions, option] } })}
                >
                    {option.label}
                </button>
            ))}
        </div>
    )
}));

afterEach(() => {
    vi.restoreAllMocks();
});

describe("ScheduleEvent", () => {
    it("loads attendee options when the event form is opened", async () => {
        const client = {
            list: vi.fn().mockResolvedValue([
                { id: "person-1", firstName: "Ada", lastName: "Lovelace", eventNames: [] }
            ])
        } as unknown as SchedulerClient;
        const events: Event[] = [];

        render(
            <ScheduleEvent
                client={client}
                visible
                setVisible={vi.fn()}
                events={events}
                setEvents={vi.fn()}
            />
        );

        expect(await screen.findByText("Please enter your event details")).toBeInTheDocument();
        await waitFor(() => expect(client.list).toHaveBeenCalledWith("People"));
        expect(screen.getByRole("button", { name: "Submit" })).toBeDisabled();
    });

    it("creates an event and saves its attendee assignments", async () => {
        vi.spyOn(console, "log").mockImplementation(() => {});
        const createdEvent = {
            id: "event-1",
            name: "Planning",
            startTime: "",
            endTime: "",
            people: []
        };
        const client = {
            list: vi.fn().mockResolvedValue([
                { id: "person-1", firstName: "Ada", lastName: "Lovelace", eventNames: [] }
            ]),
            create: vi.fn().mockResolvedValue(createdEvent),
            update: vi.fn().mockResolvedValue(undefined)
        } as unknown as SchedulerClient;
        const events: Event[] = [];
        const setEvents = vi.fn();

        render(
            <ScheduleEvent
                client={client}
                visible
                setVisible={vi.fn()}
                events={events}
                setEvents={setEvents}
            />
        );

        fireEvent.change(screen.getByPlaceholderText("Enter name of event"), {
            target: { value: "Planning" }
        });
        fireEvent.change(screen.getByPlaceholderText("YYYY/MM/DD - Start Date"), {
            target: { value: "2026/12/19" }
        });
        fireEvent.change(screen.getByPlaceholderText("YYYY/MM/DD - End Date"), {
            target: { value: "2026/12/20" }
        });
        expect(screen.getByPlaceholderText("Enter name of event")).toHaveValue("Planning");
        expect(screen.getByPlaceholderText("YYYY/MM/DD - Start Date")).toHaveValue("2026/12/19");
        expect(screen.getByPlaceholderText("YYYY/MM/DD - End Date")).toHaveValue("2026/12/20");
        fireEvent.click(await screen.findByText("Ada Lovelace"));
        expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
        fireEvent.click(screen.getByRole("button", { name: "Submit" }));

        await waitFor(() => expect(client.create).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.stringContaining('"name":"Planning"')
            }),
            "Events"
        ));
        await waitFor(() => expect(client.update).toHaveBeenCalledWith(
            expect.objectContaining({
                id: "event-1",
                data: expect.stringContaining('"people":["person-1"]')
            }),
            "Events"
        ));
        expect(setEvents).toHaveBeenCalled();
    });
});
