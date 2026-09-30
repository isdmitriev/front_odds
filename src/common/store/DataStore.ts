import {makeAutoObservable, runInAction} from "mobx";
import LiveFixtures from "../LiveFixturesResponse";
import {Fixture} from "../LiveFixturesResponse";
import {ArbitrageBet} from "../ArbitrageResponse";
import SocketFeedData from "../SocketFeddData";
import BetEventOdds from "../BetEventOdds";
import {BestODD} from './BestOddsResponse'
import BestOddsResponse from "./BestOddsResponse";

let API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
let SOCKET_API_URL = process.env.REACT_APP_SOCKET_URL || 'ws://127.0.0.1:8000/ws';

export class LivefixturesStore {
    live_fixtures: Fixture[] = [];
    live_best_odds: BestODD[] = [];
    live_fixtures_response: LiveFixtures | null = null;
    live_event_odds: BetEventOdds[] | null = null;
    arbitrages: ArbitrageBet[] | null = null;
    ws: WebSocket | null = null;

    constructor() {
        makeAutoObservable(this, {}, {autoBind: true});
    }

    connect() {
        this.ws = new WebSocket(SOCKET_API_URL);
        this.ws.onmessage = this.handleMessage;
    }

    handleMessage = (e: MessageEvent) => {
        console.log(e.data);
        const payload: SocketFeedData = JSON.parse(e.data);
        this.live_fixtures_response = payload.live_fixtures;
        this.live_fixtures = payload.live_fixtures.live_fixtures;
        this.arbitrages = payload.live_arbitrages?.arbitrages ?? null;
        this.live_event_odds = payload.live_odds;

    };

    async fetchBestLiveOdds() {
        try {

            const response = await fetch(`${API_BASE_URL}/live/best-odds`, {
                    headers: {
                        "Content-Type": "application/json",
                        "ngrok-skip-browser-warning": "true",
                    }
                }
            );
            const payload: BestOddsResponse = await response.json();
            runInAction(() => {
                this.live_best_odds = payload.odds_list;
            });

        } catch (error) {

        }
    }
}

export const livefixturesStore = new LivefixturesStore();
