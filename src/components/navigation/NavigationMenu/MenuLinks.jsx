import { EASING, REVEAL, STAGGER } from '@config/animation.config';
import { NAV_ITEMS } from '@config/site.config';
import { motion } from 'motion/react';
import { useLocation } from 'react-router-dom';
import styles from './NavigationMenu.module.css';

// Project pages belong to Work
const isCurrent = (pathname, link) => (link === '/' ? pathname === '/' : pathname.startsWith(link));

export default function MenuLinks({ open, navigateWithCurtain }) {
    const { pathname } = useLocation();

    const onClick = (e, link, label) => {
        e.preventDefault();
        navigateWithCurtain(link, label);
    };

    return (
        <motion.ul
            className={styles.panelList}
            initial="closed"
            animate={open ? 'open' : 'closed'}
            variants={{
                open: {
                    transition: {
                        staggerChildren: STAGGER.SLOW,
                        delayChildren: 0.15,
                    },
                },
            }}
        >
            {NAV_ITEMS.map((item, i) => (
                <li className={styles.panelRow} key={item.link}>
                    <motion.div
                        variants={{
                            closed: { y: '140%', rotate: 5 },
                            open: {
                                y: '0%',
                                rotate: 0,
                                transition: {
                                    duration: REVEAL.LONG_DURATION,
                                    ease: EASING.EMPHASIZED,
                                },
                            },
                        }}
                    >
                        <a
                            className={styles.panelItem}
                            href={item.link}
                            aria-current={isCurrent(pathname, item.link) ? 'page' : undefined}
                            onClick={(e) => onClick(e, item.link, item.label)}
                        >
                            <span className={styles.panelNumber} aria-hidden="true">
                                0{i + 1}
                            </span>
                            {item.label}
                        </a>
                    </motion.div>
                </li>
            ))}
        </motion.ul>
    );
}
