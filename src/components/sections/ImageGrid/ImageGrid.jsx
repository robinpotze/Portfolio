import Artwork from '@components/ui/Artwork';
import styles from './ImageGrid.module.css';

/** Labelled set of pictures. Images: { src, alt, caption? }. */
export default function ImageGrid({ images, columns = 4, label, heading }) {
    return (
        <section className={styles.wrapper}>
            {label && <p className="section-label">{label}</p>}
            {heading && <h3>{heading}</h3>}
            <div className={`${styles.grid} ${columns > 2 ? styles.dense : ''}`} style={{ '--columns': columns }}>
                {images.map((image) => (
                    <Artwork key={image.src} src={image.src} alt={image.alt} caption={image.caption} zoomable={columns <= 2} />
                ))}
            </div>
        </section>
    );
}
