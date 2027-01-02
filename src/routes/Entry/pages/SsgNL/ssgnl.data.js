const assetPath = '/assets/img/work/ssgnl/';

export const Data = {
    id: 5,
    title: 'SSGNL',
    subtitle: 'Sopra Steria',
    synopsis: 'Brand identity, board games and chatbot design at Sopra Steria.',
    description:
        'Game, graphic and motion design at Sopra Steria Nederland since 2025: the identity for the AUTO|Q test automation chapter, two educational board games for events and customer meetings, and the interface of an internal HR chatbot.',
    // The record card on /work. state: live (running), done (delivered) or draft (never released).
    card: {
        field: 'GAME / BRAND / MOTION',
        hook: 'Two board games, one identity and a chatbot.',
        status: 'RUNNING',
        state: 'live',
    },
    intro: {
        kicker: 'SOPRA STERIA / 2025–NOW',
        heading: 'Brand, board game and interface design at Sopra Steria.',
        role: 'Game, graphic and motion designer, working with different stakeholders per product.',
    },
    context: [
        { label: 'Role', value: 'Game, graphic and motion design', detail: 'Four products' },
        { label: 'Team', value: 'Changes per product', detail: 'Each has its own stakeholders' },
        { label: 'Duration', value: 'Since 2025', detail: 'Still running' },
        { label: 'Output', value: 'Identity, games, chatbot', detail: 'AUTO|Q, two board games, HR chatbot' },
    ],
    summary: {
        project: 'The AUTO|Q identity, two educational board games and an HR chatbot.',
        role: 'Game, graphic and motion design.',
        result: 'The Agile Maturity game and AUTO|Q material have been used; the chatbot is discontinued.',
    },
    client: 'SOPRA STERIA',
    year: 2025,
    software: ['Illustrator', 'AfterEffects', 'Blender', 'Figma'],
    skills: ['Graphic Design', 'Game Design', '3D Graphics', 'Motion Graphics'],
    banner: `${assetPath}banner.webp`,
};
