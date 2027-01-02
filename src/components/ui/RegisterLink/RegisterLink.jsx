import styles from './RegisterLink.module.css';

/** Block link of the register pages; renders a button without `href`. */
export default function RegisterLink({ href, secondary = false, children, ...props }) {
    const Tag = href ? 'a' : 'button';
    return (
        <Tag className={`${styles.link} ${secondary ? styles.secondary : ''}`} href={href} type={href ? undefined : 'button'} {...props}>
            {children}
            <svg className={styles.arrow} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M3 15L15 3M5 3h10v10" />
            </svg>
        </Tag>
    );
}

export function RegisterLinks({ children, label }) {
    return (
        <nav className={styles.group} aria-label={label}>
            {children}
        </nav>
    );
}
