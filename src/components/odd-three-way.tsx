import React from 'react';
import './Odd.css';

export interface OddThreeWay {
    home: number;
    draw: number;
    away: number;
    homeLabel?: string;
    drawLabel?: string;
    awayLabel?: string;
}

const formatOdd = (value: number) => value.toFixed(2);

const Odd: React.FC<OddThreeWay> = ({
                                        home,
                                        draw,
                                        away,
                                        homeLabel = 'П1',
                                        drawLabel = 'X',
                                        awayLabel = 'П2',
                                    }) => {
    return (
        <div className="odd-card">
            <div className="odd-cell odd-cell--side">
                <span className="odd-cell__label">{homeLabel}</span>
                <span className="odd-cell__value">{formatOdd(home)}</span>
            </div>

            <div className="odd-cell odd-cell--draw">
                <span className="odd-cell__label">{drawLabel}</span>
                <span className="odd-cell__value">{formatOdd(draw)}</span>
            </div>

            <div className="odd-cell odd-cell--side">
                <span className="odd-cell__label">{awayLabel}</span>
                <span className="odd-cell__value">{formatOdd(away)}</span>
            </div>
        </div>
    );
};

export default Odd;
