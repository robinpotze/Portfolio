import Artwork from '@components/ui/Artwork';
import styles from './DoubleImage.module.css';

export default function DoubleImage({ images }) {
    return (
        <div className={styles.wrapper}>
            {images.map((image) => (
                <Artwork key={image.src} src={image.src} alt={image.alt} />
            ))}
        </div>
    );
}
