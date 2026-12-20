import {makeAutoObservable, runInAction} from "mobx";

import CricketEventSignalsResponse from "../BetSignals";


import {CricketTournamentsSignals} from "../BetSignals";

let API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

class BetSignalsStore {
    cricket_prematch_signals: CricketTournamentsSignals[] = [];

    constructor() {
        makeAutoObservable(this, {}, {autoBind: true});
    }

    async getPrematchCricketSignals(): Promise<void> {
        try {
            const response = await fetch(`${API_BASE_URL}/bet-signals/bet-signals/cricket`, {
                    headers: {
                        "Content-Type": "application/json",
                        "ngrok-skip-browser-warning": "true",
                    }
                }
            );
            if (response.status === 200) {
                let betSignals: CricketEventSignalsResponse = await response.json();
                runInAction(() => {
                    this.cricket_prematch_signals = betSignals.all_tournaments;
                })
            }
        } catch (error) {

        }
    }
}

export const betSignalsStore = new BetSignalsStore();