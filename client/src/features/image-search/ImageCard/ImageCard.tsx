import type { ImageResult } from '@crust/shared';
import styles from './ImageCard.module.scss';

const CAPTION_LENGTH = 35;

const shorten = (text: string) => (text.length > CAPTION_LENGTH ? `${text.slice(0, CAPTION_LENGTH)}...` : text);

export interface ImageCardProps {
  image: ImageResult;
}

/** The image links to its file, and the caption links to the page it was found on. */
export function ImageCard({ image: { image, alt, sourceUrl } }: ImageCardProps) {
  return (
    <div className={styles.card}>
      <a href={image} aria-label={alt || `Image from ${sourceUrl}`}>
        <img src={image} alt={alt} className={styles.image} />
      </a>
      <a href={sourceUrl}>{shorten(sourceUrl)}</a>
    </div>
  );
}
