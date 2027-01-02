import MorseBar from '@components/ui/MorseBar';
import { EASING, REVEAL } from '@config/animation.config';
import { motion } from 'motion/react';
import { useState } from 'react';
import styles from './Artwork.module.css';

const VIDEO = /\.(mp4|webm|mov|ogg)$/i;

// Height ÷ width above which a picture is a long strip: shown from the top at a readable width instead of shrunk to fit.
const STRIP_RATIO = 1.5;

/** A picture or video in its frame, always whole (or from the top, for long strips). Pictures open at full size unless `zoomable` is off. */
export default function Artwork({ src, alt = '', title, caption, zoomable = true, className = '' }) {
    const [isStrip, setIsStrip] = useState(false);

    const onLoad = (e) => setIsStrip(e.currentTarget.naturalHeight / e.currentTarget.naturalWidth > STRIP_RATIO);

    return (
        <motion.figure
            className={`${styles.artwork} ${className}`}
            initial={{ y: 20 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: REVEAL.DURATION, ease: EASING.EMPHASIZED }}
        >
            {(title || caption) && (
                <figcaption className={title ? styles.rail : styles.caption}>
                    {title ?? caption}
                    {title && <MorseBar className={styles.barcode} />}
                </figcaption>
            )}
            {VIDEO.test(src) ? (
                <div className={styles.field}>
                    <video className={styles.media} src={src} autoPlay loop muted playsInline aria-label={alt || title} />
                </div>
            ) : !zoomable ? (
                <div className={styles.field}>
                    <img className={styles.media} src={src} alt={alt} loading="lazy" decoding="async" />
                </div>
            ) : (
                <a className={styles.field} href={src} target="_blank" rel="noopener" data-strip={isStrip || undefined}>
                    <img className={styles.media} src={src} alt={alt} onLoad={onLoad} loading="lazy" decoding="async" />
                    <span className={styles.open}>
                        {isStrip ? 'View whole image' : 'View full size'}
                        <span aria-hidden="true">↗</span>
                    </span>
                </a>
            )}
        </motion.figure>
    );
}
