import styles from './EvidenceRow.module.css';

/** Bordered box of facts, side by side. */
export default function EvidenceRow({ items }) {
    return (
        <dl className={styles.wrapper} style={{ '--columns': items.length }}>
            {items.map(({ label, value }) => (
                <div key={label} className={styles.item}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                </div>
            ))}
        </dl>
    );
}
