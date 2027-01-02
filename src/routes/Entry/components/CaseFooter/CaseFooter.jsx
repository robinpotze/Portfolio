import { useWorkItems } from '@app/WorkContext';
import RegisterLink, { RegisterLinks } from '@components/ui/RegisterLink';
import useTransitionLink from '@hooks/useTransitionLink';
import styles from './CaseFooter.module.css';

export default function CaseFooter({ currentKey }) {
    const items = useWorkItems();
    const linkTo = useTransitionLink();

    const index = items.findIndex((item) => item.key === currentKey);
    const next = items.length > 1 && index !== -1 ? items[(index + 1) % items.length] : null;

    return (
        <div className={styles.footer}>
            <RegisterLinks label="Continue">
                {next && <RegisterLink {...linkTo(`/work/${next.key}`, next.data.title, 'up')}>Next project / {next.data.title}</RegisterLink>}
                <RegisterLink {...linkTo('/work', 'Work', 'up')}>All projects</RegisterLink>
                <RegisterLink {...linkTo('/contact', 'Contact', 'up')}>Get in touch</RegisterLink>
            </RegisterLinks>
        </div>
    );
}
