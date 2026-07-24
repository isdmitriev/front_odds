import React from 'react';

import {Event} from "./event";
import {useParams} from 'react-router-dom';
import EventList from "./EventList";

export default function Events() {
    const {tournament_id} = useParams<{ tournament_id: string }>();


    const rawData = localStorage.getItem('feedData');
    const data = rawData ? JSON.parse(rawData) : null;


    const events: Event[] = data?.fixtures?.fixtures?.filter((ev: Event) => {
        return String(ev.tournament_id) === String(tournament_id);
    }) || [];


    return (<div>
        <EventList events={events}/>


    </div>);


}