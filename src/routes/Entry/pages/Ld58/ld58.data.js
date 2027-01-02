const assetPath = '/assets/img/work/ld58/';

export const Data = {
    id: 3,
    title: 'LD58',
    subtitle: 'Day Drinking Day',
    synopsis: '3D art, branding and sound for a 72-hour Ludum Dare game.',
    description:
        'DDD (Day Drinking Day), a cap-collecting game in a bachelor pad, made in 72 hours for Ludum Dare 58 with developer Cyril Ojoga. I modelled the whole environment and made the TV content, the branding, sixteen knock-off beer labels and all sound effects.',
    // The record card on /work. state: live (running), done (delivered) or draft (never released).
    card: {
        field: '3D ART / BRANDING / SOUND',
        hook: 'Open a beer, keep the cap, throw the bottle. Built in 72 hours.',
        status: '82ND IN HUMOR',
        state: 'done',
    },
    intro: {
        kicker: 'LUDUM DARE 58 / 2025',
        heading: 'A cap-collecting game in a bachelor pad, made in 72 hours.',
        role: 'Artist and co-designer, with Cyril Ojoga as developer.',
    },
    context: [
        { label: 'Role', value: 'Art, sound, co-design', detail: 'Every model, label and sound effect' },
        { label: 'Team', value: 'Two people', detail: 'Cyril Ojoga, developer, and me' },
        { label: 'Duration', value: '72 hours', detail: 'Ludum Dare 58, 2025' },
        { label: 'Output', value: 'WebGL game', detail: 'Built in Unity' },
    ],
    summary: {
        project: 'A cap-collecting game in a bachelor pad, made in 72 hours for Ludum Dare 58.',
        role: 'All art, branding and sound effects, and co-design with developer Cyril Ojoga.',
        result: 'Ranked 82nd in Humor and 326th overall, with a 3.6 average from 27 ratings.',
    },
    client: 'LUDUM DRUNKS',
    year: 2025,
    software: ['Figma', 'Unity', 'Blender'],
    skills: ['3D Art', 'Game Design', 'Graphic Design', 'Sound Design'],
    banner: `${assetPath}banner.webp`,
};
