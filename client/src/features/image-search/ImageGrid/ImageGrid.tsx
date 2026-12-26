import type { ImageResult } from '@crust/shared';
import { ImageCard } from '../ImageCard/ImageCard.tsx';
import styles from './ImageGrid.module.scss';

export interface ImageGridProps {
  images: ImageResult[];
}

export function ImageGrid({ images }: ImageGridProps) {
  return (
    <div className={styles.grid}>
      {images.map((image) => (
        <ImageCard key={image.image} image={image} />
      ))}
    </div>
  );
}
