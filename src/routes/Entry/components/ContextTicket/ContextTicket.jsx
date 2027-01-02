import MorseBar from '@components/ui/MorseBar';
import styles from './ContextTicket.module.css';

/** The four context facts as a ticket: a short answer each, with one line of detail. */
export default function ContextTicket({ title, facts }) {
    return (
        <div className={styles.ticket}>
            <div className={styles.stub}>
                <p>{title} at a glance</p>
                <MorseBar className={styles.barcode} />
            </div>
            <dl className={styles.facts}>
                {facts.map(({ label, value, detail }) => (
                    <div className={styles.fact} key={label}>
                        <dt>{label}</dt>
                        <dd>
                            <span className={styles.value}>{value}</span>
                            <span className={styles.detail}>{detail}</span>
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
