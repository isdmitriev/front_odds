import HttpClient from "../../../common/HttpClient";

import ValueBetOddsLinesResponse from "../../../common/ValueBetLines";

import ValueBetLines from "./ValueBetLines";


import React, {useEffect, useState} from 'react';
import {useParams, useNavigate} from 'react-router-dom';

export default function ValueBetLinesView() {
    // Если fixture_id используется где-то еще, его стоит оставить,
    // но если он нужен для запроса — возможно, его стоит передавать в метод API.
    const {fixture_id, selection_config} = useParams<{ fixture_id: string; selection_config: string }>();
    const [valueBets, setValueBets] = useState<ValueBetOddsLinesResponse | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        // Создаем AbortController для отмены запроса при размонтировании или смене параметров
        const controller = new AbortController();

        async function getLine() {
            if (!selection_config) return;

            try {
                // Если ваш HttpClient поддерживает передачу signal, передайте его туда:
                // await new HttpClient().getValueBetLinesResponse(selection_config, { signal: controller.signal })

                const response: ValueBetOddsLinesResponse | null = await new HttpClient().getValueBetLinesResponse(selection_config);

                // Проверяем, не был ли запрос отменен (хотя стандартный fetch сам выбросит AbortError)
                setValueBets(response);

            } catch (e: any) {
                if (e.name === 'AbortError' || e.code === 'ERR_CANCELED') {
                    return;
                }

                navigate('/error');
            }
        }

        getLine();

        // Функция очистки: отменяет запрос при смене selection_config/fixture_id или размонтировании
        return () => {
            controller.abort();
        };
    }, [selection_config, fixture_id, navigate]);

    return (
        <div>
            <ValueBetLines selection_config={selection_config} fixture_id={fixture_id} response={valueBets}/>
        </div>
    );
}