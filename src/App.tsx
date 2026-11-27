import { useEffect, useMemo, useState } from 'react';
import { TOUR_PACKAGES, type TourPackage } from './data/tours';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import {
  CURRENCY_STORAGE_KEY,
  SAVED_PACKAGES_STORAGE_KEY,
  filterAndSortPackages,
  getSavedPackages,
  resolveCurrencyCode,
  resolveSavedPackageIds,
  type BookingFormData,
  type ConciergeContext,
  type CurrencyCode,
  type PackageFilterCriteria,
  type PageSectionId,
} from './utils/travelLogic';
import {
  APPLIED_REFERRAL_STORAGE_KEY,
  REFERRAL_CODE_STORAGE_KEY,
  appendBookingHistoryEntry,
  calculateBookingLoyaltyPoints,
  extractReferralCodeFromSearch,
  generateTravelerReferralCode,
  loadBookingHistory,
  normalizeReferralCode,
  resolveLoyaltyTier,
  saveBookingHistory,
  type BookingHistoryEntry,
} from './utils/loyalty';
import type { BrochureTarget } from './utils/packageBrochure';
import type { CircuitBudgetTier } from './utils/multiCountry';
import type {
  AgentCrmStage,
  AgentDispatchStatus,
  AgentWorkforceExecutionRecord,
} from './server/safariAgentTypes';
import {
  buildCrmLeadFromBookingRecord,
  removeWorkforceRecord,
  sanitizeWorkforceLog,
  updateDispatchRecordStatus,
  updateWorkforceRecordStage,
  upsertWorkforceRecords,
} from './utils/agenticWorkforce';
import type {
  ResidencyTier,
  SafariSeasonId,
} from './utils/safariPricing';
import {
  CANONICAL_SITE_URL,
  buildAbsoluteUrl,
  resolveSeoRoute,
} from './utils/sitemap';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PackagesSection } from './components/PackagesSection';
import { MultiCountryCircuitsSection } from './components/MultiCountryCircuitsSection';
import { SavedTripsSection } from './components/SavedTripsSection';
import { SavedTripsDrawer } from './components/SavedTripsDrawer';
import { LoyaltyTierDrawer } from './components/LoyaltyTierDrawer';
import { AvailabilityCalendarSection } from './components/AvailabilityCalendarSection';
import { DestinationsGallerySection } from './components/DestinationsGallerySection';
import { GallerySection } from './components/GallerySection';
import { BlogSection } from './components/BlogSection';
import { DestinationsMapsSection } from './components/DestinationsMapsSection';
import { CarbonFootprintSection } from './components/CarbonFootprintSection';
import { AboutFaqSection } from './components/AboutFaqSection';
import { LeadershipSection } from './components/LeadershipSection';
import { DevDiagnosticsModal } from './components/DevDiagnosticsModal';
import { TestimonialsSection } from './components/TestimonialsSection';
import { EssentialRequirementsSection } from './components/EssentialRequirementsSection';
import { SmartPackingAssistantSection } from './components/SmartPackingAssistantSection';
import { SafariAiAgentSection } from './components/SafariAiAgentSection';
import { BookingSection } from './components/BookingSection';
import { PackageCheckoutModal } from './components/PackageCheckoutModal';
import { BrochurePreviewModal } from './components/BrochurePreviewModal';
import { WhatsAppConciergeWidget } from './components/WhatsAppConciergeWidget';
import { LegalPolicyModal, type LegalPolicyTab } from './components/LegalPolicyModal';
import { Footer } from './components/Footer';
import { SafariMapsProvider } from './components/SafariMapsProvider';

const DEFAULT_CRITERIA: PackageFilterCriteria = {
  category: 'All',
  maxDays: null,
  query: '',
  sortBy: 'recommended',
};

const OBSERVED_SECTIONS: PageSectionId[] = [
  'home',
  'packages',
  'saved-trips',
  'calendar',
  'destinations',
  'maps',
  'carbon',
  'gallery',
  'blog',
  'about',
  'leadership',
  'reviews',
  'faq',
  'requirements',
  'packing',
  'ai-agent',
  'book',
];

function getInitialSavedPackageIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_PACKAGES_STORAGE_KEY);
    if (!raw) return [];
    return resolveSavedPackageIds(JSON.parse(raw), TOUR_PACKAGES);
  } catch {
    return [];
  }
}

