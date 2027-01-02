import SectionBar from '@components/ui/SectionBar';
import styles from './WorkHeader.module.css';

/** Opens a numbered chapter of a case. */
export default function WorkHeader({ index, title, subtitle, description, note }) {
    return (
        <header className={styles.wrapper}>
            <SectionBar tone="light" title={`${index} / ${title}`} label={subtitle} />
            <p className={styles.description}>{description}</p>
            {note && <p className={styles.note}>{note}</p>}
        </header>
    );
}
