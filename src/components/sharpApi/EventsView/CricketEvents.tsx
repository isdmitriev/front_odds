import {useEffect, useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import CricketEventList from './CricketEventList';
import CricketFixturesResponse, {CricketFixture} from './cricket_fixture_model';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

const cricketFixturesUrl = (tournament_name: string) =>
    `${API_BASE_URL}/sharp-api/feed/fixtures/get-by-tournament-name?tournament_name=${encodeURIComponent(tournament_name)}`;

export default function CricketEvents() {
    const {tournament_name} = useParams<{ tournament_name: string }>();
    const [fixtures, setFixtures] = useState<CricketFixture[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        const controller = new AbortController();

        const fetchFixtures = async (tournament_name: string) => {
            try {
                const response = await fetch(cricketFixturesUrl(tournament_name), {
                    signal: controller.signal,
                    headers: {
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });

                if (response.status !== 200) {
                    navigate('/error');
                    return;
                }
                const fixturesResponse: CricketFixturesResponse = await response.json();
                setFixtures(fixturesResponse.all_fixtures ?? []);
            } catch (e: any) {
                if (e.name === 'AbortError') {
                    return;
                }
                navigate('/error');
            }
        };

        if (tournament_name) {
            fetchFixtures(tournament_name);
        }
        return () => controller.abort();
    }, [tournament_name, navigate]);

    return (<div>
        <CricketEventList fixtures={fixtures}/>
    </div>);
}