function getInitialCurrency(): CurrencyCode {
  if (typeof window === 'undefined') return 'USD';
  try {
    const urlCurrency = new URLSearchParams(window.location.search).get('currency');
    if (urlCurrency) {
      return resolveCurrencyCode(urlCurrency);
    }
    const stored = window.localStorage.getItem(CURRENCY_STORAGE_KEY);
    if (stored) {
      return resolveCurrencyCode(stored);
    }
  } catch {
    // Ignore storage access errors
  }
  return 'USD';
}

function getInitialMyReferralCode(): string {
  if (typeof window === 'undefined') {
    return generateTravelerReferralCode('CRADLE', 404);
  }
  try {
    const stored = normalizeReferralCode(
      window.localStorage.getItem(REFERRAL_CODE_STORAGE_KEY)
    );
    if (stored) return stored;
    const generated = generateTravelerReferralCode('CRADLE', 404);
    window.localStorage.setItem(REFERRAL_CODE_STORAGE_KEY, generated);
    return generated;
  } catch {
    return generateTravelerReferralCode('CRADLE', 404);
  }
}

function getInitialAppliedReferralCode(): string {
  if (typeof window === 'undefined') return '';
  try {
    const fromUrl = extractReferralCodeFromSearch(window.location.search);
    if (fromUrl) {
      window.localStorage.setItem(APPLIED_REFERRAL_STORAGE_KEY, fromUrl);
      return fromUrl;
    }
    return normalizeReferralCode(
      window.localStorage.getItem(APPLIED_REFERRAL_STORAGE_KEY)
    );
  } catch {
    return '';
  }
}

