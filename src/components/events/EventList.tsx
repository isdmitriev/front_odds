import React from 'react';
import './EventList.css';
import {Link} from 'react-router-dom';
import {Fixture} from '../../common/FixturesResponse';

export interface EventsList {
    fixtures: Fixture[];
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

const EventList: React.FC<EventsList> = ({fixtures}) => {
    return (
        <div className="event-list">
            {fixtures.map((fixture) => (
                <div className="event-row" key={fixture.fixtureId}>
                    <div className="event-row__top">
                        <span className="event-row__tournament">{fixture.tournamentName}</span>
                        <span className="event-row__time">{formatStartTime(fixture.startTime)}</span>
                    </div>

                    <div className="event-row__participants">
                        {fixture.participant1Name} <span className="event-row__vs">vs</span> {fixture.participant2Name}
                    </div>

                    {fixture.hasOdds ? (

                        <Link className="event-row__link" to={`/odds/event-odds/${fixture.fixtureId}`}>View odds</Link>
                    ) : (
                        <span className="event-row__link is-disabled">View odds</span>
                    )}
                </div>
            ))}
        </div>
    );
};

export default EventList;
