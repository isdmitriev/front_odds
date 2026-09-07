import {useState} from "react";
import {useEffect} from "react";
import {Fixture} from "../../../common/FixturesResponse";
import FixturesResponse from "../../../common/FixturesResponse";
import HttpClient from "../../../common/HttpClient";
import FixturesList from "../teams/teamGames/FixturesList";

export default function GamesView() {
    const [fixtures, setFixtures] = useState<Fixture[]>([]);
    useEffect(() => {

        let cancelled = false;

        const fetchaAllFixtures = async () => {
            const fixtures_response: FixturesResponse = await new HttpClient().getAllFixtures();
            if (!cancelled) {
                setFixtures(fixtures_response.all_fixtures);
            }
        }
        fetchaAllFixtures();


        return () => {
            cancelled = true;
        };


    }, []);
    return (<div>
        <FixturesList fixtures={fixtures}/>
    </div>);
}