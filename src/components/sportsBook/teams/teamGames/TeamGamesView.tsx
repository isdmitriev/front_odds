import {useParams} from "react-router-dom";
import {useEffect, useState} from "react";
import HttpClient from "../../../../common/HttpClient";
import FixturesResponse from "../../../../common/FixturesResponse";
import {Fixture} from "../../../../common/FixturesResponse";
import FixturesList from "./FixturesList";

export default function TeamGamesView() {
    const [fixtures, setFixtures] = useState<Fixture[]>([]);
    const {teamId} = useParams<{ teamId: string }>();


    useEffect(() => {
        let cancelled = false;


        const fetchTeamFixtures = async () => {
            const teamIdNumber = Number(teamId);
            const teamFixtures: FixturesResponse = await new HttpClient().getTeamFixtures(teamIdNumber);
            if (!cancelled) {
                setFixtures(teamFixtures.all_fixtures);
            }
        }
        if (teamId) {

            fetchTeamFixtures();
        }
        return () => {
            cancelled = true;
        };
    }, [teamId]);

    return (<div>
            <FixturesList fixtures={fixtures}/>
        </div>
    );


}