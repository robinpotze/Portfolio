import styles from './StatementBlock.module.css';

/** Label and heading on the left, text on the right; stacked on small screens. Children: one h3, then one text element. */
export default function StatementBlock({ label, children }) {
    return (
        <section className={styles.wrapper}>
            {label && <p className="section-label">{label}</p>}
            {children}
        </section>
    );
}
