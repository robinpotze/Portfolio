import EvidenceRow from '@components/sections/EvidenceRow/EvidenceRow';
import StatementBlock from '@components/sections/StatementBlock/StatementBlock';
import PageFooter from '@components/navigation/PageFooter';
import PageHeader from '@components/navigation/PageHeader';
import MorseBar from '@components/ui/MorseBar';
import PageTitle from '@components/ui/PageTitle/PageTitle';
import SectionBar from '@components/ui/SectionBar';
import { useWorkItems } from '@app/WorkContext';
import useLenisScroll from '@hooks/useLenisScroll';
import CaseFooter from '@routes/Entry/components/CaseFooter/CaseFooter';
import ContextTicket from '@routes/Entry/components/ContextTicket/ContextTicket';
import NotFound from '@routes/NotFound/NotFound';
import { normalizeKey } from '@utils/stringUtils';
import { toolName } from '@utils/workUtils';
import { Suspense, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import styles from './Entry.module.css';
import { pages } from './pages/autogen';

const pad = (number) => String(number).padStart(2, '0');

export default function Entry() {
    const lenisRef = useLenisScroll();
    const items = useWorkItems();

    const { title } = useParams();
    const normalizedTitle = normalizeKey(title);
    const { Component: PageComponent, data } = pages[normalizedTitle] || {};

    // "Next project" reuses this route: start each project at the top
    useEffect(() => {
        lenisRef.current?.scrollTo(0, { immediate: true, force: true });
        window.scrollTo(0, 0);
    }, [normalizedTitle, lenisRef]);

    if (!PageComponent || !data) {
        return <NotFound message="This project does not exist." />;
    }

    const record = pad(items.findIndex((item) => item.key === normalizedTitle) + 1);

    return (
        <main className={styles.page} key={normalizedTitle}>
            <PageTitle name={data.title} />
            <PageHeader current="/work" label={`${record} / ${data.title}`} index={`Project ${record} of ${pad(items.length)}`} />

            <div className={styles.identity}>
                <div>
                    <h1 className={styles.title}>{data.title}</h1>
                    {data.subtitle && <p className={styles.subtitle}>{data.subtitle}</p>}
                </div>
                <div className={styles.synopsis}>
                    <p className="section-label">{data.intro.kicker}</p>
                    <p>{data.synopsis}</p>
                </div>
            </div>

            <figure className={styles.cover}>
                <figcaption className={styles.rail}>
                    Project cover
                    <span className={styles.record}>Record / {record}</span>
                    <MorseBar className={styles.barcode} />
                </figcaption>
                <img src={data.banner} alt={`${data.title} cover`} width="1600" height="900" />
            </figure>

            <section className={styles.overview}>
                <SectionBar title="Synopsis" label="Project overview" />
                <StatementBlock>
                    <h3>{data.intro.heading}</h3>
                    <div className={styles.text}>
                        <p>{data.intro.role}</p>
                        <p>{data.description}</p>
                        <p>
                            <span className="section-label">Result</span>
                            <br />
                            {data.summary.result}
                        </p>
                    </div>
                </StatementBlock>
                <ContextTicket title={data.title} facts={data.context} />
                <EvidenceRow
                    items={[
                        { label: 'Client', value: data.client },
                        { label: 'Year', value: data.year },
                        { label: 'Skills', value: data.skills.join(' · ') },
                        { label: 'Software', value: data.software.map(toolName).join(' · ') },
                    ]}
                />
            </section>

            <div className={styles.content}>
                <Suspense>
                    <PageComponent />
                </Suspense>
            </div>

            <CaseFooter currentKey={normalizedTitle} />
            <PageFooter label={`${record} / ${data.title}`} />
        </main>
    );
}
