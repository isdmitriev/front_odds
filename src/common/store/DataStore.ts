import {makeAutoObservable} from "mobx";
import LiveFixtures from "../LiveFixturesResponse";
import {Fixture} from "../LiveFixturesResponse";
import {ArbitrageBet} from "../ArbitrageResponse";
import SocketFeedData from "../SocketFeddData";
import BetEventOdds from "../BetEventOdds";
import {BestODD} from './BestOddsResponse'
import BestOddsResponse from "./BestOddsResponse";

export class LivefixturesStore {
    live_fixtures: Fixture[] = [];
    live_fixtures_response: LiveFixtures | null = null;
    live_event_odds:BetEventOdds[]|null = null;
    arbitrages: ArbitrageBet[] | null = null;
    ws: WebSocket | null = null;

    constructor() {
        makeAutoObservable(this, {}, {autoBind: true});
    }

    connect() {
        this.ws = new WebSocket("ws://127.0.0.1:8000/ws");
        this.ws.onmessage = this.handleMessage;
    }

    handleMessage = (e: MessageEvent) => {
        console.log(e.data);
        const payload: SocketFeedData = JSON.parse(e.data);
        this.live_fixtures_response = payload.live_fixtures;
        this.live_fixtures = payload.live_fixtures.live_fixtures;
        this.arbitrages = payload.live_arbitrages?.arbitrages?? null;
        this.live_event_odds=payload.live_odds;

    };
    async fetchBestLiveOdds(){
        try{


        }
        catch (error){

        }
    }
}

export const livefixturesStore = new LivefixturesStore();
