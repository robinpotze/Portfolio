import SectionBar from '@components/ui/SectionBar';
import StatementBlock from '../StatementBlock/StatementBlock';
import styles from './HeroStatement.module.css';

/** Closing section of a case: brand bar, then the statement. */
export default function HeroStatement({ label, children }) {
    return (
        <div className={styles.wrapper}>
            <SectionBar title={label} label="Delivery" />
            <StatementBlock>{children}</StatementBlock>
        </div>
    );
}
