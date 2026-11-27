import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Maximize2,
  X,
} from 'lucide-react';
import { INSTAGRAM_URL, SOCIAL_HANDLE } from '../data/tours';
import { useI18n } from '../i18n/I18nContext';
import {
  ENRICHED_GALLERY_PHOTOS,
  filterGalleryPhotos,
  resolveAdjacentGalleryPhoto,
  type GalleryFilterCategory,
} from '../utils/galleryCatalog';
import { EditorialImage } from './EditorialImage';

interface GallerySectionProps {
  onSelectPhotoPackage: (packageId: string, photoTitle: string) => void;
}

export function GallerySection({ onSelectPhotoPackage }: GallerySectionProps) {
  const { t } = useI18n();
  const copy = t.gallerySection;
  const destGalleryItems = t.destinations.galleryItems;

  const [activeFilter, setActiveFilter] = useState<GalleryFilterCategory>('all');
  const [lightboxPhotoId, setLightboxPhotoId] = useState<string | null>(null);

  const visiblePhotos = useMemo(
    () => filterGalleryPhotos(ENRICHED_GALLERY_PHOTOS, activeFilter),
    [activeFilter]
  );

  const activePhoto = useMemo(
    () =>
      lightboxPhotoId
        ? visiblePhotos.find((p) => p.id === lightboxPhotoId) ??
          ENRICHED_GALLERY_PHOTOS.find((p) => p.id === lightboxPhotoId) ??
          null
        : null,
    [lightboxPhotoId, visiblePhotos]
  );

  const activePhotoIndex = activePhoto
    ? visiblePhotos.findIndex((p) => p.id === activePhoto.id)
    : -1;

  useEffect(() => {
    if (!activePhoto) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxPhotoId(null);
      } else if (e.key === 'ArrowRight') {
        const next = resolveAdjacentGalleryPhoto(
          visiblePhotos,
          activePhoto.id,
          'next'
        );
        if (next) setLightboxPhotoId(next.id);
      } else if (e.key === 'ArrowLeft') {
        const prev = resolveAdjacentGalleryPhoto(
          visiblePhotos,
          activePhoto.id,
          'prev'
        );
        if (prev) setLightboxPhotoId(prev.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activePhoto, visiblePhotos]);

  const filterTabs: Array<{ value: GalleryFilterCategory; label: string }> = [
    { value: 'all', label: copy.tabs.all },
    { value: 'bush', label: copy.tabs.bush },
    { value: 'coast', label: copy.tabs.coast },
    { value: 'team', label: copy.tabs.team },
  ];

  const activeLoc = activePhoto ? destGalleryItems[activePhoto.id] : undefined;
  const activePhotoTitle = activePhoto
    ? activeLoc?.title ?? activePhoto.title
    : '';
  const activePhotoLocation = activePhoto
    ? activeLoc?.location ?? activePhoto.location
    : '';

  return (
    <section
      id="gallery"
      data-testid="gallery-section"
      className="scroll-mt-20 py-14 lg:py-20 bg-[#FAF8F5] border-t border-slate-200"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#8A6608] tracking-wide mb-2">
              {copy.eyebrow}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0A1931] text-balance">
              {copy.heading}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
            <div
              role="tablist"
              aria-label={copy.filterAria}
              className="flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-slate-200"
            >
              {filterTabs.map((tab) => {
                const isActive = activeFilter === tab.value;
                return (
                  <button
                    key={tab.value}
                    role="tab"
                    type="button"
                    data-testid={`gallery-filter-${tab.value}`}
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab.value)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A1931] ${
                      isActive
                        ? 'bg-[#0A1931] text-white'
                        : 'text-slate-600 hover:text-[#0A1931]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
          <span className="tabular-nums" data-testid="gallery-showing-count">
            {copy.showingCount(
              visiblePhotos.length,
              ENRICHED_GALLERY_PHOTOS.length
            )}
          </span>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#0A1931] hover:text-[#8A6608] underline underline-offset-4 transition-colors"
          >
            <span>
              {t.destinations.followInstagram} ({SOCIAL_HANDLE})
            </span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <div
          data-testid="gallery-grid"
          className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {visiblePhotos.map((photo) => {
            const locPhoto = destGalleryItems[photo.id];
            const photoTitle = locPhoto?.title ?? photo.title;
            const photoLocation = locPhoto?.location ?? photo.location;
            const categoryLabel = copy.tabs[photo.category];

            return (
              <figure
                key={photo.id}
                data-testid={`gallery-card-${photo.id}`}
                className="group bg-white border border-slate-200 rounded-xl overflow-hidden transition-colors hover:border-slate-300"
              >
                <button
                  type="button"
                  onClick={() => setLightboxPhotoId(photo.id)}
                  aria-label={`${copy.viewPhotoAria}: ${photoTitle}`}
                  className="relative block w-full aspect-[4/3] overflow-hidden bg-white text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0A1931]"
                >
                  <EditorialImage
                    src={photo.image}
                    alt={photo.alt}
                    titleFallback={photoTitle}
                    className={`w-full h-full transition-transform duration-300 group-hover:scale-[1.03] ${
                      photo.id === 'gal-founder'
                        ? 'object-contain'
                        : 'object-cover'
                    }`}
                  />
                  <span className="absolute bottom-3 right-3 w-8 h-8 rounded-lg bg-[#0A1931]/80 text-white inline-flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>
                <figcaption className="p-4 border-t border-slate-100">
                  <div className="flex items-center gap-x-2 text-[11px] text-slate-500 mb-1">
                    <span className="font-semibold text-[#8A6608]">
                      {categoryLabel}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{photoLocation}</span>
                  </div>
                  <div className="text-sm font-semibold text-[#0A1931]">
                    {photoTitle}
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      {/* Keyboard-Accessible Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#0A1931]/85 backdrop-blur-xs"
          onClick={() => setLightboxPhotoId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-lightbox-title"
            data-testid="gallery-lightbox"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-200 bg-white">
              <div className="min-w-0">
                <p className="text-xs text-[#8A6608] font-semibold">
                  {copy.tabs[activePhoto.category]} · {activePhotoLocation}
                  {activePhotoIndex >= 0
                    ? ` · ${activePhotoIndex + 1} / ${visiblePhotos.length}`
                    : ''}
                </p>
                <h3
                  id="gallery-lightbox-title"
                  className="font-display text-xl font-semibold text-[#0A1931] truncate"
                >
                  {activePhotoTitle}
                </h3>
              </div>
              <button
                type="button"
                data-testid="gallery-lightbox-close"
                onClick={() => setLightboxPhotoId(null)}
                aria-label={copy.closeAria}
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-[#0A1931] hover:bg-slate-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative bg-slate-950 flex items-center justify-center max-h-[65vh] min-h-[280px] overflow-hidden">
              <EditorialImage
                src={activePhoto.image}
                alt={activePhoto.alt}
                titleFallback={activePhotoTitle}
                className={`max-h-[65vh] w-full ${
                  activePhoto.id === 'gal-founder'
                    ? 'object-contain bg-white'
                    : 'object-contain'
                }`}
              />

              {visiblePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    data-testid="gallery-lightbox-prev"
                    aria-label={copy.prevAria}
                    onClick={() => {
                      const prev = resolveAdjacentGalleryPhoto(
                        visiblePhotos,
                        activePhoto.id,
                        'prev'
                      );
                      if (prev) setLightboxPhotoId(prev.id);
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#0A1931] hover:bg-white shadow-md inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    data-testid="gallery-lightbox-next"
                    aria-label={copy.nextAria}
                    onClick={() => {
                      const next = resolveAdjacentGalleryPhoto(
                        visiblePhotos,
                        activePhoto.id,
                        'next'
                      );
                      if (next) setLightboxPhotoId(next.id);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 text-[#0A1931] hover:bg-white shadow-md inline-flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-4 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-600">
                {activePhoto.alt}
              </p>
              <button
                type="button"
                data-testid="gallery-lightbox-book"
                onClick={() => {
                  const targetPkg = activePhoto.recommendedPackageId;
                  const label = activePhotoTitle;
                  setLightboxPhotoId(null);
                  onSelectPhotoPackage(targetPkg, label);
                }}
                className="px-4 py-2 inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-white bg-[#0A1931] hover:bg-[#13294B] rounded-lg transition-colors whitespace-nowrap cursor-pointer shrink-0"
              >
                <Compass className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>{copy.planFromPhotoBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
