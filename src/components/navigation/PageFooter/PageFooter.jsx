import MorseBar from '@components/ui/MorseBar';
import { SITE } from '@config/site.config';
import useTransitionLink from '@hooks/useTransitionLink';
import styles from './PageFooter.module.css';

/** Closing strip of the register pages. */
export default function PageFooter({ label }) {
    const linkTo = useTransitionLink();

    return (
        <footer className={styles.footer}>
            <div className={styles.signature}>
                <MorseBar />
                <p className={styles.identity}>
                    {label}
                    <br />
                    {SITE.NAME} / Digital portfolio
                </p>
            </div>
            <a className={styles.contact} {...linkTo('/contact', 'Contact')}>
                Start a conversation <span aria-hidden="true">↗</span>
            </a>
        </footer>
    );
}
