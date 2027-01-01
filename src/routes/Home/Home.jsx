import MorseDecal from '@/assets/decals/MORSE.svg?react';
import OfsDecal from '@/assets/decals/OFS.svg?react';
import PillDecal from '@/assets/decals/PILL.svg?react';
import SndDecal from '@/assets/decals/SND.svg?react';
import CrsIcon from '@/assets/icons/CRS.svg?react';
import PageTitle from '@components/ui/PageTitle/PageTitle';
import RadialGrid from '@components/ui/RadialText/RadialGrid';
import RedoAnimText from '@components/ui/RandomText/RedoAnimText';
import ScrollDown from '@components/ui/ScrollDown';
import { EASING, REVEAL, STAGGER } from '@config/animation.config';
import { usePageTransition } from '@hooks/usePageTransition';
import { motion } from 'motion/react';
import { useOutletContext } from 'react-router-dom';
import styles from './Home.module.css';

const sideContainerVariants = {
    hidden: {
        opacity: 0,
    },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: STAGGER.DEFAULT,
            delayChildren: REVEAL.DELAY,
        },
    },
};

const sideItemVariants = {
    hidden: {
        opacity: 0,
        x: REVEAL.X_OFFSET * 4,
    },
    visible: {
        opacity: 1,
        x: 0,
        transition: {
            duration: REVEAL.DURATION,
            ease: EASING.EMPHASIZED,
        },
    },
};

export default function Home() {
    const { showContent } = useOutletContext();
    const { navigateWithTransition } = usePageTransition();

    const onViewWork = (e) => {
        e.preventDefault();
        navigateWithTransition('/work', 'Work', 'up');
    };

    return (
        <div
            className={styles.overlay}
            style={{
                opacity: showContent ? 1 : 0,
                transition: 'opacity 0.6s ease-out',
                pointerEvents: showContent ? 'auto' : 'none',
            }}
        >
            <PageTitle />
            <div className={styles.section}>
                <div className={styles.content}>
                    <p className={`deco-small ${styles.name}`}>
                        ROBIN <br /> POTZE
                    </p>
                    <p className={`deco-tiny ${styles.quote}`}>
                        | THOSE WHO DOUBT |<br />| CAST THEMSELVES|
                        <br />| INTO A VOID |<br />
                        <RedoAnimText delay={0.5} />
                        <br />| AMBIGUOUS AMBIVALENCE |
                    </p>{' '}
                    <div className={styles.accentsBottom}>
                        <RadialGrid type="CRCL" />
                        <OfsDecal className={styles.accentDecal} aria-hidden="true" />
                    </div>
                    <div className={styles.scrollBottom}>
                        <ScrollDown />
                        <a className={`deco-tiny ${styles.viewWork}`} href="/work" onClick={onViewWork}>
                            VIEW WORK
                        </a>
                    </div>
                </div>
                <motion.div className={styles.side} variants={sideContainerVariants} initial="hidden" animate={showContent ? 'visible' : 'hidden'}>
                    <motion.div className={styles.sideRotationWrapper} variants={sideItemVariants}>
                        <div className={`${styles.sideFlavourText} r90`}>
                            <p className="deco-tiny">assertThat(AMBIGUOUS.AMBIVALENCE)</p>
                            <p className={`deco-tiny ${styles.sideTextBrand}`}>willReturn("ESCAPE WILL MAKE ME GOD")</p>
                        </div>
                    </motion.div>
                    <motion.div className={`${styles.sideDivider} r90`} variants={sideItemVariants}>
                        <CrsIcon className={styles.sideDividerIcon} aria-hidden="true" />
                        <p className={`deco-tiny ${styles.sideDecoText}`}>SDD.01</p>
                    </motion.div>
                    <motion.div variants={sideItemVariants}>
                        <MorseDecal aria-hidden="true" />
                    </motion.div>
                    <motion.div variants={sideItemVariants}>
                        <PillDecal aria-hidden="true" />
                    </motion.div>
                    <motion.div className={styles.decalSound} variants={sideItemVariants}>
                        <SndDecal aria-hidden="true" />
                    </motion.div>
                </motion.div>
            </div>
        </div>
    );
}
