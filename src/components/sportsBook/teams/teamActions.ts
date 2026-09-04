export interface TeamAction {
    label: string;
    path: (teamId: number) => string;
}

/**
 * Список действий в выпадающем меню команды.
 * Чтобы добавить новый пункт — просто добавь объект в массив.
 */
export const teamActions: TeamAction[] = [
    { label: 'Games', path: (teamId) => `/teams/games/${teamId}` },
    { label: 'Best odds', path: (teamId) => `/bestTeamOdds/${teamId}` },
    { label: 'Best upcoming odds', path: (teamId) => `/teams/${teamId}/best-upcoming-odds` },
];
