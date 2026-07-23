import React from 'react';
import {EventOddsCard} from './EventOddsCard';
import type {OddsListResponse} from './types';
import data from './get-odds.json';
import {useEffect, useState} from 'react';
// const response = data as unknown as OddsListResponse;
import {EventOddFront} from "./types";
import {Event} from "../events/event";
import {useParams} from 'react-router-dom';

export default function Odds() {
    const {fixture_id} = useParams<{ fixture_id: string }>();
    const [eventOdds, seteventOdds] = useState<EventOddFront>({});
    const rawData = localStorage.getItem('feedData');
    var response: OddsListResponse = JSON.parse(rawData || 'null');
    var result: EventOddFront[] = response.odds_list.filter((ev) => {
        return ev.fixture_id == fixture_id;
    });
    useEffect(() => {
        seteventOdds(result[0]);
    }, []);

    return (
        <div style={{background: '#05060a', minHeight: '100vh', padding: 24, display: 'flex', gap: 16}}>

            <EventOddsCard key={eventOdds.id} event={eventOdds}
                           onSelectOutcome={(m, o) => console.log(m.market_conf, o)}/>

        </div>
        // <div style={{background: '#05060a', minHeight: '100vh', padding: 24, display: 'flex', gap: 16}}>
        //     {response.odds_list.map((event) => (
        //         <EventOddsCard key={event.id} event={event} onSelectOutcome={(m, o) => console.log(m.market_conf, o)}/>
        //     ))}
        // </div>
    );
}
