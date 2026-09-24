import LiveFixtures from "./LiveFixtures";
import LiveFixturesList from "./LiveFixturesList";
import {useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";
import {ApiClient} from "../../common/apiClient/ApiClient";
import BestPlayersOddsResponse from "../../common/BestPlayersOddsResponse";

export default function LiveGamesView() {
    const [livefixtures, setLivefixtures] = useState<LiveFixtures>();
    const navigate = useNavigate();

    useEffect(() => {
        let cancelled = false;

        async function loadLiveFixtures() {
            const fixtures: LiveFixtures | null = await new ApiClient(navigate).getResponseData<LiveFixtures>('http://127.0.0.1:8000/fixtures/get-live-fixtures', navigate);
            if (!cancelled && fixtures !== null) {
                setLivefixtures(fixtures);
            }
        }

        loadLiveFixtures();

        return () => {
            cancelled = true;
        };

    }, [navigate]);


    return (<LiveFixturesList fixtures={livefixtures?.live_fixtures ?? []}/>);
}