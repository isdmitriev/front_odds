export interface TeamAction {
    label: string;
    path: (teamId: number) => string;
}

/**
 * Список действий в выпадающем меню команды.
 * Чтобы добавить новый пункт — просто добавь объект в массив.
 */
export const teamActions: TeamAction[] = [
    { label: 'Games', path: (teamId) => `/teams/${teamId}/games` },
    { label: 'Best odds', path: (teamId) => `/teams/${teamId}/best-odds` },
    { label: 'Best upcoming odds', path: (teamId) => `/teams/${teamId}/best-upcoming-odds` },
];
