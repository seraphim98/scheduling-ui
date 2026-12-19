import axios, { isAxiosError, type AxiosResponse } from "axios";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SchedulerClient from "../../src/Clients/SchedulerClient";
import UpsertRequest from "../../src/models/UpsertRequest";

vi.mock("axios", () => ({
    default: {
        post: vi.fn(),
        put: vi.fn(),
        delete: vi.fn(),
        get: vi.fn()
    },
    isAxiosError: vi.fn()
}));

vi.mock("../../src/helpers/EnvironmentHelper", () => ({
    default: () => false
}));

describe("SchedulerClient", () => {
    const options = { baseUrl: "https://scheduler.test/api", authToken: "secret" };
    let client: SchedulerClient;

    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(isAxiosError).mockReturnValue(false);
        client = new SchedulerClient(options);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("creates an entity with parsed data and the bearer token", async () => {
        const response = { id: "recipe-1" };
        vi.mocked(axios.post).mockResolvedValue({ data: response } as AxiosResponse);
        const request = new UpsertRequest('{"name":"Soup"}');

        await expect(client.create(request, "Recipes")).resolves.toEqual(response);
        expect(axios.post).toHaveBeenCalledWith(
            "https://scheduler.test/api/Recipes",
            { name: "Soup" },
            { Authorization: "Bearer secret" }
        );
    });

    it("updates and fetches entities by id", async () => {
        vi.mocked(axios.put).mockResolvedValue({ data: { id: "recipe-1" } } as AxiosResponse);
        vi.mocked(axios.get).mockResolvedValue({ data: { id: "recipe-1" } } as AxiosResponse);
        const request = new UpsertRequest('{"name":"Soup"}', "recipe-1");

        await client.update(request, "Recipes");
        await client.get("recipe-1", "Recipes");

        expect(axios.put).toHaveBeenCalledWith(
            "https://scheduler.test/api/Recipes/recipe-1",
            { name: "Soup" },
            { Authorization: "Bearer secret" }
        );
        expect(axios.get).toHaveBeenCalledWith(
            "https://scheduler.test/api/Recipes/recipe-1",
            { Authorization: "Bearer secret" }
        );
    });

    it("lists and deletes entities", async () => {
        vi.mocked(axios.get).mockResolvedValue({ data: [{ id: "recipe-1" }] } as AxiosResponse);
        vi.mocked(axios.delete).mockResolvedValue({ data: undefined } as AxiosResponse);

        await expect(client.list("Recipes")).resolves.toEqual([{ id: "recipe-1" }]);
        await expect(client.delete("recipe-1", "Recipes")).resolves.toBeUndefined();

        expect(axios.get).toHaveBeenCalledWith(
            "https://scheduler.test/api/Recipes",
            { Authorization: "Bearer secret" }
        );
        expect(axios.delete).toHaveBeenCalledWith(
            "https://scheduler.test/api/Recipes/recipe-1",
            { Authorization: "Bearer secret" }
        );
    });

    it("omits authorization when no token is configured", async () => {
        vi.mocked(axios.get).mockResolvedValue({ data: [] } as AxiosResponse);
        const unauthenticatedClient = new SchedulerClient({
            ...options,
            authToken: ""
        });

        await unauthenticatedClient.list("People");

        expect(axios.get).toHaveBeenCalledWith(
            "https://scheduler.test/api/People",
            undefined
        );
    });

    it("reports Axios and unexpected request failures", async () => {
        vi.spyOn(console, "log").mockImplementation(() => {});
        vi.spyOn(console, "error").mockImplementation(() => {});
        const axiosError = new Error("request failed");
        vi.mocked(isAxiosError).mockReturnValue(true);
        await expect(client.send(Promise.reject(axiosError))).rejects.toBe("request failed");

        vi.mocked(isAxiosError).mockReturnValue(false);
        await expect(client.send(Promise.reject(new Error("unexpected"))))
            .rejects.toThrow("An unexpected error occurred");
    });
});
