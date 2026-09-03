import TeamsResponse from "./TeamsResponse";

export default class HttpClient {
    private readonly API_BASE_URL =
        process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

    async getTeams(): Promise<TeamsResponse> {
        const response = await fetch(
            `${this.API_BASE_URL}/feed/teams/get-all`,
            {
                headers: {
                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true",
                },
            }
        );

        if (!response.ok) {
            throw new Error(
                `HTTP error: ${response.status} ${response.statusText}`
            );
        }

        return response.json();
    }
}