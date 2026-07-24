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
    const { fixture_id } = useParams<{ fixture_id: string }>();
    console.log(fixture_id);


    const rawData = localStorage.getItem('feedData');
    const response: OddsListResponse | null = rawData ? JSON.parse(rawData) : null;


    const eventOdds = response?.odds?.odds_list?.find((ev) => ev.fixture_id === fixture_id);


    if (!eventOdds) {
        return <div style={{ color: '#fff', padding: 24 }}>No odds</div>;
    }

    return (
        <div style={{ background: '#05060a', minHeight: '100vh', padding: 24, display: 'flex', gap: 16 }}>
            <EventOddsCard
                key={eventOdds.id}
                event={eventOdds}
                onSelectOutcome={(m, o) => console.log(m.market_conf, o)}
            />
        </div>
    );
}
