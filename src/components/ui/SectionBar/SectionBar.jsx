import BrcIcon from '@/assets/icons/BRC.svg?react';
import PlsIcon from '@/assets/icons/PLS.svg?react';
import styles from './SectionBar.module.css';

/** Full-width title bar. `tone`: brand (cyan) for page-level sections, light for numbered chapters. */
export default function SectionBar({ title, label, tone = 'brand' }) {
    const Icon = tone === 'brand' ? BrcIcon : PlsIcon;

    return (
        <div className={`${styles.bar} ${styles[tone]}`}>
            <h2 className={styles.title}>{title}</h2>
            <Icon className={styles.icon} aria-hidden="true" />
            <svg className={styles.decal} width="164" height="20" viewBox="0 0 164 20" fill="currentColor" aria-hidden="true">
                <path d="M0 4h8v12H0zM90 9h42v2H90zM141 5h2v10h-2zM149 5h2v10h-2zM157 5h2v10h-2z" />
                <path d="M16 4h2v12h-2zM23 7h2v6h-2zM30 7h2v6h-2zM37 7h2v6h-2zM44 4h2v12h-2zM51 7h2v6h-2zM58 7h2v6h-2zM65 7h2v6h-2zM72 4h2v12h-2z" />
            </svg>
            {label && <p className={styles.label}>{label}</p>}
        </div>
    );
}
