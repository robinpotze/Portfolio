import ImageGrid from '../ImageGrid/ImageGrid';

/** Two captioned pictures side by side. */
export default function ComparisonBlock({ label, heading, items }) {
    return <ImageGrid images={items} columns={2} label={label} heading={heading} />;
}
