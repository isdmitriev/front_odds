import TeamsResponse from "./TeamsResponse";
import BestOddsResponse from "../components/sportsBook/bestOdds/bestOdd";
import FixturesResponse from "./FixturesResponse";
import BestPlayersOddsResponse from "./BestPlayersOddsResponse";
import BetData from "./BetData";
import User from "./User";
import Login from "./Login";
import UserBetsResponse from "./UserBetsResponse";
import CricketTeamsResponse from "./sportmonks/CricketTeamsResponse";
import TournamentGameResponse, {GamesResponse} from "./TournamentGameResponse";
import {MarketConfig} from "../components/SportsBookScreen/SportsBookScreenView";
import OddsDataResponse from "./odds/OddsDataResponse";
import ValueBetOddsLinesResponse from "./ValueBetLines";
export interface LoginResponse {
    token: string;
    status: number;
}


export default class HttpClient {
    private readonly API_BASE_URL =
        process.env.REACT_APP_API_URL || "http://127.0.0.1:8000";

    async getTeams(token: string): Promise<TeamsResponse> {

        const response = await fetch(
            `${this.API_BASE_URL}/feed/teams/get-all`,
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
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

    async getFixturesByTournamentId(tournamentId: number): Promise<FixturesResponse> {
        const url = new URL(`${this.API_BASE_URL}/fixtures/get-by-tournament-id`);
        url.searchParams.append('tournament_id', String(tournamentId));
        const response = await fetch(url.toString(), {
            headers: {
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true",
            },

        })
        const data = await response.json();
        return data as FixturesResponse;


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

    async getCricketTeams(): Promise<CricketTeamsResponse | null> {
        const url = new URL(`${this.API_BASE_URL}/sportmonks/teams/get-all`);
        try {
            const response = await fetch(
                url,
                {
                    headers: {
                        "Content-Type": "application/json",
                        "ngrok-skip-browser-warning": "true",
                    },
                }
            );
            if (response.status === 200) {
                const data: CricketTeamsResponse = await response.json();
                return data as CricketTeamsResponse;
            } else {
                return null;
            }


        } catch (error) {
            return null;

        }

    }

    async getGamesResponse(): Promise<GamesResponse | null> {
        const url = new URL(`${this.API_BASE_URL}/feed/games-odds`);
        try {
            const response = await fetch(
                url,
                {
                    headers: {
                        "Content-Type": "application/json",
                        "ngrok-skip-browser-warning": "true",
                    },
                }
            );
            if (response.status === 200) {
                const data: GamesResponse = await response.json();
                return data as GamesResponse;
            } else {
                return null;
            }


        } catch (error) {
            return null;

        }

    }

    async getTournamentGamesResponse(): Promise<TournamentGameResponse | null> {
        const url = new URL(`${this.API_BASE_URL}/feed/tournament-odds`);
        try {
            const response = await fetch(
                url,
                {
                    headers: {
                        "Content-Type": "application/json",
                        "ngrok-skip-browser-warning": "true",
                    },
                }
            );
            if (response.status === 200) {
                const data: TournamentGameResponse = await response.json();
                return data as TournamentGameResponse;
            } else {
                return null;
            }


        } catch (error) {
            return null;

        }

    }


    async postBet(betdata: BetData, token: string): Promise<number> {
        const url = new URL(`${this.API_BASE_URL}/bets/add-user-bet`);

        const response = await fetch(
            url,

            {
                method: "POST",
                body: JSON.stringify(betdata),
                headers: {
                    'Authorization': `Bearer ${token}`,

                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true",
                },
            }
        );
        if (response.status === 200) {
            return response.status;
        } else {
            return 401;
        }


    }

    async getOddsByConfig(market_config: MarketConfig): Promise<OddsDataResponse | null> {
        try {
            const url = new URL(`${this.API_BASE_URL}/odds/get-odds-by-config`);
            const response = await fetch(
                url,

                {
                    method: "POST",
                    body: JSON.stringify(market_config),
                    headers: {


                        "Content-Type": "application/json",
                        "ngrok-skip-browser-warning": "true",
                    },
                }
            );
            if (response.status === 200) {
                const data: OddsDataResponse = await response.json();
                return data as OddsDataResponse;
            } else {
                return null;
            }


        } catch (error) {
            return null;

        }
    }

    async Register(user: User): Promise<number> {
        const url = new URL(`${this.API_BASE_URL}/auth/register`);
        const response = await fetch(
            url,

            {
                method: "POST",
                body: JSON.stringify(user),
                headers: {
                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true",
                },
            }
        );
        return response.status;
    }

    async Login(login: Login): Promise<LoginResponse> {
        const url = new URL(`${this.API_BASE_URL}/auth/login`);
        const response = await fetch(url,

            {
                method: "POST",
                body: JSON.stringify(login),
                headers: {
                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true",
                },
            });

        if (response.status === 200) {
            const data = await response.json();
            return {status: 200, token: data.access_token};
        } else {
            return {status: 401, token: ''}
        }
    }

    async getUserBetsResponse(token: string): Promise<UserBetsResponse | string> {
        const url = new URL(`${this.API_BASE_URL}/bets/all-user-bets`);
        const response = await fetch(url.toString(),
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    "Content-Type": "application/json",
                    "ngrok-skip-browser-warning": "true",
                },
            }
        );
        if (response.status === 200) {
            const data: UserBetsResponse = await response.json();
            return data;
        }
        if (response.status === 401) {
            return "user not found";
        }
        return response.statusText;


    }
    async getValueBetLinesResponse(selectionConfig:string):Promise<ValueBetOddsLinesResponse|null>{
        try{
            const url = new URL(`${this.API_BASE_URL}/odds/value-bet-odds-lines`);
            url.searchParams.append('bet_selection_config', String(selectionConfig));
            const response = await fetch(
                url.toString(),
                {
                    headers: {
                        "Content-Type": "application/json",
                        "ngrok-skip-browser-warning": "true",
                    },
                }
            );
            if (response.status === 200) {
                const data: ValueBetOddsLinesResponse = await response.json();
                return data as ValueBetOddsLinesResponse;
            }
            return null;



        }
        catch (error) {
            return null;

        }
    }


}