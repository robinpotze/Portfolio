import ErrorBoundary from '@components/ErrorBoundary';
import PageFooter from '@components/navigation/PageFooter';
import PageHeader from '@components/navigation/PageHeader';
import PageTitle from '@components/ui/PageTitle/PageTitle';
import RegisterLink, { RegisterLinks } from '@components/ui/RegisterLink';
import SectionBar from '@components/ui/SectionBar';
import { EASING, REVEAL } from '@config/animation.config';
import { LINKEDIN, SITE } from '@config/site.config';
import { motion } from 'motion/react';
import { useState } from 'react';
import styles from './About.module.css';
import { ABOUT_INTRO, ABOUT_SECTIONS } from './about.data';
import CvDownload from './components/CvDownload';
import Ticket from './components/Ticket';

// Figma ticket widths in px; used as fr weights so the grid matches the design at 1328px and scales below
const TICKET_WIDTH = { default: 306, expanded: 684, compact: 180 };

function ticketState(key, open) {
    if (open === null) return 'default';
    return key === open ? 'expanded' : 'compact';
}

const columns = (open) => ABOUT_SECTIONS.map(({ key }) => `${TICKET_WIDTH[ticketState(key, open)]}fr`).join(' ');

export default function About() {
    const [open, setOpen] = useState(null);

    return (
        <ErrorBoundary>
            <main className={styles.page}>
                <PageTitle name="About" />
                <PageHeader current="/about" label="03 / About" index="Personal register" />

                <div className={styles.identity}>
                    <div>
                        <h1 className={styles.title}>About me.</h1>
                        <p className={styles.name}>{ABOUT_INTRO.name}</p>
                    </div>
                    <div className={styles.bio}>
                        <p className="section-label">{ABOUT_INTRO.role}</p>
                        <p>{ABOUT_INTRO.bio}</p>
                    </div>
                </div>

                <SectionBar title="Résumé" label="04 / Select a record" />

                <section className={styles.register} aria-label="Résumé sections">
                    <div className={styles.edgeCol} aria-hidden="true">
                        <p className={`${styles.sideEntry} tr90`}>RECORD</p>
                        <span className={styles.lines} />
                    </div>
                    <motion.div
                        className={styles.tickets}
                        initial={false}
                        animate={{ gridTemplateColumns: columns(open) }}
                        transition={{ duration: REVEAL.DURATION, ease: EASING.EMPHASIZED }}
                    >
                        {ABOUT_SECTIONS.map((section, index) => (
                            <Ticket
                                key={section.key}
                                section={section}
                                index={index}
                                state={ticketState(section.key, open)}
                                onToggle={() => setOpen(open === section.key ? null : section.key)}
                            />
                        ))}
                    </motion.div>
                    <div className={styles.edgeCol} aria-hidden="true">
                        <span className={styles.lines} />
                    </div>
                </section>

                <RegisterLinks label="CV and contact">
                    <CvDownload />
                    <RegisterLink secondary href={`mailto:${SITE.EMAIL}`}>
                        {SITE.EMAIL}
                    </RegisterLink>
                    <RegisterLink secondary href={LINKEDIN.link} target="_blank" rel="noopener noreferrer">
                        LinkedIn
                    </RegisterLink>
                </RegisterLinks>

                <PageFooter label="03 / About" />
            </main>
        </ErrorBoundary>
    );
}
