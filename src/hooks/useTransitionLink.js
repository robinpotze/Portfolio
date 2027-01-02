import { usePageTransition } from './usePageTransition';

/** Props for an internal link that plays the curtain. Modified clicks keep the browser's own behaviour (new tab, download). */
export default function useTransitionLink() {
    const { navigateWithTransition } = usePageTransition();

    return (path, name, direction) => ({
        href: path,
        onClick: (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
                return;
            }
            e.preventDefault();
            navigateWithTransition(path, name, direction);
        },
    });
}
