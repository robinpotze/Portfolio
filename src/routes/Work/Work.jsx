import PageTitle from '@components/ui/PageTitle/PageTitle';
import { useState } from 'react';
import styles from './Work.module.css';

/** Work's DOM overlay; the carousel itself lives in the shared Home/Work canvas. */
export default function Work() {
    const [isTouchDevice] = useState(() => 'ontouchstart' in window);
    return (
        <>
            <PageTitle name="Work" />
            {isTouchDevice && <p className={styles.touchHint}>Swipe up for the next record</p>}
        </>
    );
}
