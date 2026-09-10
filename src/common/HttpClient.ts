import TeamsResponse from "./TeamsResponse";
import BestOddsResponse from "../components/sportsBook/bestOdds/bestOdd";
import FixturesResponse from "./FixturesResponse";
import BestPlayersOddsResponse from "./BestPlayersOddsResponse";
import BetData from "./BetData";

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
            alert('user not authenticated');
            throw new Error(
                `HTTP error: ${response.status} ${response.statusText}`
            );
        }

        return response.json();
    }

    async getBestPlayersOdds(): Promise<BestPlayersOddsResponse> {
        const response = await fetch(
            `${this.API_BASE_URL}/odds/best-players-odds`,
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

    async getTeamBestOdds(teamId: number): Promise<BestOddsResponse> {
        const url = new URL(`${this.API_BASE_URL}/odds/get-team-best-odds`);
        url.searchParams.append('team_id', String(teamId));
        const response = await fetch(
            url.toString(),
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

    async getTeamFixtures(teamId: number): Promise<FixturesResponse> {
        const url = new URL(`${this.API_BASE_URL}/feed/teams/get-fixtures`);
        url.searchParams.append('team_id', String(teamId));
        const response = await fetch(
            url.toString(),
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

    async getAllFixtures(): Promise<FixturesResponse> {
        const url = new URL(`${this.API_BASE_URL}/fixtures/all-fixtures`);

        const response = await fetch(
            url,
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

    async postBet(betdata: BetData): Promise<void> {
        const url = new URL(`${this.API_BASE_URL}/bets/add-user-bet`);

        const response = await fetch(
            url,

            {
                method: "POST",
                body: JSON.stringify(betdata),
                headers: {
                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true",
                },
            }
        );
        if (!response.ok) {
            throw new Error(`Ошибка запроса: ${response.status} ${response.statusText}`);
        }

        const result = await response.json();
        console.log(result);


    }
}