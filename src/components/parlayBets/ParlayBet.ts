import {EventOddEV} from "../valueBets/valueOdds";

interface Parlaybet {
    legs_number: number;
    parlay_ev: number;
    parlay_odds: EventOddEV[];
}

export default interface ParlayBetResponse {
    parlays: Parlaybet[];
}