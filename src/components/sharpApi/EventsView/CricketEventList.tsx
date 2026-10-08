import React from 'react';
import './CricketEventList.css';
import {Link} from 'react-router-dom';
import {CricketFixture} from './cricket_fixture_model';

export interface CricketEventsList {
    fixtures: CricketFixture[];
}

const formatStartTime = (value: string) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });
};

const CricketEventList: React.FC<CricketEventsList> = ({fixtures}) => {

    return (
        <div className="event-list">
            {fixtures.map((fixture) => (
                <div className="event-row" key={fixture.id}>
                    <div className="event-row__top">
                        <span className="event-row__tournament">{fixture.tournament_name}</span>
                        <span className="event-row__time">{formatStartTime(fixture.start_time)}</span>
                        {fixture.status && (
                            <span className="event-row__status">{fixture.status}</span>
                        )}
                    </div>

                    <div className="event-row__participants">
                        {fixture.home_team && fixture.away_team ? (
                            <>
                                {fixture.home_team} <span className="event-row__vs">vs</span> {fixture.away_team}
                            </>
                        ) : (
                            fixture.fixture_name
                        )}
                    </div>

                    <Link
                        className="event-row__link"
                        to={`/odds/event-odds/${encodeURIComponent(fixture.fixture_id.replaceAll('/', '~'))}`}
                    >
                        View odds
                    </Link>
                </div>
            ))}
        </div>
    );
};

export default CricketEventList;
