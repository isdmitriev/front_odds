import {useEffect, useState} from 'react';
import {useParams} from 'react-router-dom';
import EventList from "./EventList";
import HttpClient from "../../common/HttpClient";
import FixturesResponse, {Fixture} from "../../common/FixturesResponse";

export default function Events() {
    const {tournament_id} = useParams<{ tournament_id: string }>();
    const [fixtures, setFixtures] = useState<Fixture[]>([]);

    useEffect(() => {
        let cancelled = false;

        const fetchFixtures = async () => {
            const tournamentIdNumber = Number(tournament_id);
            const fixturesResponse: FixturesResponse = await new HttpClient().getFixturesByTournamentId(tournamentIdNumber);
            if (!cancelled) {
                setFixtures(fixturesResponse.all_fixtures);
            }
        }
        if (tournament_id) {
            fetchFixtures();
        }
        return () => {
            cancelled = true;
        };
    }, [tournament_id]);

    return (<div>
        <EventList fixtures={fixtures}/>
    </div>);
}