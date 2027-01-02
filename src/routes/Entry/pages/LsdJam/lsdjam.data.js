const assetPath = '/assets/img/work/lsdjam/';

export const Data = {
    id: 2,
    title: 'LSD JAM',
    synopsis: '3D art for an unfinished LSD Jam game about shifting realities.',
    description:
        'An unfinished game for the LSD Jam in April 2024, made with Cyril Ojoga in about 72 hours. The player moves through several short, linear realities, each of which could be their real one. I made all 3D art (models, textures, animations, materials and shaders) and the promotional material.',
    // The record card on /work. state: live (running), done (delivered) or draft (never released).
    card: {
        field: '3D ART / SHADERS',
        hook: 'Any of these realities could be yours. The jam ended first.',
        status: 'UNFINISHED',
        state: 'draft',
    },
    intro: {
        kicker: 'LSD JAM / 2024',
        heading: 'An unfinished jam game about shifting realities.',
        role: '3D artist, with Cyril Ojoga as programmer.',
    },
    context: [
        { label: 'Role', value: '3D art', detail: 'Environments and promotional material' },
        { label: 'Team', value: 'Two people', detail: 'Cyril Ojoga, programmer, and me' },
        { label: 'Duration', value: 'About 72 hours', detail: 'April 2024' },
        { label: 'Output', value: 'Unfinished game', detail: 'Completed environments are shown here' },
    ],
    summary: {
        project: 'A game about shifting realities, made in about 72 hours for the LSD Jam.',
        role: 'All 3D art and the promotional material, with Cyril Ojoga as programmer.',
        result: 'Not finished within the jam; the environments shown are the parts I completed.',
    },
    client: 'TRIPADVISORS',
    year: 2024,
    software: ['Illustrator', 'Unity', 'Blender'],
    skills: ['3D Art', 'Animation', 'Shaders', 'Graphic Design'],
    banner: `${assetPath}banner.webp`,
};
