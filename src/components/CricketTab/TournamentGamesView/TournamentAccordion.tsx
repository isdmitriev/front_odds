import { useState, useId } from 'react';
import GamesList from "../GamesView/GamesList";
import TournamentGame from "../../../common/CricketGame";
import './tournament-accordion.css';

type Props = {
    tournaments: TournamentGame[];
    /** Путь на детали odds — пробрасывается в GamesList */
    getOddsPath?: (fixtureId: string) => string;
    /** Можно ли раскрыть несколько турниров одновременно */
    multiple?: boolean;
    emptyText?: string;
};

export default function TournamentAccordion({
    tournaments,
    getOddsPath,
    multiple = true,
    emptyText = 'No tournaments',
}: Props) {
    const [openIds, setOpenIds] = useState<Set<string>>(new Set());

    const toggle = (id: string) => {
        setOpenIds((prev) => {
            const next = new Set(multiple ? prev : []);
            if (prev.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    if (!tournaments.length) {
        return <div className='tournaments__empty'>{emptyText}</div>;
    }

    return (
        <div className='tournaments'>
            {tournaments.map((t) => (
                <TournamentItem
                    key={t.tournament_id}
                    tournament={t}
                    isOpen={openIds.has(t.tournament_id)}
                    onToggle={() => toggle(t.tournament_id)}
                    getOddsPath={getOddsPath}
                />
            ))}
        </div>
    );
}

type ItemProps = {
    tournament: TournamentGame;
    isOpen: boolean;
    onToggle: () => void;
    getOddsPath?: (fixtureId: string) => string;
};

function TournamentItem({ tournament, isOpen, onToggle, getOddsPath }: ItemProps) {
    const panelId = useId();
    // Рендерим матчи только после первого раскрытия, дальше держим в DOM ради анимации
    const [wasOpened, setWasOpened] = useState(false);
    if (isOpen && !wasOpened) setWasOpened(true);

    return (
        <div className={isOpen ? 'tournament tournament--open' : 'tournament'}>
            <button
                type='button'
                className='tournament__header'
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={onToggle}
            >
                <span className='tournament__name'>{tournament.tournament_name}</span>
                {tournament.games.length > 0 && (
                    <span className='tournament__count'>{tournament.games.length}</span>
                )}
                <span className='tournament__chevron' aria-hidden='true'>
                    <svg width='14' height='14' viewBox='0 0 14 14' fill='none'>
                        <path d='M3 5l4 4 4-4' stroke='currentColor' strokeWidth='1.6'
                              strokeLinecap='round' strokeLinejoin='round'/>
                    </svg>
                </span>
            </button>

            <div id={panelId} className='tournament__panel' role='region'>
                <div className='tournament__panel-inner'>
                    {wasOpened && (
                        <div className='tournament__games'>
                            <GamesList games={tournament.games} getOddsPath={getOddsPath}/>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
