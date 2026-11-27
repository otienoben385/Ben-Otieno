import { GALLERY_PHOTOS, type GalleryPhoto } from '../data/tours';

export type GalleryFilterCategory = 'all' | 'bush' | 'coast' | 'team';

export interface EnrichedGalleryPhoto extends GalleryPhoto {
  category: Exclude<GalleryFilterCategory, 'all'>;
  recommendedPackageId: string;
}

const GALLERY_METADATA: Record<
  string,
  {
    category: Exclude<GalleryFilterCategory, 'all'>;
    recommendedPackageId: string;
  }
> = {
  'gal-mara': {
    category: 'bush',
    recommendedPackageId: 'bush-beach-combo',
  },
  'gal-amboseli': {
    category: 'bush',
    recommendedPackageId: 'bush-safari',
  },
  'gal-diani': {
    category: 'coast',
    recommendedPackageId: 'coastal-explorer',
  },
  'gal-serengeti': {
    category: 'bush',
    recommendedPackageId: 'serengeti-tanzania',
  },
  'gal-lamu': {
    category: 'coast',
    recommendedPackageId: 'new-year-package',
  },
  'gal-founder': {
    category: 'team',
    recommendedPackageId: 'kenya-tanzania-combo',
  },
};

export const ENRICHED_GALLERY_PHOTOS: EnrichedGalleryPhoto[] = GALLERY_PHOTOS.map(
  (photo) => ({
    ...photo,
    category: GALLERY_METADATA[photo.id]?.category ?? 'bush',
    recommendedPackageId:
      GALLERY_METADATA[photo.id]?.recommendedPackageId ?? 'bush-beach-combo',
  })
);

export function filterGalleryPhotos(
  photos: EnrichedGalleryPhoto[],
  category: GalleryFilterCategory
): EnrichedGalleryPhoto[] {
  if (category === 'all') return photos;
  return photos.filter((photo) => photo.category === category);
}

export function resolveAdjacentGalleryPhoto(
  photos: EnrichedGalleryPhoto[],
  currentId: string,
  direction: 'prev' | 'next'
): EnrichedGalleryPhoto | null {
  if (photos.length === 0) return null;
  const idx = photos.findIndex((p) => p.id === currentId);
  if (idx === -1) return photos[0];
  const offset = direction === 'next' ? 1 : -1;
  const nextIndex = (idx + offset + photos.length) % photos.length;
  return photos[nextIndex];
}
