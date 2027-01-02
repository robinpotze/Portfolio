const assetPath = '/assets/img/work/cjib/';

export const Data = {
    id: 4,
    title: 'CJIB',
    synopsis: 'Motion design, test automation and UX at the Centraal Justitieel Incassobureau.',
    description:
        'Through Sopra Steria, I was seconded to CJIB as a test automation engineer and moved to UX design after four months. I worked for three development teams: motion design for internal presentations, the documentation site for PBS, and the design of Beslagportaal, an application for managing seized goods.',
    // The record card on /work. state: live (running), done (delivered) or draft (never released).
    card: {
        field: 'UX / MOTION / TEST AUTOMATION',
        hook: "Motion, docs and interfaces for the state's collection agency.",
        status: 'DOCS IN USE',
        state: 'done',
    },
    intro: {
        kicker: 'CJIB / 2023–2025',
        heading: "Design and testing for CJIB's internal systems.",
        role: 'Test automation engineer, then UX designer for three development teams.',
    },
    context: [
        { label: 'Role', value: 'UX design', detail: 'After four months in test automation' },
        { label: 'Team', value: '3 teams', detail: 'Six to eight people each' },
        { label: 'Duration', value: 'Oct 2023 – Jul 2025', detail: 'Seconded through Sopra Steria' },
        { label: 'Output', value: 'Motion, docs, product UX', detail: 'Presentations, PBS, Beslagportaal' },
    ],
    summary: {
        project: 'Internal systems at CJIB, the Dutch Central Judicial Collection Agency.',
        role: 'Test automation engineer, then UX designer for three development teams.',
        result: 'The PBS documentation is in use; Beslagportaal was still in development when I left.',
    },
    client: 'CJIB',
    year: 2025,
    software: ['Illustrator', 'AfterEffects', 'Figma', 'Angular', 'Java'],
    skills: ['UX Design', 'System Visualization', 'Technical Communication', 'Interaction Design'],
    banner: `${assetPath}banner.webp`,
};
