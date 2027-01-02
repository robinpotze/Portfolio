const assetPath = '/assets/img/work/ssgnl/sqlgame/';

export const Data = {
    id: 6,
    title: 'MONSTER DB',
    synopsis: 'An SQL training game on a real database, for Sopra Steria trainees.',
    description:
        "An SQL training game for Sopra Steria's internal trainees, in use with a pilot group. I design and develop it with my colleague Iris, who wrote the quests and learning material. Players run real queries against their own tables to complete quests.",
    // The record card on /work. state: live (running), done (delivered) or draft (never released).
    card: {
        field: 'UX / GAME DESIGN / FRONT END',
        hook: 'Write SQL. Slay the monster. The database is real.',
        status: 'IN PILOT',
        state: 'live',
    },
    intro: {
        kicker: 'SOPRA STERIA / 2023–NOW',
        heading: 'A game for learning SQL on a real database.',
        role: 'Design and development, together with Iris as ideator and SQL expert.',
    },
    context: [
        { label: 'Role', value: 'Design and development', detail: 'UX, interface and front end' },
        { label: 'Team', value: 'Two people', detail: 'Iris, ideator and SQL expert, and me' },
        { label: 'Duration', value: 'Since 2023', detail: 'Still running' },
        { label: 'Output', value: 'Playable game', detail: 'In pilot with trainees' },
    ],
    summary: {
        project: 'A game that teaches SQL by running real queries on a real database.',
        role: 'Design and development, together with my colleague Iris.',
        result: 'In use with a pilot group of Sopra Steria trainees, and still in development.',
    },
    client: 'SOPRA STERIA',
    year: 2026,
    software: ['Figma', 'React'],
    skills: ['UX Design', 'Game Design', 'Front-End Development'],
    banner: `${assetPath}banner.webp`,
};