function AppContent() {
  const { language, setLanguage, t } = useI18n();
  const [currency, setCurrency] = useState<CurrencyCode>(() => getInitialCurrency());

  const handleChangeCurrency = (nextCurrency: CurrencyCode) => {
    const resolved = resolveCurrencyCode(nextCurrency);
    setCurrency(resolved);
    try {
      window.localStorage.setItem(CURRENCY_STORAGE_KEY, resolved);
    } catch {
      // Ignore storage access errors
    }
  };
  const [promoCode, setPromoCode] = useState<string>('');
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState<boolean>(false);

  const [criteria, setCriteria] = useState<PackageFilterCriteria>(DEFAULT_CRITERIA);
  const [savedPackageIds, setSavedPackageIds] = useState<string[]>(() =>
    getInitialSavedPackageIds()
  );
  const [savedDrawerOpen, setSavedDrawerOpen] = useState<boolean>(false);
  const [bookingHistory, setBookingHistory] = useState<BookingHistoryEntry[]>(() =>
    loadBookingHistory()
  );
  const [myReferralCode, setMyReferralCode] = useState<string>(() =>
    getInitialMyReferralCode()
  );
  const [appliedReferralCode, setAppliedReferralCode] = useState<string>(() =>
    getInitialAppliedReferralCode()
  );
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [loyaltyDrawerOpen, setLoyaltyDrawerOpen] = useState<boolean>(false);
  const [executionLog, setExecutionLog] = useState<AgentWorkforceExecutionRecord[]>(
    []
  );
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [legalPolicyTab, setLegalPolicyTab] = useState<LegalPolicyTab | null>(null);
  const [residencyTier, setResidencyTier] = useState<ResidencyTier>('non-resident');
  const [childrenCount, setChildrenCount] = useState<number>(0);
  const [seasonOverride, setSeasonOverride] = useState<SafariSeasonId | 'auto'>('auto');
  const [flightPickupHint, setFlightPickupHint] = useState<{
    location: string;
    flightRef: string;
  } | null>(null);
  const [activePackage, setActivePackage] = useState<TourPackage | null>(null);
  const [modalInitialTravelers, setModalInitialTravelers] = useState<number>(2);
  const [brochureState, setBrochureState] = useState<{
    target: BrochureTarget;
    travelers: number;
    roomPreference: 'shared' | 'private';
    budgetTier: CircuitBudgetTier;
  } | null>(null);
  const [initialSeoRoute] = useState(() =>
    typeof window === 'undefined'
      ? resolveSeoRoute('/')
      : resolveSeoRoute(window.location.pathname)
  );
  const [activeSection, setActiveSection] = useState<PageSectionId>(
    initialSeoRoute.sectionId
  );
  const [hasChosenBookingPackage, setHasChosenBookingPackage] =
    useState<boolean>(() => Boolean(initialSeoRoute.packageId));
  const [conciergeOpen, setConciergeOpen] = useState<boolean>(false);
  const [diagnosticsOpen, setDiagnosticsOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return new URLSearchParams(window.location.search).get('diagnostics') === '1';
    } catch {
      return false;
    }
  });
  const [conciergePreset, setConciergePreset] = useState<{
    id: number;
    text: string;
  } | null>(null);
  const [formData, setFormData] = useState<BookingFormData>({
    fullName: '',
    phone: '',
    email: '',
    packageId: initialSeoRoute.packageId ?? TOUR_PACKAGES[0].id,
    travelDate: '2026-12-20',
    travelers: 2,
    roomPreference: 'shared',
    message: '',
  });

  const filteredPackages = useMemo(
    () => filterAndSortPackages(TOUR_PACKAGES, criteria),
    [criteria]
  );

  // Sync document metadata & scroll to deep-linked destination/package route on initial load
  useEffect(() => {
    document.title = initialSeoRoute.title;
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta) {
      descMeta.setAttribute('content', initialSeoRoute.description);
    }
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    if (canonicalLink) {
      canonicalLink.setAttribute(
        'href',
        buildAbsoluteUrl(CANONICAL_SITE_URL, initialSeoRoute.canonicalPath)
      );
    }

    if (initialSeoRoute.canonicalPath !== '/') {
      const targetId =
        initialSeoRoute.targetElementId ?? initialSeoRoute.sectionId;
      const targetEl =
        document.getElementById(targetId) ??
        document.querySelector(`[data-testid="${targetId}"]`) ??
        document.getElementById(initialSeoRoute.sectionId);
      if (targetEl instanceof HTMLElement) {
        requestAnimationFrame(() => {
          targetEl.scrollIntoView({ behavior: 'auto', block: 'start' });
        });
      }
    }
  }, [initialSeoRoute]);

  // Listen for Demo Key Google Maps quota exceeded notifications (Tier 1 & 2)
  useEffect(() => {
    const handleQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  // Hydrate CRM & Dispatch Logger from durable server store once authenticated
  useEffect(() => {
    if (!adminToken) return;
    let active = true;
    fetch('/api/agent/desk-logs', {
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then((res) => {
        if (res.status === 401 && active) {
          setAdminToken(null);
          setExecutionLog([]);
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((payload: { records?: unknown } | null) => {
        if (!active || !payload || !Array.isArray(payload.records)) return;
        const serverRecords = sanitizeWorkforceLog(payload.records);
        setExecutionLog((prev) => upsertWorkforceRecords(prev, serverRecords));
      })
      .catch(() => {
        // Offline / network error ignored
      });
    return () => {
      active = false;
    };
  }, [adminToken]);

  useEffect(() => {
    const elements = OBSERVED_SECTIONS.map((id) =>
      document.getElementById(id)
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visibleEntries.length > 0) {
          const matchedId = visibleEntries[0].target.id as PageSectionId;
          if (OBSERVED_SECTIONS.includes(matchedId)) {
            setActiveSection(matchedId);
          }
        }
      },
      {
        rootMargin: '-22% 0px -55% 0px',
        threshold: [0, 0.15, 0.4, 0.7],
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      if (OBSERVED_SECTIONS.includes(sectionId as PageSectionId)) {
        setActiveSection(sectionId as PageSectionId);
      }
    }
  };

  const persistSavedIds = (nextIds: string[]) => {
    try {
      window.localStorage.setItem(SAVED_PACKAGES_STORAGE_KEY, JSON.stringify(nextIds));
    } catch {
      // Ignore storage access errors
    }
  };

  const handleToggleSavePackage = (pkgId: string) => {
    setSavedPackageIds((prev) => {
      const next = prev.includes(pkgId)
        ? prev.filter((id) => id !== pkgId)
        : [...prev, pkgId];
      persistSavedIds(next);
      return next;
    });
  };

  const handleRemoveSavedPackage = (pkgId: string) => {
    setSavedPackageIds((prev) => {
      const next = prev.filter((id) => id !== pkgId);
      persistSavedIds(next);
      return next;
    });
  };

  const handleClearSavedPackages = () => {
    setSavedPackageIds([]);
    persistSavedIds([]);
  };

  const handleToggleAddOn = (addOnId: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(addOnId)
        ? prev.filter((id) => id !== addOnId)
        : [...prev, addOnId]
    );
  };

  const handleClearAddOns = () => {
    setSelectedAddOnIds([]);
  };

  const savedPackages = useMemo(
    () => getSavedPackages(TOUR_PACKAGES, savedPackageIds),
    [savedPackageIds]
  );

  const loyaltyStatus = useMemo(
    () => resolveLoyaltyTier(bookingHistory.length),
    [bookingHistory.length]
  );

  const handleRegenerateReferralCode = () => {
    const randomSeed = Math.floor(100 + Math.random() * 899);
    const nextCode = generateTravelerReferralCode(
      formData.fullName || 'CRADLE',
      randomSeed
    );
    setMyReferralCode(nextCode);
    try {
      window.localStorage.setItem(REFERRAL_CODE_STORAGE_KEY, nextCode);
    } catch {
      // Ignore storage access errors
    }
  };

  const handleChangeAppliedReferralCode = (rawCode: string) => {
    const cleaned = rawCode
      .toUpperCase()
      .replace(/[^A-Z0-9-]/g, '')
      .slice(0, 24);
    setAppliedReferralCode(cleaned);
    try {
      const normalized = normalizeReferralCode(cleaned);
      if (normalized) {
        window.localStorage.setItem(APPLIED_REFERRAL_STORAGE_KEY, normalized);
      } else {
        window.localStorage.removeItem(APPLIED_REFERRAL_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors
    }
  };

  const handleAdminLogout = () => {
    const token = adminToken;
    setAdminToken(null);
    setExecutionLog([]);
    if (token) {
      void fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {
        // Ignore network error on logout
      });
    }
  };

  const handleAddDeskExecutions = (items: AgentWorkforceExecutionRecord[]) => {
    if (items.length === 0) return;
    if (!adminToken) return;
    setExecutionLog((prev) => upsertWorkforceRecords(prev, items));
    void fetch('/api/agent/desk-logs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ records: items }),
    })
      .then((res) => {
        if (res.status === 401) {
          setAdminToken(null);
          setExecutionLog([]);
        }
      })
      .catch(() => {
        // Ignore network sync failure when offline
      });
  };

  const handleUpdateDeskStage = (recordId: string, stage: AgentCrmStage) => {
    if (!adminToken) return;
    setExecutionLog((prev) => updateWorkforceRecordStage(prev, recordId, stage));
    void fetch(`/api/agent/desk-logs/${encodeURIComponent(recordId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ stage }),
    })
      .then((res) => {
        if (res.status === 401) {
          setAdminToken(null);
          setExecutionLog([]);
        }
      })
      .catch(() => {
        // Ignore network sync failure
      });
  };

  const handleUpdateDispatchStatus = (
    recordId: string,
    dispatchStatus: AgentDispatchStatus
  ) => {
    if (!adminToken) return;
    setExecutionLog((prev) =>
      updateDispatchRecordStatus(prev, recordId, dispatchStatus)
    );
    void fetch(`/api/agent/desk-logs/${encodeURIComponent(recordId)}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ dispatchStatus }),
    })
      .then((res) => {
        if (res.status === 401) {
          setAdminToken(null);
          setExecutionLog([]);
        }
      })
      .catch(() => {
        // Ignore network sync failure
      });
  };

  const handleDeleteDeskExecution = (recordId: string) => {
    if (!adminToken) return;
    setExecutionLog((prev) => removeWorkforceRecord(prev, recordId));
    void fetch(`/api/agent/desk-logs/${encodeURIComponent(recordId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then((res) => {
        if (res.status === 401) {
          setAdminToken(null);
          setExecutionLog([]);
        }
      })
      .catch(() => {
        // Ignore network sync failure
      });
  };

  const handleClearDeskExecutions = () => {
    if (!adminToken) return;
    setExecutionLog([]);
    void fetch('/api/agent/desk-logs', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    })
      .then((res) => {
        if (res.status === 401) {
          setAdminToken(null);
        }
      })
      .catch(() => {
        // Ignore network sync failure
      });
  };

  const handleRecordBooking = (entry: BookingHistoryEntry) => {
    const cleanReferredBy = normalizeReferralCode(
      entry.referredByCode ?? appliedReferralCode
    );
    const enriched: BookingHistoryEntry = {
      ...entry,
      referralCode: myReferralCode,
      ...(cleanReferredBy ? { referredByCode: cleanReferredBy } : {}),
      loyaltyPoints: calculateBookingLoyaltyPoints({
        totalUsd: entry.totalUsd,
        referredByCode: cleanReferredBy,
      }),
    };
    setBookingHistory((prev) => {
      const next = appendBookingHistoryEntry(prev, enriched);
      saveBookingHistory(next);
      return next;
    });

    const crmAutoEntry = buildCrmLeadFromBookingRecord({
      referenceId: entry.referenceId,
      packageId: entry.packageId,
      packageTitle: entry.packageTitle,
      travelDate: entry.travelDate,
      travelers: entry.travelers,
      totalUsd: entry.totalUsd,
      guestName:
        entry.source === 'booking_form' ? formData.fullName : undefined,
      contact: entry.source === 'booking_form' ? formData.phone : undefined,
      email: entry.source === 'booking_form' ? formData.email : undefined,
      roomPreference: formData.roomPreference,
      source: entry.source,
      currency,
      notes:
        entry.source === 'booking_form' && formData.message.trim()
          ? formData.message.trim()
          : undefined,
    });

    if (adminToken) {
      handleAddDeskExecutions([crmAutoEntry]);
    } else {
      void fetch('/api/bookings/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ record: crmAutoEntry }),
      }).catch(() => {
        // Ignore network failure in static offline previews
      });
    }
  };

  const handleClearBookingHistory = () => {
    setBookingHistory([]);
    saveBookingHistory([]);
  };

  const conciergeContext = useMemo<ConciergeContext>(() => {
    const savedPackageTitles = savedPackageIds
      .map((id) => t.packages.items[id]?.title ?? TOUR_PACKAGES.find((pkg) => pkg.id === id)?.title)
      .filter((title): title is string => Boolean(title));

    const explicitPackage =
      activePackage ??
      (hasChosenBookingPackage || activeSection === 'book'
        ? TOUR_PACKAGES.find((pkg) => pkg.id === formData.packageId)
        : undefined);

    const localizedSelectedTitle = explicitPackage
      ? (t.packages.items[explicitPackage.id]?.title ?? explicitPackage.title)
      : undefined;

    return {
      section: activeSection,
      selectedPackageTitle: localizedSelectedTitle,
      selectedPackagePriceUsd: explicitPackage?.priceUsd,
      savedPackageTitles,
      activeFilterCategory: criteria.category,
      travelers: formData.travelers,
      travelDate: formData.travelDate,
      currency,
      language,
    };
  }, [
    activePackage,
    activeSection,
    criteria.category,
    currency,
    formData.packageId,
    formData.travelDate,
    formData.travelers,
    hasChosenBookingPackage,
    language,
    savedPackageIds,
    t.packages.items,
  ]);

  return (
    <SafariMapsProvider language={language}>
      <div className="min-h-screen flex flex-col bg-slate-50 text-[#0A1931]">
        {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar
        currency={currency}
        language={language}
        savedCount={savedPackages.length}
        loyaltyStatus={loyaltyStatus}
        onChangeCurrency={handleChangeCurrency}
        onChangeLanguage={setLanguage}
        onOpenSavedTrips={() => setSavedDrawerOpen(true)}
        onOpenLoyaltyDrawer={() => setLoyaltyDrawerOpen(true)}
        onBookSafariClick={() => scrollToSection('book')}
      />

      <main className="flex-1">
        <HeroSection
          criteria={criteria}
          onUpdateCriteria={(patch) =>
            setCriteria((prev) => ({ ...prev, ...patch }))
          }
          onSearchSubmit={() => scrollToSection('packages')}
        />

        <PackagesSection
          packages={filteredPackages}
          totalCount={TOUR_PACKAGES.length}
          currency={currency}
          travelers={formData.travelers}
          criteria={criteria}
          savedPackageIds={savedPackageIds}
          selectedAddOnIds={selectedAddOnIds}
          onUpdateCriteria={(patch) =>
            setCriteria((prev) => ({ ...prev, ...patch }))
          }
          onResetFilters={() => setCriteria(DEFAULT_CRITERIA)}
          onSelectPackage={(pkg) => {
            setModalInitialTravelers(2);
            setActivePackage(pkg);
          }}
          onOpenBrochure={(target) =>
            setBrochureState({
              target,
              travelers: Math.max(1, formData.travelers),
              roomPreference: formData.roomPreference,
              budgetTier: 'mid-range',
            })
          }
          onToggleSavePackage={handleToggleSavePackage}
          onToggleAddOn={handleToggleAddOn}
          onClearAddOns={handleClearAddOns}
          onApplyAddOnsToBooking={() => scrollToSection('book')}
        />

        <MultiCountryCircuitsSection
          currency={currency}
          travelers={formData.travelers}
          travelDate={formData.travelDate}
          onPlanMultiCountryRoute={({ packageId, bookingNote }) => {
            setHasChosenBookingPackage(true);
            setFormData((prev) => ({
              ...prev,
              packageId,
              message: bookingNote,
            }));
            scrollToSection('book');
          }}
          onOpenBrochure={({ target, budgetTier }) =>
            setBrochureState({
              target,
              travelers: Math.max(1, formData.travelers),
              roomPreference: formData.roomPreference,
              budgetTier,
            })
          }
        />

        <SavedTripsSection
          savedPackages={savedPackages}
          currency={currency}
          travelers={formData.travelers}
          travelDate={formData.travelDate}
          onRemovePackage={handleRemoveSavedPackage}
          onClearAll={handleClearSavedPackages}
          onSelectForCheckout={(pkg) => {
            setModalInitialTravelers(Math.max(1, formData.travelers));
            setActivePackage(pkg);
          }}
          onSelectForBooking={(pkgId) => {
            setHasChosenBookingPackage(true);
            setFormData((prev) => ({ ...prev, packageId: pkgId }));
            scrollToSection('book');
          }}
        />

        <AvailabilityCalendarSection
          selectedDate={formData.travelDate}
          onSelectDate={(dateStr) =>
            setFormData((prev) => ({ ...prev, travelDate: dateStr }))
          }
          onReserveSelectedDate={() => scrollToSection('book')}
        />

        <DestinationsGallerySection
          currency={currency}
          travelDate={formData.travelDate}
          initialDestinationId={initialSeoRoute.destinationId}
          onSelectDestinationPackage={(
            packageId,
            destinationName,
            customBookingNote
          ) => {
            setHasChosenBookingPackage(true);
            setFormData((prev) => ({
              ...prev,
              packageId,
              message: customBookingNote
                ? customBookingNote
                : prev.message
                  ? prev.message
                  : `${t.booking.inquireInterestPrefix} ${destinationName}.`,
            }));
            scrollToSection('book');
          }}
        />

        <GallerySection
          onSelectPhotoPackage={(packageId, photoTitle) => {
            setHasChosenBookingPackage(true);
            setFormData((prev) => ({
              ...prev,
              packageId,
              message: prev.message
                ? prev.message
                : `${t.booking.inquireInterestPrefix} ${photoTitle}.`,
            }));
            scrollToSection('book');
          }}
        />

        <BlogSection
          onSelectPackageFromBlog={(packageId, articleTitle) => {
            setHasChosenBookingPackage(true);
            setFormData((prev) => ({
              ...prev,
              packageId,
              message: prev.message
                ? prev.message
                : `${t.booking.inquireInterestPrefix} ${articleTitle}.`,
            }));
            scrollToSection('book');
          }}
          onOpenBrochureFromBlog={(target) =>
            setBrochureState({
              target,
              travelers: Math.max(1, formData.travelers),
              roomPreference: formData.roomPreference,
              budgetTier: 'mid-range',
            })
          }
        />

        <DestinationsMapsSection
          travelDate={formData.travelDate}
          onSelectDestinationPackage={(packageId, destinationName) => {
            setHasChosenBookingPackage(true);
            setFormData((prev) => ({
              ...prev,
              packageId,
              message: prev.message
                ? prev.message
                : `${t.booking.inquireInterestPrefix} ${destinationName}.`,
            }));
            scrollToSection('book');
          }}
          onApplyFlightPickup={(pickupSummary, recommendedPackageId) => {
            setHasChosenBookingPackage(true);
            const flightMatch = /\b([A-Z]{2}\s?\d{2,4})\b/.exec(pickupSummary);
            setFlightPickupHint({
              location: pickupSummary.split('·')[0]?.trim() || pickupSummary,
              flightRef: flightMatch?.[1] ?? '',
            });
            setFormData((prev) => ({
              ...prev,
              packageId: recommendedPackageId || prev.packageId,
              message: prev.message
                ? `${prev.message}\n${pickupSummary}`
                : pickupSummary,
            }));
            scrollToSection('book');
          }}
        />

        <CarbonFootprintSection
          currency={currency}
          selectedPackageId={formData.packageId}
          travelers={formData.travelers}
          onChangeTravelers={(nextTravelers) =>
            setFormData((prev) => ({ ...prev, travelers: nextTravelers }))
          }
          onBookEcoPlan={(packageId, ecoNote) => {
            setHasChosenBookingPackage(true);
            setFormData((prev) => ({
              ...prev,
              packageId,
              message: prev.message ? `${prev.message}\n${ecoNote}` : ecoNote,
            }));
            scrollToSection('book');
          }}
        />

        <AboutFaqSection />

        <LeadershipSection />

        <TestimonialsSection
          onBookFromTestimonial={(packageId, packageTitle) => {
            setHasChosenBookingPackage(true);
            setFormData((prev) => ({
              ...prev,
              packageId,
              message: prev.message
                ? prev.message
                : `${t.booking.inquireInterestPrefix} ${packageTitle}.`,
            }));
            scrollToSection('book');
          }}
        />

        <EssentialRequirementsSection
          travelers={formData.travelers}
          travelDate={formData.travelDate}
          onAskBenRequirements={(prefilledMessage) => {
            setActiveSection('requirements');
            setConciergePreset({ id: Date.now(), text: prefilledMessage });
            setConciergeOpen(true);
          }}
          onProceedToBooking={() => scrollToSection('book')}
        />

        <SmartPackingAssistantSection
          savedPackageIds={savedPackageIds}
          travelDate={formData.travelDate}
          travelers={formData.travelers}
          onToggleSavePackage={handleToggleSavePackage}
          onAskBenPacking={(prefilledMessage) => {
            setActiveSection('packing');
            setConciergePreset({ id: Date.now(), text: prefilledMessage });
            setConciergeOpen(true);
          }}
          onProceedToBooking={() => scrollToSection('book')}
        />

        <SafariAiAgentSection
          currency={currency}
          travelers={formData.travelers}
          travelDate={formData.travelDate}
          promoCode={promoCode}
          savedPackageIds={savedPackageIds}
          selectedAddOnIds={selectedAddOnIds}
          executionLog={executionLog}
          bookingHistory={bookingHistory}
          flightPickupHint={flightPickupHint}
          adminToken={adminToken}
          onAdminAuthenticated={setAdminToken}
          onAdminLogout={handleAdminLogout}
          onAddExecutions={handleAddDeskExecutions}
          onUpdateStage={handleUpdateDeskStage}
          onUpdateDispatchStatus={handleUpdateDispatchStatus}
          onDeleteExecution={handleDeleteDeskExecution}
          onClearExecutions={handleClearDeskExecutions}
          onPrefillBooking={({
            packageId,
            travelers,
            roomPreference,
            travelDate,
          }) => {
            setHasChosenBookingPackage(true);
            setFormData((prev) => ({
              ...prev,
              packageId,
              ...(typeof travelers === 'number' ? { travelers } : {}),
              ...(roomPreference ? { roomPreference } : {}),
              ...(travelDate ? { travelDate } : {}),
            }));
            scrollToSection('book');
          }}
          onOpenBrochure={({
            target,
            travelers,
            roomPreference,
            budgetTier,
          }) =>
            setBrochureState({
              target,
              travelers,
              roomPreference,
              budgetTier,
            })
          }
          onOpenCheckout={(packageId, travelers) => {
            const matchedPkg = TOUR_PACKAGES.find((p) => p.id === packageId);
            if (matchedPkg) {
              setModalInitialTravelers(travelers);
              setActivePackage(matchedPkg);
            }
          }}
          onSavePackage={(packageId) => {
            if (!savedPackageIds.includes(packageId)) {
              handleToggleSavePackage(packageId);
            }
          }}
        />

        <BookingSection
          packages={TOUR_PACKAGES}
          savedPackageIds={savedPackageIds}
          selectedAddOnIds={selectedAddOnIds}
          currency={currency}
          promoCode={promoCode}
          referralCode={appliedReferralCode}
          onReferralCodeChange={handleChangeAppliedReferralCode}
          onApplyPromoCode={setPromoCode}
          formData={formData}
          residencyTier={residencyTier}
          childrenCount={childrenCount}
          seasonOverride={seasonOverride}
          onChangeResidencyTier={setResidencyTier}
          onChangeChildrenCount={setChildrenCount}
          onChangeSeasonOverride={setSeasonOverride}
          onUpdateForm={(patch) => {
            if (patch.packageId) {
              setHasChosenBookingPackage(true);
            }
            setFormData((prev) => ({ ...prev, ...patch }));
          }}
          onOpenPayModal={(pkg, travelers) => {
            setModalInitialTravelers(travelers);
            setActivePackage(pkg);
          }}
          onOpenBrochure={({ target, travelers, roomPreference }) =>
            setBrochureState({
              target,
              travelers,
              roomPreference,
              budgetTier: 'mid-range',
            })
          }
          onOpenPolicy={setLegalPolicyTab}
          onRecordBooking={handleRecordBooking}
          onClearAddOns={handleClearAddOns}
        />
      </main>

      <Footer
        onOpenDiagnostics={() => setDiagnosticsOpen(true)}
        onOpenPolicy={setLegalPolicyTab}
      />

      <DevDiagnosticsModal
        isOpen={diagnosticsOpen}
        adminToken={adminToken}
        onAdminAuthenticated={setAdminToken}
        onAdminLogout={handleAdminLogout}
        onClose={() => setDiagnosticsOpen(false)}
      />

      <PackageCheckoutModal
        pkg={activePackage}
        currency={currency}
        promoCode={promoCode}
        referralCode={appliedReferralCode}
        onReferralCodeChange={handleChangeAppliedReferralCode}
        initialTravelers={modalInitialTravelers}
        initialChildren={childrenCount}
        initialResidencyTier={residencyTier}
        initialSeasonOverride={seasonOverride}
        travelDate={formData.travelDate}
        onClose={() => setActivePackage(null)}
        onPrefillBookingForm={({ packageId, travelers, roomPreference }) => {
          setHasChosenBookingPackage(true);
          setFormData((prev) => ({
            ...prev,
            packageId,
            travelers,
            roomPreference,
          }));
          setActivePackage(null);
          scrollToSection('book');
        }}
        onOpenBrochure={({ target, travelers, roomPreference }) =>
          setBrochureState({
            target,
            travelers,
            roomPreference,
            budgetTier: 'mid-range',
          })
        }
        onOpenPolicy={setLegalPolicyTab}
        onRecordBooking={handleRecordBooking}
      />

      <LegalPolicyModal
        activeTab={legalPolicyTab}
        onSelectTab={setLegalPolicyTab}
        onClose={() => setLegalPolicyTab(null)}
      />

      <BrochurePreviewModal
        target={brochureState?.target ?? null}
        currency={currency}
        promoCode={promoCode}
        selectedAddOnIds={selectedAddOnIds}
        initialTravelers={brochureState?.travelers ?? formData.travelers}
        initialRoomPreference={
          brochureState?.roomPreference ?? formData.roomPreference
        }
        initialBudgetTier={brochureState?.budgetTier ?? 'mid-range'}
        onClose={() => setBrochureState(null)}
        onProceedToBooking={({
          packageId,
          travelers,
          roomPreference,
          bookingNote,
        }) => {
          setHasChosenBookingPackage(true);
          setFormData((prev) => ({
            ...prev,
            packageId,
            travelers,
            roomPreference,
            message: bookingNote ?? prev.message,
          }));
          setBrochureState(null);
          scrollToSection('book');
        }}
      />

      <LoyaltyTierDrawer
        isOpen={loyaltyDrawerOpen}
        loyaltyStatus={loyaltyStatus}
        bookingHistory={bookingHistory}
        currency={currency}
        myReferralCode={myReferralCode}
        onRegenerateReferralCode={handleRegenerateReferralCode}
        onClose={() => setLoyaltyDrawerOpen(false)}
        onBookSafariClick={() => {
          setLoyaltyDrawerOpen(false);
          scrollToSection('book');
        }}
        onClearHistory={handleClearBookingHistory}
      />

      <SavedTripsDrawer
        isOpen={savedDrawerOpen}
        savedPackages={savedPackages}
        currency={currency}
        travelers={formData.travelers}
        travelDate={formData.travelDate}
        onClose={() => setSavedDrawerOpen(false)}
        onRemovePackage={handleRemoveSavedPackage}
        onClearAll={handleClearSavedPackages}
        onSelectForCheckout={(pkg) => {
          setSavedDrawerOpen(false);
          setModalInitialTravelers(Math.max(1, formData.travelers));
          setActivePackage(pkg);
        }}
        onSelectForBooking={(pkgId) => {
          setSavedDrawerOpen(false);
          setHasChosenBookingPackage(true);
          setFormData((prev) => ({ ...prev, packageId: pkgId }));
          scrollToSection('book');
        }}
        onBrowsePackages={() => {
          setSavedDrawerOpen(false);
          scrollToSection('packages');
        }}
        onJumpToSection={() => {
          setSavedDrawerOpen(false);
          scrollToSection('saved-trips');
        }}
      />

      <WhatsAppConciergeWidget
        context={conciergeContext}
        isOpen={conciergeOpen}
        onToggle={() => setConciergeOpen((prev) => !prev)}
        onClose={() => setConciergeOpen(false)}
        presetMessage={conciergePreset}
      />
      </div>
    </SafariMapsProvider>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppContent />
    </I18nProvider>
  );
}
