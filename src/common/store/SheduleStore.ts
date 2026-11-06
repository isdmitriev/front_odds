import {makeAutoObservable, runInAction} from "mobx";

import SheduleFeedResponse from "../SheduleFeedResponse";
import {CricketTeam} from "../CricketTeamResponse";

let API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
class SheduleStore {
    shedule_feed: SheduleFeedResponse|null=null;
    constructor() {
        makeAutoObservable(this, {}, {autoBind: true});
    }
    async fetchSheduleFeed(): Promise<void> {
        try{
            const response = await fetch(`${API_BASE_URL}/shedule/shedule-feed`, {
                    headers: {
                        "Content-Type": "application/json",
                        "ngrok-skip-browser-warning": "true",
                    }
                }
            );
            let data: SheduleFeedResponse = await response.json();
            runInAction(() => {
                this.shedule_feed =data;
            });

        }
        catch(error){

        }
    }
    getTeamById(teamId:string):CricketTeam|undefined{
        const team:CricketTeam|undefined=this.shedule_feed?.teams.find((t)=>t.team_id===teamId);
        return team;

    }

}
export const sheduleStore = new SheduleStore();