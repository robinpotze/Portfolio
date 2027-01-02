import Artwork from '@components/ui/Artwork';
import styles from './FeatureSplit.module.css';

export default function FeatureSplit({ src, alt, reverse = false, label, children }) {
    return (
        <section className={`${styles.wrapper} ${reverse ? styles.reverse : ''}`}>
            <Artwork className={styles.media} src={src} alt={alt} />
            <div className={styles.body}>
                {label && <p className="section-label">{label}</p>}
                {children}
            </div>
        </section>
    );
}
