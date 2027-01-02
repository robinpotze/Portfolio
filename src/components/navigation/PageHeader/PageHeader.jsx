import MorseBar from '@components/ui/MorseBar';
import { NAV_ITEMS, SITE } from '@config/site.config';
import useTransitionLink from '@hooks/useTransitionLink';
import styles from './PageHeader.module.css';

/**
 * Header of the register pages: signal rail, then a sticky masthead with the navigation.
 * On tablet and phone the masthead gives way to NavigationMenu's bar, which looks for `data-page-header`.
 */
export default function PageHeader({ current, label, icon: Icon, index }) {
    const linkTo = useTransitionLink();

    return (
        <>
            <div className={styles.rail} data-page-header aria-hidden="true">
                <span className={styles.signal} />
                <span className={styles.accent} />
                <span className={styles.ticks} />
                <p className={styles.signature}>
                    {Icon && <Icon className={styles.glyph} />}
                    {label}
                </p>
                <MorseBar className={styles.barcode} />
                <span className={styles.terminator} />
            </div>
            <header className={styles.masthead}>
                <a className={styles.identity} {...linkTo('/', 'Home')}>
                    <span className={styles.emblem} aria-hidden="true" />
                    {SITE.NAME} / Portfolio
                </a>
                <nav className={styles.nav} aria-label="Main">
                    {NAV_ITEMS.map((item) => (
                        <a
                            key={item.link}
                            className={styles.link}
                            aria-current={item.link === current ? 'page' : undefined}
                            {...linkTo(item.link, item.label)}
                        >
                            {item.label}
                        </a>
                    ))}
                </nav>
                <p className={styles.index}>{index}</p>
            </header>
        </>
    );
}
