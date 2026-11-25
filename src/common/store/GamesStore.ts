import {makeAutoObservable, runInAction} from "mobx";

import {Game} from "../CricketGame";
import {GamesResponse} from "../TournamentGameResponse";

let API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
let SOCKET_API_URL = process.env.REACT_APP_SOCKET_URL || 'ws://127.0.0.1:8000/ws';

class GamesStore {
    prematch_games: Game[] = [];
    live_games: Game[] = [];

    /** Идёт запрос */
    prematchLoading = false;
    liveLoading = false;

    /** Был хотя бы один завершённый запрос (для скелетона при первой загрузке) */
    prematchLoaded = false;
    liveLoaded = false;

    /** Текст последней ошибки или null */
    prematchError: string | null = null;
    liveError: string | null = null;

    constructor() {
        makeAutoObservable(this, {}, {autoBind: true})
    }

    private async fetchGames(path: string): Promise<Game[]> {
        const response = await fetch(new URL(`${API_BASE_URL}${path}`), {
            headers: {
                "Content-Type": "application/json",
                "ngrok-skip-browser-warning": "true",
            },
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data: GamesResponse = await response.json();
        return data.all_games ?? [];
    }

    async getPrematchGames(): Promise<void> {
        if (this.prematchLoading) return;
        this.prematchLoading = true;
        try {
            const list = await this.fetchGames("/feed/games-odds");
            runInAction(() => {
                this.prematch_games = list;
                this.prematchError = null;
            });
        } catch (e) {
            runInAction(() => {
                this.prematchError = "Failed to load pre-match games.";
            });
        } finally {
            runInAction(() => {
                this.prematchLoading = false;
                this.prematchLoaded = true;
            });
        }
    }

    async getLiveGames(): Promise<void> {
        if (this.liveLoading) return;
        this.liveLoading = true;
        try {
            const list = await this.fetchGames("/feed/games-odds/live");
            runInAction(() => {
                this.live_games = list;
                this.liveError = null;
            });
        } catch (e) {
            runInAction(() => {
                this.liveError = "Failed to load live games.";
            });
        } finally {
            runInAction(() => {
                this.liveLoading = false;
                this.liveLoaded = true;
            });
        }
    }
}

export const gamesStore = new GamesStore();
