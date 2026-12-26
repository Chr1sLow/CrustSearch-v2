import type { ImageResult } from '@crust/shared';
import { useState } from 'react';
import { readableAddress } from '../../../lib/readableAddress.ts';
import styles from './ImageCard.module.scss';

export interface ImageCardProps {
  image: ImageResult;
}

/** The image links to its file, and the caption links to the page it was found on. */
export function ImageCard({ image: { image, alt, sourceUrl } }: ImageCardProps) {
  // Crawled images are often gone by the time someone searches for them.
  const [missing, setMissing] = useState(false);

  return (
    <div className={styles.card}>
      <a href={image} aria-label={alt || `Image from ${sourceUrl}`} className={styles.imageLink}>
        {missing ? (
          <span className={styles.missing}>{alt || 'Image not available'}</span>
        ) : (
          <img src={image} alt={alt} loading="lazy" className={styles.image} onError={() => setMissing(true)} />
        )}
      </a>
      <a href={sourceUrl} title={sourceUrl} className={styles.source}>
        {readableAddress(sourceUrl)}
      </a>
    </div>
  );
}
