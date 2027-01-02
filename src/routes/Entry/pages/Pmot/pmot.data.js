const assetPath = '/assets/img/work/pmot/';

export const Data = {
    id: 1,
    title: 'PMOT',
    synopsis: 'Webstore and learning platform design for STEAM education materials.',
    description:
        'My graduation project at Hanze: a redesign of the PMOT webstore for STEAM learning materials, and a new learning platform where teachers share lessons linked to products. I worked alone for about six months, from research to a user-tested Axure prototype.',
    // The record card on /work. state: live (running), done (delivered) or draft (never released).
    card: {
        field: 'UX / RESEARCH / PROTOTYPE',
        hook: 'A webstore rebuilt around the teachers who use it.',
        status: 'NOT RELEASED',
        state: 'draft',
    },
    intro: {
        kicker: 'PMOT / 2021–2022',
        heading: 'A webstore and learning platform for STEAM materials.',
        role: 'Graduation project at Hanze: research, UX and visual design, on my own.',
    },
    context: [
        { label: 'Role', value: 'UX and visual design', detail: 'Research through to a tested prototype' },
        { label: 'Team', value: 'Solo', detail: 'One stakeholder at PMOT' },
        { label: 'Duration', value: 'About 6 months', detail: '2021–2022' },
        { label: 'Output', value: 'Webstore and learning platform', detail: 'Axure prototype, not live' },
    ],
    summary: {
        project: 'My graduation project: a webstore redesign and a new learning platform for teachers.',
        role: 'Research, UX and visual design, on my own.',
        result: 'Users found the prototype much easier to use than the old store. It did not go live.',
    },
    client: 'PMOT',
    year: 2022,
    software: ['Figma', 'Adobe XD', 'Axure RP', 'Illustrator'],
    skills: ['UX Design', 'User Research', 'Prototyping', 'Information Architecture'],
    banner: `${assetPath}banner.webp`,
};
