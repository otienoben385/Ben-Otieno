import type { RequirementCategory, RequirementScope } from '../data/tours';
import type { LanguageCode, PageSectionId } from '../utils/travelLogic';
import type {
  PrimaryClimateRegionId,
  SeasonProfileCode,
  WeatherConditionCode,
} from '../utils/weather';
import type { LoyaltyTierId } from '../utils/loyalty';
import type { CircuitBudgetTier, MultiCountryCircuit, TimelineTransitMode } from '../utils/multiCountry';
import type { LegTravelMode, RouteCircuitId } from '../utils/destinationRoutes';
import type { AddOnRegion } from '../utils/optionalAddOns';
import type { PackingCategoryId } from '../utils/packingAssistant';
import type { EcoOffsetOption } from '../utils/carbonFootprint';
import type { AgentWorkforceRole } from '../server/safariAgentTypes';

export interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  shortLabel: string;
  htmlLang: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', shortLabel: 'EN', htmlLang: 'en' },
  { code: 'sw', nativeLabel: 'Kiswahili', shortLabel: 'SW', htmlLang: 'sw' },
  { code: 'fr', nativeLabel: 'Français', shortLabel: 'FR', htmlLang: 'fr' },
  { code: 'de', nativeLabel: 'Deutsch', shortLabel: 'DE', htmlLang: 'de' },
];

export const LANGUAGE_STORAGE_KEY = 'cradle_trails_lang';

export function resolveLanguageCode(raw?: string | null): LanguageCode {
  if (!raw) return 'en';
  const normalized = raw.trim().toLowerCase().split(/[-_]/)[0];
  if (normalized === 'sw' || normalized === 'fr' || normalized === 'de' || normalized === 'en') {
    return normalized;
  }
  return 'en';
}

export interface PackageTranslation {
  title: string;
  categoryLabel: string;
  regionLabel: string;
  durationLabel: string;
  pricePrefix: string;
  dateWindowLabel?: string;
  summary: string;
  included: string[];
  itinerary: Array<{
    title: string;
    location: string;
    details: string;
  }>;
}

export interface DestinationTranslation {
  name: string;
  categoryLabel: string;
  highlight: string;
  description: string;
}

export interface MapLocationTranslation {
  name: string;
  country: string;
  tagline: string;
  travelTimeNote: string;
}

export interface TranslationDictionary {
  nav: {
    seasonalDealsPrefix: string;
    christmas: string;
    newYear: string;
    serengeti: string;
    currencyLabel: string;
    rateLabel: string;
    languageLabel: string;
    packages: string;
    savedTrips: string;
    calendar: string;
    maps: string;
    gallery: string;
    blog: string;
    aiAgent: string;
    carbon: string;
    reviews: string;
    packing: string;
    about: string;
    bookAndPay: string;
    openMenuAria: string;
    closeMenuAria: string;
    converter: {
      toggleLabel: string;
      toggleAria: string;
      title: string;
      amountLabel: string;
      sourceLabel: string;
      applyCurrencyBtn: string;
      activeLabel: string;
      rateNote: string;
    };
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    subtitle: string;
    ctaBook: string;
    ctaExplore: string;
    paymentsNote: string;
    finderAriaLabel: string;
    experienceTypeLabel: string;
    allExperiences: string;
    bushSafari: string;
    coastBeach: string;
    comboSeasonal: string;
    tripLengthLabel: string;
    anyLength: string;
    shortEscape: string;
    midLength: string;
    fullCircuit: string;
    searchLabel: string;
    searchPlaceholder: string;
    findSafaris: string;
    trustCredentials: [string, string, string, string];
  };
  packages: {
    eyebrow: string;
    heading: string;
    showingCount: (visible: number, total: number, saved: number) => string;
    tabs: {
      all: string;
      bush: string;
      coast: string;
      combo: string;
    };
    sortAriaLabel: string;
    sortRecommended: string;
    sortPriceAsc: string;
    sortDurationAsc: string;
    reset: string;
    emptyTitle: string;
    emptyDescription: string;
    resetAll: string;
    bestSeller: string;
    featured: string;
    perGuest: string;
    depositPrefix: string;
    bookAndPay: string;
    save: string;
    saved: string;
    items: Record<string, PackageTranslation>;
    addOns: {
      eyebrow: string;
      heading: string;
      subtitle: string;
      nonResidentNote: string;
      filterAria: string;
      tabs: Record<AddOnRegion | 'all', string>;
      activityCol: string;
      locationCol: string;
      priceCol: string;
      notesCol: string;
      perGuestSuffix: string;
      addBtn: string;
      addedBtn: string;
      selectedSummaryTitle: (count: number) => string;
      selectedRangeLabel: (rangeFormatted: string) => string;
      bookWithAddOnsBtn: string;
      clearAddOnsBtn: string;
      items: Record<
        string,
        {
          activity: string;
          location: string;
          notes: string;
        }
      >;
    };
  };
  calendar: {
    eyebrow: string;
    heading: string;
    description: string;
    available: string;
    booked: string;
    selected: string;
    selectedDeparture: string;
    syncedNote: string;
    chooseOpenDate: string;
    reserveDateBtn: string;
    monthLabels: {
      '2026-12': string;
      '2027-01': string;
    };
    weekdays: [string, string, string, string, string, string, string];
    fullyBookedAria: string;
    selectDateAria: string;
  };
  destinations: {
    eyebrow: string;
    heading: string;
    tabs: {
      all: string;
      bush: string;
      coast: string;
    };
    fromLabel: string;
    inquirePrefix: string;
    selectClimateAria: string;
    climateHint: string;
    items: Record<string, DestinationTranslation>;
    galleryEyebrow: string;
    galleryHeading: string;
    followInstagram: string;
    galleryItems: Record<string, { title: string; location: string }>;
    routeMap: {
      eyebrow: string;
      heading: string;
      subtitle: string;
      circuitTabsAria: string;
      clickLegHint: string;
      fitFullRouteBtn: string;
      totalDistanceLabel: string;
      totalDurationLabel: string;
      stopsCountLabel: (count: number) => string;
      liveRoutesBadge: string;
      computeLiveRouteBtn: string;
      computingRouteLabel: string;
      guideEstimateBadge: string;
      selectedLegEyebrow: (legNumber: number, totalLegs: number) => string;
      distanceLabel: string;
      durationLabel: string;
      transferModeLabel: string;
      routeSourceLabel: string;
      terrainHeading: string;
      highlightHeading: string;
      borderHandoverHeading: string;
      bookLegBtn: string;
      openDirectionsBtn: string;
      legPrefix: (num: number) => string;
      tilesFallbackNotice: string;
      vectorMapTitle: string;
      modes: Record<LegTravelMode, string>;
      circuits: Record<
        RouteCircuitId,
        {
          title: string;
          subtitle: string;
        }
      >;
      legs: Record<
        string,
        {
          terrainNote: string;
          highlightSummary: string;
          borderNote?: string;
        }
      >;
    };
  };
  maps: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    planRouteHere: string;
    openGoogleMaps: string;
    inquireAbout: string;
    tilesFallback: string;
    viewOnGoogleMaps: string;
    items: Record<string, MapLocationTranslation>;
    flightTracker: {
      eyebrow: string;
      heading: string;
      subtitle: string;
      flightNumberLabel: string;
      flightNumberPlaceholder: string;
      airportOverrideLabel: string;
      autoDetectOption: string;
      trackBtn: string;
      sampleFlightsLabel: string;
      invalidFlightMsg: string;
      airlineLabel: string;
      routeLabel: string;
      etaLabel: string;
      meetingPointLabel: string;
      pickupBufferLabel: string;
      distanceToSelectedLabel: string;
      applyPickupBtn: string;
      appliedPickupBadge: string;
      airportPinBadge: string;
    };
  };
  about: {
    founderRole: string;
    eyebrow: string;
    quote: string;
    storyTitle: string;
    storyText: string;
    missionTitle: string;
    missionText: string;
    visionTitle: string;
    visionText: string;
    smartSupportEyebrow: string;
    smartSupportText: string;
    smartSupportHumanNote: string;
    smartSupportCta: string;
    reviewsEyebrow: string;
    reviewsHeading: string;
    reviewsCredentials: string;
    leaveGoogleReview: string;
    testimonials: Array<{ quote: string; trip: string }>;
    faqEyebrow: string;
    faqHeading: string;
    faqSubtitle: string;
    faqs: Array<{ question: string; answer: string }>;
  };
  leadership: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    directors: Record<
      'ben-otieno' | 'jane-atieno' | 'millicent-atieno' | 'mercy-anyango' | 'alice-obiero',
      {
        role: string;
        bio: string;
      }
    >;
  };
  booking: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    deskTitle: string;
    hours: string;
    shortlistTitle: (count: number) => string;
    clickToSelect: string;
    promoEyebrow: string;
    promoHeading: string;
    promoConfirmedTitle: (email: string) => string;
    promoConfirmedText: string;
    promoPlaceholder: string;
    promoButton: string;
    promoInvalidEmail: string;
    termsHeading: string;
    termsBody: (currency: string) => string;
    privacyBody: string;
    dossierEyebrow: (ref: string) => string;
    dossierGreeting: (name: string) => string;
    dossierSubtitle: string;
    packageSelected: string;
    dateAndGroup: string;
    travelerSingular: string;
    travelerPlural: string;
    estimatedTotal: string;
    depositToSecure: string;
    sendOnWhatsApp: string;
    payDepositBtn: (amount: string) => string;
    copyMessage: string;
    copied: string;
    editOrNew: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    phoneLabel: string;
    emailLabel: string;
    selectPackageLabel: string;
    travelDateLabel: string;
    travelersLabel: string;
    roomingLabel: string;
    sharedTwin: string;
    privateRooming: string;
    messageLabel: string;
    messagePlaceholder: string;
    estimatedTotalLabel: string;
    promoAppliedTag: string;
    depositLabel: string;
    bookOnWhatsApp: string;
    payNowMethods: string;
    securityNote: string;
    customSafariLabel: string;
    inquireInterestPrefix: string;
    validation: {
      fullName: string;
      phone: string;
      email: string;
      packageId: string;
      travelDate: string;
      travelers: string;
    };
    stepper: {
      navAria: string;
      progressLabel: (activeStep: number, totalSteps: number, percent: number) => string;
      completedSummary: (percent: number) => string;
      confirmPreferencesBtn: string;
      steps: {
        details: {
          title: string;
          subtitle: string;
          groupHeading: string;
        };
        preferences: {
          title: string;
          subtitle: string;
          groupHeading: string;
        };
        payment: {
          title: string;
          subtitle: string;
          groupHeading: string;
        };
      };
      statusLabels: {
        completed: string;
        current: string;
        upcoming: string;
        attention: string;
      };
    };
  };
  modal: {
    closeAria: string;
    overviewTitle: string;
    itineraryTitle: string;
    dayPrefix: string;
    readyEyebrow: (ref: string) => string;
    readyHeading: (amount: string, method: string) => string;
    mpesaTitle: string;
    mpesaBody: (amount: string) => string;
    cardTitle: string;
    cardBody: (ref: string) => string;
    paypalTitle: string;
    paypalBody: (amount: string) => string;
    confirmOnWhatsApp: string;
    editMethodBtn: string;
    bookPayTitle: string;
    bookPaySubtitle: string;
    travelers: string;
    roomingPreference: string;
    shared: string;
    private: string;
    paymentSchedule: string;
    deposit30: string;
    fullPayment: string;
    selectMethod: string;
    mpesaOptionTitle: string;
    mpesaOptionDesc: string;
    cardOptionTitle: string;
    cardOptionDesc: string;
    paypalOptionTitle: string;
    paypalOptionDesc: string;
    yourNameLabel: string;
    phoneMpesaLabel: string;
    nameError: string;
    amountDueNow: string;
    proceedToPay: (amount: string) => string;
    prefillFormBtn: string;
  };
  concierge: {
    title: string;
    subtitle: string;
    closeAria: string;
    viewingLabel: string;
    savedBadge: (count: number) => string;
    suggestedHeading: string;
    prefilledLabel: string;
    resetToView: string;
    sendOnWhatsApp: string;
    copy: string;
    copied: string;
    launcherLabel: string;
    sectionNames: Record<PageSectionId, string>;
  };
  requirements: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    scopeLabel: string;
    scopes: Record<RequirementScope, string>;
    categories: Record<RequirementCategory | 'all', string>;
    progressLabel: (done: number, total: number, pct: number) => string;
    resetChecklist: string;
    mandatoryTag: string;
    recommendedTag: string;
    scopeBadges: Record<RequirementScope, string>;
    readyAriaPrefix: string;
    askBenButton: (remainingCount: number) => string;
    proceedToBooking: string;
    items: Record<
      string,
      {
        title: string;
        timingLabel: string;
        summary: string;
      }
    >;
  };
  multiCountry: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    filterAria: string;
    filters: {
      all: string;
      kenyaTanzania: string;
      primateExtension: string;
    };
    fromLabel: string;
    perGuestLabel: string;
    routeLabel: string;
    borderHandoverTag: string;
    visaHealthTag: string;
    tierCompareLabel: string;
    inclusionsTitle: string;
    exclusionsTitle: string;
    showBrochureBtn: (incCount: number, excCount: number) => string;
    hideBrochureBtn: string;
    tiers: Record<
      CircuitBudgetTier,
      {
        label: string;
        summary: string;
      }
    >;
    trustBrief: {
      borderTitle: string;
      borderBody: string;
      visasHealthTitle: string;
      visasHealthBody: string;
    };
    planRouteBtn: string;
    askBenBtn: string;
      items: Record<
      MultiCountryCircuit['id'],
      {
        theme: string;
        countries: string;
        duration: string;
        logisticsNote: string;
        brochurePitch: string;
        inclusions: string[];
        exclusions: string[];
        borderHandover: string;
        visaSummary: string;
        routeStops: string[];
      }
    >;
    builder: {
      dragHint: string;
      moveEarlierAria: string;
      moveLaterAria: string;
      resetOrderBtn: string;
      timelineHeading: string;
      timelineSubtitle: string;
      dayPrefix: string;
      nightsSingular: string;
      nightsPlural: string;
      borderBadge: string;
      transitHeading: string;
      modes: Record<TimelineTransitMode, string>;
    };
  };
  savedTrips: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    countBadge: (count: number) => string;
    emptyTitle: string;
    emptyBody: string;
    emptyShortHint: string;
    browsePackages: string;
    openDrawerBtn: string;
    bookAndPay: string;
    selectForBooking: string;
    removeAriaPrefix: string;
    removeLabel: string;
    clearAll: string;
    askBenWhatsApp: (count: number) => string;
    perGuestDeposit: (depositFormatted: string) => string;
    closeAria: string;
    jumpToSection: string;
  };
  weather: {
    eyebrow: string;
    elevationUnit: string;
    currentLabel: string;
    highLowLabel: string;
    humidityLabel: string;
    windLabel: string;
    sunshineLabel: string;
    waterTempLabel: string;
    outlookLabel: string;
    dayLabels: [string, string, string, string];
    rainChanceShort: (pct: number) => string;
    packingTipLabel: string;
    conditions: Record<WeatherConditionCode, string>;
    seasons: Record<SeasonProfileCode, string>;
    regions: Record<
      PrimaryClimateRegionId,
      {
        regionName: string;
        microclimate: string;
        packingTip: string;
      }
    >;
  };
  loyalty: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    navbarAria: (tierLabel: string, count: number) => string;
    bookingsCountLabel: (count: number) => string;
    progressNextLabel: (remaining: number, nextTier: string) => string;
    maxTierReached: string;
    activePerkLabel: string;
    milestonesHeading: string;
    unlockedBadge: string;
    currentBadge: string;
    lockedBadge: (minBookings: number) => string;
    historyHeading: string;
    emptyHistoryTitle: string;
    emptyHistoryBody: string;
    bookFirstBtn: string;
    bookAgainBtn: string;
    askBenLoyaltyBtn: string;
    clearHistoryBtn: string;
    closeAria: string;
    guestCountShort: (count: number) => string;
    tiers: Record<
      LoyaltyTierId,
      {
        name: string;
        shortLabel: string;
        perkHeadline: string;
        perkDescription: string;
        requirementLabel: string;
      }
    >;
    referral: {
      heading: string;
      subtitle: string;
      yourCodeLabel: string;
      regenerateBtn: string;
      copyLinkBtn: string;
      copiedLinkBtn: string;
      shareWhatsAppBtn: string;
      pointsStatLabel: string;
      referredCountLabel: string;
      bonusRuleHint: string;
      bookingInputLabel: string;
      bookingInputPlaceholder: string;
      appliedBadge: string;
      pointsBadge: (points: number) => string;
      referredByTag: (code: string) => string;
      clearAppliedBtn: string;
    };
  };
  footer: {
    tagline: string;
    summary: string;
    explore: string;
    packagesLink: string;
    savedTripsLink: string;
    calendarLink: string;
    mapsLink: string;
    galleryLink: string;
    blogLink: string;
    aiAgentLink: string;
    carbonLink: string;
    reviewsLink: string;
    requirementsLink: string;
    packingLink: string;
    faqLink: string;
    leadershipLink: string;
    devDiagnosticsBtn: string;
    contactDesk: string;
    quickCallBtn: string;
    quickCallAria: string;
    hours: string;
    googleReview: string;
    copyright: string;
    paymentsAccepted: string;
  };
  brochure: {
    buttonLabel: string;
    buttonAria: (title: string) => string;
    modalTitle: string;
    closeAria: string;
    docEyebrow: string;
    preparedLabel: string;
    currencyLabel: string;
    overviewHeading: string;
    pricingHeading: string;
    baseRateRow: string;
    sharedRoomRow: string;
    privateRoomRow: string;
    optionalUpgradeNote: string;
    promoRow: string;
    addOnPrefix: string;
    estimatedTotalRow: string;
    deposit30Row: string;
    balanceDueRow: string;
    tierComparisonNote: string;
    itineraryHeading: string;
    dayPrefix: string;
    inclusionsHeading: string;
    exclusionsHeading: string;
    logisticsHeading: string;
    pageLabel: string;
    travelersUnit: string;
    guestUnit: string;
    sharedRoomLabel: string;
    privateRoomLabel: string;
    stageDeparture: string;
    stageSector: string;
    stageFinale: string;
    configureLabel: string;
    travelersLabel: string;
    roomingLabel: string;
    budgetTierLabel: string;
    downloadPdfBtn: string;
    downloadedBadge: string;
    bookThisBtn: string;
    renderedHint: string;
  };
  gallerySection: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    filterAria: string;
    tabs: {
      all: string;
      bush: string;
      coast: string;
      team: string;
    };
    viewPhotoAria: string;
    prevAria: string;
    nextAria: string;
    closeAria: string;
    planFromPhotoBtn: string;
    showingCount: (visible: number, total: number) => string;
  };
  blog: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    filterAria: string;
    tabs: {
      all: string;
      wildlife: string;
      borders: string;
      coast: string;
    };
    categoryLabels: {
      wildlife: string;
      borders: string;
      coast: string;
    };
    minReadSuffix: string;
    readArticleBtn: string;
    closeAria: string;
    takeawaysTitle: string;
    bookRouteBtn: string;
    brochureBtn: string;
    articles: Record<
      string,
      {
        title: string;
        excerpt: string;
        paragraphs: string[];
        takeaways: string[];
        relatedLabel: string;
      }
    >;
  };
  aiAgent: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    workforceSubtitle: string;
    agentName: string;
    agentRole: string;
    highlights: [string, string, string];
    starterHeading: string;
    starterPrompts: Array<{ label: string; prompt: string }>;
    greeting: string;
    contextBanner: (travelers: number, currency: string, date: string) => string;
    inputLabel: string;
    inputPlaceholder: string;
    sendBtn: string;
    thinkingLabel: string;
    clearChatBtn: string;
    actionsHeading: string;
    askWhatsAppFallback: string;
    serviceNoticePrefix: string;
    workspaceTabs: {
      chat: string;
      log: string;
      stack: string;
    };
    roles: Record<
      AgentWorkforceRole,
      {
        orderLabel: string;
        title: string;
        agentName: string;
        roleTitle: string;
        channelLabel: string;
        summary: string;
        greeting: string;
        highlights: [string, string, string];
        starterPrompts: Array<{ label: string; prompt: string }>;
      }
    >;
    quickActions: {
      crmTitle: string;
      guestNameLabel: string;
      guestNamePlaceholder: string;
      contactLabel: string;
      contactPlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      departureCityLabel: string;
      departureCityPlaceholder: string;
      budgetLevelLabel: string;
      budgetOptions: {
        budget: string;
        midRange: string;
        luxury: string;
      };
      arrivalLabel: string;
      arrivalPlaceholder: string;
      logLeadBtn: string;
      dispatchTitle: string;
      pickupLocationLabel: string;
      pickupLocationPlaceholder: string;
      pickupTimeLabel: string;
      driverLabel: string;
      driverPlaceholder: string;
      dispatchBtn: string;
    };
    logView: {
      emptyTitle: string;
      emptyBody: string;
      exportCsvBtn: string;
      clearLogBtn: string;
      downloadIcsBtn: string;
      sendWhatsAppBtn: string;
      ownerWhatsAppAlertBtn: string;
      ownerEmailAlertBtn: string;
      copyDraftBtn: string;
      copiedLabel: string;
      countLabel: (n: number) => string;
    };
    crmDesk: {
      pipelineLeadsLabel: string;
      pipelineValueLabel: string;
      depositsDueLabel: string;
      activeDispatchesLabel: string;
      searchPlaceholder: string;
      filterAll: string;
      filterCrm: string;
      filterDispatch: string;
      filterMarketing: string;
      allStagesOption: string;
      stageLabel: string;
      dispatchStatusLabel: string;
      stages: {
        new_lead: string;
        quote_sent: string;
        deposit_pending: string;
        confirmed_dispatch: string;
        completed: string;
        campaign_ready: string;
      };
      dispatchStatuses: {
        scheduled: string;
        en_route: string;
        picked_up: string;
        completed: string;
      };
      vehicleLabel: string;
      flightRefLabel: string;
      flightRefPlaceholder: string;
      travelDateLabel: string;
      travelersLabel: string;
      roomingLabel: string;
      sharedTwin: string;
      privateRoom: string;
      notesLabel: string;
      notesPlaceholder: string;
      liveQuoteLabel: string;
      autoIcsLabel: string;
      convertToDispatchBtn: string;
      copyDispatchBriefBtn: string;
      deleteRecordBtn: string;
      noFilterMatches: string;
      resetFiltersBtn: string;
      syncedStatusLabel: string;
    };
    stackView: {
      heading: string;
      intro: string;
      channelsTitle: string;
      channelsBody: string;
      workflowTitle: string;
      workflowBody: string;
      step1Title: string;
      step1Body: string;
      downloadKbBtn: string;
      copyKbBtn: string;
      step2Title: string;
      step2WebTitle: string;
      step2WebBody: string;
      step2WaTitle: string;
      step2WaBody: string;
      step3Title: string;
      step3Body: string;
      copyPromptBtn: string;
      step4Title: string;
      step4TriggerLabel: string;
      step4Action1Label: string;
      step4Action2Label: string;
      openLeadLogBtn: string;
      schemaLabel: string;
      goToBookingBtn: string;
    };
  };
  testimonials: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    averageOutOfFive: string;
    basedOnReviews: (count: number) => string;
    recommendedBadge: (pct: number) => string;
    starRowLabel: (stars: number) => string;
    clearStarFilter: string;
    packageFilterLabel: string;
    allPackagesOption: string;
    minRatingLabel: string;
    allRatingsOption: string;
    fourPlusOption: string;
    fiveOnlyOption: string;
    sortLabel: string;
    sortRecent: string;
    sortHighest: string;
    sortHelpful: string;
    showingReviewsCount: (visible: number, total: number) => string;
    verifiedGuestBadge: string;
    communityGuestBadge: string;
    helpfulBtn: string;
    helpfulDoneBtn: string;
    bookSafariBtn: string;
    writeReviewBtn: string;
    closeFormBtn: string;
    formTitle: string;
    formSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    locationLabel: string;
    locationPlaceholder: string;
    packageLabel: string;
    travelMonthLabel: string;
    travelMonthPlaceholder: string;
    ratingLabel: string;
    starAria: (stars: number) => string;
    commentLabel: string;
    commentPlaceholder: string;
    submitReviewBtn: string;
    submittedBanner: string;
    emptyFilteredText: string;
    resetFiltersBtn: string;
    validation: {
      name: string;
      location: string;
      packageId: string;
      rating: string;
      comment: string;
    };
  };
  packing: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    previewTripsFallback: string;
    savedSyncedBanner: (titles: string) => string;
    emptyPreviewBanner: string;
    quickToggleHeading: string;
    regionalBriefHeading: string;
    advisoryShortSummaries: {
      malariaTitle: string;
      plugsTitle: string;
      luggageTitle: string;
      visasTitle: string;
    };
    advisoryLabels: {
      malaria: string;
      plugs: string;
      luggage: string;
      visas: string;
    };
    advisoryValues: {
      malariaHighCoast: string;
      malariaSafari: string;
      plugs: string;
      luggage15Kg: string;
      luggageStandard: string;
      visaCrossBorder: string;
      visaKenyaOnly: string;
    };
    progressLabel: (packed: number, total: number, pct: number) => string;
    packedUnit: string;
    allCategoryLabel: string;
    categories: Record<PackingCategoryId, string>;
    essentialTag: string;
    perGuestLabel: (count: number) => string;
    customItemReason: string;
    customItemBadge: string;
    resetPackedBtn: string;
    addCustomHeading: string;
    customInputPlaceholder: string;
    customCategoryAria: string;
    addCustomBtn: string;
    removeCustomAria: string;
    printBtn: string;
    printPreviewBtn: string;
    printPreviewTitle: string;
    printPreviewSubtitle: string;
    printNowAction: string;
    printPreviewClose: string;
    downloadPdfBtn: string;
    downloadedBadge: string;
    askBenBtn: string;
    bookSavedBtn: string;
    printDisclaimer: string;
    items: Record<
      string,
      {
        title: string;
        reason: string;
        regionTagLabel: string;
      }
    >;
  };
  carbon: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    packageLabel: string;
    travelersLabel: string;
    modeLabel: string;
    modeStandard: string;
    modeSgrEco: string;
    sgrUnavailableNote: string;
    sgrSavingsBadge: (kg: number) => string;
    perGuestLabel: string;
    groupTotalLabel: string;
    netFootprintLabel: string;
    treesEquivalent: (count: number) => string;
    breakdownTitle: string;
    driveLabel: string;
    transitLabel: string;
    lodgingLabel: string;
    offsetsHeading: string;
    offsetsSubtitle: string;
    offsetPerGuest: (kg: number) => string;
    netAfterOffsetsLabel: string;
    ecoBookBtn: string;
    offsets: Record<
      EcoOffsetOption['id'],
      {
        title: string;
        location: string;
        impactNote: string;
      }
    >;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    nav: {
      seasonalDealsPrefix: 'Seasonal Deals:',
      christmas: 'Christmas',
      newYear: 'New Year',
      serengeti: 'Serengeti',
      currencyLabel: 'Currency',
      rateLabel: 'Rate',
      languageLabel: 'Language',
      packages: 'Packages',
      savedTrips: 'Saved Trips',
      calendar: 'Calendar',
      maps: 'Maps',
      gallery: 'Gallery',
      blog: 'Blog',
      aiAgent: 'AI Workforce',
      carbon: 'Eco Offset',
      reviews: 'Reviews',
      packing: 'Packing',
      about: 'About',
      bookAndPay: 'Book & Pay',
      openMenuAria: 'Open navigation menu',
      closeMenuAria: 'Close navigation menu',
      converter: {
        toggleLabel: 'Convert',
        toggleAria: 'Open interactive multi-currency mini-converter',
        title: 'Live Safari Currency Converter',
        amountLabel: 'Enter Amount',
        sourceLabel: 'From',
        applyCurrencyBtn: 'Use as Site Currency',
        activeLabel: 'Active',
        rateNote: 'Live synced estimates against USD base',
      },
    },
    hero: {
      eyebrow: 'Kenya · Tanzania · East African Coast',
      titleLine1: 'Best of Kenya & Tanzania',
      titleLine2: 'Bush, Beach & Serengeti.',
      subtitle:
        'From Maasai Mara river crossings to Diani’s white sands and Serengeti’s endless plains — tailor-made journeys led by veteran local guides.',
      ctaBook: 'Book & Pay Now',
      ctaExplore: 'Explore Packages',
      paymentsNote: 'M-Pesa · Card · PayPal · Bank Transfer',
      finderAriaLabel: 'Find a safari or coastal package',
      experienceTypeLabel: 'Experience Type',
      allExperiences: 'All Experiences',
      bushSafari: 'Bush & Safari',
      coastBeach: 'Coast & Beach',
      comboSeasonal: 'Combo & Seasonal',
      tripLengthLabel: 'Trip Length',
      anyLength: 'Any Length (3–8 Days)',
      shortEscape: 'Short Escape (Up to 4 Days)',
      midLength: 'Mid-Length (Up to 6 Days)',
      fullCircuit: 'Full Circuit (Up to 8 Days)',
      searchLabel: 'Search Destination or Package',
      searchPlaceholder: 'Serengeti, Maasai Mara, Diani, Christmas...',
      findSafaris: 'Find Safaris',
      trustCredentials: [
        '4.9/5 Rated · 500+ Happy Travelers',
        'Expert Local Guides',
        '30% Deposit via M-Pesa · Card · PayPal',
        'Licensed & Insured · Mombasa, Kenya',
      ],
    },
    packages: {
      eyebrow: 'Pay 30% Deposit to Secure Your Dates',
      heading: 'Our Safari & Coastal Packages',
      showingCount: (visible, total, saved) =>
        `Showing ${visible} of ${total} departures${saved > 0 ? ` · ${saved} saved` : ''}`,
      tabs: {
        all: 'All Packages',
        bush: 'Bush & Safari',
        coast: 'Coast & Beach',
        combo: 'Combo & Seasonal',
      },
      sortAriaLabel: 'Sort packages',
      sortRecommended: 'Sort: Recommended',
      sortPriceAsc: 'Price: Low to High',
      sortDurationAsc: 'Duration: Shortest',
      reset: 'Reset',
      emptyTitle: 'No packages match those filters',
      emptyDescription:
        'Clear your filters to view all 7 Kenya and Tanzania safari & beach packages, or message Cradle and Trails Tours directly for a custom itinerary.',
      resetAll: 'Reset All Filters',
      bestSeller: 'Best Seller',
      featured: 'Featured',
      perGuest: '/ guest',
      depositPrefix: '30% deposit:',
      bookAndPay: 'Book & Pay',
      save: 'Save',
      saved: 'Saved',
      items: {
        'serengeti-tanzania': {
          title: 'Serengeti, Tanzania',
          categoryLabel: 'Bush & Safari',
          regionLabel: 'Northern Tanzania',
          durationLabel: '4–7 Days',
          pricePrefix: 'From ',
          summary:
            'Great Migration herds, dramatic wildebeest river crossings, big cats, and luxury camps. Includes transport, guide, park fees, accommodation, and meals.',
          included: [
            '4x4 Land Cruiser safari transport with pop-up roof',
            'Experienced East African driver-guide',
            'All national park conservation and entry fees',
            'Full-board safari lodge or tented camp accommodation',
          ],
          itinerary: [
            {
              title: 'Arusha Pickup & Central Serengeti Drive',
              location: 'Seronera Valley',
              details:
                'Morning departure toward the Serengeti plains with an afternoon game drive tracking prides along the Seronera River.',
            },
            {
              title: 'Great Migration Corridors',
              location: 'Central & Western Plains',
              details:
                'Full-day wildlife viewing following wildebeest and zebra herds, leopard territories, and picnic lunch under fever trees.',
            },
            {
              title: 'Sunrise Game Drive & Return',
              location: 'Serengeti to Arusha / Border',
              details:
                'Early dawn game drive when big cats are active before returning comfortably in the afternoon.',
            },
          ],
        },
        'kenya-tanzania-combo': {
          title: 'Kenya & Tanzania Combo',
          categoryLabel: 'Combo & Seasonal',
          regionLabel: 'Maasai Mara + Serengeti',
          durationLabel: '8 Days',
          pricePrefix: 'From ',
          summary:
            'Follow the Great Migration across both countries in one seamless cross-border expedition linking Maasai Mara and Serengeti.',
          included: [
            'Seamless Isebania border crossing coordination',
            '4x4 game drives in both Maasai Mara and Serengeti',
            'All park entry fees and conservation levies',
            '7 nights full-board lodges and tented camps',
          ],
          itinerary: [
            {
              title: 'Nairobi to Maasai Mara National Reserve',
              location: 'Maasai Mara, Kenya',
              details:
                'Scenic Rift Valley descent into Maasai Mara for a sunset Big Five introductory drive.',
            },
            {
              title: 'Mara River Crossings & Savanna Plains',
              location: 'Mara Triangle',
              details:
                'Full day along the Mara River watching hippos, Nile crocodiles, and seasonal migration crossings.',
            },
            {
              title: 'Cross-Border Transfer to Serengeti',
              location: 'Isebania to Northern Serengeti',
              details:
                'Assisted border formalities with vehicle handoff and afternoon game drive into Tanzania.',
            },
          ],
        },
        'coastal-explorer': {
          title: 'Coastal Explorer',
          categoryLabel: 'Coast & Beach',
          regionLabel: 'Diani, Wasini, Watamu & Malindi',
          durationLabel: '4 Days',
          pricePrefix: '',
          summary:
            'White coral sands in Diani, dolphin dhow safaris at Wasini Island, and marine park snorkeling across Watamu and Malindi.',
          included: [
            'Beachfront resort stay with daily breakfast and dinner',
            'Full-day Wasini Island traditional dhow and reef excursion',
            'Marine park snorkeling gear and coastal transfers',
            'Mombasa SGR / Moi Airport meet-and-greet transfers',
          ],
          itinerary: [
            {
              title: 'Arrival in Diani Beach',
              location: 'South Coast',
              details:
                'Transfer to your beachfront resort in Diani with free afternoon swimming along the reef-protected lagoon.',
            },
            {
              title: 'Wasini Island Dolphin & Dhow Safari',
              location: 'Kisite-Mpunguti Marine Park',
              details:
                'Sail out by wooden dhow to spot spinner dolphins, snorkel coral gardens, and enjoy Swahili seafood on Wasini.',
            },
            {
              title: 'Watamu & Malindi Coast Excursion',
              location: 'North Coast',
              details:
                'Visit Mida Creek mangrove boardwalks, Watamu Marine Reserve, and coastal heritage sites.',
            },
          ],
        },
        'bush-safari': {
          title: 'Bush Safari',
          categoryLabel: 'Bush & Safari',
          regionLabel: 'Maasai Mara, Amboseli & Tsavo',
          durationLabel: '3–5 Days',
          pricePrefix: '',
          summary:
            'Classic Kenyan wildlife circuit pairing Maasai Mara Big Five drives with Amboseli elephant herds beneath Kilimanjaro and Tsavo red elephants.',
          included: [
            'Pop-top safari van or 4x4 cruiser with local guide',
            'Park fees for selected Kenya National Reserves & Parks',
            'Full-board lodge or safari camp accommodation',
            'Bottled drinking water throughout game drives',
          ],
          itinerary: [
            {
              title: 'Amboseli Plains & Kilimanjaro Backdrop',
              location: 'Amboseli National Park',
              details:
                'Enter Amboseli by midday for afternoon elephant herd sightings framed by Mount Kilimanjaro.',
            },
            {
              title: 'Tsavo East & West Red Elephants',
              location: 'Tsavo Conservation Area',
              details:
                'Track dust-bathed red elephants around Aruba Dam and visit Mzima Springs’ clear underwater observatory.',
            },
            {
              title: 'Maasai Mara Finale or Return',
              location: 'Rift Valley / Nairobi / Mombasa',
              details:
                'Morning sunrise game drive followed by highway or SGR return to Nairobi or Mombasa.',
            },
          ],
        },
        'bush-beach-combo': {
          title: 'Bush & Beach Combo',
          categoryLabel: 'Combo & Seasonal',
          regionLabel: 'Maasai Mara + Diani Beach',
          durationLabel: '6 Days',
          pricePrefix: '',
          summary:
            'Our best-selling signature itinerary combining Big Five game drives in the Maasai Mara with sunlit Indian Ocean relaxation on Diani Beach.',
          included: [
            '3 nights Maasai Mara safari camp (full board)',
            '3 nights Diani Beach coastal resort (half board)',
            'All Maasai Mara game drives & park conservation fees',
            'Coordinated flight or SGR transfer from bush to coast',
          ],
          itinerary: [
            {
              title: 'Nairobi to Maasai Mara',
              location: 'Maasai Mara',
              details:
                'Arrive at your Mara camp in time for lunch and an afternoon Big Five game drive.',
            },
            {
              title: 'Full-Day Mara Reserve Exploration',
              location: 'Maasai Mara',
              details:
                'Search for lions, cheetahs, elephants, and rhinos across rolling savanna ridges.',
            },
            {
              title: 'Bush-to-Beach Connection to Diani',
              location: 'Diani Beach, Ukunda',
              details:
                'Morning wildlife drive before connecting directly to white-sand palms in Diani for sunset.',
            },
          ],
        },
        'christmas-package': {
          title: 'Christmas Package',
          categoryLabel: 'Combo & Seasonal',
          regionLabel: 'Kenya Bush & Coast Holiday',
          durationLabel: '8 Days',
          pricePrefix: '',
          dateWindowLabel: 'Dec 20 – Dec 27, 2026',
          summary:
            'Festive family special departing Dec 20–27, 2026 with guided wildlife drives, Christmas Eve coastal dinner, and family-friendly lodge rooms.',
          included: [
            'Family-friendly safari lodges and coastal resort rooms',
            'Christmas Eve festive coastal dinner included',
            'Dedicated family safari vehicle and child-friendly pacing',
            'Park fees, SGR train or road transfers, and local guide',
          ],
          itinerary: [
            {
              title: 'Dec 20–22: Tsavo & Amboseli Wildlife Drives',
              location: 'Amboseli & Tsavo',
              details:
                'Begin the festive week spotting elephants, giraffes, and plains wildlife beneath Kilimanjaro.',
            },
            {
              title: 'Dec 23–25: Mombasa & Diani Festive Coast',
              location: 'Diani Beach',
              details:
                'Arrive at the coast for ocean swims, glass-bottom reef boats, and Christmas Eve dinner.',
            },
            {
              title: 'Dec 26–27: Boxing Day Leisure & Departure',
              location: 'Mombasa',
              details:
                'Relaxed coastal mornings before transfer to SGR terminus or airport.',
            },
          ],
        },
        'new-year-package': {
          title: 'New Year Package',
          categoryLabel: 'Combo & Seasonal',
          regionLabel: 'Kenya Coast & Wildlife',
          durationLabel: '7 Days',
          pricePrefix: '',
          dateWindowLabel: 'Dec 28, 2026 – Jan 3, 2027',
          summary:
            'Ring in 2027 from Dec 28, 2026 – Jan 3, 2027 across coastal heritage towns, sunset dhow cruises, and New Year savanna game drives.',
          included: [
            'New Year’s Eve beachfront gala celebration & dhow cruise',
            'Guided safari game drives & Swahili Old Town heritage tour',
            '6 nights boutique coastal & bush lodges',
            'All transfers and dedicated Cradle & Trails host',
          ],
          itinerary: [
            {
              title: 'Dec 28–30: Swahili Coast & Dhow Sailing',
              location: 'Mombasa & Wasini',
              details:
                'Explore Fort Jesus, Old Town spice markets, and sunset dhow sailing along the reef.',
            },
            {
              title: 'Dec 31 – Jan 1: New Year’s Eve Celebration',
              location: 'Diani / North Coast',
              details:
                'Beachfront New Year dinner under the palms followed by a serene New Year’s Day on the ocean.',
            },
            {
              title: 'Jan 2–3: Tsavo East Safari & Return',
              location: 'Tsavo East National Park',
              details:
                'Close the holiday with dawn wildlife drives in Tsavo East before returning home.',
            },
          ],
        },
      },
      addOns: {
        eyebrow: 'Optional Add-Ons Menu · Per Person Upgrades',
        heading: 'Optional Excursion & Activity Upgrades',
        subtitle:
          'Keep your base package rate competitive and add signature experiences—from Mara hot-air balloons to Zanzibar dhow cruises—to your booking quote.',
        nonResidentNote: 'Rates per person (international non-residents)',
        filterAria: 'Filter optional activities by country',
        tabs: {
          all: 'All Add-Ons (12)',
          kenya: 'Kenya (5)',
          'tanzania-zanzibar': 'Tanzania & Zanzibar (7)',
        },
        activityCol: 'Activity',
        locationCol: 'Location',
        priceCol: 'Estimated Price',
        notesCol: 'Notes & Inclusions',
        perGuestSuffix: '/ guest',
        addBtn: 'Add to Quote',
        addedBtn: 'Added',
        selectedSummaryTitle: (count) =>
          `${count} optional ${count === 1 ? 'add-on' : 'add-ons'} selected`,
        selectedRangeLabel: (rangeFormatted) =>
          `Est. add-ons group total: ${rangeFormatted}`,
        bookWithAddOnsBtn: 'Apply to Booking Form',
        clearAddOnsBtn: 'Clear',
        items: {
          'kenya-balloon-mara': {
            activity: 'Sunrise Hot-Air Balloon Safari',
            location: 'Masai Mara',
            notes:
              'Includes ~1-hour flight, camp transfers, champagne bush breakfast, and the $50 reserve balloon fee.',
          },
          'kenya-balloon-amboseli': {
            activity: 'Sunrise Hot-Air Balloon Safari',
            location: 'Amboseli',
            notes:
              'Flight over the plains with Mt. Kilimanjaro views + bush breakfast (excludes daily park entry).',
          },
          'kenya-maasai-village': {
            activity: 'Maasai Village Cultural Visit',
            location: 'Masai Mara / Amboseli',
            notes:
              'Guided village tour, traditional dances, and homestead visit paid directly to community elders.',
          },
          'kenya-nature-walk': {
            activity: 'Guided Nature / Bush Walk',
            location: 'Lake Naivasha / Conservancies',
            notes:
              'Walking safari with an armed ranger (or boat ride on Lake Naivasha + Crescent Island walk).',
          },
          'kenya-night-drive': {
            activity: 'Night Game Drive',
            location: 'Mara Conservancies',
            notes:
              'Only permitted in private conservancies bordering the main Masai Mara reserve; uses spotlighting.',
          },
          'tz-balloon-serengeti': {
            activity: 'Sunrise Hot-Air Balloon Safari',
            location: 'Serengeti',
            notes:
              'Includes 1-hour flight, lodge transfer, champagne breakfast, park balloon fee, and VAT.',
          },
          'tz-balloon-tarangire': {
            activity: 'Sunrise Hot-Air Balloon Safari',
            location: 'Tarangire',
            notes:
              'Quieter alternative with baobab landscapes and elephant herds; includes government fees.',
          },
          'tz-olduvai-gorge': {
            activity: 'Olduvai Gorge & Shifting Sands',
            location: 'Ngorongoro Area',
            notes:
              'Stopover museum visit en route between Ngorongoro Crater and Serengeti.',
          },
          'znz-spice-farm': {
            activity: 'Zanzibar Spice Farm Tour',
            location: 'Zanzibar',
            notes:
              'Half-day guided tour with fruit tasting and transfers (farm entry alone is ~$10–$15, plus guide/transport).',
          },
          'znz-prison-island': {
            activity: 'Prison Island (Changuu) & Snorkeling',
            location: 'Zanzibar (Stone Town)',
            notes:
              'Includes private boat transfer, giant tortoise sanctuary entry ($4), and snorkeling gear.',
          },
          'znz-stone-town': {
            activity: 'Stone Town Guided Walking Tour',
            location: 'Zanzibar',
            notes:
              '2–3 hour historical tour covering the Old Fort, House of Wonders, and Darajani Market.',
          },
          'znz-safari-blue': {
            activity: 'Safari Blue (Full-Day Dhow Cruise)',
            location: 'Menai Bay, Zanzibar',
            notes:
              'Full-day sailing, sandbank relaxation, snorkeling, and seafood BBQ lunch.',
          },
        },
      },
    },
    calendar: {
      eyebrow: 'Live Departure Schedule',
      heading: 'Live Safari Availability Calendar',
      description:
        'Select any open green departure date below to lock your preferred travel day directly into your booking form and WhatsApp concierge inquiry.',
      available: 'Available',
      booked: 'Fully Booked',
      selected: 'Selected Date',
      selectedDeparture: 'Selected Departure',
      syncedNote: 'Synced to Booking Form',
      chooseOpenDate: 'Choose an open date',
      reserveDateBtn: 'Reserve This Date',
      monthLabels: {
        '2026-12': 'December 2026',
        '2027-01': 'January 2027',
      },
      weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      fullyBookedAria: 'fully booked',
      selectDateAria: 'Select available departure',
    },
    destinations: {
      eyebrow: 'Kenya & Tanzania Circuits',
      heading: 'Signature Safari & Coastal Destinations',
      tabs: {
        all: 'All Destinations (8)',
        bush: 'Bush & Wildlife',
        coast: 'Coast & Marine',
      },
      fromLabel: 'From',
      inquirePrefix: 'Inquire for',
      selectClimateAria: 'Inspect climate conditions for',
      climateHint: 'Select any destination card below to inspect live climate conditions for its primary region.',
      items: {
        'dest-serengeti': {
          name: 'Serengeti, Tanzania',
          categoryLabel: 'Bush & Wildlife',
          highlight: 'Great Migration · Big Five',
          description:
            'Endless plains hosting annual wildebeest crossings and dense predator prides.',
        },
        'dest-mara': {
          name: 'Maasai Mara',
          categoryLabel: 'Bush & Wildlife',
          highlight: 'Great Migration · Big Five',
          description:
            'Kenya’s premier wildlife reserve famous for river crossings, lions, and savannah horizons.',
        },
        'dest-amboseli': {
          name: 'Amboseli',
          categoryLabel: 'Bush & Wildlife',
          highlight: 'Kilimanjaro Views',
          description:
            'Iconic free-ranging elephant herds framed against the snow-capped summit of Mount Kilimanjaro.',
        },
        'dest-tsavo': {
          name: 'Tsavo West & East',
          categoryLabel: 'Bush & Wildlife',
          highlight: 'Red Elephants',
          description:
            'Volcanic lava flows, Mzima Springs, and Kenya’s iconic iron-rich red-dusted elephants.',
        },
        'dest-diani': {
          name: 'Diani Beach',
          categoryLabel: 'Coast & Marine',
          highlight: 'White Sand',
          description:
            'Palm-fringed coral beaches and calm turquoise waters on Kenya’s vibrant South Coast.',
        },
        'dest-wasini': {
          name: 'Wasini Island',
          categoryLabel: 'Coast & Marine',
          highlight: 'Dolphin Dhow',
          description:
            'Traditional wooden dhow sailing to Kisite Marine Park for reef snorkeling and dolphin encounters.',
        },
        'dest-watamu': {
          name: 'Watamu / Malindi',
          categoryLabel: 'Coast & Marine',
          highlight: 'Marine Park',
          description:
            'Protected coral gardens, sea turtle conservation coves, and tranquil Mida Creek tidal channels.',
        },
        'dest-lamu': {
          name: 'Lamu + Mombasa',
          categoryLabel: 'Coast & Marine',
          highlight: 'Fort Jesus & Old Town',
          description:
            'Centuries-old coral stone architecture, carved Swahili doors, and car-free island alleyways.',
        },
      },
      galleryEyebrow: 'On the Trail',
      galleryHeading: 'From the Mara Plains to the Swahili Coast',
      followInstagram: 'Follow on Instagram',
      galleryItems: {
        'gal-mara': {
          title: 'Maasai Mara Dawn Drive',
          location: 'Maasai Mara National Reserve',
        },
        'gal-amboseli': {
          title: 'Kilimanjaro Elephant Crossing',
          location: 'Amboseli National Park',
        },
        'gal-diani': {
          title: 'Diani & Wasini Dhow Sailing',
          location: 'South Coast, Kenya',
        },
        'gal-serengeti': {
          title: 'Serengeti Canvas Camp',
          location: 'Serengeti National Park, Tanzania',
        },
        'gal-lamu': {
          title: 'Swahili Old Town & Fort Jesus',
          location: 'Lamu & Mombasa Coast',
        },
        'gal-founder': {
          title: 'Hosted From Mombasa to the Mara',
          location: 'Cradle and Trails Field Team',
        },
      },
      routeMap: {
        eyebrow: 'Interactive Route Path · Google Maps Routes API',
        heading: 'Explore Route Paths & Leg-by-Leg Transfers',
        subtitle:
          'Select a safari circuit, then click any route polyline segment on the map or leg row beside it to inspect road distance, drive time, border handovers, and transfer notes.',
        circuitTabsAria: 'Select East Africa destination circuit route',
        clickLegHint: 'Click any highlighted path segment or leg card to inspect leg details.',
        fitFullRouteBtn: 'Show Full Circuit',
        totalDistanceLabel: 'Circuit Distance',
        totalDurationLabel: 'Est. Transit Time',
        stopsCountLabel: (count) => `${count} stops`,
        liveRoutesBadge: 'Google Routes API',
        computeLiveRouteBtn: 'Live Road Route',
        computingRouteLabel: 'Computing route path...',
        guideEstimateBadge: 'Guide / Flight Estimate',
        selectedLegEyebrow: (legNumber, totalLegs) => `Leg ${legNumber} of ${totalLegs}`,
        distanceLabel: 'Distance',
        durationLabel: 'Travel Time',
        transferModeLabel: 'Transfer Mode',
        routeSourceLabel: 'Path Source',
        terrainHeading: 'Road & Terrain Notes',
        highlightHeading: 'Along This Leg',
        borderHandoverHeading: 'Border Handover Protocol',
        bookLegBtn: 'Plan From This Leg',
        openDirectionsBtn: 'Google Maps Directions',
        legPrefix: (num) => `Leg ${num}`,
        tilesFallbackNotice:
          'Live map tiles unavailable right now — interactive East Africa coordinate route viewer is active below.',
        vectorMapTitle: 'Interactive East Africa Circuit Path',
        modes: {
          drive: '4x4 Overland Drive',
          'border-drive': 'Cross-Border 4x4 Transfer',
          flight: 'Regional Bush Flight',
          'marine-transfer': 'Coast Road & Dhow Transfer',
        },
        circuits: {
          'kenya-bush-coast': {
            title: 'Kenya Bush & Coast Circuit',
            subtitle: 'Nairobi → Maasai Mara → Amboseli → Tsavo → Diani → Wasini',
          },
          'kenya-tanzania-migration': {
            title: 'Kenya + Tanzania Migration Route',
            subtitle: 'Nairobi → Maasai Mara → Isebania → Serengeti → Ngorongoro → Zanzibar',
          },
          'swahili-coast-parks': {
            title: 'Swahili Coast & Kilimanjaro Loop',
            subtitle: 'Lamu + Mombasa → Watamu → Tsavo → Amboseli → Diani',
          },
        },
        legs: {
          'kbc-leg-1': {
            terrainNote:
              'Tarmac ascent across the Great Rift Valley escarpment to Narok, transitioning to graded savannah track into Sekenani / Talek camp gates.',
            highlightSummary:
              'Rift Valley Escarpment viewpoint stop and first afternoon Maasai Mara game drive.',
          },
          'kbc-leg-2': {
            terrainNote:
              'Scenic highland-to-southern plains highway linking Mara via Nairobi Southern Bypass & Emali toward Amboseli’s Kimana Gate.',
            highlightSummary:
              'Approach below snow-capped Mount Kilimanjaro with swamps teeming with elephant herds.',
          },
          'kbc-leg-3': {
            terrainNote:
              'Volcanic park corridor crossing Shetani Lava Flow into Chyulu Gate and Tsavo West conservation tracks.',
            highlightSummary:
              'Mzima Springs underwater hippo observatory and iron-rich red-dusted elephant territory.',
          },
          'kbc-leg-4': {
            terrainNote:
              'Main Mombasa–Nairobi corridor connecting south via Samburu/Mariakani bypass or Likoni ferry / Dongo Kundu bypass to Diani.',
            highlightSummary:
              'Seamless bush-to-beach transition arriving on Diani’s palm-fringed coral shoreline.',
          },
          'kbc-leg-5': {
            terrainNote:
              'Coastal tarmac south to Shimoni jetty followed by a traditional wooden Swahili dhow across the Wasini channel.',
            highlightSummary:
              'Kisite-Mpunguti Marine Park coral snorkeling, dolphin pods, and Swahili reef lunch.',
          },
          'ktm-leg-1': {
            terrainNote:
              'Great Rift Valley descent past Mai Mahiu and Narok straight into the Maasai Mara savannah.',
            highlightSummary:
              'Arrival game drive along predator-rich river corridors of the Mara Triangle.',
          },
          'ktm-leg-2': {
            terrainNote:
              'Western Mara track ascending through Lolgorien & Migori highlands to the Kenya–Tanzania border post.',
            highlightSummary:
              'Assisted customs & Yellow Fever check at Isebania with zero-hassle 4x4 handover.',
            borderNote:
              'Dedicated Tanzanian partner 4x4 Land Cruiser and guide greet you directly at Isebania border.',
          },
          'ktm-leg-3': {
            terrainNote:
              'Northern Tanzanian tarmac from Sirari/Isebania turning onto graded Serengeti tracks into Seronera or Kogatende.',
            highlightSummary:
              'Direct entry into Great Migration corridors and dramatic granite kopjes.',
            borderNote:
              'Ensure Tanzania e-Visa and Yellow Fever certificate are ready at Sirari immigration.',
          },
          'ktm-leg-4': {
            terrainNote:
              'Southern Serengeti plains climbing onto the Ngorongoro Conservation Area crater rim.',
            highlightSummary:
              'Optional Olduvai Gorge stopover before overlooking the 600m-deep caldera floor.',
          },
          'ktm-leg-5': {
            terrainNote:
              'Smooth Escarpment descent past Lake Manyara and Karatu coffee farms along the Makuyuni highway to Arusha.',
            highlightSummary:
              'Craft markets in Mto wa Mbu and safari debrief ahead of your Zanzibar coastal flight.',
          },
          'ktm-leg-6': {
            terrainNote:
              'Scheduled 1h 15m coastal turboprop hop from Arusha / Kilimanjaro Airport directly to Abeid Amani Karume Airport, Zanzibar.',
            highlightSummary:
              'Aerial views over Kilimanjaro foothills and turquoise Indian Ocean coral reefs.',
          },
          'scp-leg-1': {
            terrainNote:
              'Coastal North highway crossing Mtwapa and Kilifi bridges toward Watamu Marine Park and Malindi.',
            highlightSummary:
              'Mida Creek mangroves, white sand spits, and sea turtle conservation coves.',
          },
          'scp-leg-2': {
            terrainNote:
              'Inland Sala Gate gravel corridor tracking the Galana River straight into Tsavo conservation plains.',
            highlightSummary:
              'Lugard Falls rapids, baobab horizons, and massive Tsavo red elephant herds.',
          },
          'scp-leg-3': {
            terrainNote:
              'Park-to-park linkage across Chyulu Hills and Shetani Lava Flow into Amboseli basin.',
            highlightSummary:
              'Unbroken views of Mount Kilimanjaro framing Observation Hill wetlands.',
          },
          'scp-leg-4': {
            terrainNote:
              'Emali–Mombasa highway and Dongo Kundu southern bypass straight onto Diani Beach.',
            highlightSummary:
              'Swap dusty safari boots for warm Indian Ocean tide pools by late afternoon.',
          },
        },
      },
    },
    maps: {
      eyebrow: 'Where We Go · East Africa Map',
      heading: 'Explore Our Core Safari & Coastal Routes',
      subtitle:
        'Switch between Serengeti, Maasai Mara, Amboseli, and Diani Beach to inspect route logistics or open directions in Google Maps.',
      planRouteHere: 'Plan Route Here',
      openGoogleMaps: 'Open in Google Maps',
      inquireAbout: 'Inquire about',
      tilesFallback:
        'Interactive map tiles could not load right now. Use the destination route selector and direct Google Maps links beside the map.',
      viewOnGoogleMaps: 'View on Google Maps',
      items: {
        'map-serengeti': {
          name: 'Serengeti National Park',
          country: 'Northern Tanzania',
          tagline: 'Great Migration Corridors & Big Cats',
          travelTimeNote: 'Direct Arusha & Isebania cross-border safari connections',
        },
        'map-mara': {
          name: 'Maasai Mara Reserve',
          country: 'Rift Valley, Kenya',
          tagline: 'River Crossings & Big Five Plains',
          travelTimeNote: '5.5 hrs road or 45-min Wilson flight from Nairobi',
        },
        'map-amboseli': {
          name: 'Amboseli National Park',
          country: 'Southern Kenya',
          tagline: 'Elephant Herds & Mount Kilimanjaro',
          travelTimeNote: '4 hrs from Nairobi · Connects cleanly to Tsavo & Mombasa',
        },
        'map-diani': {
          name: 'Diani Beach',
          country: 'South Coast, Kenya',
          tagline: 'White Coral Sand & Wasini Dhow Trips',
          travelTimeNote: 'Ukunda airstrip & Mombasa SGR transfers arranged daily',
        },
      },
      flightTracker: {
        eyebrow: 'Airport Transfer Visualizer',
        heading: 'Flight Arrival Tracker',
        subtitle:
          'Enter your incoming flight number (e.g. KQ101, KQ604, KL571, PW715) to see your Cradle and Trails Tours pickup hub pin and terminal briefing on the map.',
        flightNumberLabel: 'Flight Number',
        flightNumberPlaceholder: 'e.g. KQ101',
        airportOverrideLabel: 'Arrival Hub',
        autoDetectOption: 'Auto-detect from flight',
        trackBtn: 'Locate Pickup',
        sampleFlightsLabel: 'Quick flights:',
        invalidFlightMsg: 'Enter a valid airline flight code such as KQ101 or KL571.',
        airlineLabel: 'Carrier',
        routeLabel: 'Arrival Corridor',
        etaLabel: 'Typical EAT Window',
        meetingPointLabel: 'Meeting Point',
        pickupBufferLabel: 'Complimentary Driver Wait',
        distanceToSelectedLabel: 'Distance to selected park',
        applyPickupBtn: 'Use Airport Pickup in Booking',
        appliedPickupBadge: 'Added to booking form ✓',
        airportPinBadge: 'Airport Pickup Hub',
      },
    },
    about: {
      founderRole: 'Mombasa Operations & Safari Desk · Kenya',
      eyebrow: 'About Us — The Cradle of Adventure',
      quote:
        '“Kenya is not just a destination. It is the cradle of adventure. We built Cradle and Trails Tours in Mombasa to show the world the East Africa we love — wild, welcoming, and seamlessly guided.”',
      storyTitle: 'Our Story',
      storyText:
        'Founded in 2020 in Mombasa, guiding travelers from Maasai Mara’s river crossings to the Kenyan coast.',
      missionTitle: 'Our Mission',
      missionText:
        'Showcase East Africa’s wonders with vetted local guides, fair transparent prices, and unforgettable pacing.',
      visionTitle: 'Our Vision',
      visionText:
        'To be East Africa’s most trusted tour operator—licensed, insured, and backed by 500+ happy travelers.',
      smartSupportEyebrow: '24/7 Smart Support & Local Ground Experts',
      smartSupportText:
        'Powered by smart travel technology and dedicated local experts, we deliver instant quotes, 24/7 trip support, and seamless itinerary planning from your first inquiry to your final drop-off.',
      smartSupportHumanNote:
        'Every game drive, border handover, and coastal transfer is personally led on the ground by our Cradle and Trails Tours desk and licensed Kenyan guides.',
      smartSupportCta: 'Launch 24/7 AI Workforce',
      reviewsEyebrow: 'Verified Guest Feedback · 4.9 / 5 Rating',
      reviewsHeading: 'Trusted by Over 500 Travelers',
      reviewsCredentials:
        'Expert Guides · Best Price · Safe & Comfortable · Licensed & Insured',
      leaveGoogleReview: 'Leave a Google Review',
      testimonials: [
        {
          quote:
            'Maasai Mara was amazing. The Cradle and Trails Tours team took care of everything from pickup to our final game drive!',
          trip: 'Kenya & Tanzania Combo',
        },
        {
          quote:
            'Diani was a perfect honeymoon. Best guides, fair transparent pricing, and effortless transfers from bush to beach.',
          trip: 'Bush & Beach Combo',
        },
        {
          quote:
            'Our family Christmas trip was wonderful—child-friendly lodges, warm hosts, and punctual ground transport.',
          trip: 'Christmas Package',
        },
        {
          quote:
            'Serengeti migration was life-changing. Seeing river crossings with a veteran local tracker was worth every shilling.',
          trip: 'Serengeti, Tanzania',
        },
      ],
      faqEyebrow: 'Frequently Asked Questions',
      faqHeading: 'Everything you need before departure.',
      faqSubtitle:
        'Clear answers on our 30% booking deposit, park inclusions, cancellations, and East African travel visas.',
      faqs: [
        {
          question: 'How do I book and secure my safari dates?',
          answer:
            'Pick a package and pay a 30% deposit via M-Pesa, Card, or PayPal to lock in your departure date and lodge rooms. The remaining balance is due 7 days before travel.',
        },
        {
          question: 'What is included in the package rates?',
          answer:
            'Quoted rates include safari transport, experienced driver-guide, national park entry fees, accommodation, and meals as listed. International flights and visas are not included unless stated.',
        },
        {
          question: 'What is your cancellation and rescheduling policy?',
          answer:
            '30+ days before travel: full refund minus a 10% administrative fee. 14–29 days prior: 50% refund. Less than 14 days: non-refundable, though your travel date can be changed once free of charge.',
        },
        {
          question: 'Are your safaris safe for solo travelers and families?',
          answer:
            'Yes. All routes operate with licensed local guides, insured safari vehicles, vetted partner lodges, and 24/7 direct WhatsApp support from our Cradle and Trails Tours team.',
        },
        {
          question: 'Do I need a visa for Kenya or Tanzania?',
          answer:
            'Most nationalities require an electronic travel authorization (eTA) for Kenya and an e-visa or visa on arrival for Tanzania. We guide you step-by-step on border documentation when booking.',
        },
      ],
    },
    leadership: {
      eyebrow: 'Meet the People Behind Your Journey',
      heading: 'Our Leadership Team',
      subtitle:
        'Led by dedicated Kenyan travel and operations specialists based in Mombasa, Cradle and Trails Tours Ltd ensures every safari, trek, and coastal retreat is safe, seamless, and unforgettable.',
      directors: {
        'ben-otieno': {
          role: 'Managing Director / CEO',
          bio: 'Leads overall vision, strategic partnerships, and bespoke East African safari experiences.',
        },
        'jane-atieno': {
          role: 'Director – Operations & Marketing',
          bio: 'Oversees daily tour logistics, guest satisfaction, and global brand outreach.',
        },
        'millicent-atieno': {
          role: 'Director – Finance & Administration',
          bio: 'Manages financial planning, transparent client billing, and regulatory compliance.',
        },
        'mercy-anyango': {
          role: 'Director – Projects & Sales',
          bio: 'Curates custom itineraries, group bookings, and special coastal and bush packages.',
        },
        'alice-obiero': {
          role: 'Director – Technical',
          bio: 'Drives digital booking systems, 24/7 smart trip support, and fleet technology.',
        },
      },
    },
    booking: {
      eyebrow: 'Book & Pay Securely',
      heading: 'Reserve your safari dates or message Cradle and Trails Tours directly.',
      subtitle:
        'Send your trip details straight to our Mombasa desk on WhatsApp or pay a 30% deposit via M-Pesa, Card, or PayPal to lock in lodge and park permits.',
      deskTitle: 'Direct Mombasa Operations Desk',
      hours: 'Mombasa, Kenya · Mon–Sun 7:00 AM – 10:00 PM EAT',
      shortlistTitle: (count) => `Saved Shortlist (${count})`,
      clickToSelect: 'Click to select',
      promoEyebrow: 'Seasonal Offer · Code CRADLE10',
      promoHeading: 'Get 10% Off Your Safari Package',
      promoConfirmedTitle: (email) =>
        `Karibu! 10% OFF (CRADLE10) active for ${email}`,
      promoConfirmedText:
        'Discount is now applied to your estimate and checkout totals.',
      promoPlaceholder: 'you@example.com',
      promoButton: 'Get 10% Off',
      promoInvalidEmail: 'Please enter a valid email address to unlock CRADLE10.',
      termsHeading: 'Terms & Privacy Notice',
      termsBody: (currency) =>
        `Terms: Prices in ${currency} (base USD). A 30% deposit confirms booking; remaining balance is due 7 days before travel. Itineraries may adapt for weather or park regulations.`,
      privacyBody:
        'Privacy: Your name, phone, and email are used strictly to arrange your trip and never shared with third parties. Contact Cradle and Trails Tours anytime to remove your data.',
      dossierEyebrow: (ref) => `Booking Dossier Prepared · Ref ${ref}`,
      dossierGreeting: (name) => `Asante, ${name}.`,
      dossierSubtitle:
        'Your safari details are ready. Tap below to send directly to Cradle and Trails Tours on WhatsApp or pay your 30% deposit now.',
      packageSelected: 'Package Selected',
      dateAndGroup: 'Travel Date & Group',
      travelerSingular: 'Traveler',
      travelerPlural: 'Travelers',
      estimatedTotal: 'Estimated Total',
      depositToSecure: '30% Deposit to Secure',
      sendOnWhatsApp: 'Send Booking on WhatsApp',
      payDepositBtn: (amount) => `Pay 30% Deposit (${amount})`,
      copyMessage: 'Copy Message',
      copied: 'Copied',
      editOrNew: 'Edit Booking or Submit Another Inquiry',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'Sarah Miller',
      phoneLabel: 'Phone / WhatsApp',
      emailLabel: 'Email Address',
      selectPackageLabel: 'Select Package',
      travelDateLabel: 'Preferred Travel Date',
      travelersLabel: 'Travelers',
      roomingLabel: 'Rooming',
      sharedTwin: 'Shared Twin',
      privateRooming: 'Private Rooming',
      messageLabel: 'Message / Special Requests',
      messagePlaceholder:
        'Preferred lodges, pickup point (Nairobi or Mombasa), or honeymoon / family notes...',
      estimatedTotalLabel: 'Estimated Total:',
      promoAppliedTag: '(CRADLE10 -10% applied)',
      depositLabel: '30% deposit to secure:',
      bookOnWhatsApp: 'Book on WhatsApp',
      payNowMethods: 'Pay Now — M-Pesa / Card / PayPal',
      securityNote:
        'Secure payments · We respond within 24 hours · Instant receipt sent',
      customSafariLabel: 'Custom East Africa Safari',
      inquireInterestPrefix: 'Interested in visiting',
      validation: {
        fullName: 'Please enter your full name (at least 2 characters).',
        phone: 'Please enter a valid phone or WhatsApp number.',
        email: 'Please enter a valid email address for your receipt.',
        packageId: 'Please choose a safari or coastal package.',
        travelDate: 'Please select your preferred travel date.',
        travelers: 'Number of travelers must be between 1 and 20.',
      },
      stepper: {
        navAria: 'Booking progress steps',
        progressLabel: (activeStep, totalSteps, percent) =>
          `Step ${activeStep} of ${totalSteps} · ${percent}% complete`,
        completedSummary: (percent) => `${percent}% ready`,
        confirmPreferencesBtn: 'Preferences look good — Continue to Payment',
        steps: {
          details: {
            title: 'Details',
            subtitle: 'Name, phone & email',
            groupHeading: '01. Guest Details',
          },
          preferences: {
            title: 'Preferences',
            subtitle: 'Package, date & rooming',
            groupHeading: '02. Trip Preferences',
          },
          payment: {
            title: 'Payment',
            subtitle: 'WhatsApp, M-Pesa or Card',
            groupHeading: '03. Estimate & Payment',
          },
        },
        statusLabels: {
          completed: 'Complete',
          current: 'Active',
          upcoming: 'Up next',
          attention: 'Needs check',
        },
      },
    },
    modal: {
      closeAria: 'Close package details',
      overviewTitle: 'Package Overview & Inclusions',
      itineraryTitle: 'Itinerary Highlights',
      dayPrefix: 'Day 0',
      readyEyebrow: (ref) => `Payment Request Ready · Ref ${ref}`,
      readyHeading: (amount, method) => `Complete ${amount} via ${method}`,
      mpesaTitle: 'M-Pesa Instructions (Cradle and Trails Tours)',
      mpesaBody: (amount) =>
        `Message our company desk on WhatsApp using the button below to receive the live Lipa na M-Pesa Till prompt or STK Push for ${amount}, then share your M-Pesa confirmation code for an instant receipt.`,
      cardTitle: 'Visa / Mastercard / Bank Checkout',
      cardBody: (ref) =>
        `Click below to send your booking reference ${ref} to our Mombasa desk so Cradle and Trails Tours issues your verified Flutterwave / PesaPal card invoice link.`,
      paypalTitle: 'PayPal International Payment',
      paypalBody: (amount) =>
        `Click below to request our verified PayPal invoice link for ${amount} with immediate WhatsApp & email confirmation.`,
      confirmOnWhatsApp: 'Confirm Payment on WhatsApp',
      editMethodBtn: 'Edit Travelers or Payment Method',
      bookPayTitle: 'Book & Pay Securely',
      bookPaySubtitle: 'Lock your departure date with a 30% deposit or pay in full.',
      travelers: 'Travelers',
      roomingPreference: 'Rooming Preference',
      shared: 'Shared',
      private: 'Private',
      paymentSchedule: 'Payment Schedule',
      deposit30: '30% Deposit',
      fullPayment: 'Full Payment',
      selectMethod: 'Select Payment Method',
      mpesaOptionTitle: 'M-Pesa (Lipa na M-Pesa / STK Push)',
      mpesaOptionDesc: 'Instant Kenya mobile money verification via WhatsApp',
      cardOptionTitle: 'Card / Bank Transfer (Visa, Mastercard)',
      cardOptionDesc: 'Secure Flutterwave / PesaPal checkout invoice',
      paypalOptionTitle: 'PayPal (International Guests)',
      paypalOptionDesc: 'Pay securely in USD from abroad',
      yourNameLabel: 'Your Name *',
      phoneMpesaLabel: 'Phone / M-Pesa',
      nameError: 'Please enter your full name to generate your payment reference.',
      amountDueNow: 'Amount Due Now',
      proceedToPay: (amount) => `Proceed to Pay — ${amount}`,
      prefillFormBtn: 'Pre-fill Full Booking Form Instead',
    },
    concierge: {
      title: 'Direct WhatsApp Concierge',
      subtitle: 'Cradle and Trails Tours · Mombasa Desk',
      closeAria: 'Close WhatsApp concierge',
      viewingLabel: 'Viewing:',
      savedBadge: (count) => `${count} saved`,
      suggestedHeading: 'Suggested Questions for This View',
      prefilledLabel: 'Pre-filled Message',
      resetToView: 'Reset to current view',
      sendOnWhatsApp: 'Send on WhatsApp',
      copy: 'Copy',
      copied: 'Copied',
      launcherLabel: 'WhatsApp Concierge',
      sectionNames: {
        home: 'Overview & Safari Finder',
        packages: 'Safari & Coastal Packages',
        'saved-trips': 'Saved Trips Shortlist',
        calendar: 'Live Availability Calendar',
        destinations: 'Destinations Directory',
        maps: 'Interactive Safari Route Maps',
        gallery: 'Field Photography Gallery',
        blog: 'Safari Blog & Field Journal',
        'ai-agent': 'Cradle & Trails Agentic Workforce',
        carbon: 'Carbon Footprint & Eco-Offsets',
        about: 'About Cradle and Trails Tours',
        leadership: 'Our Leadership Team',
        reviews: 'Traveler Testimonials & Ratings',
        requirements: 'Essential Travel Requirements',
        packing: 'Smart Packing Assistant',
        faq: 'Booking FAQ & Policies',
        book: 'Booking & Payment Desk',
      },
    },
    requirements: {
      eyebrow: 'Pre-Departure Briefing',
      heading: 'Essential Travel Requirements',
      subtitle:
        'Check off entry documents, health certificates, domestic bush flight baggage limits, and safari gear before your Kenya or Tanzania departure.',
      scopeLabel: 'Filter by route',
      scopes: {
        all: 'All East Africa',
        kenya: 'Kenya Safari & Coast',
        'cross-border': 'Serengeti & Cross-Border',
      },
      categories: {
        all: 'All Essentials',
        documents: 'Passports & Visas',
        health: 'Health & Insurance',
        'park-luggage': 'Luggage & Park Rules',
        packing: 'Currency & Packing',
      },
      progressLabel: (done, total, pct) => `${done} of ${total} checked · ${pct}% ready`,
      resetChecklist: 'Reset checklist',
      mandatoryTag: 'Mandatory',
      recommendedTag: 'Essential',
      scopeBadges: {
        all: 'Kenya & Tanzania',
        kenya: 'Kenya Entry',
        'cross-border': 'Tanzania / Border',
      },
      readyAriaPrefix: 'Mark requirement ready:',
      askBenButton: (remainingCount) =>
        remainingCount > 0
          ? `Ask Our Desk About ${remainingCount} Remaining Item${remainingCount === 1 ? '' : 's'}`
          : 'Confirm All Requirements With Our Desk',
      proceedToBooking: 'Proceed to Booking Desk',
      items: {
        'req-passport-eta': {
          title: '6-Month Valid Passport & Kenya eTA',
          timingLabel: 'Apply 72+ hrs before flight',
          summary:
            'Passport must remain valid for at least 6 months beyond travel with 2+ blank pages. International visitors must obtain an approved Kenya Electronic Travel Authorization (etakenya.go.ke) prior to boarding.',
        },
        'req-tanzania-visa': {
          title: 'Tanzania e-Visa & Border Permits',
          timingLabel: 'Apply 10+ days before Serengeti',
          summary:
            'Required for Serengeti and Kenya + Tanzania Combo itineraries via visa.immigration.go.tz or eligible border points (Isebania / Namanga / JRO). Keep printed lodge and tour confirmation handy.',
        },
        'req-yellow-fever': {
          title: 'Yellow Fever Vaccination Certificate',
          timingLabel: '10+ days before border crossing',
          summary:
            'Mandatory when arriving from or transiting over 12 hours through a Yellow Fever endemic country, and strictly checked when crossing overland between Maasai Mara and Serengeti.',
        },
        'req-travel-insurance': {
          title: 'Comprehensive Medical & Evacuation Insurance',
          timingLabel: 'Arrange upon 30% deposit',
          summary:
            'Valid international travel insurance covering emergency medical treatment, trip delays, and remote park air evacuation (such as AMREF Flying Doctors coverage) for bush and coast sectors.',
        },
        'req-luggage-plastic': {
          title: '15 kg Soft-Sided Bag & Zero Single-Use Plastic',
          timingLabel: '15 kg soft duffel · Plastic-free',
          summary:
            'Light bush aircraft (Wilson to Mara, Serengeti, or Diani) strictly require soft-sided duffel bags (15 kg limit). Single-use plastic carrier bags are banned nationwide in both Kenya and Tanzania.',
        },
        'req-park-drones': {
          title: 'Park Regulations & Strict No-Drone Rule',
          timingLabel: 'Park & KCAA compliance',
          summary:
            'Recreational drones are prohibited inside Kenyan and Tanzanian national parks without prior civil aviation clearance. Always stay inside safari vehicles unless guided at designated viewpoints.',
        },
        'req-currency-cards': {
          title: 'Crisp USD Bills, M-Pesa & Backup Card',
          timingLabel: 'Clean USD notes (2013+)',
          summary:
            'Carry undamaged USD bills printed 2013 or newer for Tanzania visas, park extras, and guide tips. Kenya accepts M-Pesa, KES, and Visa/Mastercard at most lodges and coastal resorts.',
        },
        'req-safari-beach-gear': {
          title: 'Neutral Bush Layers, Reef Gear & Type-G Adapter',
          timingLabel: 'Bush layers & coastal wear',
          summary:
            'Pack khaki/olive layers plus a warm fleece for 6:00 AM open-roof game drives, polarized sunglasses, reef-safe SPF 50+, swimwear/water shoes for Diani & Wasini, and a UK 3-pin (Type G) adapter.',
        },
      },
    },
    multiCountry: {
      eyebrow: 'Cross-Border East Africa Expeditions',
      heading: 'Multi-Country Safari, Coast & Gorilla Circuits',
      subtitle:
        'Multi-country East African trips typically pair Kenya’s classic safaris and coast with Tanzania’s northern circuit and Zanzibar, or Uganda and Rwanda’s primate trekking.',
      filterAria: 'Filter multi-country itineraries',
      filters: {
        all: 'All Circuits (4)',
        kenyaTanzania: 'Kenya + Tanzania',
        primateExtension: 'Gorilla & Primate Extensions',
      },
      fromLabel: 'From',
      perGuestLabel: '/ guest',
      routeLabel: 'Core Route & Highlights',
      borderHandoverTag: 'Border Handover',
      visaHealthTag: 'Visas & Health',
      tierCompareLabel: 'Compare Tiered Budgets',
      inclusionsTitle: 'Package Inclusions',
      exclusionsTitle: 'Package Exclusions',
      showBrochureBtn: (incCount, excCount) =>
        `View Inclusions (${incCount}) & Exclusions (${excCount})`,
      hideBrochureBtn: 'Hide Inclusions & Exclusions',
      tiers: {
        'mid-range': {
          label: 'Mid-Range',
          summary: 'Tented camps & 3–4 star lodges',
        },
        luxury: {
          label: 'Luxury',
          summary: 'Fly-in bush flights & boutique lodges',
        },
      },
      trustBrief: {
        borderTitle: 'Border Vehicle Handovers',
        borderBody:
          'Due to regional park regulations, you will meet a dedicated partner 4x4 and licensed local guide right at the land border (e.g., Namanga or Isebania) for seamless, zero-stress transitions.',
        visasHealthTitle: 'Visas & Health',
        visasHealthBody:
          'The single East African Tourist Visa covers Kenya, Uganda, and Rwanda together, whereas Tanzania requires a separate eVisa. A Yellow Fever vaccination certificate is mandatory for cross-border entry.',
      },
      planRouteBtn: 'Plan in Booking Desk',
      askBenBtn: 'Ask Our Team on WhatsApp',
      items: {
        'classic-safari-beach': {
          theme: 'Classic Safari & Beach',
          countries: 'Kenya + Tanzania',
          duration: '10–14 Days',
          logisticsNote:
            'Timed Serengeti migration game drives plus a direct Kilimanjaro/Arusha coastal flight to Zanzibar reef resorts.',
          brochurePitch:
            'Trace East Africa’s iconic migration corridor from Nairobi and the Masai Mara across Tanzania’s Serengeti and Ngorongoro Crater before flying to Zanzibar’s spice coast—with transparent border handovers and airport transfers included.',
          inclusions: [
            'Meet-and-greet airport arrival transfer in Nairobi and departure transfer to Kilimanjaro Airport (JRO) or shuttle to Nairobi',
            'All Kenya & Tanzania national park & conservation entry fees (Mara, Serengeti, Ngorongoro)',
            'Dedicated 4x4 pop-up-roof safari vehicles in each country with Isebania partner handover',
            'Full-board safari accommodation plus Indian Ocean beachfront resort stays in Zanzibar',
            'Unlimited bottled water in the safari vehicle throughout every game drive',
          ],
          exclusions: [
            'International flights and single-entry visas for Kenya and Tanzania',
            'Optional cultural visits (Maasai village) or hot-air balloon safaris',
            'Travel insurance and mandatory Yellow Fever documentation',
            'Tips, laundry, alcoholic beverages, and items of a personal nature',
          ],
          borderHandover:
            'Isebania border partner 4x4 & Tanzanian guide handover between Mara and Serengeti.',
          visaSummary:
            'Kenya eTA + Tanzania separate eVisa; mandatory Yellow Fever certificate.',
          routeStops: [
            'Nairobi',
            'Masai Mara',
            'Serengeti',
            'Ngorongoro Crater',
            'Zanzibar',
          ],
        },
        'coastal-kilimanjaro-loop': {
          theme: 'Coastal & Kilimanjaro Loop',
          countries: 'Kenya + Tanzania',
          duration: '7–10 Days',
          logisticsNote:
            'Starts on Kenya’s South Coast via SGR or Moi Airport through Tsavo & Amboseli toward Kilimanjaro and Zanzibar.',
          brochurePitch:
            'Pair turquoise Indian Ocean mornings in Diani with red elephants in Tsavo West, Kilimanjaro views across Amboseli, and cross-border savannah game drives ending seamlessly at JRO or Zanzibar.',
          inclusions: [
            'Meet-and-greet airport arrival transfer in Nairobi/Mombasa and departure transfer to Kilimanjaro Airport (JRO) or shuttle to Nairobi',
            'Private 4x4 game drives in Tsavo West and Amboseli plus Tanzanian partner 4x4 transfer at Namanga/Taveta',
            'All park entry fees and 6–9 nights’ coastal and safari lodge accommodation',
            'Unlimited bottled water in the safari vehicle',
          ],
          exclusions: [
            'International flights and single-entry visas for Kenya and Tanzania',
            'Optional cultural visits (Maasai village) or hot-air balloon safaris',
            'Travel insurance and mandatory Yellow Fever documentation',
            'Tips, laundry, alcoholic beverages, and items of a personal nature',
          ],
          borderHandover:
            'Namanga / Taveta border 4x4 & local guide handover heading to Arusha and Kilimanjaro.',
          visaSummary:
            'Kenya eTA + Tanzania separate eVisa; mandatory Yellow Fever certificate.',
          routeStops: [
            'Mombasa / Diani',
            'Tsavo West',
            'Amboseli',
            'Arusha / Kilimanjaro',
            'Zanzibar',
          ],
        },
        'big-five-gorillas': {
          theme: 'Savannah & Mountain Gorillas',
          countries: 'Kenya + Uganda (or Rwanda)',
          duration: '9 Days / 8 Nights',
          logisticsNote:
            'Combines Mara Big Five game drives with direct Nairobi–Entebbe or Kigali flights and secured gorilla trekking permits.',
          brochurePitch:
            'Combine classic Big Five game drives with one of the rarest wildlife encounters on Earth. Spend three unforgettable days scanning the golden plains of Kenya’s Masai Mara for lions, leopards, and cheetahs before flying west to the misty rainforests of Uganda (or Rwanda). Hike alongside expert trackers into ancient jungle terrain to spend a magical hour face-to-face with an endangered mountain gorilla family in their natural habitat. Tailored for adventurous wildlife lovers, this itinerary pairs effortless regional flights with two once-in-a-lifetime safari experiences.',
          inclusions: [
            'One (1) Gorilla Trekking Permit per person (guaranteed and pre-booked)',
            'Masai Mara reserve fees and guided game drives in a 4x4 safari vehicle',
            'Regional one-way flight from Nairobi to Entebbe (or Kigali)',
            'Ground transfers in Uganda/Rwanda via private 4x4 vehicle',
            '8 nights’ accommodation across Nairobi, Masai Mara, and Bwindi/Volcanoes National Park',
            'All meals on safari and during the gorilla trekking extension',
            'Bottled drinking water throughout the trip',
          ],
          exclusions: [
            'International flights into Nairobi and out of Entebbe/Kigali',
            'East African Tourist Visa (covers Kenya, Uganda, and Rwanda)',
            'Porter fees during gorilla trekking (recommended) and optional golden monkey permits',
            'Travel insurance, Yellow Fever certificate, tips, and personal drinks',
          ],
          borderHandover:
            'Direct airport tarmac greeting with a dedicated Ugandan or Rwandan primate 4x4 & tracker team.',
          visaSummary:
            'One East African Tourist Visa covers Kenya, Uganda & Rwanda; Yellow Fever mandatory.',
          routeStops: [
            'Nairobi',
            'Masai Mara',
            'Entebbe',
            'Bwindi Impenetrable Forest (or Kigali → Volcanoes NP)',
          ],
        },
        'grand-east-africa-loop': {
          theme: 'Grand East Africa Loop',
          countries: 'Kenya + Tanzania + Uganda/Rwanda',
          duration: '14–21 Days',
          logisticsNote:
            'Flagship four-park overland & bush-flight expedition uniting the Great Migration, Ngorongoro caldera, and mountain gorillas.',
          brochurePitch:
            'Our signature three-nation expedition unites Kenya’s Masai Mara, Tanzania’s Serengeti & Ngorongoro Crater, and Uganda or Rwanda’s mountain gorilla sanctuaries into one coordinated bush-and-rainforest journey.',
          inclusions: [
            'Guaranteed mountain gorilla trekking permit plus all Mara, Serengeti & Ngorongoro conservation fees',
            'Meet-and-greet Nairobi arrival transfer, Isebania partner 4x4 handover, regional bush flight to Kigali/Entebbe, and departure transfer',
            '13–20 nights’ handpicked safari lodges, tented camps, and rainforest eco-lodges with full-board meals',
            'Unlimited bottled drinking water in all 4x4 safari vehicles throughout the expedition',
          ],
          exclusions: [
            'International flights plus East African Tourist Visa and separate Tanzania eVisa',
            'Optional hot-air balloon safari, golden monkey permits, or Maasai village cultural visits',
            'Recommended gorilla trek porter fees and mandatory Yellow Fever certificate & travel insurance',
            'Tips, laundry, alcoholic beverages, and items of a personal nature',
          ],
          borderHandover:
            'Isebania border partner 4x4 handover plus dedicated Kigali/Entebbe primate 4x4 crew.',
          visaSummary:
            'East African Tourist Visa (KE/UG/RW) + Tanzania separate eVisa; Yellow Fever mandatory.',
          routeStops: [
            'Nairobi',
            'Masai Mara',
            'Serengeti',
            'Ngorongoro',
            'Kigali / Volcanoes NP (or Bwindi)',
          ],
        },
      },
      builder: {
        dragHint: 'Drag stops or use the move arrows to customize your route sequence:',
        moveEarlierAria: 'Move stop earlier',
        moveLaterAria: 'Move stop later',
        resetOrderBtn: 'Reset Stop Order',
        timelineHeading: 'Chronological Journey Timeline',
        timelineSubtitle: 'Days, overnight tier & estimated inter-park transfers synced to your stop order',
        dayPrefix: 'Day',
        nightsSingular: 'night',
        nightsPlural: 'nights',
        borderBadge: 'Border Handover',
        transitHeading: 'Next Transfer',
        modes: {
          'road-4x4': 'Private 4x4 Cruiser',
          'border-handover': 'Border 4x4 Handover',
          'bush-flight': 'Regional Bush Flight',
          'coastal-sgr': 'SGR Rail / Coastal 4x4',
        },
      },
    },
    savedTrips: {
      eyebrow: 'Personal Safari Shortlist',
      heading: 'Your Saved Trips',
      subtitle:
        'Revisit packages you liked, compare live rates across currencies, or send your shortlist directly to Cradle and Trails Tours.',
      countBadge: (count) => `${count} ${count === 1 ? 'trip' : 'trips'} saved`,
      emptyTitle: 'No saved trips yet',
      emptyBody:
        'Tap "Save" on any Kenya or Serengeti package to compare favorites side-by-side and revisit them anytime.',
      emptyShortHint: 'Save packages from the list above to build your personal safari shortlist.',
      browsePackages: 'Browse Packages',
      openDrawerBtn: 'Open Saved Trips',
      bookAndPay: 'Book & Pay',
      selectForBooking: 'Select in Booking Form',
      removeAriaPrefix: 'Remove from Saved Trips',
      removeLabel: 'Remove',
      clearAll: 'Clear All',
      askBenWhatsApp: (count) => `Inquire About ${count} Saved`,
      perGuestDeposit: (depositFormatted) => `30% deposit: ${depositFormatted}`,
      closeAria: 'Close Saved Trips panel',
      jumpToSection: 'View full shortlist section',
    },
    weather: {
      eyebrow: 'Regional Climate Forecast',
      elevationUnit: 'm elev.',
      currentLabel: 'Current Conditions',
      highLowLabel: 'Day / Night',
      humidityLabel: 'Humidity',
      windLabel: 'Wind',
      sunshineLabel: 'Sunshine',
      waterTempLabel: 'Ocean Temp',
      outlookLabel: '4-Day Regional Outlook',
      dayLabels: ['Today', 'Day 2', 'Day 3', 'Day 4'],
      rainChanceShort: (pct) => `${pct}% rain`,
      packingTipLabel: 'Field Packing Note',
      conditions: {
        clear: 'Clear & Sunny',
        'partly-cloudy': 'Partly Cloudy',
        'scattered-showers': 'Afternoon Showers',
        'coastal-breeze': 'Warm Coastal Breeze',
      },
      seasons: {
        'dry-sunny': 'Peak Dry Wildlife Season',
        'short-rains': 'Green Short-Rains Transition',
        'warm-humid': 'Warm Festive & Calving Season',
        'long-rains': 'Lush Long-Rains Season',
      },
      regions: {
        'northern-tanzania': {
          regionName: 'Northern Tanzania Plains · Serengeti',
          microclimate: 'Open Savanna Plateau',
          packingTip: 'Cool 6 AM open-4x4 starts followed by warm afternoon plains — layer a windproof fleece over breathable khaki.',
        },
        'maasai-mara': {
          regionName: 'Rift Valley Highlands · Maasai Mara',
          microclimate: 'Highland Savanna Reserve',
          packingTip: 'High-altitude mornings dip near 12°C — pack a warm dawn pullover, sun hat, and light rain shell.',
        },
        'amboseli-kilimanjaro': {
          regionName: 'Southern Basin · Amboseli & Kilimanjaro',
          microclimate: 'Dry Alpine Foothills',
          packingTip: 'Crisp dawn visibility of Kilimanjaro with dry dusty midday drives — bring polarized sunglasses and scarf.',
        },
        'tsavo-bush': {
          regionName: 'Tsavo East & West Bushland',
          microclimate: 'Warm Semi-Arid Savanna',
          packingTip: 'Warm bushland afternoons around 31°C — pack light breathable linens, SPF 50+, and plenty of water.',
        },
        'south-coast': {
          regionName: 'Kenya South Coast · Diani & Wasini Reef',
          microclimate: 'Tropical Indian Ocean Breeze',
          packingTip: 'Calm turquoise water near 27°C — bring reef-safe sunscreen, polarized glasses, and swim shoes for dhow trips.',
        },
        'north-coast': {
          regionName: 'Kenya North Coast · Watamu & Lamu',
          microclimate: 'Monsoon Coral Archipelago',
          packingTip: 'Warm ocean trade winds and breezy evenings — pack airy cottons, sun protection, and reef snorkeling gear.',
        },
      },
    },
    loyalty: {
      eyebrow: 'Returning Traveler Circle',
      heading: 'Safari Loyalty Status',
      subtitle:
        'Every safari reservation or deposit request on your profile advances your tier and unlocks returning-guest perks.',
      navbarAria: (tierLabel, count) =>
        `Loyalty tier: ${tierLabel} (${count} past ${count === 1 ? 'booking' : 'bookings'})`,
      bookingsCountLabel: (count) =>
        `${count} ${count === 1 ? 'recorded booking' : 'recorded bookings'}`,
      progressNextLabel: (remaining, nextTier) =>
        `${remaining} more ${remaining === 1 ? 'trip' : 'trips'} to reach ${nextTier}`,
      maxTierReached: 'Highest returning-traveler tier unlocked',
      activePerkLabel: 'Current Member Benefit',
      milestonesHeading: 'Tier Milestones',
      unlockedBadge: 'Unlocked',
      currentBadge: 'Current',
      lockedBadge: (min) => `At ${min}+ ${min === 1 ? 'booking' : 'bookings'}`,
      historyHeading: 'Your Safari Booking History',
      emptyHistoryTitle: 'No Past Bookings Yet',
      emptyHistoryBody:
        'Complete a safari booking request or payment checkout to unlock Savannah Silver perks immediately.',
      bookFirstBtn: 'Book Your First Safari',
      bookAgainBtn: 'Book Next Expedition',
      askBenLoyaltyBtn: 'Claim Member Perks on WhatsApp',
      clearHistoryBtn: 'Reset Local History',
      closeAria: 'Close loyalty profile drawer',
      guestCountShort: (count) => `${count} ${count === 1 ? 'guest' : 'guests'}`,
      tiers: {
        explorer: {
          name: 'New Explorer',
          shortLabel: 'Explorer',
          perkHeadline: 'Welcome Rate · CRADLE10 Eligible',
          perkDescription:
            'Your first safari booking automatically promotes you to Savannah Silver returning perks.',
          requirementLabel: '0 bookings',
        },
        silver: {
          name: 'Savannah Silver',
          shortLabel: 'Silver',
          perkHeadline: '5% Return Rate + Priority SGR / Airport Pickup',
          perkDescription:
            'Returning travelers with 1–2 trips enjoy complimentary Mombasa/Nairobi priority ground transfers.',
          requirementLabel: '1–2 bookings',
        },
        gold: {
          name: 'Serengeti Gold',
          shortLabel: 'Gold',
          perkHeadline: '10% Loyalty Privilege + Sunset Sundowner',
          perkDescription:
            'Guests with 3–4 bookings receive preferred Mara & Serengeti camp placement plus a private bush sundowner.',
          requirementLabel: '3–4 bookings',
        },
        platinum: {
          name: 'Kilimanjaro Platinum',
          shortLabel: 'Platinum',
          perkHeadline: '15% Returning Circle + Complimentary Room Upgrade',
          perkDescription:
            '5+ journeys unlock our Cradle and Trails Tours priority desk, complimentary suite upgrades when open, and flexible holds.',
          requirementLabel: '5+ bookings',
        },
      },
      referral: {
        heading: 'Traveler Referral & Loyalty Points',
        subtitle: 'Share your personal referral link—referred bookings earn +150 bonus loyalty points.',
        yourCodeLabel: 'Your Referral Code',
        regenerateBtn: 'New Code',
        copyLinkBtn: 'Copy Referral Link',
        copiedLinkBtn: 'Link Copied ✓',
        shareWhatsAppBtn: 'Share on WhatsApp',
        pointsStatLabel: 'Loyalty Points',
        referredCountLabel: 'Referred Bookings',
        bonusRuleHint: 'Base rate: 1 pt per $10 booked + 150 bonus pts when a referral code is applied.',
        bookingInputLabel: 'Referral Code (Optional +150 pts)',
        bookingInputPlaceholder: 'e.g. CRADLE-MARA204',
        appliedBadge: '+150 bonus loyalty pts unlocked',
        pointsBadge: (points) => `+${points} pts`,
        referredByTag: (code) => `Ref: ${code}`,
        clearAppliedBtn: 'Clear',
      },
    },
    footer: {
      tagline: 'Discover the Cradle, Trails of Wonder',
      summary:
        'Best of Kenya Bush, Beach & Serengeti safaris. Founded in 2020 by Cradle and Trails Tours in Mombasa, Kenya.',
      explore: 'Explore',
      packagesLink: 'Safari & Coast Packages',
      savedTripsLink: 'Saved Trips Shortlist',
      calendarLink: 'Live Availability Calendar',
      mapsLink: 'Safari Route Maps',
      galleryLink: 'Field Photography Gallery',
      blogLink: 'Safari Field Journal',
      aiAgentLink: '24/7 AI Workforce (4 Agents)',
      carbonLink: 'Carbon Footprint & Eco-Offsets',
      reviewsLink: 'Traveler Reviews & Ratings',
      requirementsLink: 'Essential Travel Requirements',
      packingLink: 'Smart Packing Assistant',
      faqLink: 'FAQ & Booking Policy',
      leadershipLink: 'Our Leadership Team',
      devDiagnosticsBtn: 'Developer Diagnostics',
      contactDesk: 'Contact Desk',
      quickCallBtn: 'Quick Call',
      quickCallAria: 'Quick Call Cradle and Trails Tours booking office (+254 799 558 380)',
      hours: 'Mombasa, Kenya · Mon–Sun 7am–10pm',
      googleReview: 'Leave a Google Review',
      copyright: '© 2026 Cradle and Trails Tours · Licensed Tour Operator.',
      paymentsAccepted: 'M-Pesa · Card · PayPal · Bank Transfer Accepted',
    },
    brochure: {
      buttonLabel: 'PDF Brochure',
      buttonAria: (title) => `Open and download PDF brochure for ${title}`,
      modalTitle: 'Printable Safari Brochure',
      closeAria: 'Close brochure preview',
      docEyebrow: 'Official Safari & Coastal Brochure',
      preparedLabel: 'Prepared',
      currencyLabel: 'Quote Currency',
      overviewHeading: 'Expedition Overview',
      pricingHeading: 'Pricing Breakdown & Deposit Schedule',
      baseRateRow: 'Package Base Rate',
      sharedRoomRow: 'Rooming: Shared Twin',
      privateRoomRow: 'Private Rooming Upgrade',
      optionalUpgradeNote: 'Optional private upgrade',
      promoRow: 'Promo Code Discount',
      addOnPrefix: 'Optional Add-On',
      estimatedTotalRow: 'Estimated Group Total',
      deposit30Row: '30% Deposit to Lock Dates',
      balanceDueRow: 'Remaining 70% Balance (due 7 days pre-departure)',
      tierComparisonNote: 'Standard Route Tier Reference',
      itineraryHeading: 'Day-by-Day Itinerary & Highlights',
      dayPrefix: 'Day',
      inclusionsHeading: 'What Is Included',
      exclusionsHeading: 'What Is Excluded',
      logisticsHeading: 'Cross-Border Handover, Visas & Health Notice',
      pageLabel: 'Page',
      travelersUnit: 'travelers',
      guestUnit: 'guest',
      sharedRoomLabel: 'Shared Twin Rooming',
      privateRoomLabel: 'Private Single / Solo Rooming',
      stageDeparture: 'Arrival & Launch',
      stageSector: 'Safari Circuit Sector',
      stageFinale: 'Extension & Finale',
      configureLabel: 'Customize quote before download',
      travelersLabel: 'Travelers',
      roomingLabel: 'Rooming',
      budgetTierLabel: 'Lodge & Style Tier',
      downloadPdfBtn: 'Download PDF Brochure',
      downloadedBadge: 'PDF Downloaded ✓',
      bookThisBtn: 'Proceed to Booking',
      renderedHint: 'Rendered directly in your browser as a multi-page A4 PDF — no external account required.',
    },
    gallerySection: {
      eyebrow: 'Field Photography Showcase',
      heading: 'Kenya & Tanzania From the Savanna to the Reef',
      subtitle:
        'Filter moments across East African wildlife reserves, Indian Ocean dhows, and our Mombasa-led field team. Click any frame to inspect full screen.',
      filterAria: 'Filter gallery photography by theme',
      tabs: {
        all: 'All Photos',
        bush: 'Bush & Wildlife',
        coast: 'Coast & Dhow',
        team: 'Field Team',
      },
      viewPhotoAria: 'Inspect full-size photo',
      prevAria: 'Previous photo',
      nextAria: 'Next photo',
      closeAria: 'Close lightbox viewer',
      planFromPhotoBtn: 'Book This Region',
      showingCount: (visible, total) => `Showing ${visible} of ${total} field photographs`,
    },
    blog: {
      eyebrow: 'East Africa Field Journal',
      heading: 'Safari Planning Notes From Our Mombasa Desk',
      subtitle:
        'Practical insights on Great Migration timing, Kenya–Tanzania border handovers, bush-to-beach connections, and soft-bag bush flight rules.',
      filterAria: 'Filter field journal articles by category',
      tabs: {
        all: 'All Guides',
        wildlife: 'Wildlife & Packing',
        borders: 'Borders & Logistics',
        coast: 'Coast & Combos',
      },
      categoryLabels: {
        wildlife: 'Wildlife & Packing',
        borders: 'Borders & Logistics',
        coast: 'Coast & Combos',
      },
      minReadSuffix: 'min read',
      readArticleBtn: 'Read Full Guide',
      closeAria: 'Close article reader',
      takeawaysTitle: 'Key Field Takeaways',
      bookRouteBtn: 'Book Featured Package',
      brochureBtn: 'PDF Brochure',
      articles: {
        'blog-migration-timing': {
          title: 'Timing the Great Migration: Masai Mara vs. Serengeti River Crossings',
          excerpt:
            'How rainfall corridors move 1.5 million wildebeest and zebra across northern Tanzania and southern Kenya from June through October.',
          paragraphs: [
            'Most guests picture a single weekend crossing, yet the Great Migration is a continuous clockwise loop between Serengeti and the Masai Mara. From July through September, giant herds gather along the Mara River crossings, drawing dense pride territories and Nile crocodiles.',
            'Early green-season departures in January through March shift south toward Ndutu and central Seronera for calving season, offering dramatic predator-prey sightings with lighter vehicle traffic and value camp rates.',
            'Booking both parks on one cross-border circuit gives you two ecosystems in one journey rather than gambling on a single valley.',
          ],
          takeaways: [
            'Peak Mara River crossing months run late July through October.',
            'Combine Serengeti Seronera & Masai Mara Triangle for maximum herd density.',
            'Pre-book tented camps 4–6 months ahead for peak dry-season departures.',
          ],
          relatedLabel: 'Featured Circuit: Kenya & Tanzania Combo',
        },
        'blog-border-handovers': {
          title: 'Crossing Isebania & Namanga: 4x4 Vehicle Handovers, Visas & Yellow Fever',
          excerpt:
            'What actually happens when crossing overland between Kenya and Tanzania—and how our partner 4x4 handover avoids delays.',
          paragraphs: [
            'Regional park licensing rules prohibit foreign-registered safari vehicles from operating freely across national reserves without specialized commercial permits. Rather than leaving guests unsure at immigration, our crews coordinate right at Namanga or Isebania.',
            'Your Kenyan driver-guide clears luggage directly to your waiting Tanzanian 4x4 Land Cruiser and veteran Serengeti naturalist while immigration stamps your e-Visa and verifies your Yellow Fever vaccination card.',
            'Having printed lodge confirmations and crisp post-2013 USD notes cuts border processing to roughly 30–40 minutes.',
          ],
          takeaways: [
            'East African Tourist Visa covers Kenya, Uganda, and Rwanda (Tanzania requires its own e-Visa).',
            'Carry an official Yellow Fever certificate issued at least 10 days before crossing.',
            'Guaranteed partner 4x4 handover waiting steps from immigration.',
          ],
          relatedLabel: 'Featured Circuit: Serengeti, Tanzania',
        },
        'blog-bush-to-beach': {
          title: 'Bush to Beach in 6 Days: Pairing Morning Game Drives With Diani Reefs',
          excerpt:
            'How direct Ukunda bush flights and Mombasa SGR links turn dust-gold savanna mornings into afternoon Indian Ocean swims.',
          paragraphs: [
            'After three exhilarating days waking at 5:45 AM for Maasai Mara sunrise drives, few travelers want a long multi-day transfer just to reach the coast. Direct coastal flight hops from the Mara airstrip to Ukunda drop you 15 minutes from Diani Beach before sunset.',
            'Once along the South Coast, slow down with Wasini Island wooden dhow sailing into Kisite-Mpunguti Marine Park—where spinner dolphins regularly bow-ride alongside traditional sails.',
          ],
          takeaways: [
            'Combine 3 nights in Masai Mara with 3 nights along Diani’s coral lagoon.',
            'Add a full-day Wasini dolphin dhow & Kisite snorkel trip directly on arrival.',
            'Available by scheduled bush flight or scenic SGR train + 4x4 combo.',
          ],
          relatedLabel: 'Featured Circuit: Bush & Beach Combo',
        },
        'blog-packing-light-flights': {
          title: 'What to Pack for a 4x4 Land Cruiser & 15 kg Light Aircraft in East Africa',
          excerpt:
            'Why soft-sided duffels matter for bush airstrips, why plastic carrier bags are banned, and layering for 6:00 AM open-roof drives.',
          paragraphs: [
            'Every domestic Cessna Caravan flying to Masai Mara, Amboseli, or Diani enforces a strict 15 kg per-person total baggage limit in flexible, soft-sided duffel bags—hard-shell rollers simply will not fit the belly pods.',
            'Both Kenya and Tanzania also strictly ban single-use plastic shopping bags at airports and park gates. Neutral khaki, olive, and sand layers plus a fleece windbreaker handle chilly dawn departures before midday warmth sets in.',
          ],
          takeaways: [
            'Pack a soft-sided 15 kg duffel bag (plus compact camera daypack).',
            'Zero single-use plastic bags or recreational drones inside parks.',
            'Bring reef-safe SPF 50+, polarized sunglasses, and a UK 3-pin Type-G adapter.',
          ],
          relatedLabel: 'Featured Circuit: Bush Safari',
        },
      },
    },
    aiAgent: {
      eyebrow: 'Cradle & Trails Agentic Workforce',
      heading: 'Four Specialized AI Agents Working 24/7 Behind Your Safari',
      subtitle:
        'Deploy our action-taking AI workforce across 24/7 quotes, WhatsApp lead follow-ups & CRM logging, Kenyan 4x4 driver dispatch, and seasonal marketing—while Cradle and Trails Tours guides lead every safari on the ground.',
      workforceSubtitle: 'Select an agent below to run live tools, log CRM leads, or generate dispatches:',
      agentName: 'Mara',
      agentRole: '24/7 Inquiry & Quote Agent · Mombasa Desk',
      highlights: [
        'Live package & multi-currency quotes (USD, EUR, KES, TZS) with CRADLE10 promo check',
        'Kenya + Tanzania border 4x4 handover, visa & Yellow Fever verification',
        '1-click action buttons to pre-fill booking, open PDF brochures, or save trips',
      ],
      starterHeading: 'Run an Instant Agent Task',
      starterPrompts: [
        {
          label: '6-day Bush & Beach quote for 2',
          prompt:
            'Quote Bush & Beach Combo for 2 travelers in Private rooming with CRADLE10 promo and a Masai Mara hot-air balloon.',
        },
        {
          label: 'Best Serengeti + Mara cross-border route',
          prompt:
            'Compare the Kenya + Tanzania cross-border circuits, border 4x4 handovers, and visa requirements for December.',
        },
        {
          label: 'Short coast & wildlife trip under $600',
          prompt:
            'Which Kenya safari or coastal packages under $600 per guest can I book for 4 travelers?',
        },
        {
          label: 'Check Dec 24 availability & packing rules',
          prompt:
            'Is Dec 24, 2026 open for departure and what are the luggage limits and health rules?',
        },
      ],
      greeting:
        'Jambo! I am Mara, your 24/7 Inquiry & Quote Agent. Share your travel dates, group size, or budget—I will build a custom Kenya or Tanzania itinerary, calculate an itemized quote, and prepare instant booking actions.',
      contextBanner: (travelers, currency, date) =>
        `Synced: ${travelers} ${travelers === 1 ? 'traveler' : 'travelers'} · ${currency} · Target date ${date}`,
      inputLabel: 'Give the selected agent a safari task, quote, dispatch, or campaign request',
      inputPlaceholder:
        'e.g. Quote 6-day Maasai Mara & Diani for 4 guests or schedule SGR Miritini pickup...',
      sendBtn: 'Run Agent',
      thinkingLabel: 'Agent is executing tools & preparing deliverables…',
      clearChatBtn: 'New Thread',
      actionsHeading: 'Executable Actions & Deliverables',
      askWhatsAppFallback: 'Message Cradle & Trails Desk on WhatsApp',
      serviceNoticePrefix: 'AI Service Notice:',
      workspaceTabs: {
        chat: 'Agent Desk',
        log: 'CRM & Dispatch Log',
        stack: 'WhatsApp & Stack Setup',
      },
      roles: {
        'inquiry-quote': {
          orderLabel: '01',
          title: '24/7 Inquiry & Quote',
          agentName: 'Mara',
          roleTitle: '24/7 Inquiry & Quote Agent · Website & WhatsApp',
          channelLabel: 'Website + WhatsApp Quotes',
          summary:
            'Qualifies dates, group size, and rooming while Kenya sleeps, drafts custom Mara/Diani/Serengeti routes, and calculates 30% deposits.',
          greeting:
            'Jambo! I am Mara, your 24/7 Inquiry & Quote Agent. Tell me your preferred parks, travel dates, and group size—I will quote your trip in USD, EUR, KES, or TZS and unlock 1-click booking actions.',
          highlights: [
            '24/7 website & WhatsApp qualification across Kenya, Tanzania, and Zanzibar routes',
            'Instant multi-currency quotes with Shared Twin vs Private upgrade and CRADLE10 promo',
            '1-click Pre-fill Booking, PDF Brochure, and 30% Deposit Checkout triggers',
          ],
          starterPrompts: [
            {
              label: '6-day Bush & Beach quote for 2',
              prompt:
                'Quote Bush & Beach Combo for 2 travelers in Private rooming with CRADLE10 promo and a Masai Mara hot-air balloon.',
            },
            {
              label: 'Best Serengeti + Mara cross-border route',
              prompt:
                'Compare the Kenya + Tanzania cross-border circuits, border 4x4 handovers, and visa requirements for December.',
            },
            {
              label: 'Short coast & wildlife trip under $600',
              prompt:
                'Which Kenya safari or coastal packages under $600 per guest can I book for 4 travelers?',
            },
            {
              label: 'Check Dec 24 availability & visa rules',
              prompt:
                'Is Dec 24, 2026 open for departure and what are the eTA, Yellow Fever, and 15 kg luggage rules?',
            },
          ],
        },
        'booking-followup': {
          orderLabel: '02',
          title: 'Lead Follow-Up & CRM',
          agentName: 'Zuri',
          roleTitle: 'Lead Follow-Up & Booking Concierge · WhatsApp & Sheets CRM',
          channelLabel: 'WhatsApp Follow-Up + CRM',
          summary:
            'Follows up on unbooked quotes, sends 30% deposit & 7-day balance reminders, and logs passport/flight arrivals to CRM Sheets.',
          greeting:
            'Jambo! I am Zuri, your Lead Follow-Up & Booking Agent. Give me a traveler inquiry or pending quote—I will calculate their 30% deposit vs 70% balance, draft a WhatsApp reminder, collect flight/passport details, and log the CRM record.',
          highlights: [
            'Automated quote follow-ups, 30% M-Pesa/Card deposit links & 7-day balance reminders',
            'Structured collection of passport 6-month validity & JKIA/Moi/SGR arrival flights',
            'Direct CRM / Google Sheets row logging & 1-click WhatsApp follow-up handoff',
          ],
          starterPrompts: [
            {
              label: 'Follow up on unbooked Mara quote',
              prompt:
                'Create a follow-up plan for traveler Elena Meyer (+49 170 4421, elena@example.com) on Bush & Beach Combo for 2 guests with CRADLE10, collecting flight arrival & passport details.',
            },
            {
              label: 'Log a 4-guest Serengeti lead to CRM',
              prompt:
                'Log a new CRM sheet record for family lead David Kamau (+254 712 889900) interested in Serengeti Tanzania for 4 guests in Shared Twin.',
            },
            {
              label: 'Send 7-day balance & arrival reminder',
              prompt:
                'Prepare a pre-departure follow-up plan for Kenya & Tanzania Combo reminding guests about the 70% balance 7 days prior and Yellow Fever cards.',
            },
            {
              label: 'Draft festive Christmas deposit nudge',
              prompt:
                'Build a deposit follow-up WhatsApp message for a couple eyeing the Christmas Package before peak lodges fill.',
            },
          ],
        },
        'ops-dispatch': {
          orderLabel: '03',
          title: 'Operations & Dispatch',
          agentName: 'Juma',
          roleTitle: 'Operations & 4x4 Driver Dispatch Agent · Ground Logistics',
          channelLabel: 'Calendar (.ics) + Drivers',
          summary:
            'Generates driver & guide dispatch briefs, verifies Isebania/Namanga 4x4 handovers, and exports Calendar (.ics) pickup events.',
          greeting:
            'Jambo! I am Juma, your Operations & Driver Dispatch Agent. Share departure dates, pickup points (JKIA, Moi Airport, SGR Miritini, or Diani), and guest count—I will generate driver briefings and downloadable Calendar (.ics) events.',
          highlights: [
            'Coordinated Mombasa Moi Airport, SGR Miritini & Nairobi JKIA pickup scheduling',
            'Kenya–Tanzania Isebania & Namanga 4x4 Land Cruiser border handover verification',
            'Downloadable Calendar (.ics) dispatch events & WhatsApp briefs for Kenyan guides',
          ],
          starterPrompts: [
            {
              label: 'Dispatch SGR Miritini pickup @ 08:15',
              prompt:
                'Create an operations dispatch brief for Coastal Explorer departing 2026-12-20 for 4 guests picking up at SGR Miritini Terminus at 08:15 with driver Hassan.',
            },
            {
              label: 'Verify Isebania 4x4 cross-border handover',
              prompt:
                'Schedule an operations brief for Kenya & Tanzania Combo on 2026-12-22 for 2 guests from Nairobi JKIA at 07:00 including Isebania border handover checks.',
            },
            {
              label: 'Check Dec 24 & Dec 30 availability',
              prompt:
                'Check departure availability on 2026-12-24 and 2026-12-30 and prepare alternative dispatch readiness notes.',
            },
            {
              label: 'Generate Bush Safari park gate brief',
              prompt:
                'Draft a 06:30 driver dispatch & Calendar event for Bush Safari at Tsavo East Bachuma Gate for 3 guests.',
            },
          ],
        },
        'marketing-content': {
          orderLabel: '04',
          title: 'Marketing & Content',
          agentName: 'Amani',
          roleTitle: 'Seasonal Marketing & Content Agent · GBP, Instagram & Blog',
          channelLabel: 'GBP, IG & Blog Copy',
          summary:
            'Writes publish-ready Google Business updates, Instagram captions, WhatsApp promos, and seasonal safari blog outlines.',
          greeting:
            'Jambo! I am Amani, your Marketing & Content Agent. Tell me which circuit, promo, or season to highlight—I will pull live rates and craft ready-to-post Google Business updates, Instagram captions, or blog outlines.',
          highlights: [
            'Google Business Profile posts highlighting peak migration & Diani seasonal packages',
            'Instagram captions (@cradleandtrailstours) with live converted rates & CRADLE10',
            'SEO-ready safari blog outlines & WhatsApp VIP broadcast campaigns with 1-click copy',
          ],
          starterPrompts: [
            {
              label: 'Draft Google Business festive update',
              prompt:
                'Draft a Google Business Profile update promoting Christmas Package with CRADLE10 promo code and 30% deposit booking.',
            },
            {
              label: 'Write Serengeti + Mara Instagram caption',
              prompt:
                'Write an engaging Instagram caption for Kenya & Tanzania Combo showcasing the Great Migration and local Kenyan guides.',
            },
            {
              label: 'Create Bush & Beach blog outline',
              prompt:
                'Draft a seasonal blog outline comparing Maasai Mara game drives paired with Diani Beach recovery days.',
            },
            {
              label: 'Write VIP WhatsApp seasonal broadcast',
              prompt:
                'Write a short WhatsApp broadcast promoting New Year Package for returning safari travelers.',
            },
          ],
        },
      },
      quickActions: {
        crmTitle: 'Quick Lead & Arrival Logger ("Cradle & Trails Leads")',
        guestNameLabel: 'Guest Full Name',
        guestNamePlaceholder: 'e.g. Sarah Jenkins',
        contactLabel: 'WhatsApp / Phone',
        contactPlaceholder: 'e.g. +44 7700 900123',
        emailLabel: 'Email',
        emailPlaceholder: 'guest@example.com',
        departureCityLabel: 'Departure City',
        departureCityPlaceholder: 'e.g. Nairobi JKIA / Mombasa',
        budgetLevelLabel: 'Budget Level',
        budgetOptions: {
          budget: 'Budget',
          midRange: 'Mid-Range',
          luxury: 'Luxury',
        },
        arrivalLabel: 'Flight / Hotel Pickup Note',
        arrivalPlaceholder: 'e.g. KQ101 JKIA 06:30 · Passport OK',
        logLeadBtn: 'Log Lead & Prepare Follow-Up',
        dispatchTitle: 'Quick 4x4 Driver & Calendar (.ics) Dispatch',
        pickupLocationLabel: 'Pickup Point',
        pickupLocationPlaceholder: 'e.g. SGR Miritini / Mombasa Moi Airport',
        pickupTimeLabel: 'Pickup Time (EAT)',
        driverLabel: 'Assigned Guide / Driver',
        driverPlaceholder: 'e.g. Senior KPSGA Driver-Guide',
        dispatchBtn: 'Generate Dispatch & Calendar (.ics)',
      },
      logView: {
        emptyTitle: 'No Workforce Executions Logged Yet',
        emptyBody:
          'Ask any of the 4 AI agents to quote, follow up, dispatch, or draft copy—or use the quick CRM & Dispatch actions below to populate your exportable Google Sheets log.',
        exportCsvBtn: 'Export "Cradle & Trails Leads" CSV',
        clearLogBtn: 'Clear Log',
        downloadIcsBtn: 'Download .ics',
        sendWhatsAppBtn: 'Open WhatsApp',
        ownerWhatsAppAlertBtn: 'WhatsApp Owner Alert',
        ownerEmailAlertBtn: 'Email Owner Alert',
        copyDraftBtn: 'Copy Text',
        copiedLabel: 'Copied ✓',
        countLabel: (n) => `${n} logged`,
      },
      crmDesk: {
        pipelineLeadsLabel: 'CRM Leads',
        pipelineValueLabel: 'Pipeline Value',
        depositsDueLabel: '30% Deposits Due',
        activeDispatchesLabel: '4x4 Dispatches',
        searchPlaceholder: 'Search guest, ref, flight, package, or driver…',
        filterAll: 'All Records',
        filterCrm: 'CRM Leads',
        filterDispatch: '4x4 Dispatches',
        filterMarketing: 'Campaigns',
        allStagesOption: 'All Stages',
        stageLabel: 'Pipeline Stage',
        dispatchStatusLabel: 'Dispatch Status',
        stages: {
          new_lead: 'New Lead',
          quote_sent: 'Quote Sent',
          deposit_pending: 'Deposit Pending',
          confirmed_dispatch: 'Confirmed Dispatch',
          completed: 'Completed',
          campaign_ready: 'Campaign Ready',
        },
        dispatchStatuses: {
          scheduled: 'Scheduled',
          en_route: 'Driver En Route',
          picked_up: 'Guest Picked Up',
          completed: 'Drop-Off Complete',
        },
        vehicleLabel: 'Safari Vehicle',
        flightRefLabel: 'Flight / SGR Ref',
        flightRefPlaceholder: 'e.g. KQ604 or SGR 08:00',
        travelDateLabel: 'Travel Date',
        travelersLabel: 'Guests',
        roomingLabel: 'Rooming',
        sharedTwin: 'Shared Twin',
        privateRoom: 'Private Room',
        notesLabel: 'Operator Notes',
        notesPlaceholder: 'Passport check, lodge requests, dietary notes…',
        liveQuoteLabel: 'Live Estimate',
        autoIcsLabel: 'Auto-download Calendar (.ics) on dispatch log',
        convertToDispatchBtn: 'Convert to 4x4 Dispatch',
        copyDispatchBriefBtn: 'Copy Dispatch Brief',
        deleteRecordBtn: 'Remove',
        noFilterMatches: 'No CRM or dispatch entries match your current filter.',
        resetFiltersBtn: 'Reset Filters',
        syncedStatusLabel: 'Synced to Cradle & Trails Desk',
      },
      stackView: {
        heading: '4-Step AI Chat & WhatsApp Setup Blueprint',
        intro:
          'Launch an accurate AI travel workforce without making up prices or routes—grounded in Cradle & Trails Tours rates, system qualification rules, and automated Google Sheets + owner alerts.',
        channelsTitle: 'Website & WhatsApp AI Channels',
        channelsBody:
          'Connect Chatbase or Tidio (Lyro) with cradletrailstours.com, or pair ManyChat / Respond.io with a dedicated WhatsApp Business API SIM.',
        workflowTitle: 'Automated Lead Capture & Alerts',
        workflowBody:
          'Connect form/chat submissions to a "Cradle & Trails Leads" Google Sheet and instant Gmail / WhatsApp owner alerts via Zapier or Make.com.',
        step1Title: '01. Verified Knowledge Base & Pricing Reference (No Invented Rates)',
        step1Body:
          'Grounded in Core Packages (from 3-Day Maasai Mara Group Safari $350 / KES 45,000, Wasini Dolphin Tour KES 14,000, Zanzibar 4-Day Package & Mombasa/Nairobi transfers), Park Fees/4x4/Meal Inclusions & Exclusions, and Seasons/eTA/Deposit/Cancellation FAQs.',
        downloadKbBtn: 'Download Knowledge Base (.md)',
        copyKbBtn: 'Copy Knowledge Base',
        step2Title: '02. Pick Your AI Chat & WhatsApp Platform (1 Hour)',
        step2WebTitle: 'Website + WhatsApp Together: Chatbase or Tidio (Lyro)',
        step2WebBody:
          'Paste cradletrailstours.com, upload the Knowledge Base / pricing PDF, and embed the live chat widget onto your website in 5 minutes.',
        step2WaTitle: 'WhatsApp-First Leads: ManyChat or Respond.io',
        step2WaBody:
          'Connect to a dedicated WhatsApp Business API number using a separate SIM from personal WhatsApp for 24/7 qualification.',
        step3Title: '03. Copy-Ready System Prompt Instructions',
        step3Body:
          'Collects (1) travel dates, (2) adults/children count, (3) departure city, and (4) budget level (budget, mid-range, luxury), then hands off to a human specialist for an official quote.',
        copyPromptBtn: 'Copy System Prompt',
        step4Title: '04. Automate Lead Capture & Instant Owner Alerts (30 Min)',
        step4TriggerLabel: 'Trigger: Traveler submits name, email/WhatsApp, travel dates, group size, departure city & budget level.',
        step4Action1Label: 'Action 1: Automatically saves the qualified row into the "Cradle & Trails Leads" Google Sheet.',
        step4Action2Label: 'Action 2: Sends an instant Gmail (cradleandtrailstours@gmail.com) or WhatsApp alert so the Cradle and Trails Tours desk can close the booking personally.',
        openLeadLogBtn: 'Open "Cradle & Trails Leads" Logger',
        schemaLabel: 'Zapier / Make.com & Google Sheets Webhook JSON',
        goToBookingBtn: 'Open Booking & Deposit Desk',
      },
    },
    testimonials: {
      eyebrow: 'Verified Traveler Trust',
      heading: 'Guest Ratings & Field Testimonials',
      subtitle:
        'Read real trip feedback from families, honeymooners, and migration explorers across Kenya and Tanzania—or rate your own journey with Cradle and Trails Tours.',
      averageOutOfFive: 'out of 5.0',
      basedOnReviews: (count) => `Based on ${count} traveler ${count === 1 ? 'review' : 'reviews'}`,
      recommendedBadge: (pct) => `${pct}% guests rate 4★ or 5★`,
      starRowLabel: (stars) => `${stars}★`,
      clearStarFilter: 'Show all stars',
      packageFilterLabel: 'Filter by package',
      allPackagesOption: 'All Safari & Coastal Packages',
      minRatingLabel: 'Minimum rating',
      allRatingsOption: 'All Ratings',
      fourPlusOption: '4★ & Up',
      fiveOnlyOption: '5★ Only',
      sortLabel: 'Sort reviews',
      sortRecent: 'Most Recent',
      sortHighest: 'Highest Rated',
      sortHelpful: 'Most Helpful',
      showingReviewsCount: (visible, total) => `Showing ${visible} of ${total} reviews`,
      verifiedGuestBadge: 'Verified Safari Guest',
      communityGuestBadge: 'Traveler Submission',
      helpfulBtn: 'Helpful',
      helpfulDoneBtn: 'Marked Helpful',
      bookSafariBtn: 'Book This Itinerary',
      writeReviewBtn: 'Rate & Write a Review',
      closeFormBtn: 'Close Review Form',
      formTitle: 'Share Your Cradle & Trails Experience',
      formSubtitle: 'Your rating updates our live traveler score and helps future guests plan with confidence.',
      nameLabel: 'Your Name',
      namePlaceholder: 'e.g. Maya Patel',
      locationLabel: 'City / Country',
      locationPlaceholder: 'e.g. London, UK',
      packageLabel: 'Package Traveled',
      travelMonthLabel: 'Travel Month',
      travelMonthPlaceholder: 'e.g. November 2026',
      ratingLabel: 'Your Overall Star Rating',
      starAria: (stars) => `Rate ${stars} out of 5 stars`,
      commentLabel: 'Your Review',
      commentPlaceholder:
        'Tell fellow travelers about your guide, lodges, game drives, coastal transfers, or booking experience…',
      submitReviewBtn: 'Publish Review',
      submittedBanner: 'Asante! Your review is live and included in our overall rating.',
      emptyFilteredText: 'No reviews match the selected package or star rating filter.',
      resetFiltersBtn: 'Reset Review Filters',
      validation: {
        name: 'Please enter your name (at least 2 characters).',
        location: 'Please share your city or country.',
        packageId: 'Please choose which safari package you took.',
        rating: 'Please select a star rating from 1 to 5.',
        comment: 'Please write at least 12 characters describing your trip.',
      },
    },
    packing: {
      eyebrow: 'Destination-Synced Gear & Health Planner',
      heading: 'Smart Packing Assistant',
      subtitle:
        'Automatically tailored to the destinations in your Saved Trips shortlist and target travel season—covering malaria prevention, Type G plug adapters, 15 kg bush-flight duffels, and coastal essentials.',
      previewTripsFallback: 'Bush & Beach + Kenya–Tanzania Overview',
      savedSyncedBanner: (titles) =>
        `Tailored live to your Saved Trips: ${titles}`,
      emptyPreviewBanner:
        'Showing our flagship Bush & Beach + Serengeti overview because your Saved Trips list is empty—toggle any destination below or bookmark a package above to re-tailor instantly.',
      quickToggleHeading: 'Toggle Saved Destinations to Tailor Checklist',
      regionalBriefHeading: 'Region-Specific Essentials & Travel Advisories',
      advisoryShortSummaries: {
        malariaTitle: 'Malaria Medication Advisory',
        plugsTitle: 'Power & Plug Adapters',
        luggageTitle: 'Luggage & Plastic Laws',
        visasTitle: 'Visas & Yellow Fever',
      },
      advisoryLabels: {
        malaria: 'Malaria Risk & Prophylaxis',
        plugs: 'Electrical Sockets',
        luggage: 'Luggage & Bag Rules',
        visas: 'Border & Immunization',
      },
      advisoryValues: {
        malariaHighCoast:
          'High risk on Kenya coast (Diani, Mombasa, Wasini) & lowland reserves. Consult a travel clinic for Malarone / Doxycycline 1–2 days pre-arrival + 30–50% DEET repellent.',
        malariaSafari:
          'Endemic across Maasai Mara, Amboseli & Serengeti lowlands. Carry prescribed malaria prophylaxis and apply repellent at dawn and dusk.',
        plugs:
          'Type G (UK 3 rectangular pins) · 240V / 50Hz across all Kenyan & Tanzanian safari lodges and coastal resorts.',
        luggage15Kg:
          '15 kg soft-sided duffel limit for light bush aircraft (no hard rollers). Zero single-use plastic carrier bags nationwide.',
        luggageStandard:
          'Soft bags recommended for 4x4 cruiser trunks & SGR rail. Zero single-use plastic bags across Kenya & Tanzania.',
        visaCrossBorder:
          'Yellow Fever certificate mandatory for Tanzania/cross-border + Kenya eTA & separate Tanzania e-Visa.',
        visaKenyaOnly:
          'Approved Kenya eTA printout required prior to boarding (Yellow Fever card needed if arriving from endemic hubs).',
      },
      progressLabel: (packed, total, pct) =>
        `${packed} of ${total} packed · ${pct}% ready`,
      packedUnit: 'packed',
      allCategoryLabel: 'All Gear',
      categories: {
        'health-medical': 'Health & Malaria',
        'power-adapters': 'Power & Adapters',
        'documents-money': 'Visas, Cash & Bags',
        'safari-clothing': 'Bush Layers',
        'coast-gear': 'Coast & Reef Gear',
      },
      essentialTag: 'Essential',
      perGuestLabel: (count) => `Pack for ${count} ${count === 1 ? 'guest' : 'guests'}`,
      customItemReason: 'Added by traveler to custom packing sheet.',
      customItemBadge: 'Custom Item',
      resetPackedBtn: 'Reset Ticks',
      addCustomHeading: 'Add Custom Packing Item',
      customInputPlaceholder: 'e.g. Extra 200-400mm telephoto battery or prescription inhaler',
      customCategoryAria: 'Choose category for custom item',
      addCustomBtn: 'Add to List',
      removeCustomAria: 'Remove custom packing item',
      printBtn: 'Print Checklist',
      printPreviewBtn: 'Print-Friendly View',
      printPreviewTitle: 'Print-Friendly Packing Sheet',
      printPreviewSubtitle: 'Formatted A4 safari & coast checklist prepared by Cradle and Trails Tours.',
      printNowAction: 'Print Now',
      printPreviewClose: 'Close Preview',
      downloadPdfBtn: 'Download PDF Checklist',
      downloadedBadge: 'PDF Downloaded ✓',
      askBenBtn: 'Ask Our Desk About Packing',
      bookSavedBtn: 'Proceed to Booking Desk',
      printDisclaimer:
        'Prepared by Cradle and Trails Tours · Mombasa, Kenya · +254 799 558 380 · cradleandtrailstours@gmail.com',
      items: {
        'pack-malaria-prophylaxis': {
          title: 'Malaria Prophylaxis (e.g. Malarone / Doxycycline)',
          reason:
            'Prescribed anti-malarial medication for coastal Kenya (Diani, Mombasa, Wasini) and lowland reserve circuits (Mara, Amboseli, Tsavo, Serengeti). Start course as advised 1–2 days before arrival.',
          regionTagLabel: 'Kenya & Tanzania Risk Zones',
        },
        'pack-yellow-fever-card': {
          title: 'Yellow Fever International Vaccination Certificate',
          reason:
            'Strictly verified at Isebania, Namanga, and Kilimanjaro (JRO) ports when combining Kenya and Tanzania or arriving from endemic regions.',
          regionTagLabel: 'Tanzania & Border Crossing',
        },
        'pack-insect-repellent': {
          title: '30–50% DEET or Picaridin Mosquito Repellent & After-Bite',
          reason:
            'Apply at dawn and dusk around tented camps and coastal evenings for dual malaria protection alongside treated camp mosquito nets.',
          regionTagLabel: 'Bush Camps & Coast Evenings',
        },
        'pack-travel-med-kit': {
          title: 'Oral Rehydration Salts, Motion Relief & Personal Meds',
          reason:
            'Helps with full-day off-road game drives, Wasini dhow swells, and prescription medications kept in carry-on luggage.',
          regionTagLabel: '4x4 Tracks & Dhow Sailings',
        },
        'pack-reef-sunscreen': {
          title: 'Reef-Safe SPF 50+ Sunscreen & SPF Lip Balm',
          reason:
            'Equatorial UV is intense at 1,500 m safari plateaus and along Diani/Kisite coral reefs—reef-safe formulas protect marine life.',
          regionTagLabel: 'Equatorial Sun & Marine Parks',
        },
        'pack-type-g-adapter': {
          title: 'Type G (3-Pin UK) Travel Plug Adapter · 240V / 50Hz',
          reason:
            'Both Kenya and Tanzania run on 240V / 50Hz using rectangular 3-pin Type G sockets across lodges, coastal resorts, and Nairobi/Arusha hotels.',
          regionTagLabel: 'Kenya & Tanzania Standard',
        },
        'pack-power-bank': {
          title: '10,000–20,000 mAh USB Power Bank & Multi-Port Charger',
          reason:
            'Essential backup during full-day Serengeti or Mara drives and bush camps with scheduled solar generator hours; keep lithium banks in carry-on.',
          regionTagLabel: 'Remote Bush Camps',
        },
        'pack-binoculars-camera': {
          title: 'Binoculars (8x42 / 10x42) & Dust-Sealed Camera Pouch',
          reason:
            'Spot tree-climbing lions, distant Kilimanjaro elephant herds, and Mara River crossings while shielding lenses from savanna dust.',
          regionTagLabel: 'Mara, Amboseli & Serengeti',
        },
        'pack-headlamp': {
          title: 'Compact Headlamp / Pocket Flashlight',
          reason:
            'Handy for evening walks with camp askaris (escorts) between tented rooms and dining decks after generator curfew.',
          regionTagLabel: 'Safari Tented Camps',
        },
        'pack-soft-duffel-15kg': {
          title: '15 kg Soft-Sided Duffel Bag (No Hard-Shell Suitcases)',
          reason:
            'Bush flights (Wilson to Mara, Serengeti, or Ukunda) strictly limit checked bags to 15 kg in soft-sided bags that fit aircraft cargo pods.',
          regionTagLabel: 'Bush Flight Cargo Limit',
        },
        'pack-plastic-free-cubes': {
          title: 'Reusable Cloth Compression Cubes (Zero Plastic Carrier Bags)',
          reason:
            'Single-use plastic carrier bags are strictly banned nationwide in both Kenya and Tanzania—use fabric packing cubes and canvas laundry bags.',
          regionTagLabel: 'Kenya & Tanzania Law',
        },
        'pack-visas-passports': {
          title: '6-Month Valid Passport, Kenya eTA & Printed Confirmations',
          reason:
            'Carry physical printouts of your Kenya eTA (and Tanzania e-Visa if crossing to Serengeti) plus your Cradle & Trails lodge voucher.',
          regionTagLabel: 'Immigration & Park Gates',
        },
        'pack-crisp-usd-mpesa': {
          title: 'Crisp USD Bills (Printed 2013+), M-Pesa & Backup Card',
          reason:
            'Undamaged 2013+ USD notes are essential for Tanzania border/park extras and guide gratuities; M-Pesa and Visa/Mastercard work widely in Kenya.',
          regionTagLabel: 'Border Fees & Tips',
        },
        'pack-warm-fleece': {
          title: 'Warm Fleece or Packable Down Jacket for 6:00 AM Drives',
          reason:
            'High-altitude plains (Maasai Mara 1,600 m, Serengeti 1,500 m, Amboseli) drop to 12–15°C at sunrise in open-roof 4x4 cruisers.',
          regionTagLabel: 'Highland Dawn Drives',
        },
        'pack-neutral-safari-wear': {
          title: 'Khaki, Olive & Stone Layers (Avoid Bright Blue / Black)',
          reason:
            'Neutral earth tones blend naturally in wildlife reserves and avoid attracting tsetse flies in woodland pockets like Tarangire and Tsavo.',
          regionTagLabel: 'Bush & Tsetse Zones',
        },
        'pack-rain-shell': {
          title: 'Lightweight Breathable Rain Jacket & Pack Cover',
          reason:
            'Your selected travel month falls near East Africa’s green-season showers—a compact shell keeps early game drives and transfers dry.',
          regionTagLabel: 'Seasonal Rain Readiness',
        },
        'pack-sunhat-sunglasses': {
          title: 'Wide-Brim Hat with Chin Cord & Polarized Sunglasses',
          reason:
            'Prevents your hat from blowing off open-top Land Cruisers and Wasini wooden dhows while cutting equatorial savanna glare.',
          regionTagLabel: 'Open-Roof & Ocean Glare',
        },
        'pack-reef-water-shoes': {
          title: 'Reef / Water Shoes & Quick-Dry Microfiber Towel',
          reason:
            'Protects feet on coral tidal flats, wooden dhow boarding at Wasini Island, and marine snorkeling reefs in Diani and Watamu.',
          regionTagLabel: 'Diani, Wasini & Watamu',
        },
        'pack-swimwear-resort': {
          title: 'Swimwear, UV Rash Guard & Breezy Linen Evening Wear',
          reason:
            'Comfortable breathable attire for humid Indian Ocean afternoons (29–32°C) and Swahili coastal dinners.',
          regionTagLabel: 'Indian Ocean Coast',
        },
        'pack-waterproof-pouch': {
          title: 'Waterproof Phone Pouch / 10L Dry Bag',
          reason:
            'Shields phones, passports, and cameras from ocean spray during Kisite-Mpunguti dolphin sailing and reef boat transfers.',
          regionTagLabel: 'Dhow & Snorkeling Trips',
        },
      },
    },
    carbon: {
      eyebrow: 'Sustainable Safari Planning',
      heading: 'Carbon Footprint & Eco-Offset Estimator',
      subtitle:
        'Estimate trip emissions across 4x4 game drives, domestic flights, and solar-powered eco-camps—switch to the Madaraka Express SGR train or add verified East African offsets.',
      packageLabel: 'Select Safari Package',
      travelersLabel: 'Number of Travelers',
      modeLabel: 'Transport Mode',
      modeStandard: 'Standard Road / Bush Flight',
      modeSgrEco: 'Madaraka Express SGR Rail (Eco)',
      sgrUnavailableNote:
        'This cross-border circuit operates via 4x4 Land Cruiser and scheduled bush flights.',
      sgrSavingsBadge: (kg) => `Saves ${kg} kg CO₂e via SGR rail`,
      perGuestLabel: 'Per Traveler',
      groupTotalLabel: 'Group Total',
      netFootprintLabel: 'Net After Offsets',
      treesEquivalent: (count) => `Equivalent to roughly ${count} savanna trees per year`,
      breakdownTitle: 'Emissions Breakdown (kg CO₂e)',
      driveLabel: '4x4 Safari Drives',
      transitLabel: 'Flights / SGR Rail',
      lodgingLabel: 'Solar Eco-Lodges',
      offsetsHeading: 'Select Verified Eco-Offset Projects',
      offsetsSubtitle: 'Optional conservation contribution per guest:',
      offsetPerGuest: (kg) => `-${kg} kg CO₂e / guest`,
      netAfterOffsetsLabel: 'Remaining Footprint After Offsets',
      ecoBookBtn: 'Apply Eco-Plan to Booking',
      offsets: {
        'mara-reforestation': {
          title: 'Mara River & Mau Watershed Reforestation',
          location: 'Maasai Mara Basin, Kenya',
          impactNote: 'Plants indigenous riverine trees along wildlife migration corridors.',
        },
        'wasini-mangrove-reef': {
          title: 'Wasini & Gazi Blue-Carbon Mangroves',
          location: 'South Coast, Kenya',
          impactNote: 'Restores coastal mangrove nurseries and coral reef habitats.',
        },
        'tsavo-solar-water': {
          title: 'Tsavo Solar Boreholes & Anti-Poaching',
          location: 'Tsavo Ecosystem, Kenya',
          impactNote: 'Converts diesel wildlife water pumps to clean solar arrays.',
        },
      },
    },
  },

  sw: {
    nav: {
      seasonalDealsPrefix: 'Ofa za Msimu:',
      christmas: 'Krismasi',
      newYear: 'Mwaka Mpya',
      serengeti: 'Serengeti',
      currencyLabel: 'Sarafu',
      rateLabel: 'Kiwango',
      languageLabel: 'Lugha',
      packages: 'Vifurushi',
      savedTrips: 'Zilizohifadhiwa',
      calendar: 'Kalenda',
      maps: 'Ramani',
      gallery: 'Picha',
      blog: 'Makala',
      aiAgent: 'Kikosi cha AI',
      carbon: 'Athari ya Kaboni',
      reviews: 'Maoni',
      packing: 'Mizigo',
      about: 'Kuhusu',
      bookAndPay: 'Weka Nafasi',
      openMenuAria: 'Fungua menyu ya urambazaji',
      closeMenuAria: 'Funga menyu ya urambazaji',
      converter: {
        toggleLabel: 'Badili',
        toggleAria: 'Fungua kibadilishi cha sarafu za safari',
        title: 'Kibadilishi cha Sarafu Papo Hapo',
        amountLabel: 'Weka Kiasi',
        sourceLabel: 'Kutoka',
        applyCurrencyBtn: 'Tumia Sarafu Hii',
        activeLabel: 'Inatumika',
        rateNote: 'Makadirio ya sasa yakilinganishwa na USD',
      },
    },
    hero: {
      eyebrow: 'Kenya · Tanzania · Pwani ya Afrika Mashariki',
      titleLine1: 'Bora za Kenya & Tanzania',
      titleLine2: 'Mbugani, Pwani & Serengeti.',
      subtitle:
        'Kutoka kuvuka mto Maasai Mara hadi fukwe za Diani na mbuga za Serengeti — safari zilizobuniwa kwa ustadi na waongozaji wazoefu wa hapa.',
      ctaBook: 'Weka Nafasi Sasa',
      ctaExplore: 'Chunguza Vifurushi',
      paymentsNote: 'M-Pesa · Kadi · PayPal · Benki',
      finderAriaLabel: 'Tafuta kifurushi cha safari au pwani',
      experienceTypeLabel: 'Aina ya Safari',
      allExperiences: 'Safari Zote',
      bushSafari: 'Mbugani & Wanyamapori',
      coastBeach: 'Pwani & Fukwe',
      comboSeasonal: 'Mchanganyiko & Msimu',
      tripLengthLabel: 'Muda wa Safari',
      anyLength: 'Muda Wowote (Siku 3–8)',
      shortEscape: 'Safari Fupi (Hadi Siku 4)',
      midLength: 'Muda wa Kati (Hadi Siku 6)',
      fullCircuit: 'Mzunguko Kamili (Hadi Siku 8)',
      searchLabel: 'Tafuta Eneo au Kifurushi',
      searchPlaceholder: 'Serengeti, Maasai Mara, Diani, Krismasi...',
      findSafaris: 'Tafuta Safari',
      trustCredentials: [
        'Ukadiriaji 4.9/5 · Wasafiri 500+ Wenye Furaha',
        'Waongozaji Wazoefu wa Ndani',
        'Amana ya 30% kupitia M-Pesa · Kadi · PayPal',
        'Imeidhinishwa & Bima · Mombasa, Kenya',
      ],
    },
    packages: {
      eyebrow: 'Lipa Amana ya 30% Kuhifadhi Tarehe Zako',
      heading: 'Vifurushi Vyetu vya Safari na Pwani',
      showingCount: (visible, total, saved) =>
        `Inaonyesha safari ${visible} kati ya ${total}${saved > 0 ? ` · ${saved} zimehifadhiwa` : ''}`,
      tabs: {
        all: 'Vifurushi Vyote',
        bush: 'Mbugani & Safari',
        coast: 'Pwani & Fukwe',
        combo: 'Mchanganyiko & Msimu',
      },
      sortAriaLabel: 'Panga vifurushi',
      sortRecommended: 'Panga: Vilivyopendekezwa',
      sortPriceAsc: 'Bei: Chini hadi Juu',
      sortDurationAsc: 'Muda: Mfupi Zaidi',
      reset: 'Weka Upya',
      emptyTitle: 'Hakuna vifurushi vinavyolingana na vichujio',
      emptyDescription:
        'Ondoa vichujio kuona vifurushi vyote 7 vya Kenya na Tanzania, au tuma ujumbe kwa Cradle and Trails Tours kwa ratiba maalum.',
      resetAll: 'Ondoa Vichujio Vyote',
      bestSeller: 'Kinauzwa Zaidi',
      featured: 'Maalum',
      perGuest: '/ mgeni',
      depositPrefix: 'Amana 30%:',
      bookAndPay: 'Weka Nafasi',
      save: 'Hifadhi',
      saved: 'Imehifadhiwa',
      items: {
        'serengeti-tanzania': {
          title: 'Serengeti, Tanzania',
          categoryLabel: 'Mbugani & Safari',
          regionLabel: 'Kaskazini mwa Tanzania',
          durationLabel: 'Siku 4–7',
          pricePrefix: 'Kuanzia ',
          summary:
            'Uhamiaji Mkuu wa nyumbu, vivuko vya mito, simba na chui, na kambi za kifahari. Inajumuisha usafiri, mwongozaji, ada za hifadhi, malazi, na milo.',
          included: [
            'Usafiri wa 4x4 Land Cruiser yenye paa la wazi',
            'Dereva-mwongozaji mzoefu wa Afrika Mashariki',
            'Ada zote za kuingia hifadhi za taifa na uhifadhi',
            'Malazi kamili katika loji au kambi za mahema',
          ],
          itinerary: [
            {
              title: 'Kuchukuliwa Arusha & Safari ya Serengeti ya Kati',
              location: 'Bonde la Seronera',
              details:
                'Kuondoka asubuhi kuelekea tambarare za Serengeti kwa mchezo wa mchana tukifuatilia makundi ya simba kando ya Mto Seronera.',
            },
            {
              title: 'Njia za Uhamiaji Mkuu',
              location: 'Tambarare za Kati na Magharibi',
              details:
                'Kutazama wanyamapori siku nzima kufuata makundi ya nyumbu na pundamilia, maeneo ya chui, na chakula cha mchana chini ya miti.',
            },
            {
              title: 'Safari ya Alfajiri & Kurejea',
              location: 'Serengeti hadi Arusha / Mpaka',
              details:
                'Mchezo wa mapema alfajiri wanyama wawindaji wakiwa hai kabla ya kurejea kwa starehe alasiri.',
            },
          ],
        },
        'kenya-tanzania-combo': {
          title: 'Mchanganyiko wa Kenya & Tanzania',
          categoryLabel: 'Mchanganyiko & Msimu',
          regionLabel: 'Maasai Mara + Serengeti',
          durationLabel: 'Siku 8',
          pricePrefix: 'Kuanzia ',
          summary:
            'Fuata Uhamiaji Mkuu katika nchi zote mbili kwenye safari moja inayounganisha Maasai Mara na Serengeti.',
          included: [
            'Uratibu rahisi wa kuvuka mpaka wa Isebania',
            'Safari za 4x4 katika Maasai Mara na Serengeti',
            'Ada zote za hifadhi na ushuru wa uhifadhi',
            'Usiku 7 malazi kamili na milo yote',
          ],
          itinerary: [
            {
              title: 'Nairobi hadi Hifadhi ya Maasai Mara',
              location: 'Maasai Mara, Kenya',
              details:
                'Kushuka Bonde la Ufa kuingia Maasai Mara kwa safari ya jioni ya kuwatafuta Big Five.',
            },
            {
              title: 'Vivuko vya Mto Mara & Tambarare',
              location: 'Mara Triangle',
              details:
                'Siku nzima kando ya Mto Mara kutazama viboko, mamba na uhamiaji wa nyumbu.',
            },
            {
              title: 'Kuvuka Mpaka Kuelekea Serengeti',
              location: 'Isebania hadi Kaskazini mwa Serengeti',
              details:
                'Usaidizi wa taratibu za mpakani na mchezo wa alasiri kuingia Tanzania.',
            },
          ],
        },
        'coastal-explorer': {
          title: 'Mtalii wa Pwani',
          categoryLabel: 'Pwani & Fukwe',
          regionLabel: 'Diani, Wasini, Watamu & Malindi',
          durationLabel: 'Siku 4',
          pricePrefix: '',
          summary:
            'Mchanga mweupe wa Diani, safari ya dau la pomboo katika Kisiwa cha Wasini, na kupiga mbizi kwenye hifadhi ya bahari ya Watamu na Malindi.',
          included: [
            'Hoteli ya ufukweni ikijumuisha kifungua kinywa na chakula cha jioni',
            'Safari ya siku nzima ya dau Kisiwa cha Wasini',
            'Vifaa vya kupiga mbizi baharini na usafiri wa pwani',
            'Mapokezi katika kituo cha SGR Mombasa au Uwanja wa Moi',
          ],
          itinerary: [
            {
              title: 'Kuwasili Diani Beach',
              location: 'Pwani ya Kusini',
              details:
                'Usafiri hadi hoteli yako ya ufukweni huko Diani na mapumziko ya kuogelea maji safi ya bahari.',
            },
            {
              title: 'Safari ya Dau & Pomboo Kisiwa cha Wasini',
              location: 'Hifadhi ya Bahari ya Kisite-Mpunguti',
              details:
                'Safiri kwa dau la mbao kutazama pomboo, matumbawe na kufurahia chakula cha Kiswahili cha baharini.',
            },
            {
              title: 'Ziara ya Watamu & Malindi',
              location: 'Pwani ya Kaskazini',
              details:
                'Tembelea Mida Creek, hifadhi ya bahari ya Watamu na maeneo ya kihistoria ya pwani.',
            },
          ],
        },
        'bush-safari': {
          title: 'Safari ya Mbugani',
          categoryLabel: 'Mbugani & Safari',
          regionLabel: 'Maasai Mara, Amboseli & Tsavo',
          durationLabel: 'Siku 3–5',
          pricePrefix: '',
          summary:
            'Mzunguko wa asili wa Kenya unaounganisha Maasai Mara Big Five, makundi ya tembo wa Amboseli chini ya Kilimanjaro na tembo wekundu wa Tsavo.',
          included: [
            'Gari la safari lenye paa la wazi au 4x4 na mwongozaji',
            'Ada za kuingia Hifadhi za Taifa za Kenya',
            'Malazi kamili katika loji au kambi ya safari',
            'Maji safi ya kunywa katika safari zote',
          ],
          itinerary: [
            {
              title: 'Tambarare za Amboseli & Mlima Kilimanjaro',
              location: 'Hifadhi ya Taifa ya Amboseli',
              details:
                'Ingia Amboseli adhuhuri kwa mchezo wa alasiri wa kutazama tembo mbele ya Mlima Kilimanjaro.',
            },
            {
              title: 'Tembo Wekundu wa Tsavo Mashariki & Magharibi',
              location: 'Eneo la Uhifadhi la Tsavo',
              details:
                'Fuatilia tembo wekundu kando ya Bwawa la Aruba na tembelea chemchemi za Mzima Springs.',
            },
            {
              title: 'Kilele cha Maasai Mara au Kurejea',
              location: 'Bonde la Ufa / Nairobi / Mombasa',
              details:
                'Safari ya mawio ya jua ikifuatiwa na safari ya kurejea Nairobi au Mombasa kwa SGR.',
            },
          ],
        },
        'bush-beach-combo': {
          title: 'Mchanganyiko wa Mbuga & Pwani',
          categoryLabel: 'Mchanganyiko & Msimu',
          regionLabel: 'Maasai Mara + Diani Beach',
          durationLabel: 'Siku 6',
          pricePrefix: '',
          summary:
            'Kifurushi chetu maarufu zaidi kinachounganisha safari ya Big Five Maasai Mara na mapumziko kwenye fukwe za Bahari Hindi huko Diani.',
          included: [
            'Usiku 3 kambi ya safari Maasai Mara (milo yote)',
            'Usiku 3 hoteli ya ufukweni Diani Beach (nusu bodi)',
            'Safari zote za Maasai Mara na ada za hifadhi',
            'Usafiri wa ndege au treni ya SGR kutoka mbugani hadi pwani',
          ],
          itinerary: [
            {
              title: 'Nairobi hadi Maasai Mara',
              location: 'Maasai Mara',
              details:
                'Kuwasili kambini kwa chakula cha mchana na safari ya jioni ya kuwatafuta Big Five.',
            },
            {
              title: 'Uchunguzi wa Siku Nzima Maasai Mara',
              location: 'Maasai Mara',
              details:
                'Tafuta simba, duma, tembo na vifaru katika tambarare nzuri za savana.',
            },
            {
              title: 'Kuunganisha Safari hadi Diani Beach',
              location: 'Diani Beach, Ukunda',
              details:
                'Safari ya asubuhi kabla ya kuelekea fukwe nyeupe za Diani kufurahia machweo.',
            },
          ],
        },
        'christmas-package': {
          title: 'Kifurushi cha Krismasi',
          categoryLabel: 'Mchanganyiko & Msimu',
          regionLabel: 'Likizo ya Mbuga & Pwani Kenya',
          durationLabel: 'Siku 8',
          pricePrefix: '',
          dateWindowLabel: '20 – 27 Desemba 2026',
          summary:
            'Ofa ya kifamilia ya sikukuu kuanzia 20–27 Desemba 2026 yenye safari za wanyamapori, chakula cha jioni cha Mkesha wa Krismasi pwani, na vyumba vya familia.',
          included: [
            'Loji za safari na hoteli za pwani zinazofaa familia',
            'Chakula maalum cha jioni cha Mkesha wa Krismasi pwani',
            'Gari maalum la familia lenye mwendo rafiki kwa watoto',
            'Ada za hifadhi, treni ya SGR au usafiri na mwongozaji',
          ],
          itinerary: [
            {
              title: '20–22 Des: Safari za Wanyamapori Tsavo & Amboseli',
              location: 'Amboseli & Tsavo',
              details:
                'Anza wiki ya sikukuu kwa kutazama tembo, twiga na wanyama wengine chini ya Kilimanjaro.',
            },
            {
              title: '23–25 Des: Sikukuu ya Pwani Mombasa & Diani',
              location: 'Diani Beach',
              details:
                'Kuogelea baharini, boti ya sakafu ya kioo na sherehe ya Mkesha wa Krismasi.',
            },
            {
              title: '26–27 Des: Mapumziko ya Boxing Day & Kuondoka',
              location: 'Mombasa',
              details:
                'Asubuhi tulivu ufukweni kabla ya kusafirishwa hadi SGR au uwanja wa ndege.',
            },
          ],
        },
        'new-year-package': {
          title: 'Kifurushi cha Mwaka Mpya',
          categoryLabel: 'Mchanganyiko & Msimu',
          regionLabel: 'Pwani & Wanyamapori Kenya',
          durationLabel: 'Siku 7',
          pricePrefix: '',
          dateWindowLabel: '28 Des 2026 – 3 Jan 2027',
          summary:
            'Karibisha 2027 kuanzia 28 Des 2026 – 3 Jan 2027 katika miji ya kihistoria ya pwani, safari za dau la machweo na michezo ya wanyamapori.',
          included: [
            'Sherehe ya Mkesha wa Mwaka Mpya ufukweni & safari ya dau',
            'Safari za wanyamapori & ziara ya Mji Mkongwe wa Kiswahili',
            'Usiku 6 katika loji za kifahari pwani na mbugani',
            'Usafiri wote na mwenyeji wa Cradle & Trails',
          ],
          itinerary: [
            {
              title: '28–30 Des: Pwani ya Kiswahili & Safari ya Dau',
              location: 'Mombasa & Wasini',
              details:
                'Tembelea Ngome ya Yesu (Fort Jesus), masoko ya viungo ya Mji Mkongwe na dau la machweo.',
            },
            {
              title: '31 Des – 1 Jan: Sherehe ya Mkesha wa Mwaka Mpya',
              location: 'Diani / Pwani ya Kaskazini',
              details:
                'Chakula cha jioni ufukweni chini ya minazi na Siku ya Mwaka Mpya yenye utulivu baharini.',
            },
            {
              title: '2–3 Jan: Safari ya Tsavo Mashariki & Kurejea',
              location: 'Hifadhi ya Taifa ya Tsavo Mashariki',
              details:
                'Funga likizo yako kwa safari ya alfajiri katika Tsavo Mashariki kabla ya kurejea nyumbani.',
            },
          ],
        },
      },
      addOns: {
        eyebrow: 'Menyu ya Shughuli za Ziada · Kwa Kila Mgeni',
        heading: 'Safari na Shughuli za Hiari za Ziada',
        subtitle:
          'Weka bei ya msingi ya kifurushi ikiwa nafuu na ongeza shughuli maalum—kuanzia puto la hewa Mara hadi boti ya dau Zanzibar—kwenye nukuu yako.',
        nonResidentNote: 'Viwango kwa kila mtu (wageni wasio wakaazi)',
        filterAria: 'Chuja shughuli za hiari kwa nchi',
        tabs: {
          all: 'Shughuli Zote (12)',
          kenya: 'Kenya (5)',
          'tanzania-zanzibar': 'Tanzania & Zanzibar (7)',
        },
        activityCol: 'Shughuli',
        locationCol: 'Eneo',
        priceCol: 'Makadirio ya Bei',
        notesCol: 'Maelezo & Vilivyojumuishwa',
        perGuestSuffix: '/ mgeni',
        addBtn: 'Ongeza Kwenye Nukuu',
        addedBtn: 'Imeongezwa',
        selectedSummaryTitle: (count) =>
          `Shughuli ${count} za ziada zimechaguliwa`,
        selectedRangeLabel: (rangeFormatted) =>
          `Makadirio ya jumla ya shughuli za ziada: ${rangeFormatted}`,
        bookWithAddOnsBtn: 'Tumia Kwenye Fomu ya Kuhifadhi',
        clearAddOnsBtn: 'Futa',
        items: {
          'kenya-balloon-mara': {
            activity: 'Safari ya Puto la Hewa Alfajiri',
            location: 'Maasai Mara',
            notes:
              'Inajumuisha safari ya saa ~1 angani, usafiri wa kambi, kifungua kinywa cha shampeni porini, na ada ya $50 ya puto.',
          },
          'kenya-balloon-amboseli': {
            activity: 'Safari ya Puto la Hewa Alfajiri',
            location: 'Amboseli',
            notes:
              'Kuruka juu ya tambarare na mandhari ya Mlima Kilimanjaro + kifungua kinywa porini (bila ada ya kuingia hifadhini).',
          },
          'kenya-maasai-village': {
            activity: 'Ziara ya Kijiji cha Wamasai',
            location: 'Maasai Mara / Amboseli',
            notes:
              'Ziara ya kuongozwa kijijini, ngoma za asili na kutembelea boma, ikilipwa moja kwa moja kwa wazee wa jamii.',
          },
          'kenya-nature-walk': {
            activity: 'Matembezi ya Porini na Mwongozaji',
            location: 'Ziwa Naivasha / Hifadhi Binafsi',
            notes:
              'Safari ya kutembea na askari wa wanyamapori (au safari ya boti Ziwa Naivasha + matembezi Crescent Island).',
          },
          'kenya-night-drive': {
            activity: 'Safari ya Usiku ya Wanyamapori',
            location: 'Hifadhi za Mara',
            notes:
              'Inaruhusiwa tu katika hifadhi binafsi zinazopakana na Maasai Mara kwa kutumia taa maalum za usiku.',
          },
          'tz-balloon-serengeti': {
            activity: 'Safari ya Puto la Hewa Alfajiri',
            location: 'Serengeti',
            notes:
              'Inajumuisha safari ya saa 1, usafiri wa loji, kifungua kinywa cha shampeni, ada ya hifadhi na VAT.',
          },
          'tz-balloon-tarangire': {
            activity: 'Safari ya Puto la Hewa Alfajiri',
            location: 'Tarangire',
            notes:
              'Chaguo tulivu lenye miti ya mibuyu na makundi makubwa ya tembo; linajumuisha ada za serikali.',
          },
          'tz-olduvai-gorge': {
            activity: 'Bonde la Olduvai & Mchanga Unaohama',
            location: 'Eneo la Ngorongoro',
            notes:
              'Simamio la makumbusho njiani kati ya Bonde la Ngorongoro na Serengeti.',
          },
          'znz-spice-farm': {
            activity: 'Ziara ya Mashamba ya Viungo Zanzibar',
            location: 'Zanzibar',
            notes:
              'Ziara ya nusu siku na kuonja matunda pamoja na usafiri (kiingilio pekee ni ~$10–$15, pamoja na mwongozaji/usafiri).',
          },
          'znz-prison-island': {
            activity: 'Kisiwa cha Prison (Changuu) & Snorkeling',
            location: 'Zanzibar (Mji Mkongwe)',
            notes:
              'Inajumuisha boti binafsi, kiingilio cha hifadhi ya kobe wakubwa ($4) na vifaa vya kuogelea.',
          },
          'znz-stone-town': {
            activity: 'Matembezi ya Kihistoria Mji Mkongwe',
            location: 'Zanzibar',
            notes:
              'Ziara ya saa 2–3 ikihusisha Ngome Kongwe, Nyumba ya Maajabu na Soko la Darajani.',
          },
          'znz-safari-blue': {
            activity: 'Safari Blue (Dau la Siku Nzima)',
            location: 'Ghuba ya Menai, Zanzibar',
            notes:
              'Kusafiri kwa dau siku nzima, kupumzika mchangani, snorkeling na chakula cha mchana cha vyakula vya baharini.',
          },
        },
      },
    },
    calendar: {
      eyebrow: 'Ratiba ya Kuondoka Papo Hapo',
      heading: 'Kalenda ya Upatikanaji wa Safari',
      description:
        'Chagua tarehe yoyote ya kijani iliyo wazi hapa chini ili kuiweka moja kwa moja kwenye fomu yako ya uhifadhi na ujumbe wa WhatsApp.',
      available: 'Inapatikana',
      booked: 'Imejaa',
      selected: 'Tarehe Iliyochaguliwa',
      selectedDeparture: 'Tarehe ya Safari',
      syncedNote: 'Imeunganishwa na Fomu',
      chooseOpenDate: 'Chagua tarehe iliyo wazi',
      reserveDateBtn: 'Hifadhi Tarehe Hii',
      monthLabels: {
        '2026-12': 'Desemba 2026',
        '2027-01': 'Januari 2027',
      },
      weekdays: ['Jpi', 'Jtt', 'Jnn', 'Jtn', 'Alh', 'Iju', 'Jmo'],
      fullyBookedAria: 'imejaa',
      selectDateAria: 'Chagua tarehe iliyo wazi',
    },
    destinations: {
      eyebrow: 'Mizunguko ya Kenya & Tanzania',
      heading: 'Maeneo Maarufu ya Safari na Pwani',
      tabs: {
        all: 'Maeneo Yote (8)',
        bush: 'Mbugani & Wanyama',
        coast: 'Pwani & Bahari',
      },
      fromLabel: 'Kuanzia',
      inquirePrefix: 'Uliza kuhusu',
      selectClimateAria: 'Tazama hali ya hewa ya',
      climateHint: 'Chagua eneo lolote hapa chini kuona hali ya hewa ya sasa katika ukanda wake mkuu.',
      items: {
        'dest-serengeti': {
          name: 'Serengeti, Tanzania',
          categoryLabel: 'Mbugani & Wanyama',
          highlight: 'Uhamiaji Mkuu · Big Five',
          description:
            'Tambarare zisizo na mwisho zenye vivuko vya nyumbu kila mwaka na makundi makubwa ya wanyama wawindaji.',
        },
        'dest-mara': {
          name: 'Maasai Mara',
          categoryLabel: 'Mbugani & Wanyama',
          highlight: 'Uhamiaji Mkuu · Big Five',
          description:
            'Hifadhi bora zaidi ya Kenya maarufu kwa vivuko vya mito, simba na upeo mpana wa savana.',
        },
        'dest-amboseli': {
          name: 'Amboseli',
          categoryLabel: 'Mbugani & Wanyama',
          highlight: 'Mandhari ya Kilimanjaro',
          description:
            'Makundi makubwa ya tembo wakitembea mbele ya kilele chenye theluji cha Mlima Kilimanjaro.',
        },
        'dest-tsavo': {
          name: 'Tsavo Magharibi & Mashariki',
          categoryLabel: 'Mbugani & Wanyama',
          highlight: 'Tembo Wekundu',
          description:
            'Miamba ya volkano, chemchemi za Mzima Springs na tembo wekundu maarufu wa Kenya.',
        },
        'dest-diani': {
          name: 'Diani Beach',
          categoryLabel: 'Pwani & Bahari',
          highlight: 'Mchanga Mweupe',
          description:
            'Fukwe za matumbawe zenye minazi na maji safi ya rangi ya feruzi katika Pwani ya Kusini.',
        },
        'dest-wasini': {
          name: 'Kisiwa cha Wasini',
          categoryLabel: 'Pwani & Bahari',
          highlight: 'Dau la Pomboo',
          description:
            'Safari ya dau la jadi la mbao hadi Hifadhi ya Bahari ya Kisite kwa kupiga mbizi na kutazama pomboo.',
        },
        'dest-watamu': {
          name: 'Watamu / Malindi',
          categoryLabel: 'Pwani & Bahari',
          highlight: 'Hifadhi ya Bahari',
          description:
            'Bustani za matumbawe zilizohifadhiwa, kasa wa baharini na mikoko ya Mida Creek.',
        },
        'dest-lamu': {
          name: 'Lamu + Mombasa',
          categoryLabel: 'Pwani & Bahari',
          highlight: 'Fort Jesus & Mji Mkongwe',
          description:
            'Majengo ya kale ya mawe ya matumbawe, milango iliyochongwa ya Kiswahili na vichochoro visivyo na magari.',
        },
      },
      galleryEyebrow: 'Kwenye Njia za Safari',
      galleryHeading: 'Kutoka Tambarare za Mara hadi Pwani ya Kiswahili',
      followInstagram: 'Fuata Instagram',
      galleryItems: {
        'gal-mara': {
          title: 'Safari ya Alfajiri Maasai Mara',
          location: 'Hifadhi ya Taifa ya Maasai Mara',
        },
        'gal-amboseli': {
          title: 'Kivuko cha Tembo Kilimanjaro',
          location: 'Hifadhi ya Taifa ya Amboseli',
        },
        'gal-diani': {
          title: 'Safari ya Dau Diani & Wasini',
          location: 'Pwani ya Kusini, Kenya',
        },
        'gal-serengeti': {
          title: 'Kambi ya Mahema Serengeti',
          location: 'Hifadhi ya Taifa ya Serengeti, Tanzania',
        },
        'gal-lamu': {
          title: 'Mji Mkongwe & Ngome ya Yesu',
          location: 'Pwani ya Lamu & Mombasa',
        },
        'gal-founder': {
          title: 'Ukarimu Kutoka Mombasa hadi Mara',
          location: 'Timu ya Cradle and Trails',
        },
      },
      routeMap: {
        eyebrow: 'Njia Shirikishi · Google Maps Routes API',
        heading: 'Chunguza Njia za Safari & Kila Sehemu ya Safari',
        subtitle:
          'Chagua mzunguko wa safari, kisha bofya mstari wowote wa njia kwenye ramani au hatua iliyo kando kuona umbali, muda na maelezo ya mpaka.',
        circuitTabsAria: 'Chagua njia ya safari ya Afrika Mashariki',
        clickLegHint: 'Bofya sehemu yoyote ya njia kwenye ramani au kadi kuona maelezo.',
        fitFullRouteBtn: 'Onyesha Njia Nzima',
        totalDistanceLabel: 'Umbali wa Mzunguko',
        totalDurationLabel: 'Muda wa Safari',
        stopsCountLabel: (count) => `Vituo ${count}`,
        liveRoutesBadge: 'Google Routes API',
        computeLiveRouteBtn: 'Njia Halisi Barabarani',
        computingRouteLabel: 'Inakokotoa njia halisi...',
        guideEstimateBadge: 'Makadirio ya Mwongozaji / Ndege',
        selectedLegEyebrow: (legNumber, totalLegs) => `Hatua ${legNumber} kati ya ${totalLegs}`,
        distanceLabel: 'Umbali',
        durationLabel: 'Muda wa Kusafiri',
        transferModeLabel: 'Aina ya Usafiri',
        routeSourceLabel: 'Chanzo cha Njia',
        terrainHeading: 'Hali ya Barabara & Mandhari',
        highlightHeading: 'Vivutio Kwenye Sehemu Hii',
        borderHandoverHeading: 'Utaratibu wa Kubadilisha Gari Mpakani',
        bookLegBtn: 'Panga Kuanzia Hatua Hii',
        openDirectionsBtn: 'Maelekezo ya Google Maps',
        legPrefix: (num) => `Hatua ${num}`,
        tilesFallbackNotice:
          'Vigae vya ramani havipatikani sasa — ramani shirikishi ya viwianishi inatumika hapa chini.',
        vectorMapTitle: 'Ramani Shirikishi ya Njia za Afrika Mashariki',
        modes: {
          drive: 'Safari ya 4x4 Barabarani',
          'border-drive': 'Usafiri wa 4x4 wa Kuvuka Mpaka',
          flight: 'Ndege ya Mbugani',
          'marine-transfer': 'Barabara ya Pwani & Dau',
        },
        circuits: {
          'kenya-bush-coast': {
            title: 'Mzunguko wa Mbugani & Pwani Kenya',
            subtitle: 'Nairobi → Maasai Mara → Amboseli → Tsavo → Diani → Wasini',
          },
          'kenya-tanzania-migration': {
            title: 'Njia ya Uhamiaji Kenya + Tanzania',
            subtitle: 'Nairobi → Maasai Mara → Isebania → Serengeti → Ngorongoro → Zanzibar',
          },
          'swahili-coast-parks': {
            title: 'Pwani ya Kiswahili & Kilimanjaro',
            subtitle: 'Lamu + Mombasa → Watamu → Tsavo → Amboseli → Diani',
          },
        },
        legs: {
          'kbc-leg-1': {
            terrainNote:
              'Barabara ya lami kupitia Bonde la Ufa hadi Narok, kisha barabara ya changarawe kuelekea malango ya Maasai Mara.',
            highlightSummary:
              'Kusimama kwenye mandhari ya Bonde la Ufa na mchezo wa kwanza wa alasiri Maasai Mara.',
          },
          'kbc-leg-2': {
            terrainNote:
              'Njia kuu ya kupendeza kupitia Emali kuelekea Lango la Kimana la Hifadhi ya Amboseli.',
            highlightSummary:
              'Kukaribia Mlima Kilimanjaro wenye theluji na makundi ya tembo kwenye vinamasi.',
          },
          'kbc-leg-3': {
            terrainNote:
              'Ukanda wa volkano ukivuka Shetani Lava Flow kuingia Chyulu na Tsavo Magharibi.',
            highlightSummary:
              'Chemchemi ya Mzima Springs ya kutazama viboko chini ya maji na tembo wekundu.',
          },
          'kbc-leg-4': {
            terrainNote:
              'Barabara kuu ya Mombasa–Nairobi kupitia Dongo Kundu bypass moja kwa moja hadi Diani Beach.',
            highlightSummary:
              'Mpito mwepesi kutoka porini hadi mchanga mweupe wa Bahari ya Hindi.',
          },
          'kbc-leg-5': {
            terrainNote:
              'Barabara ya pwani hadi gati la Shimoni kisha safari ya dau la Kiswahili kuvuka kituo cha Wasini.',
            highlightSummary:
              'Kuogelea kwenye matumbawe ya Kisite-Mpunguti, kuona pomboo na chakula cha baharini.',
          },
          'ktm-leg-1': {
            terrainNote:
              'Kushuka Bonde la Ufa kupitia Mai Mahiu na Narok moja kwa moja hadi Maasai Mara.',
            highlightSummary:
              'Mchezo wa wanyamapori wa jioni pembezoni mwa mito ya Mara Triangle.',
          },
          'ktm-leg-2': {
            terrainNote:
              'Njia ya magharibi ya Mara kupitia Lolgorien na Migori hadi kituo cha mpaka wa Isebania.',
            highlightSummary:
              'Usaidizi wa uhamiaji, ukaguzi wa Homa ya Manjano na kubadilisha gari la 4x4.',
            borderNote:
              'Gari jipya la 4x4 na mwongozaji wa Tanzania wanakupokea moja kwa moja mpakani Isebania.',
          },
          'ktm-leg-3': {
            terrainNote:
              'Barabara ya kaskazini mwa Tanzania kutoka Sirari hadi lango la Serengeti.',
            highlightSummary:
              'Kuingia moja kwa moja katika njia za Uhamiaji Mkuu na miamba ya Serengeti.',
            borderNote:
              'Hakikisha e-Visa ya Tanzania na cheti cha Homa ya Manjano viko tayari mpakani.',
          },
          'ktm-leg-4': {
            terrainNote:
              'Tambarare za kusini mwa Serengeti zikipanda ukingo wa Hifadhi ya Ngorongoro.',
            highlightSummary:
              'Hiari ya kutembelea Bonde la Olduvai kabla ya kutazama kreta ya Ngorongoro.',
          },
          'ktm-leg-5': {
            terrainNote:
              'Kushuka taratibu kupitia Ziwa Manyara na mashamba ya kahawa ya Karatu hadi Arusha.',
            highlightSummary:
              'Masoko ya ufundi ya Mto wa Mbu na mapumziko kabla ya ndege ya Zanzibar.',
          },
          'ktm-leg-6': {
            terrainNote:
              'Ndege ya pwani ya saa 1 dakika 15 kutoka Arusha / Kilimanjaro hadi Uwanja wa Ndege wa Zanzibar.',
            highlightSummary:
              'Mandhari ya angani ya Mlima Kilimanjaro na matumbawe ya Bahari ya Hindi.',
          },
          'scp-leg-1': {
            terrainNote:
              'Barabara kuu ya pwani ya kaskazini kupitia madaraja ya Mtwapa na Kilifi hadi Watamu na Malindi.',
            highlightSummary:
              'Mikoko ya Mida Creek, fukwe nyeupe na hifadhi ya kasa wa baharini.',
          },
          'scp-leg-2': {
            terrainNote:
              'Njia ya Lango la Sala kando ya Mto Galana kuingia tambarare za Tsavo.',
            highlightSummary:
              'Maporomoko ya Lugard Falls, mibuyu mikubwa na tembo wekundu wa Tsavo.',
          },
          'scp-leg-3': {
            terrainNote:
              'Njia ya kuunganisha hifadhi kupitia Milima ya Chyulu hadi bonde la Amboseli.',
            highlightSummary:
              'Mwonekano wazi wa Mlima Kilimanjaro juu ya vinamasi vya Observation Hill.',
          },
          'scp-leg-4': {
            terrainNote:
              'Barabara ya Emali–Mombasa kupitia Dongo Kundu bypass hadi fukwe za Diani.',
            highlightSummary:
              'Kuwasili ufukweni kwa jioni tulivu kandokando ya Bahari ya Hindi.',
          },
        },
      },
    },
    maps: {
      eyebrow: 'Tunakoenda · Ramani ya Afrika Mashariki',
      heading: 'Chunguza Njia Zetu Kuu za Safari na Pwani',
      subtitle:
        'Badilisha kati ya Serengeti, Maasai Mara, Amboseli, na Diani Beach kuona umbali wa safari au kufungua maelekezo kwenye Google Maps.',
      planRouteHere: 'Panga Njia Hapa',
      openGoogleMaps: 'Fungua Google Maps',
      inquireAbout: 'Uliza kuhusu',
      tilesFallback:
        'Ramani haikuweza kupakia sasa hivi. Tumia orodha ya maeneo na viungo vya Google Maps vilivyo kando.',
      viewOnGoogleMaps: 'Tazama kwenye Google Maps',
      items: {
        'map-serengeti': {
          name: 'Hifadhi ya Taifa ya Serengeti',
          country: 'Kaskazini mwa Tanzania',
          tagline: 'Njia za Uhamiaji Mkuu & Wanyama Wawindaji',
          travelTimeNote: 'Muunganiko wa moja kwa moja kutoka Arusha na mpaka wa Isebania',
        },
        'map-mara': {
          name: 'Hifadhi ya Maasai Mara',
          country: 'Bonde la Ufa, Kenya',
          tagline: 'Vivuko vya Mto & Tambarare za Big Five',
          travelTimeNote: 'Saa 5.5 kwa barabara au dakika 45 kwa ndege kutoka Nairobi',
        },
        'map-amboseli': {
          name: 'Hifadhi ya Taifa ya Amboseli',
          country: 'Kusini mwa Kenya',
          tagline: 'Makundi ya Tembo & Mlima Kilimanjaro',
          travelTimeNote: 'Saa 4 kutoka Nairobi · Inaungana vizuri na Tsavo na Mombasa',
        },
        'map-diani': {
          name: 'Diani Beach',
          country: 'Pwani ya Kusini, Kenya',
          tagline: 'Mchanga Mweupe & Safari za Dau Wasini',
          travelTimeNote: 'Usafiri wa kila siku kutoka uwanja wa Ukunda na treni ya SGR Mombasa',
        },
      },
      flightTracker: {
        eyebrow: 'Ramani ya Mapokezi Uwanjani',
        heading: 'Kifuatiliaji cha Ndege Zinazowasili',
        subtitle:
          'Weka namba yako ya ndege (km KQ101, KQ604, KL571, PW715) kuona mahali pa mapokezi ya Cradle and Trails Tours kwenye ramani.',
        flightNumberLabel: 'Namba ya Ndege',
        flightNumberPlaceholder: 'Mfano: KQ101',
        airportOverrideLabel: 'Uwanja wa Kutua',
        autoDetectOption: 'Tambua kiotomatiki',
        trackBtn: 'Onyesha Mapokezi',
        sampleFlightsLabel: 'Ndege za mfano:',
        invalidFlightMsg: 'Weka namba sahihi ya ndege kama KQ101 au KL571.',
        airlineLabel: 'Shirika la Ndege',
        routeLabel: 'Njia ya Ndege',
        etaLabel: 'Muda wa Kawaida (EAT)',
        meetingPointLabel: 'Mahali pa Kukutana',
        pickupBufferLabel: 'Muda wa Dereva Kusubiri',
        distanceToSelectedLabel: 'Umbali hadi hifadhi uliyochagua',
        applyPickupBtn: 'Tumia Mapokezi Kwenye Fomu',
        appliedPickupBadge: 'Imeongezwa kwenye fomu ✓',
        airportPinBadge: 'Kituo cha Mapokezi',
      },
    },
    about: {
      founderRole: 'Ofisi Kuu ya Operesheni · Mombasa, Kenya',
      eyebrow: 'Kuhusu Sisi — Chimbuko la Matukio',
      quote:
        '“Kenya si eneo la kutembelea tu. Ni chimbuko la safari na matukio. Tumeanzisha Cradle and Trails Tours huko Mombasa kuonyesha ulimwengu Afrika Mashariki tunayoipenda — yenye wanyamapori, uzuri wa kipekee na ukarimu.”',
      storyTitle: 'Historia Yetu',
      storyText:
        'Ilianzishwa mwaka 2020 huko Mombasa, tukiwaongoza wasafiri kutoka vivuko vya Maasai Mara hadi pwani ya Kenya.',
      missionTitle: 'Dhamira Yetu',
      missionText:
        'Kuonyesha maajabu ya Afrika Mashariki kupitia waongozaji wa ndani waliohakikiwa, bei za uwazi na mpangilio mzuri.',
      visionTitle: 'Maono Yetu',
      visionText:
        'Kuwa kampuni inayoaminika zaidi Afrika Mashariki—yenye leseni, bima na wasafiri 500+ walioridhika.',
      smartSupportEyebrow: 'Huduma ya Haraka Saa 24 & Wataalamu wa Ndani',
      smartSupportText:
        'Kwa kuunganisha teknolojia ya kisasa ya usafiri na wataalamu wetu wa ndani, tunatoa makadirio ya papo hapo, msaada wa safari saa 24/7, na upangaji bora kuanzia swali la kwanza hadi kufika mwisho wa safari.',
      smartSupportHumanNote:
        'Kila safari ya wanyamapori, mipakani na pwani huongozwa ana kwa ana na timu ya Cradle and Trails Tours pamoja na waongozaji wetu Wakenya wenye leseni.',
      smartSupportCta: 'Fungua Kikosi cha AI 24/7',
      reviewsEyebrow: 'Maoni ya Wageni Waliothibitishwa · 4.9 / 5',
      reviewsHeading: 'Tunaaminiwa na Wasafiri Zaidi ya 500',
      reviewsCredentials:
        'Waongozaji Wazoefu · Bei Bora · Salama & Starehe · Leseni & Bima',
      leaveGoogleReview: 'Andika Maoni Google',
      testimonials: [
        {
          quote:
            'Maasai Mara ilikuwa ya kushangaza. Timu ya Cradle and Trails Tours ilishughulikia kila kitu kuanzia mapokezi hadi safari yetu ya mwisho!',
          trip: 'Mchanganyiko wa Kenya & Tanzania',
        },
        {
          quote:
            'Diani ilikuwa fungate kamilifu. Waongozaji bora, bei ya wazi, na usafiri rahisi kutoka mbugani hadi ufukweni.',
          trip: 'Mchanganyiko wa Mbuga & Pwani',
        },
        {
          quote:
            'Safari yetu ya Krismasi ya familia ilikuwa nzuri sana—loji rafiki kwa watoto, wenyeji wakarimu na usafiri wa uhakika.',
          trip: 'Kifurushi cha Krismasi',
        },
        {
          quote:
            'Uhamiaji wa Serengeti ulibadilisha maisha yetu. Kuona vivuko vya mto na mtaalamu mzoefu kulistahili kila shilingi.',
          trip: 'Serengeti, Tanzania',
        },
      ],
      faqEyebrow: 'Maswali Yanayoulizwa Mara kwa Mara',
      faqHeading: 'Kila unachohitaji kujua kabla ya kusafiri.',
      faqSubtitle:
        'Majibu ya wazi kuhusu amana ya 30%, gharama zinazojumuishwa, kughairi safari, na viza za Afrika Mashariki.',
      faqs: [
        {
          question: 'Je, ninahifadhi vipi tarehe zangu za safari?',
          answer:
            'Chagua kifurushi na ulipe amana ya 30% kupitia M-Pesa, Kadi, au PayPal ili kufunga tarehe yako na vyumba vya loji. Salio lililobaki hulipwa siku 7 kabla ya safari.',
        },
        {
          question: 'Ni nini kinajumuishwa katika bei za vifurushi?',
          answer:
            'Bei zinajumuisha usafiri wa safari, dereva-mwongozaji mzoefu, ada za hifadhi za taifa, malazi, na milo kama ilivyoainishwa. Tiketi za ndege za kimataifa na viza hazijumuishwi isipokuwa imetajwa.',
        },
        {
          question: 'Sera yenu ya kughairi na kubadilisha tarehe ikoje?',
          answer:
            'Siku 30+ kabla ya safari: kurejeshewa pesa zote ukiondoa ada ya usimamizi ya 10%. Siku 14–29 kabla: kurejeshewa 50%. Chini ya siku 14: hakuna marejesho, lakini unaweza kubadilisha tarehe mara moja bila malipo.',
        },
        {
          question: 'Je, safari zenu ni salama kwa msafiri mmoja mmoja na familia?',
          answer:
            'Ndiyo. Safari zote huendeshwa na waongozaji wenye leseni, magari yenye bima, loji zilizohakikiwa, na msaada wa WhatsApp saa 24/7 kutoka kwa dawati la Cradle and Trails Tours.',
        },
        {
          question: 'Je, ninahitaji viza kwa Kenya au Tanzania?',
          answer:
            'Raia wengi huhitaji idhini ya kielektroniki ya kusafiri (eTA) kwa Kenya na e-visa au viza mpakani kwa Tanzania. Tunakuongoza hatua kwa hatua unapoweka nafasi.',
        },
      ],
    },
    leadership: {
      eyebrow: 'Kutana na Watu Nyuma ya Safari Yako',
      heading: 'Timu Yetu ya Uongozi',
      subtitle:
        'Ikiongozwa na wataalamu wazoefu wa utalii na uendeshaji wa Kenya walioko Mombasa, Cradle and Trails Tours Ltd inahakikisha kila safari, kupanda milima, na mapumziko ya pwani ni salama, laini, na ya kukumbukwa.',
      directors: {
        'ben-otieno': {
          role: 'Mkurugenzi Mkuu / CEO',
          bio: 'Anaongoza maono ya jumla, ushirikiano wa kimkakati, na uzoefu maalum wa safari za Afrika Mashariki.',
        },
        'jane-atieno': {
          role: 'Mkurugenzi – Uendeshaji & Masoko',
          bio: 'Anasimamia mipango ya kila siku ya safari, kuridhika kwa wageni, na ufikiaji wa chapa kimataifa.',
        },
        'millicent-atieno': {
          role: 'Mkurugenzi – Fedha & Utawala',
          bio: 'Anasimamia mipango ya kifedha, malipo ya uwazi kwa wateja, na kufuata sheria za sekta.',
        },
        'mercy-anyango': {
          role: 'Mkurugenzi – Miradi & Mauzo',
          bio: 'Anabuni ratiba maalum, uhifadhi wa makundi, na vifurushi bora vya pwani na mbugani.',
        },
        'alice-obiero': {
          role: 'Mkurugenzi – Teknolojia',
          bio: 'Anaendesha mifumo ya kidijitali ya uhifadhi, msaada mahiri wa safari saa 24/7, na teknolojia ya magari.',
        },
      },
    },
    booking: {
      eyebrow: 'Weka Nafasi & Lipa Kwa Usalama',
      heading: 'Hifadhi tarehe zako za safari au tuma ujumbe moja kwa moja kwa Cradle and Trails Tours.',
      subtitle:
        'Tuma maelezo ya safari yako moja kwa moja kwa ofisi yetu ya Mombasa kupitia WhatsApp au lipa amana ya 30% kwa M-Pesa, Kadi, au PayPal.',
      deskTitle: 'Dawati la Moja kwa Moja la Mombasa',
      hours: 'Mombasa, Kenya · Jtatu–Jpili 7:00 Asubuhi – 10:00 Usiku EAT',
      shortlistTitle: (count) => `Vifurushi Ulivyohifadhi (${count})`,
      clickToSelect: 'Bofya kuchagua',
      promoEyebrow: 'Ofa ya Msimu · Msimbo CRADLE10',
      promoHeading: 'Pata Punguzo la 10% Kwenye Safari Yako',
      promoConfirmedTitle: (email) =>
        `Karibu! Punguzo la 10% (CRADLE10) limewashwa kwa ${email}`,
      promoConfirmedText:
        'Punguzo limehesabiwa moja kwa moja kwenye makadirio na malipo yako.',
      promoPlaceholder: 'barua@mfano.com',
      promoButton: 'Pata 10% Punguzo',
      promoInvalidEmail: 'Tafadhali weka barua pepe sahihi ili kufungua CRADLE10.',
      termsHeading: 'Masharti & Faragha',
      termsBody: (currency) =>
        `Masharti: Bei ziko kwa ${currency} (msingi USD). Amana ya 30% inathibitisha nafasi; salio hulipwa siku 7 kabla ya safari. Ratiba zinaweza kurekebishwa kulingana na hali ya hewa au kanuni za hifadhi.`,
      privacyBody:
        'Faragha: Jina lako, simu, na barua pepe hutumika kuandaa safari yako pekee na hazishirikishwi na mtu mwingine. Wasiliana na Cradle and Trails Tours wakati wowote kufuta taarifa zako.',
      dossierEyebrow: (ref) => `Faili la Uhifadhi Tayari · Kumb ${ref}`,
      dossierGreeting: (name) => `Asante, ${name}.`,
      dossierSubtitle:
        'Maelezo yako ya safari yako tayari. Bofya hapa chini kutuma moja kwa moja kwa Cradle and Trails Tours kwenye WhatsApp au lipa amana ya 30% sasa.',
      packageSelected: 'Kifurushi Kilichochaguliwa',
      dateAndGroup: 'Tarehe ya Safari & Kundi',
      travelerSingular: 'Msafiri',
      travelerPlural: 'Wasafiri',
      estimatedTotal: 'Jumla ya Makadirio',
      depositToSecure: 'Amana ya 30% Kuhifadhi',
      sendOnWhatsApp: 'Tuma Uhifadhi WhatsApp',
      payDepositBtn: (amount) => `Lipa Amana 30% (${amount})`,
      copyMessage: 'Nakili Ujumbe',
      copied: 'Imenakiliwa',
      editOrNew: 'Hariri Uhifadhi au Tuma Ombi Jingine',
      fullNameLabel: 'Jina Kamili',
      fullNamePlaceholder: 'Amina Hassan',
      phoneLabel: 'Simu / WhatsApp',
      emailLabel: 'Barua Pepe',
      selectPackageLabel: 'Chagua Kifurushi',
      travelDateLabel: 'Tarehe Unayopendelea',
      travelersLabel: 'Wasafiri',
      roomingLabel: 'Vyumba',
      sharedTwin: 'Chumba cha Pamoja (Twin)',
      privateRooming: 'Chumba cha Faragha',
      messageLabel: 'Ujumbe / Maombi Maalum',
      messagePlaceholder:
        'Loji unazopendelea, mahali pa kuchukuliwa (Nairobi au Mombasa), au maelezo ya familia/fungate...',
      estimatedTotalLabel: 'Jumla ya Makadirio:',
      promoAppliedTag: '(CRADLE10 -10% imetumika)',
      depositLabel: 'Amana ya 30% kuhifadhi:',
      bookOnWhatsApp: 'Weka Nafasi WhatsApp',
      payNowMethods: 'Lipa Sasa — M-Pesa / Kadi / PayPal',
      securityNote:
        'Malipo salama · Tunajibu ndani ya saa 24 · Risiti hutumwa mara moja',
      customSafariLabel: 'Safari Maalum ya Afrika Mashariki',
      inquireInterestPrefix: 'Ninavutiwa kutembelea',
      validation: {
        fullName: 'Tafadhali weka jina lako kamili (angalau herufi 2).',
        phone: 'Tafadhali weka namba sahihi ya simu au WhatsApp.',
        email: 'Tafadhali weka barua pepe sahihi kwa risiti yako.',
        packageId: 'Tafadhali chagua kifurushi cha safari au pwani.',
        travelDate: 'Tafadhali chagua tarehe unayopendelea kusafiri.',
        travelers: 'Idadi ya wasafiri lazima iwe kati ya 1 na 20.',
      },
      stepper: {
        navAria: 'Hatua za maendeleo ya uhifadhi',
        progressLabel: (activeStep, totalSteps, percent) =>
          `Hatua ${activeStep} kati ya ${totalSteps} · ${percent}% imekamilika`,
        completedSummary: (percent) => `${percent}% tayari`,
        confirmPreferencesBtn: 'Mapendeleo yako sawa — Endelea Kwenye Malipo',
        steps: {
          details: {
            title: 'Maelezo',
            subtitle: 'Jina, simu & barua pepe',
            groupHeading: '01. Maelezo ya Msafiri',
          },
          preferences: {
            title: 'Mapendeleo',
            subtitle: 'Kifurushi, tarehe & chumba',
            groupHeading: '02. Mapendeleo ya Safari',
          },
          payment: {
            title: 'Malipo',
            subtitle: 'WhatsApp, M-Pesa au Kadi',
            groupHeading: '03. Makadirio & Malipo',
          },
        },
        statusLabels: {
          completed: 'Imekamilika',
          current: 'Inaendelea',
          upcoming: 'Inayofuata',
          attention: 'Kagua tena',
        },
      },
    },
    modal: {
      closeAria: 'Funga maelezo ya kifurushi',
      overviewTitle: 'Muhtasari wa Kifurushi & Yanayojumuishwa',
      itineraryTitle: 'Vivutio vya Ratiba',
      dayPrefix: 'Siku 0',
      readyEyebrow: (ref) => `Ombi la Malipo Tayari · Kumb ${ref}`,
      readyHeading: (amount, method) => `Kamilisha ${amount} kupitia ${method}`,
      mpesaTitle: 'Maelekezo ya M-Pesa (Cradle and Trails Tours)',
      mpesaBody: (amount) =>
        `Tuma ujumbe kwa ofisi yetu kwenye WhatsApp kwa kitufe kilicho hapa chini kupokea namba ya Lipa na M-Pesa au STK Push ya ${amount}, kisha tuma ujumbe wa uthibitisho kupata risiti papo hapo.`,
      cardTitle: 'Malipo ya Visa / Mastercard / Benki',
      cardBody: (ref) =>
        `Bofya hapa chini kutuma kumbukumbu yako ${ref} kwa ofisi yetu ya Mombasa ili Cradle and Trails Tours ikutumie kiungo salama cha malipo ya kadi kupitia Flutterwave / PesaPal.`,
      paypalTitle: 'Malipo ya Kimataifa ya PayPal',
      paypalBody: (amount) =>
        `Bofya hapa chini kuomba kiungo chetu kilichothibitishwa cha PayPal kwa ${amount} pamoja na uthibitisho wa haraka kwa WhatsApp na barua pepe.`,
      confirmOnWhatsApp: 'Thibitisha Malipo WhatsApp',
      editMethodBtn: 'Badilisha Wasafiri au Njia ya Malipo',
      bookPayTitle: 'Weka Nafasi & Lipa Kwa Usalama',
      bookPaySubtitle: 'Funga tarehe yako kwa amana ya 30% au lipa kamili.',
      travelers: 'Wasafiri',
      roomingPreference: 'Aina ya Chumba',
      shared: 'Pamoja',
      private: 'Faragha',
      paymentSchedule: 'Mpango wa Malipo',
      deposit30: 'Amana ya 30%',
      fullPayment: 'Malipo Kamili',
      selectMethod: 'Chagua Njia ya Malipo',
      mpesaOptionTitle: 'M-Pesa (Lipa na M-Pesa / STK Push)',
      mpesaOptionDesc: 'Uthibitisho wa papo hapo wa pesa za simu Kenya kupitia WhatsApp',
      cardOptionTitle: 'Kadi / Benki (Visa, Mastercard)',
      cardOptionDesc: 'Ankara salama ya malipo kupitia Flutterwave / PesaPal',
      paypalOptionTitle: 'PayPal (Wageni wa Kimataifa)',
      paypalOptionDesc: 'Lipa kwa usalama kutoka nje ya nchi',
      yourNameLabel: 'Jina Lako *',
      phoneMpesaLabel: 'Simu / M-Pesa',
      nameError: 'Tafadhali weka jina lako kamili ili kutengeneza namba ya malipo.',
      amountDueNow: 'Kiasi cha Kulipa Sasa',
      proceedToPay: (amount) => `Endelea Kulipa — ${amount}`,
      prefillFormBtn: 'Jaza Fomu Kamili ya Uhifadhi Badala Yake',
    },
    concierge: {
      title: 'Msaidizi wa Moja kwa Moja WhatsApp',
      subtitle: 'Cradle and Trails Tours · Ofisi ya Mombasa',
      closeAria: 'Funga msaidizi wa WhatsApp',
      viewingLabel: 'Unatazama:',
      savedBadge: (count) => `${count} zimehifadhiwa`,
      suggestedHeading: 'Maswali Yanayopendekezwa kwa Sehemu Hii',
      prefilledLabel: 'Ujumbe Ulioandaliwa',
      resetToView: 'Rejesha ujumbe wa sasa',
      sendOnWhatsApp: 'Tuma kwenye WhatsApp',
      copy: 'Nakili',
      copied: 'Imenakiliwa',
      launcherLabel: 'Msaidizi wa WhatsApp',
      sectionNames: {
        home: 'Muhtasari & Kutafuta Safari',
        packages: 'Vifurushi vya Safari & Pwani',
        'saved-trips': 'Safari Zilizohifadhiwa',
        calendar: 'Kalenda ya Upatikanaji',
        destinations: 'Orodha ya Maeneo',
        maps: 'Ramani za Njia za Safari',
        gallery: 'Matunzio ya Picha',
        blog: 'Makala & Mwongozo wa Safari',
        'ai-agent': 'Kikosi cha AI cha Cradle & Trails',
        carbon: 'Makadirio ya Kaboni & Mazingira',
        about: 'Kuhusu Cradle and Trails Tours',
        leadership: 'Timu Yetu ya Uongozi',
        reviews: 'Maoni & Ukadiriaji wa Wasafiri',
        requirements: 'Masharti Muhimu ya Safari',
        packing: 'Msaidizi wa Kufunga Mizigo',
        faq: 'Maswali & Sera za Uhifadhi',
        book: 'Dawati la Uhifadhi & Malipo',
      },
    },
    requirements: {
      eyebrow: 'Mwongozo wa Kabla ya Safari',
      heading: 'Masharti Muhimu ya Safari',
      subtitle:
        'Hakikisha hati za kuingia, chanjo, mipaka ya mizigo ya ndege za mbugani, na vifaa muhimu kabla ya safari yako ya Kenya au Tanzania.',
      scopeLabel: 'Chuja kwa njia',
      scopes: {
        all: 'Afrika Mashariki Yote',
        kenya: 'Safari & Pwani Kenya',
        'cross-border': 'Serengeti & Kuvuka Mpaka',
      },
      categories: {
        all: 'Yote Muhimu',
        documents: 'Pasipoti & Visa',
        health: 'Afya & Bima',
        'park-luggage': 'Mizigo & Sheria za Hifadhi',
        packing: 'Fedha & Mavazi',
      },
      progressLabel: (done, total, pct) => `${done} kati ya ${total} tayari · ${pct}%`,
      resetChecklist: 'Weka upya orodha',
      mandatoryTag: 'Lazima',
      recommendedTag: 'Muhimu',
      scopeBadges: {
        all: 'Kenya & Tanzania',
        kenya: 'Kuingia Kenya',
        'cross-border': 'Tanzania / Mpaka',
      },
      readyAriaPrefix: 'Weka alama tayari:',
      askBenButton: (remainingCount) =>
        remainingCount > 0
          ? `Uliza Dawati Letu Kuhusu Vipengele ${remainingCount}`
          : 'Thibitisha Masharti Yote na Dawati Letu',
      proceedToBooking: 'Endelea Kwenye Uhifadhi',
      items: {
        'req-passport-eta': {
          title: 'Pasipoti Halali ya Miezi 6+ & Kenya eTA',
          timingLabel: 'Omba saa 72+ kabla ya ndege',
          summary:
            'Pasipoti iwe halali angalau miezi 6 baada ya safari na iwe na kurasa 2+ tupu. Wageni wa kimataifa lazima wapate kibali cha Kenya eTA (etakenya.go.ke) kabla ya kusafiri.',
        },
        'req-tanzania-visa': {
          title: 'e-Visa ya Tanzania & Vibali vya Mpaka',
          timingLabel: 'Omba siku 10+ kabla ya Serengeti',
          summary:
            'Inahitajika kwa vifurushi vya Serengeti na Kenya + Tanzania Combo kupitia visa.immigration.go.tz au mpakani (Isebania / Namanga / JRO). Beba nakala ya uthibitisho wa hoteli.',
        },
        'req-yellow-fever': {
          title: 'Cheti cha Chanjo ya Homa ya Manjano',
          timingLabel: 'Siku 10+ kabla ya kuvuka mpaka',
          summary:
            'Ni lazima iwapo unatoka au kupitia (>saa 12) nchi yenye hatari ya Homa ya Manjano, na hukaguliwa kwa ukali unapovuka mpaka kati ya Maasai Mara na Serengeti.',
        },
        'req-travel-insurance': {
          title: 'Bima Kamili ya Afya & Uokoaji wa Dharura',
          timingLabel: 'Panga mara baada ya amana 30%',
          summary:
            'Bima ya kimataifa ya safari inayojumuisha matibabu ya dharura, ucheleweshaji wa safari, na uokoaji wa ndege kutoka mbugani (kama AMREF Flying Doctors).',
        },
        'req-luggage-plastic': {
          title: 'Begi Laini la Kilo 15 & Marufuku ya Plastiki',
          timingLabel: 'Begi laini 15 kg · Bila plastiki',
          summary:
            'Ndege ndogo za mbugani (Wilson kwenda Mara, Serengeti au Diani) zinahitaji mabegi laini yasiyozidi kilo 15. Mifuko ya plastiki ya matumizi moja imepigwa marufuku Kenya na Tanzania.',
        },
        'req-park-drones': {
          title: 'Kanuni za Hifadhi & Marufuku ya Drone',
          timingLabel: 'Kanuni za Hifadhi & KCAA',
          summary:
            'Ndege zisizo na rubani (drones) haziruhusiwi ndani ya hifadhi za Kenya na Tanzania bila kibali maalum. Baki ndani ya gari la safari isipokuwa maeneo yaliyoruhusiwa.',
        },
        'req-currency-cards': {
          title: 'Noti Mpya za USD, M-Pesa & Kadi ya Benki',
          timingLabel: 'Noti safi za USD (2013+)',
          summary:
            'Beba noti zisizochanika za USD zilizochapishwa 2013 au baadaye kwa visa ya Tanzania na bakshishi. Kenya inakubali M-Pesa, KES, na Visa/Mastercard katika loji nyingi.',
        },
        'req-safari-beach-gear': {
          title: 'Mavazi ya Rangi ya Mbugani, Vifaa vya Pwani & Adapter Type-G',
          timingLabel: 'Mavazi ya mbugani & pwani',
          summary:
            'Beba nguo za kaki/zaituni pamoja na sweta ya asubuhi, miwani ya jua, mafuta ya jua SPF 50+ salama kwa matumbawe, viatu vya majini kwa Wasini/Diani, na adapter ya pini 3 (Type G).',
        },
      },
    },
    multiCountry: {
      eyebrow: 'Safari za Mipakani Afrika Mashariki',
      heading: 'Ratiba za Nchi Nyingi: Safari, Pwani & Sokwe',
      subtitle:
        'Safari za nchi nyingi Afrika Mashariki huunganisha hifadhi na pwani ya Kenya na kaskazini mwa Tanzania na Zanzibar, au kutazama sokwe wa milimani Uganda na Rwanda.',
      filterAria: 'Chuja ratiba za nchi nyingi',
      filters: {
        all: 'Ratiba Zote (4)',
        kenyaTanzania: 'Kenya + Tanzania',
        primateExtension: 'Safari za Sokwe (Uganda/Rwanda)',
      },
      fromLabel: 'Kuanzia',
      perGuestLabel: '/ msafiri',
      routeLabel: 'Njia Kuu & Vivutio',
      borderHandoverTag: 'Ubadilishaji Mpakani',
      visaHealthTag: 'Viza & Afya',
      tierCompareLabel: 'Linganisha Viwango vya Bajeti',
      inclusionsTitle: 'Kinachojumuishwa',
      exclusionsTitle: 'Visivyojumuishwa',
      showBrochureBtn: (incCount, excCount) =>
        `Tazama Yanayojumuishwa (${incCount}) & Yasiyojumuishwa (${excCount})`,
      hideBrochureBtn: 'Ficha Maelezo ya Kifurushi',
      tiers: {
        'mid-range': {
          label: 'Mid-Range',
          summary: 'Kambi za mahema & loji za nyota 3–4',
        },
        luxury: {
          label: 'Luxury',
          summary: 'Ndege za porini & loji za kifahari',
        },
      },
      trustBrief: {
        borderTitle: 'Makabidhiano ya Magari Mpakani',
        borderBody:
          'Kutokana na kanuni za hifadhi za kanda, utakutana na gari letu jipya la 4x4 na mwongozaji wa eneo hilo moja kwa moja mpakani (k.m. Namanga au Isebania) kwa mpito laini bila usumbufu.',
        visasHealthTitle: 'Viza & Afya',
        visasHealthBody:
          'Viza ya Utalii ya Afrika Mashariki inafunika Kenya, Uganda, na Rwanda kwa pamoja, ilhali Tanzania inahitaji eVisa yake pekee. Cheti cha chanjo ya Homa ya Manjano (Yellow Fever) ni lazima mipakani.',
      },
      planRouteBtn: 'Panga Kwenye Dawati',
      askBenBtn: 'Uliza Timu Yetu WhatsApp',
      items: {
        'classic-safari-beach': {
          theme: 'Safari Bora & Pwani',
          countries: 'Kenya + Tanzania',
          duration: 'Siku 10–14',
          logisticsNote:
            'Ufuatiliaji wa uhamaji Serengeti pamoja na ndege ya moja kwa moja kutoka Arusha/Kilimanjaro kwenda Zanzibar.',
          brochurePitch:
            'Fuata njia ya uhamaji wa wanyama kutoka Nairobi na Masai Mara hadi Serengeti na Kreita ya Ngorongoro kabla ya kupumzika katika fukwe za Zanzibar.',
          inclusions: [
            'Mapokezi uwanja wa ndege Nairobi na usafiri wa kuondoka hadi Uwanja wa Kilimanjaro (JRO) au basi kwenda Nairobi',
            'Ada zote za hifadhi za Kenya & Tanzania (Mara, Serengeti, Ngorongoro)',
            'Magari ya 4x4 yenye paa wazi pande zote mbili na makabidhiano mpakani Isebania',
            'Malazi na chakula kamili mbugani pamoja na hoteli ya pwani Zanzibar',
            'Maji ya chupa bila kikomo ndani ya gari la safari',
          ],
          exclusions: [
            'Ndege za kimataifa na viza moja moja za kuingia Kenya na Tanzania',
            'Ziara za hiari za kitamaduni (kijiji cha Wamasai) au safari ya puto',
            'Bima ya usafiri na cheti cha lazima cha chanjo ya Homa ya Manjano (Yellow Fever)',
            'Bakshishi, dobi, vileo, na mahitaji ya binafsi',
          ],
          borderHandover:
            'Makabidhiano ya 4x4 na mwongozaji wa Tanzania moja kwa moja mpakani Isebania kati ya Mara na Serengeti.',
          visaSummary:
            'Kenya eTA + eVisa ya Tanzania pekee; cheti cha Yellow Fever ni lazima.',
          routeStops: [
            'Nairobi',
            'Masai Mara',
            'Serengeti',
            'Kreita ya Ngorongoro',
            'Zanzibar',
          ],
        },
        'coastal-kilimanjaro-loop': {
          theme: 'Mzunguko wa Pwani & Kilimanjaro',
          countries: 'Kenya + Tanzania',
          duration: 'Siku 7–10',
          logisticsNote:
            'Huanza Mombasa/Diani kupitia Tsavo West na Amboseli kuelekea Arusha/Kilimanjaro na Zanzibar.',
          brochurePitch:
            'Unganisha fukwe za Diani na tembo wa Tsavo West, mandhari ya Mlima Kilimanjaro huko Amboseli, na mbuga za kaskazini mwa Tanzania hadi Zanzibar.',
          inclusions: [
            'Mapokezi uwanja wa ndege Nairobi/Mombasa na usafiri wa kuondoka kwenda Kilimanjaro (JRO) au kurudi Nairobi',
            'Safari za 4x4 huko Tsavo West & Amboseli pamoja na gari la mshirika mpakani Namanga/Taveta',
            'Ada zote za hifadhi na malazi katika loji za pwani na mbugani',
            'Maji ya chupa bila kikomo ndani ya gari la safari',
          ],
          exclusions: [
            'Ndege za kimataifa na viza moja moja za kuingia Kenya na Tanzania',
            'Ziara za hiari za kitamaduni (kijiji cha Wamasai) au safari ya puto',
            'Bima ya usafiri na cheti cha lazima cha Yellow Fever',
            'Bakshishi, dobi, vileo, na mahitaji ya binafsi',
          ],
          borderHandover:
            'Makabidhiano ya 4x4 na mwongozaji wa eneo mpakani Namanga / Taveta kuelekea Arusha.',
          visaSummary:
            'Kenya eTA + eVisa ya Tanzania pekee; cheti cha Yellow Fever ni lazima.',
          routeStops: [
            'Mombasa / Diani',
            'Tsavo West',
            'Amboseli',
            'Arusha / Kilimanjaro',
            'Zanzibar',
          ],
        },
        'big-five-gorillas': {
          theme: 'Savannah & Sokwe wa Milimani',
          countries: 'Kenya + Uganda (au Rwanda)',
          duration: 'Siku 9 / Usiku 8',
          logisticsNote:
            'Huunganisha mbuga ya Masai Mara na safari za ndege hadi Entebbe au Kigali pamoja na vibali rasmi vya sokwe.',
          brochurePitch:
            'Unganisha safari ya Big Five na mojawapo ya matukio adimu zaidi duniani. Tumia siku tatu Masai Mara kutafuta simba, chui na duma kabla ya kuruka hadi misitu ya Uganda (au Rwanda) kukutana ana kwa ana na familia ya sokwe wa milimani.',
          inclusions: [
            'Kibali kimoja (1) cha kutazama sokwe kwa kila msafiri (kilichohakikishwa mapema)',
            'Ada za hifadhi ya Masai Mara na safari za 4x4 na mwongozaji',
            'Ndege ya ndani ya njia moja kutoka Nairobi kwenda Entebbe (au Kigali)',
            'Usafiri wote nchini Uganda/Rwanda kwa gari binafsi la 4x4',
            'Malazi ya usiku 8 katika Nairobi, Masai Mara, na Bwindi/Volcanoes National Park',
            'Chakula chote mbugani na wakati wa safari ya sokwe',
            'Maji ya kunywa ya chupa katika safari yote',
          ],
          exclusions: [
            'Ndege za kimataifa za kuingia Nairobi na kutoka Entebbe/Kigali',
            'Viza ya Utalii ya Afrika Mashariki (inafunika Kenya, Uganda, na Rwanda)',
            'Malipo ya wabeba mizigo msituni (yanapendekezwa) na vibali vya hiari vya golden monkey',
            'Bima ya usafiri, cheti cha Yellow Fever, bakshishi, na vinywaji binafsi',
          ],
          borderHandover:
            'Mapokezi uwanjani na timu maalum ya 4x4 ya kutazama sokwe nchini Uganda au Rwanda.',
          visaSummary:
            'Viza moja ya East African Tourist Visa (KE/UG/RW); Yellow Fever ni lazima.',
          routeStops: [
            'Nairobi',
            'Masai Mara',
            'Entebbe',
            'Msitu wa Bwindi (au Kigali → Volcanoes NP)',
          ],
        },
        'grand-east-africa-loop': {
          theme: 'Mzunguko Mkuu wa Afrika Mashariki',
          countries: 'Kenya + Tanzania + Uganda/Rwanda',
          duration: 'Siku 14–21',
          logisticsNote:
            'Safari kamili ya kuunganisha Mara, Serengeti, Ngorongoro na safari ya kutembea msituni kuona sokwe wa milimani.',
          brochurePitch:
            'Safari kuu inayounganisha hifadhi maarufu za Kenya na Tanzania pamoja na misitu ya sokwe wa milimani nchini Uganda au Rwanda.',
          inclusions: [
            'Kibali kilichohakikishwa cha sokwe pamoja na ada za Mara, Serengeti na Ngorongoro',
            'Mapokezi Nairobi, makabidhiano ya 4x4 Isebania, ndege ya kwenda Kigali/Entebbe na usafiri wa kuondoka',
            'Malazi ya nyota za juu mbugani na msituni pamoja na milo yote',
            'Maji ya chupa bila kikomo katika magari yote ya 4x4',
          ],
          exclusions: [
            'Ndege za kimataifa pamoja na Viza ya Afrika Mashariki na eVisa ya Tanzania pekee',
            'Safari ya puto, vibali vya golden monkey, au ziara za kitamaduni za hiari',
            'Wabeba mizigo msituni, cheti cha Yellow Fever na bima ya usafiri',
            'Bakshishi, dobi, vileo, na mahitaji ya binafsi',
          ],
          borderHandover:
            'Makabidhiano ya 4x4 mpakani Isebania na timu maalum ya 4x4 huko Kigali au Entebbe.',
          visaSummary:
            'East African Tourist Visa (KE/UG/RW) + eVisa ya Tanzania pekee; Yellow Fever ni lazima.',
          routeStops: [
            'Nairobi',
            'Masai Mara',
            'Serengeti',
            'Ngorongoro',
            'Kigali / Volcanoes NP (au Bwindi)',
          ],
        },
      },
      builder: {
        dragHint: 'Buruta au tumia mishale kupanga mtiririko wa safari yako:',
        moveEarlierAria: 'Sogeza mbele',
        moveLaterAria: 'Sogeza nyuma',
        resetOrderBtn: 'Rejesha Mpangilio',
        timelineHeading: 'Ratiba ya Safari kwa Mfuatano',
        timelineSubtitle: 'Siku, kiwango cha malazi na muda wa kusafiri kati ya mbuga',
        dayPrefix: 'Siku',
        nightsSingular: 'usiku',
        nightsPlural: 'usiku',
        borderBadge: 'Mpaka',
        transitHeading: 'Usafiri Unaofuata',
        modes: {
          'road-4x4': 'Gari la 4x4',
          'border-handover': 'Mpito wa 4x4 Mpakani',
          'bush-flight': 'Ndege ya Mbugani',
          'coastal-sgr': 'Treni ya SGR / 4x4',
        },
      },
    },
    savedTrips: {
      eyebrow: 'Orodha Yako Binafsi',
      heading: 'Safari Zilizohifadhiwa',
      subtitle:
        'Pitia vifurushi ulivyovipenda, linganisha bei za sasa, au tuma orodha yako moja kwa moja kwa Cradle and Trails Tours.',
      countBadge: (count) => `${count} ${count === 1 ? 'kimehifadhiwa' : 'vimehifadhiwa'}`,
      emptyTitle: 'Hakuna safari zilizohifadhiwa bado',
      emptyBody:
        'Bonyeza "Hifadhi" kwenye kifurushi chochote cha Kenya au Serengeti ili kuvilinganisha na kuvikagua wakati wowote.',
      emptyShortHint: 'Hifadhi vifurushi hapo juu ili kuunda orodha yako ya safari.',
      browsePackages: 'Tazama Vifurushi',
      openDrawerBtn: 'Fungua Zilizohifadhiwa',
      bookAndPay: 'Weka Nafasi & Lipa',
      selectForBooking: 'Chagua Kwenye Fomu',
      removeAriaPrefix: 'Ondoa kwenye Zilizohifadhiwa',
      removeLabel: 'Ondoa',
      clearAll: 'Futa Zote',
      askBenWhatsApp: (count) => `Uliza Kuhusu ${count} Zilizohifadhiwa`,
      perGuestDeposit: (depositFormatted) => `Amana ya 30%: ${depositFormatted}`,
      closeAria: 'Funga orodha iliyohifadhiwa',
      jumpToSection: 'Tazama sehemu kamili',
    },
    weather: {
      eyebrow: 'Utabiri wa Hali ya Hewa Kikanda',
      elevationUnit: 'm mwinuko',
      currentLabel: 'Hali ya Sasa',
      highLowLabel: 'Mchana / Usiku',
      humidityLabel: 'Unyevunyevu',
      windLabel: 'Upepo',
      sunshineLabel: 'Jua',
      waterTempLabel: 'Joto la Bahari',
      outlookLabel: 'Mwelekeo wa Siku 4',
      dayLabels: ['Leo', 'Siku 2', 'Siku 3', 'Siku 4'],
      rainChanceShort: (pct) => `mvua ${pct}%`,
      packingTipLabel: 'Ushauri wa Mavazi',
      conditions: {
        clear: 'Jua Angavu',
        'partly-cloudy': 'Mawingu Kiasi',
        'scattered-showers': 'Manyunyu ya Mchana',
        'coastal-breeze': 'Upepo Mwanana wa Pwani',
      },
      seasons: {
        'dry-sunny': 'Msimu Mkavu Bora wa Wanyama',
        'short-rains': 'Msimu wa Vuli na Kijani',
        'warm-humid': 'Msimu wa Joto & Sikukuu',
        'long-rains': 'Msimu wa Masika Kijani',
      },
      regions: {
        'northern-tanzania': {
          regionName: 'Tambarare za Kaskazini · Serengeti',
          microclimate: 'Nyanda za Juu za Savana',
          packingTip: 'Asubuhi saa 12 ni baridi kiasi kabla ya joto la mchana — vaa sweta nyepesi juu ya nguo za kaki.',
        },
        'maasai-mara': {
          regionName: 'Nyanda za Rift Valley · Maasai Mara',
          microclimate: 'Mbuga za Miinuko',
          packingTip: 'Halijoto hushuka hadi 12°C alfajiri — beba sweta ya asubuhi, kofia ya jua na koti jepesi la mvua.',
        },
        'amboseli-kilimanjaro': {
          regionName: 'Bonde la Kusini · Amboseli & Kilimanjaro',
          microclimate: 'Miteremko Mikavu ya Mlima',
          packingTip: 'Mandhari angavu ya Kilimanjaro alfajiri na mchana mkavu — beba miwani ya jua na kitambaa cha vumbi.',
        },
        'tsavo-bush': {
          regionName: 'Mbuga za Tsavo Mashariki & Magharibi',
          microclimate: 'Savana Yenye Joto',
          packingTip: 'Mchana una joto karibu 31°C — vaa nguo nyepesi za pamba, mafuta ya jua SPF 50+ na kunywa maji mengi.',
        },
        'south-coast': {
          regionName: 'Pwani ya Kusini · Diani & Wasini',
          microclimate: 'Upepo wa Bahari ya Hindi',
          packingTip: 'Maji tulivu ya buluu karibu 27°C — beba mafuta ya jua salama kwa matumbawe na viatu vya majini.',
        },
        'north-coast': {
          regionName: 'Pwani ya Kaskazini · Watamu & Lamu',
          microclimate: 'Visiwa vya Matumbawe',
          packingTip: 'Pepo tulivu za bahari na jioni mwanana — beba mavazi mepesi ya pamba na vifaa vya kuogelea.',
        },
      },
    },
    loyalty: {
      eyebrow: 'Klabu ya Wasafiri Wanaorejea',
      heading: 'Hadhi ya Uaminifu wa Safari',
      subtitle:
        'Kila uhifadhi wa safari au ombi la malipo kwenye wasifu wako hupandisha daraja lako na kufungua zawadi za kurudi.',
      navbarAria: (tierLabel, count) =>
        `Daraja la Uaminifu: ${tierLabel} (safari ${count})`,
      bookingsCountLabel: (count) =>
        count === 1 ? 'Uhifadhi 1 uliorekodiwa' : `Uhifadhi ${count} uliorekodiwa`,
      progressNextLabel: (remaining, nextTier) =>
        `Safari ${remaining} zaidi kufikia ${nextTier}`,
      maxTierReached: 'Daraja la juu zaidi la uaminifu limefunguliwa',
      activePerkLabel: 'Faida ya Sasa ya Mwanachama',
      milestonesHeading: 'Hatua za Madaraja',
      unlockedBadge: 'Imefunguliwa',
      currentBadge: 'Ya Sasa',
      lockedBadge: (min) => `Kwa safari ${min}+`,
      historyHeading: 'Historia Yako ya Uhifadhi',
      emptyHistoryTitle: 'Bado Hakuna Uhifadhi wa Awali',
      emptyHistoryBody:
        'Kamilisha uhifadhi wako wa kwanza wa safari au malipo ili kufungua faida za Savannah Silver mara moja.',
      bookFirstBtn: 'Weka Safari Yako ya Kwanza',
      bookAgainBtn: 'Weka Safari Inayofuata',
      askBenLoyaltyBtn: 'Omba Zawadi Zako WhatsApp',
      clearHistoryBtn: 'Futa Historia ya Hapa',
      closeAria: 'Funga dirisha la uaminifu',
      guestCountShort: (count) => `Wasafiri ${count}`,
      tiers: {
        explorer: {
          name: 'Mgunduzi Mpya',
          shortLabel: 'Mgunduzi',
          perkHeadline: 'Bei ya Karibu · Ofa ya CRADLE10',
          perkDescription:
            'Uhifadhi wako wa kwanza wa safari unakupandisha mara moja hadi Savannah Silver.',
          requirementLabel: 'Uhifadhi 0',
        },
        silver: {
          name: 'Fedha ya Savana',
          shortLabel: 'Fedha',
          perkHeadline: 'Punguzo la 5% + Mapokezi ya Kipaumbele SGR / Uwanja wa Ndege',
          perkDescription:
            'Wasafiri wanaorejea wenye safari 1–2 hupata usafiri wa kipaumbele Mombasa/Nairobi bila malipo ya ziada.',
          requirementLabel: 'Uhifadhi 1–2',
        },
        gold: {
          name: 'Dhahabu ya Serengeti',
          shortLabel: 'Dhahabu',
          perkHeadline: 'Punguzo la 10% + Vinywaji vya Machweo Mbugani',
          perkDescription:
            'Wageni wenye safari 3–4 hupata chaguo la kwanza la kambi za Mara & Serengeti na tafrija ya machweo.',
          requirementLabel: 'Uhifadhi 3–4',
        },
        platinum: {
          name: 'Platinamu ya Kilimanjaro',
          shortLabel: 'Platinamu',
          perkHeadline: 'Punguzo la 15% + Kuboreshewa Chumba Bure',
          perkDescription:
            'Safari 5+ hufungua dawati la kipaumbele la Cradle and Trails Tours, uboreshaji wa chumba na uhifadhi rahisi.',
          requirementLabel: 'Uhifadhi 5+',
        },
      },
      referral: {
        heading: 'Kualika Marafiki & Pointi za Uaminifu',
        subtitle: 'Shiriki kiungo chako—kila uhifadhi wa mwaliko unapata +150 pointi za ziada.',
        yourCodeLabel: 'Msimbo Wako wa Mwaliko',
        regenerateBtn: 'Msimbo Mpya',
        copyLinkBtn: 'Nakili Kiungo',
        copiedLinkBtn: 'Kimenakiliwa ✓',
        shareWhatsAppBtn: 'Shiriki WhatsApp',
        pointsStatLabel: 'Pointi za Uaminifu',
        referredCountLabel: 'Safari za Mwaliko',
        bonusRuleHint: 'Pointi 1 kwa kila $10 + pointi 150 za ziada msimbo wa mwaliko ukitumika.',
        bookingInputLabel: 'Msimbo wa Mwaliko (Hiari +150 pts)',
        bookingInputPlaceholder: 'Mfano: CRADLE-MARA204',
        appliedBadge: 'Pointi +150 za bonasi zimeongezwa',
        pointsBadge: (points) => `+${points} pts`,
        referredByTag: (code) => `Mwaliko: ${code}`,
        clearAppliedBtn: 'Futa',
      },
    },
    footer: {
      tagline: 'Gundua Chimbuko, Njia za Maajabu',
      summary:
        'Safari bora za Mbugani, Pwani & Serengeti. Ilianzishwa mwaka 2020 na Cradle and Trails Tours huko Mombasa, Kenya.',
      explore: 'Chunguza',
      packagesLink: 'Vifurushi vya Safari & Pwani',
      savedTripsLink: 'Safari Zilizohifadhiwa',
      calendarLink: 'Kalenda ya Upatikanaji',
      mapsLink: 'Ramani za Njia za Safari',
      galleryLink: 'Matunzio ya Picha za Safari',
      blogLink: 'Makala na Mwongozo wa Safari',
      aiAgentLink: 'Kikosi cha AI Saa 24 (Mawakala 4)',
      carbonLink: 'Kadirio la Kaboni & Mazingira',
      reviewsLink: 'Maoni & Ukadiriaji wa Wasafiri',
      requirementsLink: 'Masharti Muhimu ya Safari',
      packingLink: 'Msaidizi wa Kufunga Mizigo',
      faqLink: 'Maswali & Sera ya Uhifadhi',
      leadershipLink: 'Timu Yetu ya Uongozi',
      devDiagnosticsBtn: 'Uchunguzi wa Wasanidi',
      contactDesk: 'Dawati la Mawasiliano',
      quickCallBtn: 'Piga Simu Haraka',
      quickCallAria: 'Piga simu ofisi ya uhifadhi ya Cradle and Trails Tours (+254 799 558 380)',
      hours: 'Mombasa, Kenya · Jtatu–Jpili 7am–10pm',
      googleReview: 'Andika Maoni Google',
      copyright: '© 2026 Cradle and Trails Tours · Wakala Aliyeidhinishwa.',
      paymentsAccepted: 'M-Pesa · Kadi · PayPal · Benki Zinakubaliwa',
    },
    brochure: {
      buttonLabel: 'Broshua PDF',
      buttonAria: (title) => `Fungua na pakua broshua ya PDF ya ${title}`,
      modalTitle: 'Broshua ya Safari ya Kuchapisha',
      closeAria: 'Funga hakiki ya broshua',
      docEyebrow: 'Broshua Rasmi ya Safari & Pwani',
      preparedLabel: 'Imeandaliwa',
      currencyLabel: 'Sarafu ya Makadirio',
      overviewHeading: 'Muhtasari wa Safari',
      pricingHeading: 'Mchanganuo wa Bei & Ratiba ya Amana',
      baseRateRow: 'Bei ya Msingi ya Kifurushi',
      sharedRoomRow: 'Malazi: Chumba cha Pamoja',
      privateRoomRow: 'Nyongeza ya Chumba Binafsi',
      optionalUpgradeNote: 'Hiari ya chumba binafsi',
      promoRow: 'Punguzo la Msimbo wa Ofa',
      addOnPrefix: 'Nyongeza ya Hiari',
      estimatedTotalRow: 'Jumla ya Makadirio ya Kikundi',
      deposit30Row: 'Amana ya 30% Kufunga Tarehe',
      balanceDueRow: 'Salio la 70% (siku 7 kabla ya safari)',
      tierComparisonNote: 'Rejeleo la Ngazi ya Malazi',
      itineraryHeading: 'Ratiba ya Siku kwa Siku',
      dayPrefix: 'Siku',
      inclusionsHeading: 'Vinavyojumuishwa',
      exclusionsHeading: 'Visivyojumuishwa',
      logisticsHeading: 'Mpito wa Mpaka, Viza & Afya',
      pageLabel: 'Ukurasa',
      travelersUnit: 'wasafiri',
      guestUnit: 'msafiri',
      sharedRoomLabel: 'Malazi ya Pamoja (Twin)',
      privateRoomLabel: 'Chumba Binafsi (Solo / Private)',
      stageDeparture: 'Kuwasili & Kuanza',
      stageSector: 'Sehemu ya Njia ya Safari',
      stageFinale: 'Mwendelezo & Mwisho',
      configureLabel: 'Rekebisha idadi kabla ya kupakua',
      travelersLabel: 'Wasafiri',
      roomingLabel: 'Malazi',
      budgetTierLabel: 'Kiwango cha Kambi/Lodge',
      downloadPdfBtn: 'Pakua Broshua PDF',
      downloadedBadge: 'PDF Imepakuliwa ✓',
      bookThisBtn: 'Endelea Kuhifadhi',
      renderedHint: 'Inatengenezwa moja kwa moja kwenye kivinjari kama PDF ya A4.',
    },
    gallerySection: {
      eyebrow: 'Matunzio ya Picha za Uwanjani',
      heading: 'Kenya & Tanzania Kutoka Mbugani Hadi Pwani',
      subtitle:
        'Chagua picha za hifadhi za wanyamapori, jahazi za Bahari ya Hindi, na timu yetu ya Mombasa. Bofya picha yoyote kuona kwa ukubwa kamili.',
      filterAria: 'Chuja picha za matunzio',
      tabs: {
        all: 'Picha Zote',
        bush: 'Mbugani & Wanyamapori',
        coast: 'Pwani & Jahazi',
        team: 'Timu ya Safari',
      },
      viewPhotoAria: 'Tazama picha kwa ukubwa kamili',
      prevAria: 'Picha iliyopita',
      nextAria: 'Picha inayofuata',
      closeAria: 'Funga picha',
      planFromPhotoBtn: 'Hifadhi Eneo Hili',
      showingCount: (visible, total) => `Inaonyesha picha ${visible} kati ya ${total}`,
    },
    blog: {
      eyebrow: 'Jarida la Safari Afrika Mashariki',
      heading: 'Mwongozo wa Safari Kutoka Dawati Letu la Mombasa',
      subtitle:
        'Maelezo muhimu kuhusu msimu wa Uhamaji Mkuu, kuvuka mpaka wa Kenya–Tanzania, safari za mbugani hadi pwani, na sheria za mizigo.',
      filterAria: 'Chuja makala za safari',
      tabs: {
        all: 'Makala Zote',
        wildlife: 'Wanyamapori & Mizigo',
        borders: 'Mipaka & Viza',
        coast: 'Pwani & Mchanganyiko',
      },
      categoryLabels: {
        wildlife: 'Wanyamapori & Mizigo',
        borders: 'Mipaka & Viza',
        coast: 'Pwani & Mchanganyiko',
      },
      minReadSuffix: 'dakika kusoma',
      readArticleBtn: 'Soma Makala Kamili',
      closeAria: 'Funga makala',
      takeawaysTitle: 'Mambo Muhimu ya Kukumbuka',
      bookRouteBtn: 'Hifadhi Kifurushi Hiki',
      brochureBtn: 'Broshua PDF',
      articles: {
        'blog-migration-timing': {
          title: 'Wakati Bora wa Uhamaji Mkuu: Mto Mara dhidi ya Serengeti',
          excerpt:
            'Jinsi misimu ya mvua inavyoongoza nyumbu milioni 1.5 kati ya Tanzania kaskazini na Kenya kusini.',
          paragraphs: [
            'Uhamaji Mkuu ni mzunguko endelevu kati ya Serengeti na Maasai Mara. Kuanzia Julai hadi Septemba, makundi makubwa hukusanyika kwenye Mto Mara na kuvutia simba na mamba wakubwa.',
            'Safari za Januari hadi Machi huelekea kusini mwa Serengeti na Ndutu kwa msimu wa kuzaliana kwa nyumbu na kuona chui kwa karibu bila msongamano mkubwa.',
          ],
          takeaways: [
            'Kilele cha kuvuka Mto Mara ni mwishoni mwa Julai hadi Oktoba.',
            'Unganisha Serengeti na Maasai Mara kuongeza nafasi za kuona uhamaji.',
            'Weka nafasi miezi 4–6 kabla kwa msimu wa kilele.',
          ],
          relatedLabel: 'Kifurushi: Kenya & Tanzania Combo',
        },
        'blog-border-handovers': {
          title: 'Kuvuka Mipaka ya Isebania & Namanga: Magari 4x4, Viza & Homa ya Manjano',
          excerpt:
            'Kinachotokea unapovuka mpaka kwa gari kati ya Kenya na Tanzania na mpango wetu wa kubadilisha gari la 4x4.',
          paragraphs: [
            'Sheria za hifadhi za Afrika Mashariki zinahitaji kubadilishana gari la safari mpakani. Tunapanga gari la 4x4 na mwongozi mzoefu akusubiri moja kwa moja Namanga au Isebania.',
            'Kuwa na e-Visa ya Tanzania, cheti cha Homa ya Manjano, na nakala za hoteli huharakisha taratibu za mpakani.',
          ],
          takeaways: [
            'Viza ya Afrika Mashariki inahusu Kenya, Uganda na Rwanda (Tanzania ina e-Visa yake).',
            'Cheti cha Homa ya Manjano ni lazima kwa kuvuka mpaka.',
            'Gari la 4x4 linakusubiri mara tu baada ya uhamiaji.',
          ],
          relatedLabel: 'Kifurushi: Serengeti, Tanzania',
        },
        'blog-bush-to-beach': {
          title: 'Kutoka Mbugani Hadi Pwani kwa Siku 6: Maasai Mara & Diani Beach',
          excerpt:
            'Jinsi ndege za ndani hadi Ukunda au treni ya SGR zinavyounganisha safari ya mbugani na mapumziko ya Diani.',
          paragraphs: [
            'Baada ya siku tatu za kufuatilia Big Five katika Maasai Mara, unaweza kuruka moja kwa moja hadi uwanja wa Ukunda karibu na fukwe nyeupe za Diani.',
            'Furahia jahazi la mbao hadi Kisiwa cha Wasini na kupiga mbizi katika Hifadhi ya Bahari ya Kisite.',
          ],
          takeaways: [
            'Changanya siku 3 Maasai Mara na siku 3 Diani Beach.',
            'Ongeza safari ya jahazi la Wasini kuona pomboo na matumbawe.',
            'Inapatikana kwa ndege fupi au SGR + 4x4.',
          ],
          relatedLabel: 'Kifurushi: Bush & Beach Combo',
        },
        'blog-packing-light-flights': {
          title: 'Vifaa vya Kubeba kwa Gari la 4x4 & Ndege za Safari za Kilo 15',
          excerpt:
            'Kwa nini mabegi laini yanahitajika kwenye ndege za mbugani, marufuku ya mifuko ya plastiki, na mavazi ya alfajiri.',
          paragraphs: [
            'Ndege nyepesi za mbugani kuelekea Maasai Mara, Amboseli au Diani zina kikomo cha kilo 15 kwenye mabegi laini yasiyo na fremu ngumu.',
            'Kenya na Tanzania zimepiga marufuku mifuko ya plastiki ya kubebea. Beba nguo za rangi ya ardhi na sweta nyepesi kwa asubuhi yenye baridi.',
          ],
          takeaways: [
            'Tumia begi laini la kilo 15 badala ya sanduku gumu.',
            'Mifuko ya plastiki na droni binafsi haziruhusiwi hifadhini.',
            'Beba mafuta ya jua na adapta ya pini tatu (Type G).',
          ],
          relatedLabel: 'Kifurushi: Bush Safari',
        },
      },
    },
    aiAgent: {
      eyebrow: 'Kikosi cha AI cha Cradle & Trails',
      heading: 'Mawakala Wanne Maalum wa AI Wanaofanya Kazi Saa 24/7',
      subtitle:
        'Tumia mawakala wetu wanaochukua hatua halisi kwenye makadirio ya papo hapo, ufuatiliaji wa WhatsApp na CRM, ratiba za madereva wa 4x4, na matangazo ya msimu—huku timu ya Cradle and Trails Tours na waongozaji Wakenya wakiendesha safari uwanjani.',
      workforceSubtitle: 'Chagua wakala hapa chini kuendesha zana, kuhifadhi CRM au kuandaa ratiba:',
      agentName: 'Mara',
      agentRole: 'Wakala wa Maswali & Makadirio 24/7 · Mombasa',
      highlights: [
        'Makadirio ya bei katika USD, EUR, KES na TZS pamoja na msimbo wa CRADLE10',
        'Uthibitishaji wa mipaka ya Kenya + Tanzania, viza & Homa ya Manjano',
        'Vitufe vya moja kwa moja vya kujaza fomu, kufungua PDF au kuhifadhi safari',
      ],
      starterHeading: 'Endesha Kazi ya Haraka',
      starterPrompts: [
        {
          label: 'Bei ya Bush & Beach kwa watu 2',
          prompt:
            'Piga hesabu ya Bush & Beach Combo kwa wasafiri 2 katika chumba binafsi pamoja na msimbo wa CRADLE10 na puto la hewa Masai Mara.',
        },
        {
          label: 'Njia bora ya Kenya + Tanzania',
          prompt:
            'Linganisha safari za Kenya + Tanzania, kubadilisha gari la 4x4 mpakani na mahitaji ya viza.',
        },
        {
          label: 'Safari fupi chini ya $600',
          prompt:
            'Ni vifurushi gani vya safari au pwani vilivyo chini ya $600 kwa msafiri vinavyofaa kwa wasafiri 4?',
        },
        {
          label: 'Kagua nafasi ya Desemba 24',
          prompt:
            'Je, tarehe 2026-12-24 ina nafasi na kuna masharti gani ya mizigo na afya?',
        },
      ],
      greeting:
        'Jambo! Mimi ni Mara, wakala wako wa maswali na makadirio saa 24. Niambie hifadhi unazopenda, idadi ya wasafiri au tarehe—nitakuandalia makadirio na vitufe vya uhifadhi.',
      contextBanner: (travelers, currency, date) =>
        `Hali ya sasa: wasafiri ${travelers} · ${currency} · Tarehe ${date}`,
      inputLabel: 'Mpe wakala kazi ya safari, makadirio, ratiba ya dereva au tangazo',
      inputPlaceholder: 'Mfano: Andaa makadirio ya Maasai Mara & Diani au panga mapokezi ya SGR Miritini...',
      sendBtn: 'Endesha Wakala',
      thinkingLabel: 'Wakala anatekeleza zana na kuandaa matokeo…',
      clearChatBtn: 'Mazungumzo Mapya',
      actionsHeading: 'Hatua na Matokeo ya Moja kwa Moja',
      askWhatsAppFallback: 'Tuma WhatsApp kwa Cradle & Trails Tours',
      serviceNoticePrefix: 'Taarifa ya Huduma ya AI:',
      workspaceTabs: {
        chat: 'Dawati la Wakala',
        log: 'Kumbukumbu ya CRM',
        stack: 'WhatsApp & Zana',
      },
      roles: {
        'inquiry-quote': {
          orderLabel: '01',
          title: 'Maswali & Makadirio 24/7',
          agentName: 'Mara',
          roleTitle: 'Wakala wa Maswali & Makadirio · Tovuti & WhatsApp',
          channelLabel: 'Tovuti + WhatsApp',
          summary:
            'Hukagua tarehe, ukubwa wa kundi na bajeti usiku na mchana, kuandaa ratiba na kuhesabu amana ya 30%.',
          greeting:
            'Jambo! Mimi ni Mara, wakala wa makadirio saa 24. Niambie hifadhi unazopenda, tarehe na idadi ya wageni—nitakuandalia bei ya moja kwa moja na vitufe vya uhifadhi.',
          highlights: [
            'Mazungumzo ya haraka 24/7 kwa safari za Kenya, Tanzania na Zanzibar',
            'Makadirio kamili katika USD, EUR, KES na TZS na msimbo wa CRADLE10',
            'Vitufe vya kujaza fomu ya uhifadhi, PDF au kulipa amana ya 30%',
          ],
          starterPrompts: [
            {
              label: 'Bei ya Bush & Beach kwa watu 2',
              prompt:
                'Piga hesabu ya Bush & Beach Combo kwa wasafiri 2 katika chumba binafsi pamoja na CRADLE10.',
            },
            {
              label: 'Njia bora ya Kenya + Tanzania',
              prompt:
                'Linganisha safari za Kenya + Tanzania, kubadilisha gari la 4x4 mpakani na viza.',
            },
            {
              label: 'Safari fupi chini ya $600',
              prompt:
                'Ni vifurushi gani vilivyo chini ya $600 kwa msafiri vinavyofaa kwa wasafiri 4?',
            },
            {
              label: 'Kagua nafasi ya Desemba 24',
              prompt:
                'Je, tarehe 2026-12-24 ina nafasi na kuna masharti gani ya mizigo?',
            },
          ],
        },
        'booking-followup': {
          orderLabel: '02',
          title: 'Ufuatiliaji & CRM',
          agentName: 'Zuri',
          roleTitle: 'Wakala wa Ufuatiliaji & Uhifadhi · WhatsApp & Google Sheets',
          channelLabel: 'WhatsApp + CRM Sheet',
          summary:
            'Hufuatilia wageni walioomba makadirio, hutuma vikumbusho vya malipo na kukusanya taarifa za ndege na pasipoti.',
          greeting:
            'Jambo! Mimi ni Zuri, wakala wa ufuatiliaji wa wageni. Nitakusaidia kuhesabu salio la 70%, kuandaa ujumbe wa WhatsApp na kuhifadhi taarifa kwenye CRM.',
          highlights: [
            'Ufuatiliaji wa amana ya 30% na vikumbusho vya siku 7 kabla ya safari',
            'Ukusanyaji wa muda wa ndege JKIA/Moi/SGR na uhalali wa pasipoti',
            'Uhifadhi wa moja kwa moja kwenye kumbukumbu ya CRM / Google Sheets',
          ],
          starterPrompts: [
            {
              label: 'Fuatilia nukuu ya Bush & Beach',
              prompt:
                'Andaa mpango wa ufuatiliaji kwa Elena Meyer (+49 170 4421) kwa Bush & Beach Combo kwa wageni 2 pamoja na CRADLE10.',
            },
            {
              label: 'Hifadhi mteja wa Serengeti kwenye CRM',
              prompt:
                'Hifadhi rekodi mpya ya CRM kwa familia ya David Kamau (+254 712 889900) wanaotaka Serengeti Tanzania kwa watu 4.',
            },
            {
              label: 'Tuma ukumbusho wa salio siku 7 kabla',
              prompt:
                'Andaa ukumbusho wa WhatsApp wa kulipa salio la 70% na kadi ya Homa ya Manjano kwa Kenya & Tanzania Combo.',
            },
            {
              label: 'Ujumbe wa ofa ya Krismasi',
              prompt:
                'Andika ujumbe mfupi wa WhatsApp wa kukumbusha amana ya 30% kwa Kifurushi cha Krismasi.',
            },
          ],
        },
        'ops-dispatch': {
          orderLabel: '03',
          title: 'Operesheni & Madereva',
          agentName: 'Juma',
          roleTitle: 'Wakala wa Operesheni & Ratiba za Madereva 4x4',
          channelLabel: 'Kalenda (.ics) + Madereva',
          summary:
            'Huandaa ratiba za mapokezi ya 4x4, hukagua mipaka ya Isebania/Namanga na kutoa faili ya kalenda (.ics).',
          greeting:
            'Jambo! Mimi ni Juma, wakala wa operesheni na ratiba za madereva. Taja tarehe, mahali pa mapokezi (JKIA, Moi Airport, SGR Miritini) na kundi lako—nitakuandalia ratiba ya dereva na kalenda ya .ics.',
          highlights: [
            'Ratiba za mapokezi Mombasa Moi, SGR Miritini na Nairobi JKIA',
            'Uthibitishaji wa kubadilisha magari ya 4x4 mpakani Isebania na Namanga',
            'Faili za kalenda (.ics) na maelekezo ya WhatsApp kwa waongozaji',
          ],
          starterPrompts: [
            {
              label: 'Panga mapokezi SGR Miritini 08:15',
              prompt:
                'Andaa ratiba ya dereva kwa Coastal Explorer tarehe 2026-12-20 kwa wageni 4 kutoka SGR Miritini saa 08:15.',
            },
            {
              label: 'Kagua mpaka wa Isebania 4x4',
              prompt:
                'Andaa maelekezo ya operesheni ya Kenya & Tanzania Combo 2026-12-22 pamoja na utaratibu wa mpaka wa Isebania.',
            },
            {
              label: 'Kagua upatikanaji wa Desemba 24 & 30',
              prompt:
                'Angalia kama tarehe 2026-12-24 na 2026-12-30 ziko wazi kwa ratiba ya magari.',
            },
            {
              label: 'Ratiba ya Bush Safari Tsavo 06:30',
              prompt:
                'Tengeneza ratiba ya saa 06:30 na kalenda ya .ics kwa Bush Safari lango la Bachuma Tsavo East kwa wageni 3.',
            },
          ],
        },
        'marketing-content': {
          orderLabel: '04',
          title: 'Masoko & Maudhui',
          agentName: 'Amani',
          roleTitle: 'Wakala wa Masoko ya Msimu · GBP, Instagram & Blogu',
          channelLabel: 'GBP, IG & Blogu',
          summary:
            'Huandika machapisho ya Google Business, maelezo ya Instagram na muhtasari wa makala za safari zenye bei halisi.',
          greeting:
            'Jambo! Mimi ni Amani, wakala wa masoko. Chagua kifurushi au msimu wa kutangaza—nitavuta bei halisi na kukuandikia machapisho ya Google Business, Instagram au blogu.',
          highlights: [
            'Machapisho ya Google Business kwa msimu wa uhamiaji na likizo za Diani',
            'Maelezo ya Instagram (@cradleandtrailstours) yenye msimbo wa CRADLE10',
            'Muhtasari wa makala za blogu na matangazo ya WhatsApp yenye kitufe cha kunakili',
          ],
          starterPrompts: [
            {
              label: 'Tangazo la Google Business Krismasi',
              prompt:
                'Andika tangazo la Google Business Profile la Kifurushi cha Krismasi na msimbo wa CRADLE10.',
            },
            {
              label: 'Maelezo ya Instagram Serengeti + Mara',
              prompt:
                'Andika chapisho la kuvutia la Instagram la Kenya & Tanzania Combo likionyesha Uhamiaji Mkuu.',
            },
            {
              label: 'Muhtasari wa makala ya Bush & Beach',
              prompt:
                'Tengeneza muhtasari wa makala ya blogu inayochanganya safari ya Maasai Mara na mapumziko ya Diani Beach.',
            },
            {
              label: 'Tangazo fupi la WhatsApp VIP',
              prompt:
                'Andika ujumbe mfupi wa WhatsApp wa kutangaza Kifurushi cha Mwaka Mpya kwa wateja wa zamani.',
            },
          ],
        },
      },
      quickActions: {
        crmTitle: 'Hifadhi Mgeni ("Cradle & Trails Leads" CRM)',
        guestNameLabel: 'Jina Kamili la Mgeni',
        guestNamePlaceholder: 'Mfano: Sarah Jenkins',
        contactLabel: 'WhatsApp / Simu',
        contactPlaceholder: 'Mfano: +44 7700 900123',
        emailLabel: 'Barua Pepe',
        emailPlaceholder: 'mgeni@mfano.com',
        departureCityLabel: 'Mji wa Kuondoka',
        departureCityPlaceholder: 'Mfano: Nairobi JKIA / Mombasa',
        budgetLevelLabel: 'Kiwango cha Bajeti',
        budgetOptions: {
          budget: 'Bajeti (Budget)',
          midRange: 'Kati (Mid-Range)',
          luxury: 'Kifahari (Luxury)',
        },
        arrivalLabel: 'Maelezo ya Ndege / Hoteli',
        arrivalPlaceholder: 'Mfano: KQ101 JKIA 06:30 · Pasipoti tayari',
        logLeadBtn: 'Hifadhi & Andaa Ufuatiliaji',
        dispatchTitle: 'Ratiba ya Haraka ya Dereva 4x4 & Kalenda (.ics)',
        pickupLocationLabel: 'Mahali pa Mapokezi',
        pickupLocationPlaceholder: 'Mfano: SGR Miritini / Moi Airport Mombasa',
        pickupTimeLabel: 'Muda wa Mapokezi (EAT)',
        driverLabel: 'Mwongozaji / Dereva',
        driverPlaceholder: 'Mfano: Mwongozaji Mkuu wa KPSGA',
        dispatchBtn: 'Andaa Ratiba & Kalenda (.ics)',
      },
      logView: {
        emptyTitle: 'Hakuna Kazi Iliyohifadhiwa Bado',
        emptyBody:
          'Muulize wakala yeyote kati ya hawa 4 akamilishe kazi, au tumia zana za haraka hapa chini kuongeza rekodi ya CRM au ratiba ya .ics.',
        exportCsvBtn: 'Pakua "Cradle & Trails Leads" CSV',
        clearLogBtn: 'Futa Orodha',
        downloadIcsBtn: 'Pakua .ics',
        sendWhatsAppBtn: 'Fungua WhatsApp',
        ownerWhatsAppAlertBtn: 'Arifa ya WhatsApp (Mmiliki)',
        ownerEmailAlertBtn: 'Arifa ya Barua Pepe',
        copyDraftBtn: 'Nakili Maandishi',
        copiedLabel: 'Imenakiliwa ✓',
        countLabel: (n) => `${n} zimehifadhiwa`,
      },
      crmDesk: {
        pipelineLeadsLabel: 'Wateja wa CRM',
        pipelineValueLabel: 'Thamani ya Ofa',
        depositsDueLabel: 'Amana ya 30%',
        activeDispatchesLabel: 'Ratiba za 4x4',
        searchPlaceholder: 'Tafuta mgeni, namba, ndege, au dereva…',
        filterAll: 'Rekodi Zote',
        filterCrm: 'Wateja CRM',
        filterDispatch: 'Ratiba za 4x4',
        filterMarketing: 'Kampeni',
        allStagesOption: 'Hatua Zote',
        stageLabel: 'Hatua ya CRM',
        dispatchStatusLabel: 'Hali ya Usafiri',
        stages: {
          new_lead: 'Mteja Mpya',
          quote_sent: 'Bei Imetumwa',
          deposit_pending: 'Inasubiri Amana',
          confirmed_dispatch: 'Imethibitishwa',
          completed: 'Imekamilika',
          campaign_ready: 'Tangazo Tayari',
        },
        dispatchStatuses: {
          scheduled: 'Imepangwa',
          en_route: 'Dereva Njiani',
          picked_up: 'Mgeni Amechukuliwa',
          completed: 'Safari Imekamilika',
        },
        vehicleLabel: 'Gari la Safari',
        flightRefLabel: 'Namba ya Ndege / SGR',
        flightRefPlaceholder: 'Mfano: KQ604 au SGR 08:00',
        travelDateLabel: 'Tarehe ya Safari',
        travelersLabel: 'Wageni',
        roomingLabel: 'Malazi',
        sharedTwin: 'Chumba cha Pamoja',
        privateRoom: 'Chumba cha Kibinafsi',
        notesLabel: 'Maelezo ya Dawati',
        notesPlaceholder: 'Pasipoti, hoteli au mahitaji maalum…',
        liveQuoteLabel: 'Makadirio ya Papo Hapo',
        autoIcsLabel: 'Pakua Kalenda (.ics) kiotomatiki',
        convertToDispatchBtn: 'Badilisha Kuwa Ratiba 4x4',
        copyDispatchBriefBtn: 'Nakili Muhtasari wa Dereva',
        deleteRecordBtn: 'Ondoa',
        noFilterMatches: 'Hakuna rekodi zinazolingana na kichujio chako.',
        resetFiltersBtn: 'Ondoa Vichujio',
        syncedStatusLabel: 'Imehifadhiwa Kwenye Dawati',
      },
      stackView: {
        heading: 'Hatua 4 za Kuweka AI Chat & WhatsApp',
        intro:
          'Tumia mwongozo huu wa hatua 4 wenye bei halisi za Cradle & Trails Tours bila kubuni bei au njia mpya, pamoja na arifa za moja kwa moja za Google Sheets, Gmail na WhatsApp.',
        channelsTitle: 'Tovuti & WhatsApp Business AI',
        channelsBody:
          'Unganisha Chatbase au Tidio (Lyro) na cradletrailstours.com, au tumia ManyChat / Respond.io na laini maalum ya WhatsApp Business API.',
        workflowTitle: 'Ukusanyaji Wageni & Arifa za Haraka',
        workflowBody:
          'Tuma wateja wapya moja kwa moja kwenye Google Sheet ya "Cradle & Trails Leads" na arifa ya Gmail au WhatsApp kupitia Zapier au Make.com.',
        step1Title: '01. Msingi wa Maarifa & Bei Rasmi (Usibuni Bei)',
        step1Body:
          'Inajumuisha Safari za Msingi (km Maasai Mara siku 3 kutoka $350 / KES 45,000, Wasini Dolphin KES 14,000, Zanzibar Siku 4 & Usafiri wa Uwanja wa Ndege), gharama za mbuga na maswali ya mara kwa mara.',
        downloadKbBtn: 'Pakua Maarifa (.md)',
        copyKbBtn: 'Nakili Maarifa',
        step2Title: '02. Chagua Jukwaa la AI Chat & WhatsApp (Saa 1)',
        step2WebTitle: 'Tovuti + WhatsApp Pamoja: Chatbase au Tidio (Lyro)',
        step2WebBody:
          'Weka kiungo cha cradletrailstours.com, pakia faili ya bei/maarifa, kisha weka chat kwenye tovuti ndani ya dakika 5.',
        step2WaTitle: 'Wateja wa WhatsApp Kwanza: ManyChat au Respond.io',
        step2WaBody:
          'Unganisha na namba maalum ya WhatsApp Business API (SIM tofauti na WhatsApp yako binafsi).',
        step3Title: '03. Maagizo Tayari ya System Prompt',
        step3Body:
          'Huuliza (1) tarehe za safari, (2) idadi ya watu wazima/watoto, (3) mji wa kuondoka, na (4) kiwango cha bajeti (budget, mid-range, luxury), kisha kukabidhi kwa mtaalamu wa safari.',
        copyPromptBtn: 'Nakili System Prompt',
        step4Title: '04. Hifadhi Wageni & Tuma Arifa Papo Hapo (Dakika 30)',
        step4TriggerLabel: 'Kichocheo: Msafiri anatuma jina, barua pepe/WhatsApp, tarehe, idadi ya wageni, mji na bajeti.',
        step4Action1Label: 'Hatua 1: Huhifadhi mteja moja kwa moja kwenye Google Sheet ya "Cradle & Trails Leads".',
        step4Action2Label: 'Hatua 2: Hutuma arifa ya Gmail au WhatsApp kwa timu ya Cradle and Trails Tours ikamilishe uhifadhi.',
        openLeadLogBtn: 'Fungua Daftari la Wageni',
        schemaLabel: 'Muundo wa JSON kwa Zapier / Make.com & Google Sheets',
        goToBookingBtn: 'Fungua Dawati la Uhifadhi',
      },
    },
    testimonials: {
      eyebrow: 'Uaminifu wa Wasafiri',
      heading: 'Ukadiriaji wa Nyota & Maoni ya Wageni',
      subtitle:
        'Soma maoni halisi ya familia, wapenzi na watalii waliotembelea Kenya na Tanzania—au kadiria safari yako mwenyewe.',
      averageOutOfFive: 'kati ya 5.0',
      basedOnReviews: (count) => `Kulingana na maoni ${count} ya wasafiri`,
      recommendedBadge: (pct) => `${pct}% ya wageni wanakadiria 4★ au 5★`,
      starRowLabel: (stars) => `Nyota ${stars}`,
      clearStarFilter: 'Onyesha nyota zote',
      packageFilterLabel: 'Chuja kwa kifurushi',
      allPackagesOption: 'Vifurushi Vyote vya Safari & Pwani',
      minRatingLabel: 'Kiwango cha chini',
      allRatingsOption: 'Ukadiriaji Wote',
      fourPlusOption: '4★ na Zaidi',
      fiveOnlyOption: '5★ Pekee',
      sortLabel: 'Panga maoni',
      sortRecent: 'Ya Hivi Karibuni',
      sortHighest: 'Alama za Juu',
      sortHelpful: 'Yaliyosaidia Zaidi',
      showingReviewsCount: (visible, total) => `Inaonyesha maoni ${visible} kati ya ${total}`,
      verifiedGuestBadge: 'Mgeni Aliyethibitishwa',
      communityGuestBadge: 'Maoni ya Msafiri',
      helpfulBtn: 'Imesaidia',
      helpfulDoneBtn: 'Umeunga Mkono',
      bookSafariBtn: 'Hifadhi Ratiba Hii',
      writeReviewBtn: 'Kadiria & Andika Maoni',
      closeFormBtn: 'Funga Fomu',
      formTitle: 'Shiriki Uzoefu Wako wa Cradle & Trails',
      formSubtitle: 'Ukadiriaji wako unasasisha alama zetu papo hapo na kusaidia wasafiri wengine.',
      nameLabel: 'Jina Lako',
      namePlaceholder: 'Mfano: Maya Patel',
      locationLabel: 'Mji / Nchi',
      locationPlaceholder: 'Mfano: Nairobi, Kenya',
      packageLabel: 'Kifurushi Ulichosafiri',
      travelMonthLabel: 'Mwezi wa Safari',
      travelMonthPlaceholder: 'Mfano: Novemba 2026',
      ratingLabel: 'Ukadiriaji Wako wa Nyota',
      starAria: (stars) => `Kadiria nyota ${stars} kati ya 5`,
      commentLabel: 'Maoni Yako',
      commentPlaceholder:
        'Eleza kuhusu mwongoza wako, kambi, wanyamapori au huduma ya pwani…',
      submitReviewBtn: 'Chapisha Maoni',
      submittedBanner: 'Asante! Maoni yako yameongezwa na kuhesabiwa kwenye wastani.',
      emptyFilteredText: 'Hakuna maoni yanayolingana na vichujio ulivyochagua.',
      resetFiltersBtn: 'Ondoa Vichujio',
      validation: {
        name: 'Tafadhali weka jina lako (angalau herufi 2).',
        location: 'Tafadhali weka mji au nchi yako.',
        packageId: 'Tafadhali chagua kifurushi ulichosafiri.',
        rating: 'Tafadhali chagua nyota 1 hadi 5.',
        comment: 'Tafadhali andika angalau herufi 12 kuhusu safari yako.',
      },
    },
    packing: {
      eyebrow: 'Mpangaji wa Mizigo & Afya Kulingana na Safari',
      heading: 'Msaidizi Mahiri wa Kufunga Mizigo',
      subtitle:
        'Imeboreshwa moja kwa moja kulingana na maeneo yaliyo kwenye Safari Zako Zilizohifadhiwa na msimu wako—ikijumuisha dawa za malaria, adapta ya Type G, mabegi ya kilo 15 na vifaa vya pwani.',
      previewTripsFallback: 'Muhtasari wa Mbugani, Pwani & Serengeti',
      savedSyncedBanner: (titles) =>
        `Imeboreshwa kulingana na Zilizohifadhiwa: ${titles}`,
      emptyPreviewBanner:
        'Inaonyesha muhtasari mkuu wa Bush & Beach + Serengeti kwa sababu bado hujahifadhi safari—chagua maeneo hapa chini au hifadhi kifurushi hapo juu.',
      quickToggleHeading: 'Chagua Maeneo Kurekebisha Orodha',
      regionalBriefHeading: 'Ushauri Muhimu Kikanda (Afya, Umeme & Mizigo)',
      advisoryShortSummaries: {
        malariaTitle: 'Tahadhari ya Dawa za Malaria',
        plugsTitle: 'Umeme & Adapta za Soketi',
        luggageTitle: 'Mabegi & Marufuku ya Plastiki',
        visasTitle: 'Visa & Chanjo ya Homa ya Manjano',
      },
      advisoryLabels: {
        malaria: 'Hatari & Dawa za Malaria',
        plugs: 'Soketi za Umeme',
        luggage: 'Kanuni za Mizigo',
        visas: 'Mpaka & Chanjo',
      },
      advisoryValues: {
        malariaHighCoast:
          'Hatari ya juu pwani (Diani, Mombasa, Wasini) & mbugani. Pata ushauri wa dawa (Malarone / Doxycycline) siku 1–2 kabla na dawa ya kufukuza mbu (DEET).',
        malariaSafari:
          'Maasai Mara, Amboseli & Serengeti zina mbu jioni. Beba dawa za kinga ya malaria na dawa ya kupaka ngozini alfajiri na machweo.',
        plugs:
          'Type G (pini 3 za mstatili za UK) · 240V / 50Hz katika loji zote za Kenya na Tanzania na hoteli za pwani.',
        luggage15Kg:
          'Kikomo cha begi laini la kilo 15 kwa ndege ndogo za mbugani (bila sanduku gumu). Mifuko ya plastiki imepigwa marufuku.',
        luggageStandard:
          'Mabegi laini yanapendekezwa kwa magari 4x4 na treni ya SGR. Hakuna mifuko ya plastiki Kenya na Tanzania.',
        visaCrossBorder:
          'Cheti cha Homa ya Manjano ni lazima kwa Tanzania/mpaka + Kenya eTA na e-Visa ya Tanzania.',
        visaKenyaOnly:
          'Nakala iliyoidhinishwa ya Kenya eTA inahitajika kabla ya kupanda ndege.',
      },
      progressLabel: (packed, total, pct) =>
        `${packed} kati ya ${total} vimepakiwa · ${pct}% tayari`,
      packedUnit: 'tayari',
      allCategoryLabel: 'Vifaa Vyote',
      categories: {
        'health-medical': 'Afya & Malaria',
        'power-adapters': 'Umeme & Adapta',
        'documents-money': 'Visa, Fedha & Mabegi',
        'safari-clothing': 'Mavazi ya Mbugani',
        'coast-gear': 'Pwani & Baharini',
      },
      essentialTag: 'Muhimu',
      perGuestLabel: (count) => `Kwa wasafiri ${count}`,
      customItemReason: 'Kimeongezwa na msafiri kwenye orodha yake binafsi.',
      customItemBadge: 'Kipengele Chako',
      resetPackedBtn: 'Weka Upya Alama',
      addCustomHeading: 'Ongeza Kifaa Chako Binafsi',
      customInputPlaceholder: 'Mfano: Betri ya ziada ya kamera au dawa binafsi',
      customCategoryAria: 'Chagua kundi la kifaa kipya',
      addCustomBtn: 'Ongeza',
      removeCustomAria: 'Ondoa kifaa ulichoongeza',
      printBtn: 'Chapisha Orodha',
      printPreviewBtn: 'Muonekano wa Kuchapisha',
      printPreviewTitle: 'Muonekano Rahisi wa Kuchapisha',
      printPreviewSubtitle: 'Orodha ya mizigo iliyoandaliwa na Cradle and Trails Tours kwa karatasi ya A4.',
      printNowAction: 'Chapisha Sasa',
      printPreviewClose: 'Funga',
      downloadPdfBtn: 'Pakua PDF ya Kuchapisha',
      downloadedBadge: 'PDF Imepakuliwa ✓',
      askBenBtn: 'Uliza Ofisi Kuhusu Mizigo',
      bookSavedBtn: 'Endelea Kwenye Uhifadhi',
      printDisclaimer:
        'Imeandaliwa na Cradle and Trails Tours · Mombasa, Kenya · +254 799 558 380 · cradleandtrailstours@gmail.com',
      items: {
        'pack-malaria-prophylaxis': {
          title: 'Dawa za Kinga ya Malaria (Malarone / Doxycycline)',
          reason:
            'Muhimu kwa pwani ya Kenya (Diani, Mombasa, Wasini) na mbuga (Mara, Amboseli, Serengeti). Anza dozi kulingana na ushauri wa daktari.',
          regionTagLabel: 'Kanda za Kenya & Tanzania',
        },
        'pack-yellow-fever-card': {
          title: 'Cheti cha Kimataifa cha Homa ya Manjano',
          reason:
            'Hukaguliwa kwa ukali mipakani Isebania, Namanga na uwanja wa Kilimanjaro (JRO) unapounganisha Kenya na Tanzania.',
          regionTagLabel: 'Tanzania & Kuvuka Mpaka',
        },
        'pack-insect-repellent': {
          title: 'Dawa ya Kufukuza Mbu (DEET 30–50% au Picaridin)',
          reason:
            'Paka alfajiri na jioni kambini na pwani kwa ulinzi wa ziada pamoja na vyandarua vya kambi.',
          regionTagLabel: 'Kambi za Mbugani & Pwani',
        },
        'pack-travel-med-kit': {
          title: 'Chumvi za Maji Mwilini (ORS), Dawa ya Kichefuchefu & Binafsi',
          reason:
            'Husaidia katika safari ndefu za 4x4 na mawimbi ya jahazi la Wasini; weka dawa za daktari kwenye begi la mkononi.',
          regionTagLabel: 'Safari za 4x4 & Jahazi',
        },
        'pack-reef-sunscreen': {
          title: 'Mafuta ya Jua SPF 50+ Salama kwa Matumbawe',
          reason:
            'Mionzi ya ikweta ni mikali katika nyanda za juu (1,500m) na miamba ya matumbawe ya Diani/Kisite.',
          regionTagLabel: 'Jua la Ikweta & Baharini',
        },
        'pack-type-g-adapter': {
          title: 'Adapta ya Soketi Type G (Pini 3 za UK) · 240V / 50Hz',
          reason:
            'Kenya na Tanzania zote hutumia umeme wa 240V / 50Hz na soketi za pini 3 za Type G katika loji na hoteli za pwani.',
          regionTagLabel: 'Kiwango cha Kenya & Tanzania',
        },
        'pack-power-bank': {
          title: 'Power Bank 10,000–20,000 mAh & Chaja ya USB Nyingi',
          reason:
            'Hifadhi umeme wa simu na kamera wakati wa safari ndefu mbugani au kambi zinazotumia nishati ya jua.',
          regionTagLabel: 'Kambi za Mbali Mbugani',
        },
        'pack-binoculars-camera': {
          title: 'Darubini (8x42 / 10x42) & Mfuko wa Kamera Dhidi ya Vumbi',
          reason:
            'Ona simba na tembo wa Kilimanjaro kwa karibu na ulinde lenzi dhidi ya vumbi la savana.',
          regionTagLabel: 'Mara, Amboseli & Serengeti',
        },
        'pack-headlamp': {
          title: 'Tochi Ndogo ya Kichwani au Mkononi',
          reason:
            'Muhimu kwa kutembea na mlinzi wa kambi (askari) usiku kuelekea hema lako baada ya chakula.',
          regionTagLabel: 'Kambi za Mahema',
        },
        'pack-soft-duffel-15kg': {
          title: 'Begi Laini la Kilo 15 (Bila Sanduku Gumu)',
          reason:
            'Ndege ndogo za safari (Wilson kwenda Mara, Serengeti au Ukunda) zinakubali mabegi laini yasiyozidi kilo 15 pekee.',
          regionTagLabel: 'Kikomo cha Ndege za Mbugani',
        },
        'pack-plastic-free-cubes': {
          title: 'Mifuko ya Nguo ya Kupangia (Hakuna Mifuko ya Plastiki)',
          reason:
            'Mifuko ya plastiki ya kubebea imepigwa marufuku kisheria nchini Kenya na Tanzania.',
          regionTagLabel: 'Sheria ya Kenya & Tanzania',
        },
        'pack-visas-passports': {
          title: 'Pasipoti (Miezi 6+), Nakala ya Kenya eTA & Vocha za Loji',
          reason:
            'Beba nakala zilizochapishwa za Kenya eTA (na e-Visa ya Tanzania kwa Serengeti) pamoja na uthibitisho wetu wa hoteli.',
          regionTagLabel: 'Uhamiaji & Malango ya Hifadhi',
        },
        'pack-crisp-usd-mpesa': {
          title: 'Noti Mpya za USD (2013+), M-Pesa & Kadi ya Benki',
          reason:
            'Noti safi za USD za kuanzia 2013 zinahitajika mpakani Tanzania na bakshishi; M-Pesa inatumika sana Kenya.',
          regionTagLabel: 'Ada za Mpaka & Bakshishi',
        },
        'pack-warm-fleece': {
          title: 'Sweta au Koti Nyepesi ya Baridi kwa Safari za Saa 12 Asubuhi',
          reason:
            'Maasai Mara (1,600m) na Serengeti (1,500m) huwa na baridi (12–15°C) alfajiri ndani ya 4x4 yenye paa wazi.',
          regionTagLabel: 'Alfajiri za Miinuko',
        },
        'pack-neutral-safari-wear': {
          title: 'Mavazi ya Rangi ya Kaki, Zaituni & Mchanga',
          reason:
            'Rangi tulivu huchanganyika na mazingira ya mbuga na kuepuka kuvutia mbung’o (tsetse) katika misitu ya Tsavo na Tarangire.',
          regionTagLabel: 'Maeneo ya Mbugani',
        },
        'pack-rain-shell': {
          title: 'Koti Jepesi la Mvua & Kifuniko cha Begi',
          reason:
            'Tarehe yako ya safari iko karibu na msimu wa mvua—koti jepesi linakufanya uwe mkavu wakati wa safari za asubuhi.',
          regionTagLabel: 'Maandalizi ya Mvua',
        },
        'pack-sunhat-sunglasses': {
          title: 'Kofia Yenye Kamba & Miwani ya Jua (Polarized)',
          reason:
            'Kamba huzuia kofia kupeperuka upeponi kwenye gari wazi na jahazi la Wasini.',
          regionTagLabel: 'Magari Wazi & Bahari',
        },
        'pack-reef-water-shoes': {
          title: 'Viatu vya Matumbawe (Water Shoes) & Taulo Nyepesi',
          reason:
            'Hulinda miguu kwenye matumbawe makali na unapopanda jahazi huko Diani, Wasini na Watamu.',
          regionTagLabel: 'Diani, Wasini & Watamu',
        },
        'pack-swimwear-resort': {
          title: 'Nguo za Kuogelea, Rash Guard ya UV & Mavazi ya Pwani',
          reason:
            'Nguo nyepesi zinazopitisha hewa kwa joto la Pwani (29–32°C) na jioni ya Kiswahili.',
          regionTagLabel: 'Pwani ya Bahari ya Hindi',
        },
        'pack-waterproof-pouch': {
          title: 'Mfuko Usiopitisha Maji (Dry Bag 10L / Kifuko cha Simu)',
          reason:
            'Hulinda simu na nyaraka dhidi ya maji ya bahari wakati wa safari za jahazi na kuogelea na pomboo huko Kisite.',
          regionTagLabel: 'Safari za Jahazi & Snorkeling',
        },
      },
    },
    carbon: {
      eyebrow: 'Upangaji wa Safari Endelevu',
      heading: 'Makadirio ya Kaboni & Miradi ya Mazingira',
      subtitle:
        'Kadiria uzalishaji wa kaboni kutoka magari ya 4x4, safari za ndege na kambi za nishati ya jua—chagua treni ya SGR au changia miradi ya kuhifadhi mazingira Afrika Mashariki.',
      packageLabel: 'Chagua Kifurushi cha Safari',
      travelersLabel: 'Idadi ya Wasafiri',
      modeLabel: 'Njia ya Usafiri',
      modeStandard: 'Barabara / Ndege ya Kawaida',
      modeSgrEco: 'Treni ya Madaraka Express SGR (Eco)',
      sgrUnavailableNote: 'Njia hii ya mipakani hutumia gari la 4x4 na ndege ya mbugani badala ya treni ya SGR.',
      sgrSavingsBadge: (kg) => `Huokoa ${kg} kg CO₂e kwa treni ya SGR`,
      perGuestLabel: 'Kwa Kila Msafiri',
      groupTotalLabel: 'Jumla ya Kundi',
      netFootprintLabel: 'Baada ya Fidia',
      treesEquivalent: (count) => `Sawa na takriban miti ${count} ya savana kwa mwaka`,
      breakdownTitle: 'Mchanganuo wa Kaboni (kg CO₂e)',
      driveLabel: 'Safari za 4x4 Mbugani',
      transitLabel: 'Ndege / Treni ya SGR',
      lodgingLabel: 'Loji & Kambi za Jua',
      offsetsHeading: 'Chagua Miradi ya Fidia ya Mazingira',
      offsetsSubtitle: 'Mchango wa hiari wa uhifadhi kwa kila msafiri:',
      offsetPerGuest: (kg) => `-${kg} kg CO₂e / msafiri`,
      netAfterOffsetsLabel: 'Uzalishaji Uliosalia Baada ya Fidia',
      ecoBookBtn: 'Tumia Mpango wa Mazingira',
      offsets: {
        'mara-reforestation': {
          title: 'Upandaji Miti wa Asili Mto Mara & Msitu wa Mau',
          location: 'Bonde la Maasai Mara, Kenya',
          impactNote: 'Hupanda miti ya asili kando ya mito ya wanyamapori.',
        },
        'wasini-mangrove-reef': {
          title: 'Urejesho wa Mikoko & Matumbawe Wasini na Gazi',
          location: 'Pwani ya Kusini, Kenya',
          impactNote: 'Hulinda mazalia ya samaki na miamba ya matumbawe.',
        },
        'tsavo-solar-water': {
          title: 'Visima vya Nishati ya Jua & Ulinzi wa Tsavo',
          location: 'Mfumo wa Tsavo, Kenya',
          impactNote: 'Hubadilisha pampu za dizeli kuwa pampu safi za jua.',
        },
      },
    },
  },

  fr: {
    nav: {
      seasonalDealsPrefix: 'Offres Saisonnières :',
      christmas: 'Noël',
      newYear: 'Nouvel An',
      serengeti: 'Serengeti',
      currencyLabel: 'Devise',
      rateLabel: 'Taux',
      languageLabel: 'Langue',
      packages: 'Circuits',
      savedTrips: 'Favoris',
      calendar: 'Calendrier',
      maps: 'Cartes',
      gallery: 'Galerie',
      blog: 'Blog',
      aiAgent: 'Équipe IA',
      carbon: 'Bilan Carbone',
      reviews: 'Avis',
      packing: 'Bagages',
      about: 'À propos',
      bookAndPay: 'Réserver',
      openMenuAria: 'Ouvrir le menu de navigation',
      closeMenuAria: 'Fermer le menu de navigation',
      converter: {
        toggleLabel: 'Convertir',
        toggleAria: 'Ouvrir le convertisseur multi-devises',
        title: 'Convertisseur Safari en Direct',
        amountLabel: 'Montant',
        sourceLabel: 'De',
        applyCurrencyBtn: 'Appliquer cette Devise',
        activeLabel: 'Active',
        rateNote: 'Estimations synchronisées sur la base USD',
      },
    },
    hero: {
      eyebrow: 'Kenya · Tanzanie · Côte Est-Africaine',
      titleLine1: 'Le Meilleur du Kenya & Tanzanie',
      titleLine2: 'Brousse, Plage & Serengeti.',
      subtitle:
        'Des traversées de rivière du Maasai Mara aux plages de sable blanc de Diani et aux plaines du Serengeti — des safaris sur mesure avec des guides locaux expérimentés.',
      ctaBook: 'Réserver & Payer',
      ctaExplore: 'Voir les Circuits',
      paymentsNote: 'M-Pesa · Carte · PayPal · Virement',
      finderAriaLabel: 'Trouver un safari ou un séjour balnéaire',
      experienceTypeLabel: 'Type d’expérience',
      allExperiences: 'Toutes les expériences',
      bushSafari: 'Brousse & Safari',
      coastBeach: 'Côte & Plage',
      comboSeasonal: 'Combiné & Saisonnier',
      tripLengthLabel: 'Durée du séjour',
      anyLength: 'Toute durée (3–8 jours)',
      shortEscape: 'Court séjour (Jusqu’à 4 jours)',
      midLength: 'Durée moyenne (Jusqu’à 6 jours)',
      fullCircuit: 'Circuit complet (Jusqu’à 8 jours)',
      searchLabel: 'Rechercher une destination ou un circuit',
      searchPlaceholder: 'Serengeti, Maasai Mara, Diani, Noël...',
      findSafaris: 'Trouver un Safari',
      trustCredentials: [
        'Note 4,9/5 · 500+ Voyageurs Satisfaits',
        'Guides Locaux Experts',
        'Acompte 30 % via M-Pesa · Carte · PayPal',
        'Agréé & Assuré · Mombasa, Kenya',
      ],
    },
    packages: {
      eyebrow: 'Acompte de 30 % pour Bloquer Vos Dates',
      heading: 'Nos Circuits Safari & Séjours Côtiers',
      showingCount: (visible, total, saved) =>
        `Affichage de ${visible} sur ${total} départs${saved > 0 ? ` · ${saved} enregistré(s)` : ''}`,
      tabs: {
        all: 'Tous les Circuits',
        bush: 'Brousse & Safari',
        coast: 'Côte & Plage',
        combo: 'Combiné & Saisonnier',
      },
      sortAriaLabel: 'Trier les circuits',
      sortRecommended: 'Tri : Recommandés',
      sortPriceAsc: 'Prix : Croissant',
      sortDurationAsc: 'Durée : Plus court',
      reset: 'Réinitialiser',
      emptyTitle: 'Aucun circuit ne correspond à ces filtres',
      emptyDescription:
        'Effacez vos filtres pour afficher les 7 circuits Kenya et Tanzanie, ou contactez directement Cradle and Trails Tours pour un itinéraire sur mesure.',
      resetAll: 'Réinitialiser les filtres',
      bestSeller: 'Meilleure Vente',
      featured: 'Sélection',
      perGuest: '/ pers.',
      depositPrefix: 'Acompte 30 % :',
      bookAndPay: 'Réserver',
      save: 'Sauvegarder',
      saved: 'Sauvegardé',
      items: {
        'serengeti-tanzania': {
          title: 'Serengeti, Tanzanie',
          categoryLabel: 'Brousse & Safari',
          regionLabel: 'Nord de la Tanzanie',
          durationLabel: '4–7 Jours',
          pricePrefix: 'Dès ',
          summary:
            'Troupeaux de la Grande Migration, traversées spectaculaires de rivières, grands félins et camps de charme. Transport, guide, frais de parc, hébergement et repas inclus.',
          included: [
            'Safari en 4x4 Land Cruiser avec toit ouvrant panoramique',
            'Chauffeur-guide est-africain expérimenté',
            'Tous les droits d’entrée et taxes des parcs nationaux',
            'Hébergement en lodge ou camp de tentes en pension complète',
          ],
          itinerary: [
            {
              title: 'Départ d’Arusha & Route vers le Serengeti Central',
              location: 'Vallée de Seronera',
              details:
                'Départ matinal vers les plaines du Serengeti avec premier safari l’après-midi sur la piste des lions le long de la rivière Seronera.',
            },
            {
              title: 'Couloirs de la Grande Migration',
              location: 'Plaines Centrales et Occidentales',
              details:
                'Journée complète d’observation des troupeaux de gnous et de zèbres, des territoires de léopards et pique-nique en brousse.',
            },
            {
              title: 'Safari au Lever du Soleil & Retour',
              location: 'Du Serengeti vers Arusha / Frontière',
              details:
                'Safari matinal lorsque les grands félins sont actifs avant un retour confortable dans l’après-midi.',
            },
          ],
        },
        'kenya-tanzania-combo': {
          title: 'Combiné Kenya & Tanzanie',
          categoryLabel: 'Combiné & Saisonnier',
          regionLabel: 'Maasai Mara + Serengeti',
          durationLabel: '8 Jours',
          pricePrefix: 'Dès ',
          summary:
            'Suivez la Grande Migration des deux côtés de la frontière lors d’une expédition fluide reliant le Maasai Mara au Serengeti.',
          included: [
            'Coordination fluide du passage frontalier à Isebania',
            'Safaris 4x4 dans le Maasai Mara et le Serengeti',
            'Tous les frais d’entrée et taxes de conservation',
            '7 nuits en lodges et camps de tentes en pension complète',
          ],
          itinerary: [
            {
              title: 'De Nairobi à la Réserve du Maasai Mara',
              location: 'Maasai Mara, Kenya',
              details:
                'Descente panoramique de la vallée du Rift vers le Maasai Mara pour un safari inaugural au coucher du soleil.',
            },
            {
              title: 'Traversées de la Rivière Mara & Savane',
              location: 'Triangle du Mara',
              details:
                'Journée complète le long de la rivière Mara pour observer hippopotames, crocodiles et passages migratoires.',
            },
            {
              title: 'Transfert Transfrontalier vers le Serengeti',
              location: 'Isebania vers le Nord du Serengeti',
              details:
                'Assistance aux formalités frontalières, relais de véhicule et safari l’après-midi en Tanzanie.',
            },
          ],
        },
        'coastal-explorer': {
          title: 'Explorateur Côtier',
          categoryLabel: 'Côte & Plage',
          regionLabel: 'Diani, Wasini, Watamu & Malindi',
          durationLabel: '4 Jours',
          pricePrefix: '',
          summary:
            'Sable blanc corallien à Diani, croisière en boutre avec les dauphins à Wasini et plongée libre dans les parcs marins de Watamu et Malindi.',
          included: [
            'Séjour en hôtel en bord de mer en demi-pension',
            'Excursion d’une journée en boutre traditionnel à Wasini',
            'Équipement de snorkeling et transferts côtiers',
            'Accueil et transferts gare SGR Mombasa / aéroport Moi',
          ],
          itinerary: [
            {
              title: 'Arrivée à Diani Beach',
              location: 'Côte Sud',
              details:
                'Transfert vers votre hôtel sur la plage de Diani et baignade libre dans le lagon protégé.',
            },
            {
              title: 'Safari Dauphins & Boutre à Wasini',
              location: 'Parc Marin de Kisite-Mpunguti',
              details:
                'Navigation en boutre traditionnel à la rencontre des dauphins, snorkeling sur les récifs et déjeuner swahili.',
            },
            {
              title: 'Excursion à Watamu & Malindi',
              location: 'Côte Nord',
              details:
                'Découverte de la mangrove de Mida Creek, de la réserve marine de Watamu et du patrimoine côtier.',
            },
          ],
        },
        'bush-safari': {
          title: 'Safari Brousse Classique',
          categoryLabel: 'Brousse & Safari',
          regionLabel: 'Maasai Mara, Amboseli & Tsavo',
          durationLabel: '3–5 Jours',
          pricePrefix: '',
          summary:
            'Circuit faune emblématique du Kenya combinant les Big Five du Maasai Mara, les éléphants d’Amboseli face au Kilimandjaro et Tsavo.',
          included: [
            'Minibus safari à toit ouvrant ou 4x4 avec guide local',
            'Droits d’entrée des parcs nationaux sélectionnés',
            'Hébergement en lodge ou camp safari en pension complète',
            'Eau minérale à disposition pendant tous les safaris',
          ],
          itinerary: [
            {
              title: 'Plaines d’Amboseli & Panorama du Kilimandjaro',
              location: 'Parc National d’Amboseli',
              details:
                'Arrivée à Amboseli à la mi-journée pour observer les grands troupeaux d’éléphants devant le Kilimandjaro.',
            },
            {
              title: 'Éléphants Rouges de Tsavo Est & Ouest',
              location: 'Aire de Conservation de Tsavo',
              details:
                'Observation des célèbres éléphants rouges autour du barrage d’Aruba et des sources limpides de Mzima.',
            },
            {
              title: 'Final au Maasai Mara ou Retour',
              location: 'Vallée du Rift / Nairobi / Mombasa',
              details:
                'Safari matinal au lever du jour suivi du retour par la route ou train SGR vers Nairobi ou Mombasa.',
            },
          ],
        },
        'bush-beach-combo': {
          title: 'Combiné Brousse & Plage',
          categoryLabel: 'Combiné & Saisonnier',
          regionLabel: 'Maasai Mara + Diani Beach',
          durationLabel: '6 Jours',
          pricePrefix: '',
          summary:
            'Notre best-seller associant safaris Big Five au Maasai Mara et détente absolue face à l’océan Indien sur la plage de Diani.',
          included: [
            '3 nuits en camp safari au Maasai Mara (pension complète)',
            '3 nuits en resort à Diani Beach (demi-pension)',
            'Tous les safaris et droits d’entrée au Maasai Mara',
            'Vol ou transfert SGR coordonné de la savane à la côte',
          ],
          itinerary: [
            {
              title: 'De Nairobi au Maasai Mara',
              location: 'Maasai Mara',
              details:
                'Installation au camp pour le déjeuner suivie d’un safari Big Five l’après-midi.',
            },
            {
              title: 'Exploration Complète du Maasai Mara',
              location: 'Maasai Mara',
              details:
                'Recherche des lions, guépards, éléphants et rhinocéros à travers les collines dorées.',
            },
            {
              title: 'Liaison Brousse-Plage vers Diani',
              location: 'Diani Beach, Ukunda',
              details:
                'Dernier safari matinal avant votre connexion directe vers les palmiers de Diani pour le coucher du soleil.',
            },
          ],
        },
        'christmas-package': {
          title: 'Séjour de Noël',
          categoryLabel: 'Combiné & Saisonnier',
          regionLabel: 'Vacances Brousse & Côte Kenya',
          durationLabel: '8 Jours',
          pricePrefix: '',
          dateWindowLabel: '20 – 27 Déc 2026',
          summary:
            'Spécial fêtes en famille du 20 au 27 décembre 2026 avec safaris guidés, réveillon de Noël en bord de mer et chambres familiales.',
          included: [
            'Lodges safari et hôtels côtiers adaptés aux familles',
            'Dîner festif du réveillon de Noël sur la côte inclus',
            'Véhicule safari dédié et rythme adapté aux enfants',
            'Entrées des parcs, train SGR ou transferts et guide local',
          ],
          itinerary: [
            {
              title: '20–22 Déc : Safaris à Tsavo & Amboseli',
              location: 'Amboseli & Tsavo',
              details:
                'Débutez la semaine festive face aux éléphants et girafes au pied du Kilimandjaro.',
            },
            {
              title: '23–25 Déc : Noël sur la Côte à Mombasa & Diani',
              location: 'Diani Beach',
              details:
                'Baignades dans l’océan Indien, bateau à fond de verre sur le récif et réveillon de Noël.',
            },
            {
              title: '26–27 Déc : Détente & Départ',
              location: 'Mombasa',
              details:
                'Matinées paisibles sur la plage avant votre transfert vers la gare SGR ou l’aéroport.',
            },
          ],
        },
        'new-year-package': {
          title: 'Séjour du Nouvel An',
          categoryLabel: 'Combiné & Saisonnier',
          regionLabel: 'Côte & Faune du Kenya',
          durationLabel: '7 Jours',
          pricePrefix: '',
          dateWindowLabel: '28 Déc 2026 – 3 Jan 2027',
          summary:
            'Célébrez 2027 du 28 déc. 2026 au 3 janv. 2027 entre cités historiques swahilies, croisières en boutre au coucher du soleil et safaris.',
          included: [
            'Soirée de gala du Nouvel An sur la plage & croisière en boutre',
            'Safaris guidés & visite culturelle de la Vieille Ville',
            '6 nuits en lodges de charme sur la côte et en brousse',
            'Tous les transferts et accompagnement Cradle & Trails',
          ],
          itinerary: [
            {
              title: '28–30 Déc : Côte Swahilie & Navigation en Boutre',
              location: 'Mombasa & Wasini',
              details:
                'Visite de Fort Jesus, marchés aux épices de la Vieille Ville et navigation au coucher du soleil.',
            },
            {
              title: '31 Déc – 1er Jan : Réveillon de la Saint-Sylvestre',
              location: 'Diani / Côte Nord',
              details:
                'Dîner du Nouvel An sous les cocotiers suivi d’un premier jour de l’an paisible face à l’océan.',
            },
            {
              title: '2–3 Jan : Safari à Tsavo Est & Retour',
              location: 'Parc National de Tsavo Est',
              details:
                'Terminez le séjour par des safaris matinaux à Tsavo Est avant votre retour.',
            },
          ],
        },
      },
      addOns: {
        eyebrow: 'Menu des Activités Optionnelles · Par Personne',
        heading: 'Excursions & Activités Complémentaires',
        subtitle:
          'Conservez un tarif de base compétitif et ajoutez à votre devis des expériences emblématiques, du vol en montgolfière dans le Mara aux croisières en boutre à Zanzibar.',
        nonResidentNote: 'Tarifs par personne (non-résidents internationaux)',
        filterAria: 'Filtrer les activités optionnelles par pays',
        tabs: {
          all: 'Toutes les Options (12)',
          kenya: 'Kenya (5)',
          'tanzania-zanzibar': 'Tanzanie & Zanzibar (7)',
        },
        activityCol: 'Activité',
        locationCol: 'Lieu',
        priceCol: 'Tarif Estimé',
        notesCol: 'Notes & Prestations',
        perGuestSuffix: '/ pers.',
        addBtn: 'Ajouter au Devis',
        addedBtn: 'Ajouté',
        selectedSummaryTitle: (count) =>
          `${count} ${count > 1 ? 'options sélectionnées' : 'option sélectionnée'}`,
        selectedRangeLabel: (rangeFormatted) =>
          `Total estimé des options : ${rangeFormatted}`,
        bookWithAddOnsBtn: 'Appliquer au Formulaire',
        clearAddOnsBtn: 'Effacer',
        items: {
          'kenya-balloon-mara': {
            activity: 'Safari en Montgolfière au Lever du Soleil',
            location: 'Masai Mara',
            notes:
              'Inclut ~1h de vol, transferts depuis le camp, petit-déjeuner au champagne dans la savane et taxe réserve de 50 $.',
          },
          'kenya-balloon-amboseli': {
            activity: 'Safari en Montgolfière au Lever du Soleil',
            location: 'Amboseli',
            notes:
              'Survol des plaines face au Kilimandjaro + petit-déjeuner en brousse (hors droit d’entrée journalier du parc).',
          },
          'kenya-maasai-village': {
            activity: 'Visite Culturelle d’un Village Masaï',
            location: 'Masai Mara / Amboseli',
            notes:
              'Visite guidée du village, danses traditionnelles et rencontre des anciens (réglé directement à la communauté).',
          },
          'kenya-nature-walk': {
            activity: 'Marche Guidée dans la Nature / Savane',
            location: 'Lac Naivasha / Réserves Privées',
            notes:
              'Safari à pied avec ranger armé (ou sortie bateau sur le lac Naivasha + promenade à Crescent Island).',
          },
          'kenya-night-drive': {
            activity: 'Safari Nocturne en 4x4',
            location: 'Réserves Privées du Mara',
            notes:
              'Autorisé uniquement dans les conservancies privées bordant le Masai Mara avec projecteurs.',
          },
          'tz-balloon-serengeti': {
            activity: 'Safari en Montgolfière au Lever du Soleil',
            location: 'Serengeti',
            notes:
              'Inclut 1h de vol, transfert lodge, petit-déjeuner au champagne, redevance ballon du parc et TVA.',
          },
          'tz-balloon-tarangire': {
            activity: 'Safari en Montgolfière au Lever du Soleil',
            location: 'Tarangire',
            notes:
              'Alternative plus paisible au-dessus des baobabs et troupeaux d’éléphants ; taxes gouvernementales incluses.',
          },
          'tz-olduvai-gorge': {
            activity: 'Gorges d’Olduvai & Shifting Sands',
            location: 'Région du Ngorongoro',
            notes:
              'Halte culturelle au musée sur la route reliant le cratère du Ngorongoro au Serengeti.',
          },
          'znz-spice-farm': {
            activity: 'Visite d’une Ferme aux Épices à Zanzibar',
            location: 'Zanzibar',
            notes:
              'Demi-journée guidée avec dégustation de fruits et transferts (entrée seule ~10–15 $, guide et transport inclus).',
          },
          'znz-prison-island': {
            activity: 'Prison Island (Changuu) & Snorkeling',
            location: 'Zanzibar (Stone Town)',
            notes:
              'Inclut bateau privé, entrée au sanctuaire des tortues géantes (4 $) et équipement de snorkeling.',
          },
          'znz-stone-town': {
            activity: 'Visite Guidée à Pied de Stone Town',
            location: 'Zanzibar',
            notes:
              'Visite historique de 2 à 3h incluant le Vieux Fort, la Maison des Merveilles et le marché de Darajani.',
          },
          'znz-safari-blue': {
            activity: 'Safari Blue (Croisière Journée en Boutre)',
            location: 'Baie de Menai, Zanzibar',
            notes:
              'Navigation à la voile, détente sur banc de sable, snorkeling et déjeuner barbecue de fruits de mer.',
          },
        },
      },
    },
    calendar: {
      eyebrow: 'Calendrier des Départs en Direct',
      heading: 'Disponibilités Safari en Temps Réel',
      description:
        'Sélectionnez n’importe quelle date verte disponible ci-dessous pour l’inscrire directement dans votre formulaire de réservation et votre message WhatsApp.',
      available: 'Disponible',
      booked: 'Complet',
      selected: 'Date sélectionnée',
      selectedDeparture: 'Départ sélectionné',
      syncedNote: 'Synchronisé avec le formulaire',
      chooseOpenDate: 'Choisissez une date ouverte',
      reserveDateBtn: 'Réserver cette date',
      monthLabels: {
        '2026-12': 'Décembre 2026',
        '2027-01': 'Janvier 2027',
      },
      weekdays: ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'],
      fullyBookedAria: 'complet',
      selectDateAria: 'Sélectionner le départ disponible',
    },
    destinations: {
      eyebrow: 'Circuits Kenya & Tanzanie',
      heading: 'Destinations Safari & Côtières Phares',
      tabs: {
        all: 'Toutes (8)',
        bush: 'Brousse & Faune',
        coast: 'Côte & Océan',
      },
      fromLabel: 'Dès',
      inquirePrefix: 'Demander pour',
      selectClimateAria: 'Voir le climat pour',
      climateHint: 'Sélectionnez une destination ci-dessous pour consulter les conditions climatiques de sa région principale.',
      items: {
        'dest-serengeti': {
          name: 'Serengeti, Tanzanie',
          categoryLabel: 'Brousse & Faune',
          highlight: 'Grande Migration · Big Five',
          description:
            'Plaines infinies accueillant les traversées annuelles de gnous et de nombreux prédateurs.',
        },
        'dest-mara': {
          name: 'Maasai Mara',
          categoryLabel: 'Brousse & Faune',
          highlight: 'Grande Migration · Big Five',
          description:
            'Réserve phare du Kenya réputée pour ses traversées de rivière, lions et horizons de savane.',
        },
        'dest-amboseli': {
          name: 'Amboseli',
          categoryLabel: 'Brousse & Faune',
          highlight: 'Vues sur le Kilimandjaro',
          description:
            'Grands troupeaux d’éléphants en liberté face au sommet enneigé du mont Kilimandjaro.',
        },
        'dest-tsavo': {
          name: 'Tsavo Ouest & Est',
          categoryLabel: 'Brousse & Faune',
          highlight: 'Éléphants Rouges',
          description:
            'Coulées de lave volcanique, sources de Mzima et célèbres éléphants poudrés de latérite rouge.',
        },
        'dest-diani': {
          name: 'Diani Beach',
          categoryLabel: 'Côte & Océan',
          highlight: 'Sable Blanc',
          description:
            'Plages coralliennes bordées de palmiers et eaux turquoise calmes sur la Côte Sud du Kenya.',
        },
        'dest-wasini': {
          name: 'Île de Wasini',
          categoryLabel: 'Côte & Océan',
          highlight: 'Boutre & Dauphins',
          description:
            'Navigation en boutre traditionnel vers le parc marin de Kisite pour snorkeling et dauphins.',
        },
        'dest-watamu': {
          name: 'Watamu / Malindi',
          categoryLabel: 'Côte & Océan',
          highlight: 'Parc Marin',
          description:
            'Jardins coralliens protégés, criques aux tortues marines et chenaux paisibles de Mida Creek.',
        },
        'dest-lamu': {
          name: 'Lamu + Mombasa',
          categoryLabel: 'Côte & Océan',
          highlight: 'Fort Jesus & Vieille Ville',
          description:
            'Architecture séculaire en pierre de corail, portes sculptées swahilies et ruelles sans voitures.',
        },
      },
      galleryEyebrow: 'Sur la Piste',
      galleryHeading: 'Des Plaines du Mara à la Côte Swahilie',
      followInstagram: 'Suivre sur Instagram',
      galleryItems: {
        'gal-mara': {
          title: 'Safari à l’Aube au Maasai Mara',
          location: 'Réserve Nationale du Maasai Mara',
        },
        'gal-amboseli': {
          title: 'Passage des Éléphants face au Kilimandjaro',
          location: 'Parc National d’Amboseli',
        },
        'gal-diani': {
          title: 'Navigation en Boutre à Diani & Wasini',
          location: 'Côte Sud, Kenya',
        },
        'gal-serengeti': {
          title: 'Camp de Tentes au Serengeti',
          location: 'Parc National du Serengeti, Tanzanie',
        },
        'gal-lamu': {
          title: 'Vieille Ville Swahilie & Fort Jesus',
          location: 'Côte de Lamu & Mombasa',
        },
        'gal-founder': {
          title: 'Accueil de Mombasa au Mara',
          location: 'Équipe Cradle and Trails',
        },
      },
      routeMap: {
        eyebrow: 'Tracé Interactif · Google Maps Routes API',
        heading: 'Explorez Nos Tracés & Étapes Détaillées',
        subtitle:
          'Choisissez un circuit puis cliquez sur un segment du tracé sur la carte ou sur une étape pour afficher distance, durée, passage de frontière et conseils de terrain.',
        circuitTabsAria: 'Choisir un circuit routier en Afrique de l’Est',
        clickLegHint: 'Cliquez sur un segment du parcours ou une étape pour voir les détails.',
        fitFullRouteBtn: 'Voir Tout le Circuit',
        totalDistanceLabel: 'Distance Totale',
        totalDurationLabel: 'Temps de Trajet Est.',
        stopsCountLabel: (count) => `${count} étapes`,
        liveRoutesBadge: 'Google Routes API',
        computeLiveRouteBtn: 'Tracé Routier en Direct',
        computingRouteLabel: 'Calcul de l’itinéraire...',
        guideEstimateBadge: 'Estimation Guide / Vol',
        selectedLegEyebrow: (legNumber, totalLegs) => `Étape ${legNumber} sur ${totalLegs}`,
        distanceLabel: 'Distance',
        durationLabel: 'Durée',
        transferModeLabel: 'Mode de Transfert',
        routeSourceLabel: 'Source du Tracé',
        terrainHeading: 'Route & Terrain',
        highlightHeading: 'Points Forts du Tronçon',
        borderHandoverHeading: 'Passage de Frontière',
        bookLegBtn: 'Planifier Depuis Cette Étape',
        openDirectionsBtn: 'Itinéraire Google Maps',
        legPrefix: (num) => `Étape ${num}`,
        tilesFallbackNotice:
          'Tuiles de carte indisponibles actuellement — la carte vectorielle interactive d’Afrique de l’Est est active ci-dessous.',
        vectorMapTitle: 'Tracé Interactif en Afrique de l’Est',
        modes: {
          drive: 'Trajet 4x4 Terrestre',
          'border-drive': 'Transfert 4x4 Transfrontalier',
          flight: 'Vol Régional de Brousse',
          'marine-transfer': 'Route Côtière & Boutre',
        },
        circuits: {
          'kenya-bush-coast': {
            title: 'Circuit Brousse & Côte du Kenya',
            subtitle: 'Nairobi → Maasai Mara → Amboseli → Tsavo → Diani → Wasini',
          },
          'kenya-tanzania-migration': {
            title: 'Route Migration Kenya + Tanzanie',
            subtitle: 'Nairobi → Maasai Mara → Isebania → Serengeti → Ngorongoro → Zanzibar',
          },
          'swahili-coast-parks': {
            title: 'Boucle Côte Swahilie & Kilimandjaro',
            subtitle: 'Lamu + Mombasa → Watamu → Tsavo → Amboseli → Diani',
          },
        },
        legs: {
          'kbc-leg-1': {
            terrainNote:
              'Route goudronnée à travers la vallée du Grand Rift jusqu’à Narok puis piste aménagée vers les portes du Maasai Mara.',
            highlightSummary:
              'Belvédère de la vallée du Rift et premier safari photo en fin d’après-midi.',
          },
          'kbc-leg-2': {
            terrainNote:
              'Axe panoramique via Emali rejoignant la porte Kimana d’Amboseli.',
            highlightSummary:
              'Arrivée face aux cimes enneigées du Kilimandjaro et aux troupeaux d’éléphants.',
          },
          'kbc-leg-3': {
            terrainNote:
              'Corridor volcanique longeant les coulées de lave Shetani vers Chyulu et Tsavo Ouest.',
            highlightSummary:
              'Observatoire sous-marin de Mzima Springs et éléphants rouges de Tsavo.',
          },
          'kbc-leg-4': {
            terrainNote:
              'Corridor Mombasa–Nairobi rejoignant la Côte Sud par le contournement de Dongo Kundu jusqu’à Diani.',
            highlightSummary:
              'Transition fluide de la savane aux plages de sable corallien de l’océan Indien.',
          },
          'kbc-leg-5': {
            terrainNote:
              'Route côtière vers Shimoni puis traversée en boutre traditionnel swahili vers Wasini.',
            highlightSummary:
              'Plongée libre à Kisite-Mpunguti, observation des dauphins et déjeuner swahili.',
          },
          'ktm-leg-1': {
            terrainNote:
              'Descente de la vallée du Rift via Mai Mahiu et Narok jusqu’au cœur du Maasai Mara.',
            highlightSummary:
              'Premier safari crépusculaire le long des rivières riches en fauves.',
          },
          'ktm-leg-2': {
            terrainNote:
              'Piste ouest par Lolgorien et Migori jusqu’au poste frontière d’Isebania.',
            highlightSummary:
              'Formalités assistées, contrôle fièvre jaune et relais 4x4 fluide à Isebania.',
            borderNote:
              'Un 4x4 Land Cruiser partenaire tanzanien avec guide dédié vous accueille dès la frontière.',
          },
          'ktm-leg-3': {
            terrainNote:
              'Route du nord de la Tanzanie depuis Sirari vers les pistes du Serengeti.',
            highlightSummary:
              'Entrée directe dans les couloirs de la Grande Migration et des kopjes.',
            borderNote:
              'Préparez votre e-Visa tanzanien et votre carnet de fièvre jaune à l’immigration de Sirari.',
          },
          'ktm-leg-4': {
            terrainNote:
              'Plaines du sud du Serengeti montant sur la crête du cratère du Ngorongoro.',
            highlightSummary:
              'Halte possible aux gorges d’Olduvai avant d’admirer la caldeira.',
          },
          'ktm-leg-5': {
            terrainNote:
              'Descente de l’escarpement via le lac Manyara et Karatu jusqu’à Arusha.',
            highlightSummary:
              'Marchés artisanaux de Mto wa Mbu avant votre envol vers Zanzibar.',
          },
          'ktm-leg-6': {
            terrainNote:
              'Vol côtier de 1h15 entre Arusha / Kilimandjaro et l’aéroport de Zanzibar.',
            highlightSummary:
              'Vues aériennes sur les contreforts du Kilimandjaro et les récifs turquoise.',
          },
          'scp-leg-1': {
            terrainNote:
              'Route côtière du nord traversant Mtwapa et Kilifi vers Watamu et Malindi.',
            highlightSummary:
              'Mangroves de Mida Creek, bancs de sable et réserves marines de tortues.',
          },
          'scp-leg-2': {
            terrainNote:
              'Piste de Sala Gate longeant la rivière Galana au cœur du parc de Tsavo.',
            highlightSummary:
              'Rapides de Lugard Falls, baobabs et troupeaux d’éléphants rouges.',
          },
          'scp-leg-3': {
            terrainNote:
              'Liaison inter-parcs traversant les collines de Chyulu vers le bassin d’Amboseli.',
            highlightSummary:
              'Vue dégagée sur le mont Kilimandjaro au-dessus d’Observation Hill.',
          },
          'scp-leg-4': {
            terrainNote:
              'Axe Emali–Mombasa et contournement sud de Dongo Kundu jusqu’à Diani Beach.',
            highlightSummary:
              'Détente en bord de mer au coucher du soleil sur la côte sud du Kenya.',
          },
        },
      },
    },
    maps: {
      eyebrow: 'Nos Régions · Carte d’Afrique de l’Est',
      heading: 'Explorez Nos Principaux Itinéraires Safari & Côte',
      subtitle:
        'Basculez entre le Serengeti, le Maasai Mara, Amboseli et Diani Beach pour consulter la logistique ou ouvrir l’itinéraire sur Google Maps.',
      planRouteHere: 'Planifier ici',
      openGoogleMaps: 'Ouvrir dans Google Maps',
      inquireAbout: 'Demander pour',
      tilesFallback:
        'La carte interactive n’a pas pu se charger pour le moment. Utilisez le sélecteur d’itinéraire et les liens Google Maps directs ci-contre.',
      viewOnGoogleMaps: 'Voir sur Google Maps',
      items: {
        'map-serengeti': {
          name: 'Parc National du Serengeti',
          country: 'Nord de la Tanzanie',
          tagline: 'Couloirs de Migration & Grands Félins',
          travelTimeNote: 'Liaisons safari directes depuis Arusha et la frontière d’Isebania',
        },
        'map-mara': {
          name: 'Réserve du Maasai Mara',
          country: 'Vallée du Rift, Kenya',
          tagline: 'Traversées de Rivière & Plaines des Big Five',
          travelTimeNote: '5h30 par la route ou 45 min de vol depuis Nairobi Wilson',
        },
        'map-amboseli': {
          name: 'Parc National d’Amboseli',
          country: 'Sud du Kenya',
          tagline: 'Troupeaux d’Éléphants & Mont Kilimandjaro',
          travelTimeNote: '4h depuis Nairobi · Liaison fluide vers Tsavo et Mombasa',
        },
        'map-diani': {
          name: 'Diani Beach',
          country: 'Côte Sud, Kenya',
          tagline: 'Sable Corallien Blanc & Excursions à Wasini',
          travelTimeNote: 'Transferts quotidiens depuis l’aérodrome d’Ukunda et la gare SGR',
        },
      },
      flightTracker: {
        eyebrow: 'Visualisation Prise en Charge Aéroport',
        heading: 'Suivi d’Arrivée de Vol',
        subtitle:
          'Saisissez votre numéro de vol (ex. KQ101, KQ604, KL571, PW715) pour afficher le point de rendez-vous Cradle and Trails Tours sur la carte.',
        flightNumberLabel: 'Numéro de Vol',
        flightNumberPlaceholder: 'Ex : KQ101',
        airportOverrideLabel: 'Aéroport d’Arrivée',
        autoDetectOption: 'Détection automatique',
        trackBtn: 'Localiser l’Accueil',
        sampleFlightsLabel: 'Vols types :',
        invalidFlightMsg: 'Saisissez un code de vol valide comme KQ101 ou KL571.',
        airlineLabel: 'Compagnie',
        routeLabel: 'Corridor d’Arrivée',
        etaLabel: 'Arrivée Habituelle (EAT)',
        meetingPointLabel: 'Point de Rencontre',
        pickupBufferLabel: 'Attente Chauffeur Incluse',
        distanceToSelectedLabel: 'Distance au parc sélectionné',
        applyPickupBtn: 'Ajouter ce Transfert au Devis',
        appliedPickupBadge: 'Ajouté au formulaire ✓',
        airportPinBadge: 'Hub Transfert Aéroport',
      },
    },
    about: {
      founderRole: 'Direction & Opérations Mombasa · Kenya',
      eyebrow: 'À Propos — Le Berceau de l’Aventure',
      quote:
        '« Le Kenya n’est pas qu’une destination. C’est le berceau de l’aventure. Nous avons créé Cradle and Trails Tours à Mombasa pour faire découvrir au monde l’Afrique de l’Est que nous aimons — sauvage, accueillante et authentique. »',
      storyTitle: 'Notre Histoire',
      storyText:
        'Fondée en 2020 à Mombasa, accompagnant les voyageurs des rivières du Maasai Mara jusqu’à la côte kényane.',
      missionTitle: 'Notre Mission',
      missionText:
        'Révéler les merveilles d’Afrique de l’Est avec des guides locaux certifiés, des tarifs transparents et un rythme idéal.',
      visionTitle: 'Notre Vision',
      visionText:
        'Être l’opérateur le plus fiable d’Afrique de l’Est — agréé, assuré et recommandé par plus de 500 voyageurs.',
      smartSupportEyebrow: 'Support Intelligent 24/7 & Experts Locaux',
      smartSupportText:
        'Grâce à une technologie de voyage intelligente et à des experts locaux dévoués, nous offrons des devis instantanés, une assistance 24h/24 et 7j/7 et une planification fluide de la première demande au retour.',
      smartSupportHumanNote:
        'Chaque safari, passage frontalier et transfert côtier est personnellement dirigé sur le terrain par notre équipe Cradle and Trails Tours et nos guides kényans certifiés.',
      smartSupportCta: 'Ouvrir l’Équipe IA 24/7',
      reviewsEyebrow: 'Avis Clients Vérifiés · Note 4,9 / 5',
      reviewsHeading: 'La Confiance de Plus de 500 Voyageurs',
      reviewsCredentials:
        'Guides Experts · Meilleur Prix · Sûr & Confortable · Agréé & Assuré',
      leaveGoogleReview: 'Laisser un Avis Google',
      testimonials: [
        {
          quote:
            'Le Maasai Mara était fabuleux. Toute l’équipe Cradle and Trails Tours a tout géré avec soin, de notre accueil au dernier safari !',
          trip: 'Combiné Kenya & Tanzanie',
        },
        {
          quote:
            'Diani fut un voyage de noces parfait. Guides formidables, tarifs clairs et transferts fluides entre brousse et plage.',
          trip: 'Combiné Brousse & Plage',
        },
        {
          quote:
            'Notre séjour de Noël en famille était merveilleux — lodges adaptés aux enfants, accueil chaleureux et ponctualité.',
          trip: 'Séjour de Noël',
        },
        {
          quote:
            'La migration au Serengeti change une vie. Observer les traversées avec un pisteur local chevronné était inoubliable.',
          trip: 'Serengeti, Tanzanie',
        },
      ],
      faqEyebrow: 'Questions Fréquentes',
      faqHeading: 'Tout savoir avant votre départ.',
      faqSubtitle:
        'Réponses claires sur notre acompte de 30 %, les prestations incluses, les annulations et les visas pour l’Afrique de l’Est.',
      faqs: [
        {
          question: 'Comment réserver et bloquer mes dates de safari ?',
          answer:
            'Choisissez un circuit et versez un acompte de 30 % via M-Pesa, Carte bancaire ou PayPal pour bloquer votre date de départ et vos hébergements. Le solde est dû 7 jours avant le départ.',
        },
        {
          question: 'Qu’est-ce qui est inclus dans les tarifs des circuits ?',
          answer:
            'Les tarifs incluent le véhicule safari, le chauffeur-guide expérimenté, les entrées des parcs nationaux, l’hébergement et les repas indiqués. Les vols internationaux et visas ne sont pas inclus sauf mention contraire.',
        },
        {
          question: 'Quelle est votre politique d’annulation et de report ?',
          answer:
            '30 jours ou plus avant le départ : remboursement intégral moins 10 % de frais de dossier. De 14 à 29 jours : remboursement à 50 %. Moins de 14 jours : non remboursable, avec un report de date gratuit possible.',
        },
        {
          question: 'Vos safaris conviennent-ils aux voyageurs solo et aux familles ?',
          answer:
            'Oui. Tous les circuits sont encadrés par des guides agréés, des véhicules assurés, des lodges sélectionnés et une assistance WhatsApp 24/7 assurée par Cradle and Trails Tours.',
        },
        {
          question: 'Faut-il un visa pour le Kenya ou la Tanzanie ?',
          answer:
            'La plupart des nationalités nécessitent une autorisation électronique de voyage (eTA) pour le Kenya et un e-visa ou visa à l’arrivée pour la Tanzanie. Nous vous accompagnons étape par étape lors de la réservation.',
        },
      ],
    },
    leadership: {
      eyebrow: 'Rencontrez l’Équipe Derrière Votre Voyage',
      heading: 'Notre Équipe de Direction',
      subtitle:
        'Dirigée depuis Mombasa par des spécialistes kenyans du voyage et des opérations, Cradle and Trails Tours Ltd veille à ce que chaque safari, trek et séjour balnéaire soit sûr, fluide et inoubliable.',
      directors: {
        'ben-otieno': {
          role: 'Directeur Général / CEO',
          bio: 'Pilote la vision globale, les partenariats stratégiques et les expériences safari sur mesure en Afrique de l’Est.',
        },
        'jane-atieno': {
          role: 'Directrice – Opérations & Marketing',
          bio: 'Supervise la logistique quotidienne des circuits, la satisfaction des voyageurs et le rayonnement international.',
        },
        'millicent-atieno': {
          role: 'Directrice – Finance & Administration',
          bio: 'Gère la planification financière, la transparence de la facturation client et la conformité réglementaire.',
        },
        'mercy-anyango': {
          role: 'Directrice – Projets & Ventes',
          bio: 'Conçoit des itinéraires personnalisés, des réservations de groupes et des séjours combinés côte et brousse.',
        },
        'alice-obiero': {
          role: 'Directrice – Technique',
          bio: 'Développe les systèmes de réservation numériques, l’assistance voyage 24/7 et la technologie de la flotte.',
        },
      },
    },
    booking: {
      eyebrow: 'Réservation & Paiement Sécurisé',
      heading: 'Bloquez vos dates de safari ou écrivez directement à Cradle and Trails Tours.',
      subtitle:
        'Envoyez votre projet directement à notre bureau de Mombasa sur WhatsApp ou versez un acompte de 30 % par M-Pesa, Carte ou PayPal.',
      deskTitle: 'Bureau Direct des Opérations à Mombasa',
      hours: 'Mombasa, Kenya · Lun–Dim 7h00 – 22h00 EAT',
      shortlistTitle: (count) => `Sélection enregistrée (${count})`,
      clickToSelect: 'Cliquer pour choisir',
      promoEyebrow: 'Offre Saisonnière · Code CRADLE10',
      promoHeading: 'Obtenez -10 % sur Votre Safari',
      promoConfirmedTitle: (email) =>
        `Karibu ! -10 % (CRADLE10) activé pour ${email}`,
      promoConfirmedText:
        'La réduction est désormais appliquée à votre estimation et au paiement.',
      promoPlaceholder: 'vous@exemple.fr',
      promoButton: 'Obtenir -10 %',
      promoInvalidEmail:
        'Veuillez saisir une adresse e-mail valide pour activer CRADLE10.',
      termsHeading: 'Conditions & Confidentialité',
      termsBody: (currency) =>
        `Conditions : Tarifs affichés en ${currency} (base USD). Un acompte de 30 % confirme la réservation ; le solde est dû 7 jours avant le voyage. Les itinéraires peuvent s’adapter à la météo ou aux règles des parcs.`,
      privacyBody:
        'Confidentialité : Votre nom, téléphone et e-mail servent uniquement à organiser votre voyage et ne sont jamais partagés. Contactez Cradle and Trails Tours à tout moment pour supprimer vos données.',
      dossierEyebrow: (ref) => `Dossier de Réservation Prêt · Réf ${ref}`,
      dossierGreeting: (name) => `Asante, ${name}.`,
      dossierSubtitle:
        'Votre dossier est prêt. Cliquez ci-dessous pour l’envoyer à Cradle and Trails Tours sur WhatsApp ou régler votre acompte de 30 %.',
      packageSelected: 'Circuit Sélectionné',
      dateAndGroup: 'Date de Départ & Groupe',
      travelerSingular: 'Voyageur',
      travelerPlural: 'Voyageurs',
      estimatedTotal: 'Total Estimé',
      depositToSecure: 'Acompte de 30 % Requis',
      sendOnWhatsApp: 'Envoyer sur WhatsApp',
      payDepositBtn: (amount) => `Payer l’Acompte 30 % (${amount})`,
      copyMessage: 'Copier le message',
      copied: 'Copié',
      editOrNew: 'Modifier ou Envoyer une Autre Demande',
      fullNameLabel: 'Nom Complet',
      fullNamePlaceholder: 'Camille Laurent',
      phoneLabel: 'Téléphone / WhatsApp',
      emailLabel: 'Adresse E-mail',
      selectPackageLabel: 'Choisir un Circuit',
      travelDateLabel: 'Date de Départ Souhaitée',
      travelersLabel: 'Voyageurs',
      roomingLabel: 'Hébergement',
      sharedTwin: 'Chambre Twin Partagée',
      privateRooming: 'Chambre Privée',
      messageLabel: 'Message / Demandes Spéciales',
      messagePlaceholder:
        'Lodges souhaités, lieu de prise en charge (Nairobi ou Mombasa), notes famille ou lune de miel...',
      estimatedTotalLabel: 'Total estimé :',
      promoAppliedTag: '(CRADLE10 -10 % appliqué)',
      depositLabel: 'Acompte de 30 % pour réserver :',
      bookOnWhatsApp: 'Réserver sur WhatsApp',
      payNowMethods: 'Payer — M-Pesa / Carte / PayPal',
      securityNote:
        'Paiements sécurisés · Réponse sous 24h · Reçu envoyé instantanément',
      customSafariLabel: 'Safari Sur Mesure Afrique de l’Est',
      inquireInterestPrefix: 'Intéressé(e) par une visite à',
      validation: {
        fullName: 'Veuillez saisir votre nom complet (au moins 2 caractères).',
        phone: 'Veuillez saisir un numéro de téléphone ou WhatsApp valide.',
        email: 'Veuillez saisir une adresse e-mail valide pour votre reçu.',
        packageId: 'Veuillez choisir un circuit safari ou côtier.',
        travelDate: 'Veuillez sélectionner votre date de départ souhaitée.',
        travelers: 'Le nombre de voyageurs doit être compris entre 1 et 20.',
      },
      stepper: {
        navAria: 'Étapes de progression de la réservation',
        progressLabel: (activeStep, totalSteps, percent) =>
          `Étape ${activeStep} sur ${totalSteps} · ${percent} % complété`,
        completedSummary: (percent) => `${percent} % prêt`,
        confirmPreferencesBtn: 'Préférences validées — Passer au Paiement',
        steps: {
          details: {
            title: 'Coordonnées',
            subtitle: 'Nom, téléphone & e-mail',
            groupHeading: '01. Coordonnées du Voyageur',
          },
          preferences: {
            title: 'Préférences',
            subtitle: 'Circuit, date & chambre',
            groupHeading: '02. Préférences du Voyage',
          },
          payment: {
            title: 'Paiement',
            subtitle: 'WhatsApp, M-Pesa ou Carte',
            groupHeading: '03. Estimation & Paiement',
          },
        },
        statusLabels: {
          completed: 'Terminé',
          current: 'En cours',
          upcoming: 'À suivre',
          attention: 'À vérifier',
        },
      },
    },
    modal: {
      closeAria: 'Fermer les détails du circuit',
      overviewTitle: 'Présentation & Prestations Incluses',
      itineraryTitle: 'Temps Forts de l’Itinéraire',
      dayPrefix: 'Jour 0',
      readyEyebrow: (ref) => `Demande de Paiement Prête · Réf ${ref}`,
      readyHeading: (amount, method) => `Régler ${amount} via ${method}`,
      mpesaTitle: 'Instructions M-Pesa (Cradle and Trails Tours)',
      mpesaBody: (amount) =>
        `Écrivez à notre bureau sur WhatsApp via le bouton ci-dessous pour recevoir la demande Lipa na M-Pesa ou STK Push de ${amount}, puis partagez votre code de confirmation.`,
      cardTitle: 'Paiement par Carte Visa / Mastercard / Virement',
      cardBody: (ref) =>
        `Cliquez ci-dessous pour transmettre votre référence ${ref} à notre bureau de Mombasa afin que Cradle and Trails Tours vous envoie votre lien sécurisé Flutterwave / PesaPal.`,
      paypalTitle: 'Paiement International PayPal',
      paypalBody: (amount) =>
        `Cliquez ci-dessous pour demander notre lien de facture PayPal vérifié de ${amount} avec confirmation immédiate par WhatsApp et e-mail.`,
      confirmOnWhatsApp: 'Confirmer le Paiement sur WhatsApp',
      editMethodBtn: 'Modifier les Voyageurs ou le Mode de Paiement',
      bookPayTitle: 'Réserver & Payer en Ligne',
      bookPaySubtitle:
        'Bloquez votre départ avec un acompte de 30 % ou réglez la totalité.',
      travelers: 'Voyageurs',
      roomingPreference: 'Type de Chambre',
      shared: 'Partagée',
      private: 'Privée',
      paymentSchedule: 'Échéancier',
      deposit30: 'Acompte 30 %',
      fullPayment: 'Paiement Intégral',
      selectMethod: 'Choisir le Mode de Paiement',
      mpesaOptionTitle: 'M-Pesa (Lipa na M-Pesa / STK Push)',
      mpesaOptionDesc: 'Vérification mobile money instantanée au Kenya via WhatsApp',
      cardOptionTitle: 'Carte / Virement Bancaire (Visa, Mastercard)',
      cardOptionDesc: 'Facture sécurisée Flutterwave / PesaPal',
      paypalOptionTitle: 'PayPal (Voyageurs Internationaux)',
      paypalOptionDesc: 'Payez en toute sécurité depuis l’étranger',
      yourNameLabel: 'Votre Nom *',
      phoneMpesaLabel: 'Téléphone / M-Pesa',
      nameError:
        'Veuillez saisir votre nom complet pour générer votre référence de paiement.',
      amountDueNow: 'Montant à Régler',
      proceedToPay: (amount) => `Payer — ${amount}`,
      prefillFormBtn: 'Pré-remplir plutôt le formulaire complet',
    },
    concierge: {
      title: 'Concierge WhatsApp Direct',
      subtitle: 'Cradle and Trails Tours · Bureau de Mombasa',
      closeAria: 'Fermer le concierge WhatsApp',
      viewingLabel: 'En cours :',
      savedBadge: (count) => `${count} enregistré(s)`,
      suggestedHeading: 'Questions Suggérées pour Cette Vue',
      prefilledLabel: 'Message Pré-rempli',
      resetToView: 'Réinitialiser selon la vue',
      sendOnWhatsApp: 'Envoyer sur WhatsApp',
      copy: 'Copier',
      copied: 'Copié',
      launcherLabel: 'Concierge WhatsApp',
      sectionNames: {
        home: 'Aperçu & Recherche de Safari',
        packages: 'Circuits Safari & Plage',
        'saved-trips': 'Sélection Enregistrée',
        calendar: 'Calendrier des Disponibilités',
        destinations: 'Répertoire des Destinations',
        maps: 'Cartes Interactives des Routes',
        gallery: 'Galerie Photo Terrain',
        blog: 'Blog & Carnet de Safari',
        'ai-agent': 'Équipe IA Cradle & Trails',
        carbon: 'Bilan Carbone & Compensation Éco',
        about: 'À Propos de Cradle and Trails Tours',
        leadership: 'Notre Équipe de Direction',
        reviews: 'Avis Clients & Notes',
        requirements: 'Conditions Essentielles de Voyage',
        packing: 'Assistant Bagages Intelligent',
        faq: 'FAQ & Conditions',
        book: 'Bureau de Réservation & Paiement',
      },
    },
    requirements: {
      eyebrow: 'Briefing Avant Départ',
      heading: 'Conditions Essentielles de Voyage',
      subtitle:
        'Vérifiez vos documents d’entrée, certificats sanitaires, limites de bagages sur les vols brousse et équipements avant votre départ au Kenya ou en Tanzanie.',
      scopeLabel: 'Filtrer par itinéraire',
      scopes: {
        all: 'Toute l’Afrique de l’Est',
        kenya: 'Kenya Brousse & Plage',
        'cross-border': 'Serengeti & Transfrontalier',
      },
      categories: {
        all: 'Tout Vérifier',
        documents: 'Passeports & Visas',
        health: 'Santé & Assurance',
        'park-luggage': 'Bagages & Règles des Parcs',
        packing: 'Devises & Équipement',
      },
      progressLabel: (done, total, pct) => `${done} sur ${total} validés · ${pct} % prêt`,
      resetChecklist: 'Réinitialiser la liste',
      mandatoryTag: 'Obligatoire',
      recommendedTag: 'Essentiel',
      scopeBadges: {
        all: 'Kenya & Tanzanie',
        kenya: 'Entrée Kenya',
        'cross-border': 'Tanzanie / Frontière',
      },
      readyAriaPrefix: 'Marquer comme prêt :',
      askBenButton: (remainingCount) =>
        remainingCount > 0
          ? `Contacter notre bureau (${remainingCount} point${remainingCount === 1 ? '' : 's'} restant${remainingCount === 1 ? '' : 's'})`
          : 'Confirmer Tous les Prérequis avec notre Bureau',
      proceedToBooking: 'Passer à la Réservation',
      items: {
        'req-passport-eta': {
          title: 'Passeport Valide 6 Mois+ & Kenya eTA',
          timingLabel: 'Demande 72h+ avant le vol',
          summary:
            'Le passeport doit rester valable au moins 6 mois après le voyage avec 2+ pages vierges. Les voyageurs internationaux doivent obtenir l’autorisation Kenya eTA (etakenya.go.ke) avant l’embarquement.',
        },
        'req-tanzania-visa': {
          title: 'e-Visa Tanzanie & Formalités Frontalières',
          timingLabel: 'Demande 10+ jours avant Serengeti',
          summary:
            'Requis pour le Serengeti et le Combiné Kenya + Tanzanie via visa.immigration.go.tz ou aux postes frontaliers (Isebania / Namanga / JRO). Gardez vos confirmations d’hébergement imprimées.',
        },
        'req-yellow-fever': {
          title: 'Certificat de Vaccination Fièvre Jaune',
          timingLabel: '10+ jours avant passage frontalier',
          summary:
            'Obligatoire en provenance ou en transit (>12h) d’une zone à risque, et strictement contrôlé lors du passage terrestre entre le Maasai Mara et le Serengeti.',
        },
        'req-travel-insurance': {
          title: 'Assurance Voyage & Évacuation Médicale',
          timingLabel: 'À souscrire dès l’acompte de 30 %',
          summary:
            'Assurance internationale couvrant les soins d’urgence, les retards et le rapatriement sanitaire aérien depuis les parcs isolés (type AMREF Flying Doctors).',
        },
        'req-luggage-plastic': {
          title: 'Sac Souple 15 kg & Zéro Plastique à Usage Unique',
          timingLabel: 'Sac souple 15 kg · Sans plastique',
          summary:
            'Les vols intérieurs brousse (Wilson vers Mara, Serengeti ou Diani) exigent des sacs souples de 15 kg maximum. Les sacs plastiques jetables sont interdits au Kenya et en Tanzanie.',
        },
        'req-park-drones': {
          title: 'Règlement des Parcs & Interdiction des Drones',
          timingLabel: 'Conformité Parcs & KCAA',
          summary:
            'Les drones de loisir sont interdits dans les parcs nationaux du Kenya et de Tanzanie sans autorisation préalable de l’aviation civile. Restez dans le 4x4 hors zones balisées.',
        },
        'req-currency-cards': {
          title: 'Billets USD Récents, M-Pesa & Carte Bancaire',
          timingLabel: 'Billets USD impeccables (2013+)',
          summary:
            'Prévoyez des billets USD non déchirés émis en 2013 ou après pour les visas tanzaniens et pourboires. Au Kenya, M-Pesa, KES et Visa/Mastercard sont largement acceptés.',
        },
        'req-safari-beach-gear': {
          title: 'Tenues Neutres Safari, Plage & Adaptateur Type G',
          timingLabel: 'Couches brousse & tenue côtière',
          summary:
            'Emportez des vêtements kaki/olive plus une polaire pour les safaris de 6h00, lunettes polarisées, crème solaire respectueuse des coraux, chaussures d’eau pour Wasini et adaptateur UK (Type G).',
        },
      },
    },
    multiCountry: {
      eyebrow: 'Expéditions Transfrontalières Est-Africaines',
      heading: 'Circuits Multi-Pays : Safari, Plages & Gorilles',
      subtitle:
        'Les voyages multi-pays en Afrique de l’Est associent les safaris et côtes du Kenya au circuit nord de Tanzanie et Zanzibar, ou au trekking des primates en Ouganda et au Rwanda.',
      filterAria: 'Filtrer les circuits multi-pays',
      filters: {
        all: 'Tous les Circuits (4)',
        kenyaTanzania: 'Kenya + Tanzanie',
        primateExtension: 'Extensions Gorilles & Primates',
      },
      fromLabel: 'Dès',
      perGuestLabel: '/ pers.',
      routeLabel: 'Itinéraire & Temps Forts',
      borderHandoverTag: 'Relais Frontière',
      visaHealthTag: 'Visas & Santé',
      tierCompareLabel: 'Comparer les Gammes',
      inclusionsTitle: 'Prestations Incluses',
      exclusionsTitle: 'Non Inclus',
      showBrochureBtn: (incCount, excCount) =>
        `Voir Inclus (${incCount}) & Non Inclus (${excCount})`,
      hideBrochureBtn: 'Masquer le Détail du Circuit',
      tiers: {
        'mid-range': {
          label: 'Mid-Range',
          summary: 'Camps de tentes & lodges 3–4 étoiles',
        },
        luxury: {
          label: 'Luxe',
          summary: 'Vols brousse & lodges boutique',
        },
      },
      trustBrief: {
        borderTitle: 'Relais de Véhicules aux Frontières',
        borderBody:
          'En raison des réglementations régionales des parcs, un 4x4 partenaire dédié et son guide local vous attendent directement à la frontière terrestre (Namanga ou Isebania) pour un passage fluide.',
        visasHealthTitle: 'Visas & Santé',
        visasHealthBody:
          'Le Visa Touristique Est-Africain couvre ensemble le Kenya, l’Ouganda et le Rwanda, tandis que la Tanzanie exige un eVisa distinct. Le certificat de Fièvre Jaune est obligatoire aux frontières.',
      },
      planRouteBtn: 'Préparer au Bureau',
      askBenBtn: 'Écrire à Notre Équipe WhatsApp',
      items: {
        'classic-safari-beach': {
          theme: 'Safari Classique & Plage',
          countries: 'Kenya + Tanzanie',
          duration: '10–14 Jours',
          logisticsNote:
            'Safaris de la Grande Migration suivis d’un vol direct d’Arusha/Kilimandjaro vers les récifs de Zanzibar.',
          brochurePitch:
            'Suivez la Grande Migration du Masai Mara au Serengeti et au cratère du Ngorongoro avant de rejoindre les plages coralliennes de Zanzibar avec relais 4x4 transfrontalier.',
          inclusions: [
            'Accueil à l’aéroport de Nairobi et transfert départ vers l’aéroport du Kilimandjaro (JRO) ou navette Nairobi',
            'Tous droits d’entrée des parcs Kenya & Tanzanie (Mara, Serengeti, Ngorongoro)',
            'Véhicules 4x4 dédiés avec relais partenaire à la frontière d’Isebania',
            'Hébergement en pension complète en safari et séjour balnéaire à Zanzibar',
            'Eau minérale en bouteille à volonté dans le véhicule 4x4',
          ],
          exclusions: [
            'Vols internationaux et visas d’entrée simple pour le Kenya et la Tanzanie',
            'Visites culturelles optionnelles (village Masaï) ou survol en montgolfière',
            'Assurance voyage et certificat obligatoire de Fièvre Jaune',
            'Pourboires, blanchisserie, boissons alcoolisées et dépenses personnelles',
          ],
          borderHandover:
            'Relais 4x4 partenaire & guide tanzanien directement à la frontière d’Isebania (Mara–Serengeti).',
          visaSummary:
            'Kenya eTA + eVisa Tanzanie distinct ; certificat Fièvre Jaune obligatoire.',
          routeStops: [
            'Nairobi',
            'Masai Mara',
            'Serengeti',
            'Cratère du Ngorongoro',
            'Zanzibar',
          ],
        },
        'coastal-kilimanjaro-loop': {
          theme: 'Boucle Côtière & Kilimandjaro',
          countries: 'Kenya + Tanzanie',
          duration: '7–10 Jours',
          logisticsNote:
            'Départ de Mombasa/Diani via Tsavo Ouest et Amboseli avant de rejoindre Arusha, le Kilimandjaro et Zanzibar.',
          brochurePitch:
            'Associez les plages de Diani aux éléphants de Tsavo Ouest, au Kilimandjaro vu d’Amboseli et aux parcs du nord de la Tanzanie jusqu’à Zanzibar.',
          inclusions: [
            'Accueil aéroport Nairobi/Mombasa et transfert départ vers Kilimandjaro (JRO) ou navette Nairobi',
            'Safaris privés en 4x4 à Tsavo Ouest et Amboseli avec relais partenaire à Namanga/Taveta',
            'Droits d’entrée des parcs et 6 à 9 nuits en lodges côte et brousse',
            'Eau minérale en bouteille à volonté dans le véhicule 4x4',
          ],
          exclusions: [
            'Vols internationaux et visas d’entrée simple pour le Kenya et la Tanzanie',
            'Visites culturelles optionnelles (village Masaï) ou safari en montgolfière',
            'Assurance voyage et certificat obligatoire de Fièvre Jaune',
            'Pourboires, blanchisserie, boissons alcoolisées et dépenses personnelles',
          ],
          borderHandover:
            'Relais 4x4 & guide local à la frontière de Namanga / Taveta vers Arusha.',
          visaSummary:
            'Kenya eTA + eVisa Tanzanie distinct ; certificat Fièvre Jaune obligatoire.',
          routeStops: [
            'Mombasa / Diani',
            'Tsavo Ouest',
            'Amboseli',
            'Arusha / Kilimandjaro',
            'Zanzibar',
          ],
        },
        'big-five-gorillas': {
          theme: 'Savane & Gorilles des Montagnes',
          countries: 'Kenya + Ouganda (ou Rwanda)',
          duration: '9 Jours / 8 Nuits',
          logisticsNote:
            'Associe le Masai Mara aux vols directs vers Entebbe ou Kigali avec permis officiels de pistage des gorilles.',
          brochurePitch:
            'Associez les grands safaris Big Five à l’une des rencontres animalières les plus rares au monde : trois jours dans le Masai Mara pour observer lions, léopards et guépards avant de rejoindre les forêts brumeuses d’Ouganda ou du Rwanda pour passer une heure inoubliable face aux gorilles des montagnes.',
          inclusions: [
            'Un (1) permis de pistage des gorilles par personne (garanti et réservé à l’avance)',
            'Droits d’entrée du Masai Mara et safaris guidés en véhicule 4x4',
            'Vol régional aller simple de Nairobi vers Entebbe (ou Kigali)',
            'Transferts terrestres privés en véhicule 4x4 en Ouganda ou au Rwanda',
            '8 nuits d’hébergement entre Nairobi, Masai Mara et Bwindi / Parc des Volcans',
            'Tous les repas pendant le safari et l’extension gorilles',
            'Eau potable en bouteille tout au long du voyage',
          ],
          exclusions: [
            'Vols internationaux vers Nairobi et au départ d’Entebbe ou Kigali',
            'Visa Touristique Est-Africain (couvre le Kenya, l’Ouganda et le Rwanda)',
            'Frais de porteurs pour le trek gorilles (recommandé) et permis singes dorés en option',
            'Assurance voyage, certificat Fièvre Jaune, pourboires et boissons personnelles',
          ],
          borderHandover:
            'Accueil à l’aéroport avec 4x4 privé ougandais ou rwandais et pisteurs spécialisés primates.',
          visaSummary:
            'Visa Touristique Est-Africain unique (KE/UG/RW) ; Fièvre Jaune obligatoire.',
          routeStops: [
            'Nairobi',
            'Masai Mara',
            'Entebbe',
            'Forêt de Bwindi (ou Kigali → Parc des Volcans)',
          ],
        },
        'grand-east-africa-loop': {
          theme: 'Grande Boucle d’Afrique de l’Est',
          countries: 'Kenya + Tanzanie + Ouganda/Rwanda',
          duration: '14–21 Jours',
          logisticsNote:
            'Expédition phare reliant la Grande Migration, le cratère du Ngorongoro et les gorilles des montagnes.',
          brochurePitch:
            'Notre grande expédition relie le Masai Mara, le Serengeti et le Ngorongoro aux forêts tropicales des gorilles des montagnes en Ouganda ou au Rwanda.',
          inclusions: [
            'Permis gorilles garanti plus droits d’entrée Mara, Serengeti et Ngorongoro',
            'Accueil Nairobi, relais 4x4 à Isebania, vol régional vers Kigali/Entebbe et transfert retour',
            '13 à 20 nuits en lodges et écolodges sélectionnés en pension complète',
            'Eau potable en bouteille à volonté dans tous les véhicules 4x4',
          ],
          exclusions: [
            'Vols internationaux, Visa Est-Africain et eVisa Tanzanie distinct',
            'Options montgolfière, singes dorés ou visite culturelle village Masaï',
            'Porteurs en trek gorilles, certificat Fièvre Jaune et assurance voyage',
            'Pourboires, blanchisserie, boissons alcoolisées et effets personnels',
          ],
          borderHandover:
            'Relais 4x4 à la frontière d’Isebania plus équipe 4x4 dédiée à Kigali ou Entebbe.',
          visaSummary:
            'Visa Touristique Est-Africain (KE/UG/RW) + eVisa Tanzanie distinct ; Fièvre Jaune obligatoire.',
          routeStops: [
            'Nairobi',
            'Masai Mara',
            'Serengeti',
            'Ngorongoro',
            'Kigali / Parc des Volcans (ou Bwindi)',
          ],
        },
      },
      builder: {
        dragHint: 'Glissez les étapes ou utilisez les flèches pour réorganiser votre circuit :',
        moveEarlierAria: 'Avancer cette étape',
        moveLaterAria: 'Reculer cette étape',
        resetOrderBtn: 'Réinitialiser l’Ordre',
        timelineHeading: 'Chronologie Interactive du Parcours',
        timelineSubtitle: 'Jours, catégorie d’hébergement et temps de trajet entre chaque étape',
        dayPrefix: 'Jour',
        nightsSingular: 'nuit',
        nightsPlural: 'nuits',
        borderBadge: 'Relais Frontière',
        transitHeading: 'Trajet Suivant',
        modes: {
          'road-4x4': '4x4 Safari Privé',
          'border-handover': 'Relais 4x4 à la Frontière',
          'bush-flight': 'Vol Brousse Régional',
          'coastal-sgr': 'Train SGR / 4x4 Côtier',
        },
      },
    },
    savedTrips: {
      eyebrow: 'Votre Sélection Safari',
      heading: 'Voyages Enregistrés',
      subtitle:
        'Retrouvez vos circuits favoris, comparez les tarifs en temps réel ou envoyez votre sélection à Cradle and Trails Tours.',
      countBadge: (count) => `${count} circuit${count > 1 ? 's' : ''} enregistré${count > 1 ? 's' : ''}`,
      emptyTitle: 'Aucun voyage enregistré',
      emptyBody:
        'Cliquez sur « Sauvegarder » sur n’importe quel forfait Kenya ou Serengeti pour comparer vos favoris ici.',
      emptyShortHint: 'Enregistrez des circuits ci-dessus pour composer votre sélection.',
      browsePackages: 'Voir les Circuits',
      openDrawerBtn: 'Ouvrir mes Favoris',
      bookAndPay: 'Réserver & Payer',
      selectForBooking: 'Choisir dans le Formulaire',
      removeAriaPrefix: 'Retirer des voyages enregistrés',
      removeLabel: 'Retirer',
      clearAll: 'Tout effacer',
      askBenWhatsApp: (count) => `Devis pour ${count} favoris`,
      perGuestDeposit: (depositFormatted) => `Acompte 30 % : ${depositFormatted}`,
      closeAria: 'Fermer la liste des favoris',
      jumpToSection: 'Voir toute la section',
    },
    weather: {
      eyebrow: 'Prévisions Climatiques Régionales',
      elevationUnit: 'm alt.',
      currentLabel: 'Conditions Actuelles',
      highLowLabel: 'Jour / Nuit',
      humidityLabel: 'Humidité',
      windLabel: 'Vent',
      sunshineLabel: 'Ensoleillement',
      waterTempLabel: 'Temp. Océan',
      outlookLabel: 'Tendance sur 4 Jours',
      dayLabels: ['Aujourd’hui', 'Jour 2', 'Jour 3', 'Jour 4'],
      rainChanceShort: (pct) => `${pct}% pluie`,
      packingTipLabel: 'Conseil Bagage Terrain',
      conditions: {
        clear: 'Ciel Dégagé & Soleil',
        'partly-cloudy': 'Partiellement Nuageux',
        'scattered-showers': 'Averses Passagères',
        'coastal-breeze': 'Brise Côtière Douce',
      },
      seasons: {
        'dry-sunny': 'Saison Sèche Idéale Faune',
        'short-rains': 'Transition Petites Pluies',
        'warm-humid': 'Saison Chaude & Naissances',
        'long-rains': 'Saison Verte & Pluvieuse',
      },
      regions: {
        'northern-tanzania': {
          regionName: 'Plaines du Nord Tanzanie · Serengeti',
          microclimate: 'Plateau de Savane Ouverte',
          packingTip: 'Départs frais à 6h en 4x4 puis après-midis doux — prévoyez une polaire coupe-vent sur des couches kaki.',
        },
        'maasai-mara': {
          regionName: 'Hauts Plateaux · Maasai Mara',
          microclimate: 'Savane d’Altitude',
          packingTip: 'Matinées fraîches vers 12°C — emportez un pull chaud, chapeau et coupe-pluie léger.',
        },
        'amboseli-kilimanjaro': {
          regionName: 'Bassin Sud · Amboseli & Kilimandjaro',
          microclimate: 'Contreforts Alpins Secs',
          packingTip: 'Vue nette sur le Kilimandjaro à l’aube et après-midis secs — lunettes polarisées et foulard recommandés.',
        },
        'tsavo-bush': {
          regionName: 'Brousse de Tsavo Est & Ouest',
          microclimate: 'Savane Chaude Semi-Aride',
          packingTip: 'Après-midis chauds vers 31°C — privilégiez le lin léger, SPF 50+ et hydratation régulière.',
        },
        'south-coast': {
          regionName: 'Côte Sud du Kenya · Diani & Wasini',
          microclimate: 'Brise Tropicale Océan Indien',
          packingTip: 'Eaux turquoise à 27°C — crème solaire respectueuse des coraux et sandales d’eau pour le boutre.',
        },
        'north-coast': {
          regionName: 'Côte Nord du Kenya · Watamu & Lamu',
          microclimate: 'Archipel Corallien',
          packingTip: 'Alizés côtiers agréables — cotons légers, protection solaire et masque de snorkeling conseillés.',
        },
      },
    },
    loyalty: {
      eyebrow: 'Cercle des Voyageurs Fidèles',
      heading: 'Statut de Fidélité Safari',
      subtitle:
        'Chaque réservation ou demande de dépôt enregistrée sur votre profil fait évoluer votre statut et débloque des privilèges.',
      navbarAria: (tierLabel, count) =>
        `Niveau de fidélité : ${tierLabel} (${count} ${count <= 1 ? 'réservation' : 'réservations'})`,
      bookingsCountLabel: (count) =>
        `${count} ${count <= 1 ? 'réservation enregistrée' : 'réservations enregistrées'}`,
      progressNextLabel: (remaining, nextTier) =>
        `Encore ${remaining} ${remaining === 1 ? 'voyage' : 'voyages'} pour atteindre ${nextTier}`,
      maxTierReached: 'Niveau maximum de fidélité débloqué',
      activePerkLabel: 'Avantage Membre Actuel',
      milestonesHeading: 'Paliers de Fidélité',
      unlockedBadge: 'Débloqué',
      currentBadge: 'Actuel',
      lockedBadge: (min) => `Dès ${min}+ voyages`,
      historyHeading: 'Historique de Vos Réservations',
      emptyHistoryTitle: 'Aucune Réservation Passée',
      emptyHistoryBody:
        'Finalisez une première réservation ou demande de paiement pour accéder immédiatement au statut Argent Savane.',
      bookFirstBtn: 'Réserver Votre Premier Safari',
      bookAgainBtn: 'Planifier le Prochain Départ',
      askBenLoyaltyBtn: 'Activer Mes Avantages sur WhatsApp',
      clearHistoryBtn: 'Réinitialiser l’Historique',
      closeAria: 'Fermer le profil de fidélité',
      guestCountShort: (count) => `${count} ${count === 1 ? 'voyageur' : 'voyageurs'}`,
      tiers: {
        explorer: {
          name: 'Nouvel Explorateur',
          shortLabel: 'Explorateur',
          perkHeadline: 'Tarif Bienvenue · Éligible CRADLE10',
          perkDescription:
            'Votre premier safari vous donne accès dès le voyage suivant aux privilèges Argent Savane.',
          requirementLabel: '0 réservation',
        },
        silver: {
          name: 'Argent Savane',
          shortLabel: 'Argent',
          perkHeadline: '-5 % Fidélité + Transfert Prioritaire SGR / Aéroport',
          perkDescription:
            'Les voyageurs ayant 1 à 2 séjours bénéficient d’un accueil prioritaire à Mombasa et Nairobi.',
          requirementLabel: '1–2 réservations',
        },
        gold: {
          name: 'Or Serengeti',
          shortLabel: 'Or',
          perkHeadline: '-10 % Privilège + Apéritif Privé au Coucher du Soleil',
          perkDescription:
            'À partir de 3–4 voyages : choix prioritaire des camps Mara & Serengeti et moment sundowner offert.',
          requirementLabel: '3–4 réservations',
        },
        platinum: {
          name: 'Platine Kilimandjaro',
          shortLabel: 'Platine',
          perkHeadline: '-15 % Cercle Fidélité + Surclassement Offert',
          perkDescription:
            '5+ safaris ouvrent la ligne prioritaire Cradle and Trails Tours, le surclassement selon disponibilité et des options flexibles.',
          requirementLabel: '5+ réservations',
        },
      },
      referral: {
        heading: 'Parrainage Voyageur & Points Fidélité',
        subtitle: 'Partagez votre lien unique : chaque réservation parrainée rapporte +150 points bonus.',
        yourCodeLabel: 'Votre Code Parrainage',
        regenerateBtn: 'Nouveau Code',
        copyLinkBtn: 'Copier le Lien',
        copiedLinkBtn: 'Lien Copié ✓',
        shareWhatsAppBtn: 'Partager WhatsApp',
        pointsStatLabel: 'Points Fidélité',
        referredCountLabel: 'Séjours Parrainés',
        bonusRuleHint: '1 pt par tranche de 10 $ + 150 pts bonus si un code de parrainage est utilisé.',
        bookingInputLabel: 'Code Parrainage (Optionnel +150 pts)',
        bookingInputPlaceholder: 'Ex : CRADLE-MARA204',
        appliedBadge: '+150 pts bonus fidélité débloqués',
        pointsBadge: (points) => `+${points} pts`,
        referredByTag: (code) => `Parrain : ${code}`,
        clearAppliedBtn: 'Effacer',
      },
    },
    footer: {
      tagline: 'Découvrez le Berceau, Pistes d’Émerveillement',
      summary:
        'Le meilleur du Kenya (Brousse & Plage) et du Serengeti. Fondé en 2020 par Cradle and Trails Tours à Mombasa, Kenya.',
      explore: 'Explorer',
      packagesLink: 'Circuits Safari & Côte',
      savedTripsLink: 'Voyages Enregistrés',
      calendarLink: 'Calendrier des Disponibilités',
      mapsLink: 'Cartes des Itinéraires',
      galleryLink: 'Galerie Photo Terrain',
      blogLink: 'Carnet de Terrain & Blog',
      aiAgentLink: 'Équipe IA 24/7 (4 Agents)',
      carbonLink: 'Bilan Carbone & Éco-Compensation',
      reviewsLink: 'Avis & Notes Clients',
      requirementsLink: 'Conditions Essentielles',
      packingLink: 'Assistant Bagages Intelligent',
      faqLink: 'FAQ & Conditions',
      leadershipLink: 'Notre Équipe de Direction',
      devDiagnosticsBtn: 'Diagnostics Développeur',
      contactDesk: 'Contact Direct',
      quickCallBtn: 'Appel Rapide',
      quickCallAria: 'Appeler le bureau de réservation Cradle and Trails Tours (+254 799 558 380)',
      hours: 'Mombasa, Kenya · Lun–Dim 7h–22h',
      googleReview: 'Laisser un Avis Google',
      copyright: '© 2026 Cradle and Trails Tours · Opérateur Agréé.',
      paymentsAccepted: 'M-Pesa · Carte · PayPal · Virement Acceptés',
    },
    brochure: {
      buttonLabel: 'Brochure PDF',
      buttonAria: (title) => `Ouvrir et télécharger la brochure PDF pour ${title}`,
      modalTitle: 'Brochure Safari Imprimable',
      closeAria: 'Fermer l’aperçu de la brochure',
      docEyebrow: 'Brochure Officielle Safari & Côte',
      preparedLabel: 'Éditée le',
      currencyLabel: 'Devise',
      overviewHeading: 'Présentation du Circuit',
      pricingHeading: 'Détail Tarifaire & Échéancier',
      baseRateRow: 'Tarif de Base du Circuit',
      sharedRoomRow: 'Chambre : Double Partagée',
      privateRoomRow: 'Supplément Chambre Privée',
      optionalUpgradeNote: 'Option individuelle',
      promoRow: 'Remise Code Promo',
      addOnPrefix: 'Option Ajoutée',
      estimatedTotalRow: 'Total Estimé du Groupe',
      deposit30Row: 'Acompte de 30 % pour Bloquer les Dates',
      balanceDueRow: 'Solde de 70 % (7 jours avant le départ)',
      tierComparisonNote: 'Comparatif de Gamme',
      itineraryHeading: 'Itinéraire Jour par Jour',
      dayPrefix: 'Jour',
      inclusionsHeading: 'Ce Qui Est Inclus',
      exclusionsHeading: 'Ce Qui Est Exclu',
      logisticsHeading: 'Passages Frontaliers, Visas & Santé',
      pageLabel: 'Page',
      travelersUnit: 'voyageurs',
      guestUnit: 'pers.',
      sharedRoomLabel: 'Chambre Double Partagée',
      privateRoomLabel: 'Chambre Privée Individuelle',
      stageDeparture: 'Arrivée & Départ',
      stageSector: 'Étape du Circuit',
      stageFinale: 'Extension & Arrivée',
      configureLabel: 'Ajuster votre devis avant téléchargement',
      travelersLabel: 'Voyageurs',
      roomingLabel: 'Hébergement',
      budgetTierLabel: 'Gamme de Camp / Lodge',
      downloadPdfBtn: 'Télécharger le PDF',
      downloadedBadge: 'PDF Téléchargé ✓',
      bookThisBtn: 'Passer à la Réservation',
      renderedHint: 'Généré directement dans votre navigateur au format A4 multi-pages.',
    },
    gallerySection: {
      eyebrow: 'Galerie Photo Terrain',
      heading: 'Du Maasai Mara aux Récifs de l’Océan Indien',
      subtitle:
        'Parcourez nos clichés pris dans les réserves est-africaines, en boutre traditionnel et avec notre équipe de Mombasa. Cliquez pour agrandir.',
      filterAria: 'Filtrer les photos par thème',
      tabs: {
        all: 'Toutes',
        bush: 'Brousse & Faune',
        coast: 'Côte & Boutre',
        team: 'Équipe Terrain',
      },
      viewPhotoAria: 'Afficher la photo en plein écran',
      prevAria: 'Photo précédente',
      nextAria: 'Photo suivante',
      closeAria: 'Fermer la galerie plein écran',
      planFromPhotoBtn: 'Explorer cette Région',
      showingCount: (visible, total) => `Affichage de ${visible} sur ${total} photos`,
    },
    blog: {
      eyebrow: 'Carnet de Terrain Est-Africain',
      heading: 'Conseils Safari depuis notre Bureau de Mombasa',
      subtitle:
        'Guides pratiques sur la Grande Migration, les relais 4x4 aux frontières Kenya–Tanzanie, les séjours brousse-plage et les vols légers.',
      filterAria: 'Filtrer les articles par catégorie',
      tabs: {
        all: 'Tous les Articles',
        wildlife: 'Faune & Bagages',
        borders: 'Frontières & Visas',
        coast: 'Côte & Combinés',
      },
      categoryLabels: {
        wildlife: 'Faune & Bagages',
        borders: 'Frontières & Visas',
        coast: 'Côte & Combinés',
      },
      minReadSuffix: 'min de lecture',
      readArticleBtn: 'Lire l’Article Complet',
      closeAria: 'Fermer le lecteur d’article',
      takeawaysTitle: 'Points Clés sur le Terrain',
      bookRouteBtn: 'Réserver ce Circuit',
      brochureBtn: 'Brochure PDF',
      articles: {
        'blog-migration-timing': {
          title: 'Choisir sa Période : Traversées du Mara ou Plaines du Serengeti',
          excerpt:
            'Comment suivre le déplacement de 1,5 million de gnous entre le nord de la Tanzanie et le sud du Kenya.',
          paragraphs: [
            'La Grande Migration suit une boucle continue entre le Serengeti et le Maasai Mara. De juillet à septembre, d’immenses troupeaux franchissent la rivière Mara sous l’œil des grands félins.',
            'De janvier à mars, la saison des naissances dans le sud du Serengeti offre des scènes spectaculaires avec moins de véhicules.',
          ],
          takeaways: [
            'Pic des traversées de la rivière Mara de fin juillet à octobre.',
            'Combinez Serengeti et Maasai Mara en un seul itinéraire frontalier.',
            'Réservez 4 à 6 mois à l’avance pour la haute saison sèche.',
          ],
          relatedLabel: 'Circuit Associé : Kenya & Tanzanie Combo',
        },
        'blog-border-handovers': {
          title: 'Passer Isebania & Namanga : Relais 4x4, Visas & Fièvre Jaune',
          excerpt:
            'Comment se déroule notre changement de 4x4 à la frontière Kenya–Tanzanie sans stress ni perte de temps.',
          paragraphs: [
            'Les réglementations nationales imposent un relais de véhicule à la frontière. Notre équipe coordonne l’arrivée d’un 4x4 tanzanien dédié directement à Isebania ou Namanga.',
            'Munissez-vous de votre e-Visa tanzanien et de votre carnet de vaccination contre la Fièvre Jaune pour un passage fluide en 30–40 minutes.',
          ],
          takeaways: [
            'Le visa Est-Africain couvre Kenya, Ouganda et Rwanda (e-Visa séparé pour la Tanzanie).',
            'Certificat de Fièvre Jaune obligatoire aux postes terrestres.',
            'Relais 4x4 garanti dès la sortie des formalités.',
          ],
          relatedLabel: 'Circuit Associé : Serengeti, Tanzanie',
        },
        'blog-bush-to-beach': {
          title: 'De la Brousse à la Plage en 6 Jours : Maasai Mara & Diani Beach',
          excerpt:
            'Relier facilement les pistes du Mara aux eaux turquoise d’Ukunda et Wasini Island.',
          paragraphs: [
            'Après trois jours d’exploration matinale au Maasai Mara, un vol brousse direct vous dépose à Ukunda à quelques minutes des sables blancs de Diani Beach.',
            'Prolongez l’évasion par une journée en boutre traditionnel vers Wasini et le parc marin de Kisite.',
          ],
          takeaways: [
            'Associez 3 nuits au Maasai Mara et 3 nuits sur la plage de Diani.',
            'Excursion boutre & dauphins à Wasini facilement réservable.',
            'Liaison assurée par vol intérieur ou train SGR + transfert 4x4.',
          ],
          relatedLabel: 'Circuit Associé : Bush & Beach Combo',
        },
        'blog-packing-light-flights': {
          title: 'Préparer son Sac Souple (15 kg) pour 4x4 et Vols Brousse',
          excerpt:
            'Règles des sacs souples sur les petits avions de brousse, interdiction du plastique et tenues multicouches.',
          paragraphs: [
            'Les petits appareils desservant le Mara, Amboseli et Diani limitent strictement chaque voyageur à 15 kg dans un sac de voyage souple sans coque rigide.',
            'Les sacs plastiques jetables étant strictement interdits au Kenya et en Tanzanie, privilégiez des pochettes réutilisables et des vêtements neutres adaptés aux matinées fraîches.',
          ],
          takeaways: [
            'Sac souple de 15 kg maximum (hors petit sac photo).',
            'Zéro sac plastique jetable ni drone de loisir dans les parcs.',
            'Prévoyez crème solaire respectueuse des coraux et adaptateur Type G.',
          ],
          relatedLabel: 'Circuit Associé : Bush Safari',
        },
      },
    },
    aiAgent: {
      eyebrow: 'Équipe Agentique Cradle & Trails',
      heading: 'Quatre Agents IA Spécialisés Actifs 24/7 Pour Votre Safari',
      subtitle:
        'Déployez nos agents d’action pour les devis instantanés, le suivi WhatsApp & CRM, la logistique des chauffeurs 4x4 et les campagnes saisonnières — avec Cradle and Trails Tours et nos guides kényans sur le terrain.',
      workforceSubtitle: 'Choisissez un agent ci-dessous pour exécuter des outils ou générer vos documents :',
      agentName: 'Mara',
      agentRole: 'Agent Devis & Demandes 24/7 · Mombasa',
      highlights: [
        'Devis en direct en USD, EUR, KES et TZS avec code promo CRADLE10',
        'Règles de passage frontalier Kenya–Tanzanie, visas et Fièvre Jaune',
        'Boutons directs pour préremplir la réservation, ouvrir le PDF ou enregistrer',
      ],
      starterHeading: 'Lancer une Tâche Immédiate',
      starterPrompts: [
        {
          label: 'Devis Bush & Beach pour 2',
          prompt:
            'Calculez un devis Bush & Beach Combo pour 2 voyageurs en chambre privée avec CRADLE10 et un vol en montgolfière au Masai Mara.',
        },
        {
          label: 'Circuit combiné Serengeti + Mara',
          prompt:
            'Comparez les circuits Kenya + Tanzanie, le relais 4x4 à la frontière et les visas pour décembre.',
        },
        {
          label: 'Séjour court à moins de 600 $',
          prompt:
            'Quels circuits safari ou côte sous 600 $ par personne proposez-vous pour 4 voyageurs ?',
        },
        {
          label: 'Disponibilités 24 déc. & bagages',
          prompt:
            'La date du 2026-12-24 est-elle disponible et quelles sont les règles de bagages et santé ?',
        },
      ],
      greeting:
        'Jambo ! Je suis Mara, votre agent Devis & Demandes 24/7. Indiquez-moi vos parcs, dates ou budget et je préparerai votre devis et vos actions directes.',
      contextBanner: (travelers, currency, date) =>
        `Synchronisé : ${travelers} voyageurs · ${currency} · Départ ${date}`,
      inputLabel: 'Confiez une tâche à l’agent sélectionné (devis, suivi CRM, chauffeur ou marketing)',
      inputPlaceholder:
        'Ex : Devis 6 jours Mara & Diani pour 4 personnes ou transfert SGR Miritini...',
      sendBtn: 'Exécuter',
      thinkingLabel: 'L’agent exécute les outils et prépare les livrables…',
      clearChatBtn: 'Nouveau Fil',
      actionsHeading: 'Actions Directes & Livrables',
      askWhatsAppFallback: 'Contacter Cradle & Trails Desk sur WhatsApp',
      serviceNoticePrefix: 'Information Service IA :',
      workspaceTabs: {
        chat: 'Bureau Agent',
        log: 'Journal CRM & Dispatch',
        stack: 'WhatsApp & Outils',
      },
      roles: {
        'inquiry-quote': {
          orderLabel: '01',
          title: 'Devis & Demandes 24/7',
          agentName: 'Mara',
          roleTitle: 'Agent Devis & Demandes 24/7 · Site & WhatsApp',
          channelLabel: 'Site Web + WhatsApp',
          summary:
            'Qualifie dates, groupe et budget en continu, conçoit des circuits Kenya/Tanzanie et calcule l’acompte de 30 %.',
          greeting:
            'Jambo ! Je suis Mara, votre agent Devis & Demandes 24/7. Indiquez vos parcs, dates et nombre de voyageurs pour obtenir un devis et des boutons d’action immédiats.',
          highlights: [
            'Accueil 24/7 pour vos questions Kenya, Tanzanie et Zanzibar',
            'Devis instantanés avec option Chambre Privée et code promo CRADLE10',
            'Boutons directs : Préremplir Réservation, Brochure PDF et Acompte 30 %',
          ],
          starterPrompts: [
            {
              label: 'Devis Bush & Beach pour 2',
              prompt:
                'Calculez un devis Bush & Beach Combo pour 2 voyageurs en chambre privée avec CRADLE10.',
            },
            {
              label: 'Circuit combiné Serengeti + Mara',
              prompt:
                'Comparez les circuits Kenya + Tanzanie, le relais 4x4 frontalier et les visas pour décembre.',
            },
            {
              label: 'Séjour court sous 600 $',
              prompt:
                'Quels circuits sous 600 $ par personne proposez-vous pour 4 voyageurs ?',
            },
            {
              label: 'Disponibilités 24 déc. & visas',
              prompt:
                'La date du 2026-12-24 est-elle libre et quelles sont les règles eTA et bagages 15 kg ?',
            },
          ],
        },
        'booking-followup': {
          orderLabel: '02',
          title: 'Suivi Leads & CRM',
          agentName: 'Zuri',
          roleTitle: 'Agent Suivi Clients & Réservations · WhatsApp & Sheets',
          channelLabel: 'WhatsApp + CRM Sheets',
          summary:
            'Relance les devis en attente, envoie les rappels d’acompte 30 % / solde 70 % et collecte vols & passeports dans le CRM.',
          greeting:
            'Jambo ! Je suis Zuri, votre agent Suivi Clients & CRM. Donnez-moi un prospect ou un devis : je calcule l’acompte, prépare la relance WhatsApp et enregistre la fiche CRM.',
          highlights: [
            'Relances automatiques et rappels de solde à J-7 avant le départ',
            'Collecte des détails de vol JKIA/Moi/SGR et validité passeport (6 mois)',
            'Journalisation CRM prête pour export CSV Google Sheets & WhatsApp',
          ],
          starterPrompts: [
            {
              label: 'Relancer un devis Mara non confirmé',
              prompt:
                'Créez un plan de suivi pour Elena Meyer (+49 170 4421, elena@example.com) sur Bush & Beach Combo pour 2 avec CRADLE10.',
            },
            {
              label: 'Enregistrer un prospect Serengeti',
              prompt:
                'Enregistrez une fiche CRM pour la famille David Kamau (+254 712 889900) intéressée par Serengeti Tanzania pour 4 personnes.',
            },
            {
              label: 'Rappel de solde à 7 jours',
              prompt:
                'Préparez un rappel WhatsApp pour le solde de 70 % et le carnet Fièvre Jaune sur Kenya & Tanzania Combo.',
            },
            {
              label: 'Relance acompte séjour Noël',
              prompt:
                'Rédigez un message WhatsApp de suivi d’acompte 30 % pour le Séjour de Noël.',
            },
          ],
        },
        'ops-dispatch': {
          orderLabel: '03',
          title: 'Opérations & Dispatch',
          agentName: 'Juma',
          roleTitle: 'Agent Opérations & Dispatch Chauffeurs 4x4',
          channelLabel: 'Agenda (.ics) + Guides',
          summary:
            'Planifie les transferts aéroport/SGR/Diani, vérifie les relais frontaliers 4x4 et génère des événements Agenda (.ics).',
          greeting:
            'Jambo ! Je suis Juma, votre agent Opérations & Dispatch. Indiquez la date, le lieu de prise en charge et le circuit pour générer la fiche chauffeur et le fichier Agenda (.ics).',
          highlights: [
            'Coordination des transferts Mombasa Moi, SGR Miritini et Nairobi JKIA',
            'Protocoles de relais 4x4 aux frontières Isebania et Namanga',
            'Export d’événements Agenda (.ics) et briefings WhatsApp chauffeurs',
          ],
          starterPrompts: [
            {
              label: 'Transfert SGR Miritini à 08h15',
              prompt:
                'Créez un briefing dispatch pour Coastal Explorer le 2026-12-20 pour 4 voyageurs à SGR Miritini à 08:15 avec le chauffeur Hassan.',
            },
            {
              label: 'Contrôle relais frontière Isebania',
              prompt:
                'Planifiez un dispatch pour Kenya & Tanzania Combo le 2026-12-22 depuis JKIA à 07:00 avec passage Isebania.',
            },
            {
              label: 'Vérifier dates 24 & 30 déc.',
              prompt:
                'Vérifiez la disponibilité des véhicules pour les 2026-12-24 et 2026-12-30.',
            },
            {
              label: 'Dispatch Tsavo Bachuma Gate 06h30',
              prompt:
                'Générez un dispatch 06:30 et un événement .ics pour Bush Safari à Tsavo East pour 3 voyageurs.',
            },
          ],
        },
        'marketing-content': {
          orderLabel: '04',
          title: 'Marketing & Contenu',
          agentName: 'Amani',
          roleTitle: 'Agent Marketing Saisonnier · Google, Instagram & Blog',
          channelLabel: 'GBP, IG & Blog',
          summary:
            'Rédige des publications Google Business, légendes Instagram (@cradleandtrailstours) et plans d’articles avec tarifs à jour.',
          greeting:
            'Jambo ! Je suis Amani, votre agent Marketing & Contenu. Choisissez un circuit ou une saison et je rédigerai votre post Google Business, Instagram ou plan d’article prêt à publier.',
          highlights: [
            'Publications Google Business sur la Grande Migration et Diani Beach',
            'Légendes Instagram avec tarifs convertis en direct et code CRADLE10',
            'Plans d’articles SEO et messages WhatsApp VIP copiables en 1 clic',
          ],
          starterPrompts: [
            {
              label: 'Post Google Business Fêtes',
              prompt:
                'Rédigez une actualité Google Business pour le Séjour de Noël avec le code CRADLE10.',
            },
            {
              label: 'Légende Instagram Serengeti + Mara',
              prompt:
                'Écrivez une légende Instagram captivante pour Kenya & Tanzania Combo mettant en avant nos guides locaux.',
            },
            {
              label: 'Plan d’article Brousse & Plage',
              prompt:
                'Créez un plan d’article comparant les safaris au Maasai Mara et la détente à Diani Beach.',
            },
            {
              label: 'Message WhatsApp VIP Nouvel An',
              prompt:
                'Rédigez une courte diffusion WhatsApp pour promouvoir le Séjour Nouvel An.',
            },
          ],
        },
      },
      quickActions: {
        crmTitle: 'Journal Prospects ("Cradle & Trails Leads")',
        guestNameLabel: 'Nom complet du client',
        guestNamePlaceholder: 'Ex : Sarah Jenkins',
        contactLabel: 'WhatsApp / Tél.',
        contactPlaceholder: 'Ex : +44 7700 900123',
        emailLabel: 'E-mail',
        emailPlaceholder: 'voyageur@exemple.com',
        departureCityLabel: 'Ville de départ',
        departureCityPlaceholder: 'Ex : Nairobi JKIA / Mombasa',
        budgetLevelLabel: 'Niveau de budget',
        budgetOptions: {
          budget: 'Économique (Budget)',
          midRange: 'Confort (Mid-Range)',
          luxury: 'Luxe (Luxury)',
        },
        arrivalLabel: 'Vol d’arrivée / Hôtel',
        arrivalPlaceholder: 'Ex : KQ101 JKIA 06:30 · Passeport OK',
        logLeadBtn: 'Enregistrer & Préparer le Suivi',
        dispatchTitle: 'Dispatch Chauffeur 4x4 & Agenda (.ics)',
        pickupLocationLabel: 'Point de prise en charge',
        pickupLocationPlaceholder: 'Ex : SGR Miritini / Aéroport Mombasa Moi',
        pickupTimeLabel: 'Heure de prise en charge',
        driverLabel: 'Guide / Chauffeur assigné',
        driverPlaceholder: 'Ex : Guide Chauffeur KPSGA Senior',
        dispatchBtn: 'Générer Dispatch & Agenda (.ics)',
      },
      logView: {
        emptyTitle: 'Aucune Action Enregistrée',
        emptyBody:
          'Sollicitez l’un des 4 agents IA ou utilisez les actions rapides ci-dessous pour alimenter votre export CSV Google Sheets.',
        exportCsvBtn: 'Exporter "Cradle & Trails Leads" CSV',
        clearLogBtn: 'Vider le Journal',
        downloadIcsBtn: 'Télécharger .ics',
        sendWhatsAppBtn: 'Ouvrir WhatsApp',
        ownerWhatsAppAlertBtn: 'Alerte WhatsApp Gérant',
        ownerEmailAlertBtn: 'Alerte E-mail Gérant',
        copyDraftBtn: 'Copier le Texte',
        copiedLabel: 'Copié ✓',
        countLabel: (n) => `${n} enregistrée(s)`,
      },
      crmDesk: {
        pipelineLeadsLabel: 'Prospects CRM',
        pipelineValueLabel: 'Valeur Pipeline',
        depositsDueLabel: 'Acomptes 30 %',
        activeDispatchesLabel: 'Dispatches 4x4',
        searchPlaceholder: 'Rechercher client, réf., vol ou chauffeur…',
        filterAll: 'Tous les Dossiers',
        filterCrm: 'Prospects CRM',
        filterDispatch: 'Dispatches 4x4',
        filterMarketing: 'Campagnes',
        allStagesOption: 'Toutes les Étapes',
        stageLabel: 'Étape CRM',
        dispatchStatusLabel: 'Statut Dispatch',
        stages: {
          new_lead: 'Nouveau Prospect',
          quote_sent: 'Devis Envoyé',
          deposit_pending: 'Acompte Attendu',
          confirmed_dispatch: 'Dispatch Confirmé',
          completed: 'Terminé',
          campaign_ready: 'Campagne Prête',
        },
        dispatchStatuses: {
          scheduled: 'Planifié',
          en_route: 'Chauffeur en Route',
          picked_up: 'Client Pris en Charge',
          completed: 'Transfert Terminé',
        },
        vehicleLabel: 'Véhicule Safari',
        flightRefLabel: 'Réf. Vol / SGR',
        flightRefPlaceholder: 'Ex : KQ604 ou SGR 08:00',
        travelDateLabel: 'Date de Départ',
        travelersLabel: 'Voyageurs',
        roomingLabel: 'Chambre',
        sharedTwin: 'Twin Partagée',
        privateRoom: 'Chambre Privée',
        notesLabel: 'Notes Opérations',
        notesPlaceholder: 'Passeport, hôtel ou préférences…',
        liveQuoteLabel: 'Estimation Live',
        autoIcsLabel: 'Télécharger l’agenda (.ics) automatiquement',
        convertToDispatchBtn: 'Convertir en Dispatch 4x4',
        copyDispatchBriefBtn: 'Copier Fiche Chauffeur',
        deleteRecordBtn: 'Supprimer',
        noFilterMatches: 'Aucun dossier CRM ou dispatch ne correspond au filtre.',
        resetFiltersBtn: 'Réinitialiser',
        syncedStatusLabel: 'Synchronisé avec le Bureau',
      },
      stackView: {
        heading: 'Plan en 4 Étapes : Chat IA & WhatsApp',
        intro:
          'Déployez un assistant de voyage fiable sans inventer de tarifs ni d’itinéraires : base tarifaire vérifiée, règles de qualification et alertes Google Sheets / Gmail / WhatsApp.',
        channelsTitle: 'Canaux IA Site Web & WhatsApp',
        channelsBody:
          'Reliez Chatbase ou Tidio (Lyro) à cradletrailstours.com, ou utilisez ManyChat / Respond.io avec un numéro WhatsApp Business API dédié.',
        workflowTitle: 'Capture des Prospects & Alertes',
        workflowBody:
          'Enregistrez automatiquement chaque prospect dans le Google Sheet "Cradle & Trails Leads" et déclenchez une alerte Gmail ou WhatsApp via Zapier / Make.com.',
        step1Title: '01. Base de Connaissances & Tarifs Vérifiés',
        step1Body:
          'Inclut les circuits de base (Safari Groupe Mara 3 j dès 350 $ / 45 000 KES, Dauphins Wasini 14 000 KES, Zanzibar 4 j & transferts aéroport), inclusions/exclusions et FAQ saisons/eTA/acompte 30 %.',
        downloadKbBtn: 'Télécharger la Base (.md)',
        copyKbBtn: 'Copier la Base',
        step2Title: '02. Choisir la Plateforme Chat & WhatsApp (1 Heure)',
        step2WebTitle: 'Site Web + WhatsApp Ensemble : Chatbase ou Tidio (Lyro)',
        step2WebBody:
          'Collez cradletrailstours.com, importez le fichier tarifaire et intégrez le widget sur votre site en 5 minutes.',
        step2WaTitle: 'Prospects WhatsApp d’Abord : ManyChat ou Respond.io',
        step2WaBody:
          'Connecté à un numéro WhatsApp Business API dédié (carte SIM distincte de votre WhatsApp personnel).',
        step3Title: '03. Instructions Système Prêtes à Copier',
        step3Body:
          'Demande toujours : (1) dates, (2) adultes/enfants, (3) ville de départ et (4) budget (budget, mid-range, luxury), puis transmet à un spécialiste humain.',
        copyPromptBtn: 'Copier le Prompt Système',
        step4Title: '04. Automatisation Google Sheets & Alertes (30 Min)',
        step4TriggerLabel: 'Déclencheur : Le voyageur envoie nom, contact, dates, taille du groupe, départ et budget.',
        step4Action1Label: 'Action 1 : Enregistre automatiquement la fiche dans "Cradle & Trails Leads" (Google Sheets).',
        step4Action2Label: 'Action 2 : Envoie une alerte instantanée par e-mail ou WhatsApp pour conclure la réservation.',
        openLeadLogBtn: 'Ouvrir le Journal Prospects',
        schemaLabel: 'Schéma JSON Zapier / Make.com & Google Sheets',
        goToBookingBtn: 'Ouvrir le Bureau Réservation',
      },
    },
    testimonials: {
      eyebrow: 'Confiance & Avis Vérifiés',
      heading: 'Témoignages Voyageurs & Notes Clients',
      subtitle:
        'Découvrez les retours authentiques de familles, jeunes mariés et passionnés de faune au Kenya et en Tanzanie, ou notez votre propre séjour.',
      averageOutOfFive: 'sur 5,0',
      basedOnReviews: (count) => `Basé sur ${count} avis voyageurs`,
      recommendedBadge: (pct) => `${pct} % attribuent 4★ ou 5★`,
      starRowLabel: (stars) => `${stars}★`,
      clearStarFilter: 'Toutes les notes',
      packageFilterLabel: 'Filtrer par circuit',
      allPackagesOption: 'Tous les Circuits Safari & Côte',
      minRatingLabel: 'Note minimale',
      allRatingsOption: 'Toutes les Notes',
      fourPlusOption: '4★ et Plus',
      fiveOnlyOption: '5★ Uniquement',
      sortLabel: 'Trier les avis',
      sortRecent: 'Plus Récents',
      sortHighest: 'Meilleures Notes',
      sortHelpful: 'Plus Utiles',
      showingReviewsCount: (visible, total) => `${visible} sur ${total} avis affichés`,
      verifiedGuestBadge: 'Voyageur Vérifié',
      communityGuestBadge: 'Avis Publié',
      helpfulBtn: 'Utile',
      helpfulDoneBtn: 'Marqué Utile',
      bookSafariBtn: 'Réserver cet Itinéraire',
      writeReviewBtn: 'Noter & Rédiger un Avis',
      closeFormBtn: 'Fermer le Formulaire',
      formTitle: 'Partagez Votre Expérience Cradle & Trails',
      formSubtitle: 'Votre note met à jour notre score en direct et guide les futurs voyageurs.',
      nameLabel: 'Votre Nom',
      namePlaceholder: 'Ex : Maya Patel',
      locationLabel: 'Ville / Pays',
      locationPlaceholder: 'Ex : Paris, France',
      packageLabel: 'Circuit Effectué',
      travelMonthLabel: 'Mois du Voyage',
      travelMonthPlaceholder: 'Ex : Novembre 2026',
      ratingLabel: 'Votre Note Globale',
      starAria: (stars) => `Attribuer ${stars} étoile(s) sur 5`,
      commentLabel: 'Votre Témoignage',
      commentPlaceholder:
        'Parlez de votre guide, des lodges, des safaris ou des transferts côtiers…',
      submitReviewBtn: 'Publier l’Avis',
      submittedBanner: 'Asante ! Votre avis est en ligne et pris en compte dans la note moyenne.',
      emptyFilteredText: 'Aucun avis ne correspond aux filtres sélectionnés.',
      resetFiltersBtn: 'Réinitialiser les Filtres',
      validation: {
        name: 'Veuillez saisir votre nom (au moins 2 caractères).',
        location: 'Veuillez indiquer votre ville ou pays.',
        packageId: 'Veuillez sélectionner votre circuit.',
        rating: 'Veuillez sélectionner une note de 1 à 5 étoiles.',
        comment: 'Veuillez rédiger au moins 12 caractères.',
      },
    },
    packing: {
      eyebrow: 'Planificateur Bagages & Santé Synchronisé',
      heading: 'Assistant Bagages Intelligent',
      subtitle:
        'Liste dynamique adaptée aux destinations de vos Voyages Enregistrés et à votre saison : prophylaxie antipaludique, adaptateur secteur Type G, sac souple 15 kg et équipement côtier.',
      previewTripsFallback: 'Aperçu Brousse, Plage & Serengeti',
      savedSyncedBanner: (titles) =>
        `Adapté en direct à vos Favoris : ${titles}`,
      emptyPreviewBanner:
        'Affichage de notre sélection Brousse & Plage + Serengeti car vos Favoris sont vides — cochez une destination ci-dessous ou enregistrez un circuit.',
      quickToggleHeading: 'Activer des Destinations pour Adapter la Liste',
      regionalBriefHeading: 'Essentiels Régionaux (Santé, Prises & Bagages)',
      advisoryShortSummaries: {
        malariaTitle: 'Prophylaxie Paludisme',
        plugsTitle: 'Prises & Voltage',
        luggageTitle: 'Bagage 15 kg & Zéro Plastique',
        visasTitle: 'Visas & Fièvre Jaune',
      },
      advisoryLabels: {
        malaria: 'Risque Paludisme & Traitement',
        plugs: 'Prises Électriques',
        luggage: 'Règles Bagages & Plastique',
        visas: 'Frontières & Vaccins',
      },
      advisoryValues: {
        malariaHighCoast:
          'Zone côtière (Diani, Mombasa, Wasini) et savanes à risque élevé. Consultez votre médecin (Malarone / Doxycycline) 1–2 jours avant le départ + répulsif DEET 30–50 %.',
        malariaSafari:
          'Présent dans le Maasai Mara, Amboseli et le Serengeti. Emportez votre traitement antipaludique prescrit et appliquez du répulsif matin et soir.',
        plugs:
          'Type G (3 broches rectangulaires UK) · 240V / 50Hz dans tous les lodges au Kenya, en Tanzanie et sur la côte.',
        luggage15Kg:
          'Sac souple de 15 kg max pour les vols brousse (pas de valise rigide). Zéro sac plastique jetable dans les deux pays.',
        luggageStandard:
          'Sacs souples conseillés pour coffres 4x4 et train SGR. Interdiction stricte des sacs plastiques au Kenya et en Tanzanie.',
        visaCrossBorder:
          'Certificat de Fièvre Jaune obligatoire pour Tanzanie / frontières + eTA Kenya et e-Visa Tanzanie séparé.',
        visaKenyaOnly:
          'Impression de votre autorisation Kenya eTA requise avant l’embarquement.',
      },
      progressLabel: (packed, total, pct) =>
        `${packed} sur ${total} préparés · ${pct} % prêt`,
      packedUnit: 'prêts',
      allCategoryLabel: 'Tout Voir',
      categories: {
        'health-medical': 'Santé & Paludisme',
        'power-adapters': 'Prises & Optique',
        'documents-money': 'Visas, Billets & Sacs',
        'safari-clothing': 'Tenues Savane',
        'coast-gear': 'Côte & Récifs',
      },
      essentialTag: 'Essentiel',
      perGuestLabel: (count) => `Prévoir pour ${count} ${count === 1 ? 'pers.' : 'pers.'}`,
      customItemReason: 'Ajouté par le voyageur à sa check-list personnalisée.',
      customItemBadge: 'Ajout Perso',
      resetPackedBtn: 'Réinitialiser',
      addCustomHeading: 'Ajouter un Article Personnel',
      customInputPlaceholder: 'Ex : Batterie téléobjectif 200-400mm ou traitement personnel',
      customCategoryAria: 'Choisir la catégorie de l’article',
      addCustomBtn: 'Ajouter',
      removeCustomAria: 'Supprimer cet article personnel',
      printBtn: 'Imprimer la Liste',
      printPreviewBtn: 'Aperçu Imprimable',
      printPreviewTitle: 'Feuille de Bagages Imprimable',
      printPreviewSubtitle: 'Mise en page A4 épurée préparée par Cradle and Trails Tours.',
      printNowAction: 'Imprimer Maintenant',
      printPreviewClose: 'Fermer l’Aperçu',
      downloadPdfBtn: 'Télécharger Check-List PDF',
      downloadedBadge: 'PDF Téléchargé ✓',
      askBenBtn: 'Conseils Bagages avec Notre Bureau',
      bookSavedBtn: 'Passer à la Réservation',
      printDisclaimer:
        'Préparé par Cradle and Trails Tours · Mombasa, Kenya · +254 799 558 380 · cradleandtrailstours@gmail.com',
      items: {
        'pack-malaria-prophylaxis': {
          title: 'Prophylaxie Antipaludique (Malarone / Doxycycline)',
          reason:
            'Traitement préventif prescrit pour la côte kényane (Diani, Wasini) et les plaines (Mara, Amboseli, Serengeti). À débuter 1–2 jours avant l’arrivée selon ordonnance.',
          regionTagLabel: 'Zones Kenya & Tanzanie',
        },
        'pack-yellow-fever-card': {
          title: 'Carnet International de Vaccination Fièvre Jaune',
          reason:
            'Contrôlé strictement aux postes d’Isebania, Namanga et à l’aéroport du Kilimandjaro (JRO) entre Kenya et Tanzanie.',
          regionTagLabel: 'Tanzanie & Frontières',
        },
        'pack-insect-repellent': {
          title: 'Répulsif Moustiques 30–50 % DEET ou Picaridine',
          reason:
            'À appliquer à l’aube et au crépuscule autour des camps de tentes et sur la côte en complément des moustiquaires.',
          regionTagLabel: 'Camps & Soirées Côtières',
        },
        'pack-travel-med-kit': {
          title: 'Sels de Réhydratation, Mal des Transports & Trousse Perso',
          reason:
            'Utile sur les pistes 4x4, lors des traversées en boutre à Wasini, avec vos ordonnances en bagage cabine.',
          regionTagLabel: 'Pistes 4x4 & Boutres',
        },
        'pack-reef-sunscreen': {
          title: 'Crème Solaire SPF 50+ Respectueuse des Coraux',
          reason:
            'Le soleil équatorial est puissant sur les plateaux à 1 500 m et sur les récifs coralliens de Diani et Kisite.',
          regionTagLabel: 'Soleil Équatorial & Récifs',
        },
        'pack-type-g-adapter': {
          title: 'Adaptateur Secteur Type G (3 Broches UK) · 240V / 50Hz',
          reason:
            'Le Kenya et la Tanzanie utilisent tous deux le courant 240V / 50Hz avec prises rectangulaires à 3 broches (Type G).',
          regionTagLabel: 'Standard Kenya & Tanzanie',
        },
        'pack-power-bank': {
          title: 'Batterie Externe USB 10 000–20 000 mAh',
          reason:
            'Indispensable pendant les journées complètes en brousse et dans les camps solaires ; à garder en bagage cabine.',
          regionTagLabel: 'Camps Isolés en Brousse',
        },
        'pack-binoculars-camera': {
          title: 'Jumelles (8x42 / 10x42) & Housse Anti-Poussière',
          reason:
            'Pour observer léopards, éléphants face au Kilimandjaro et traversées du Mara tout en protégeant vos optiques.',
          regionTagLabel: 'Mara, Amboseli & Serengeti',
        },
        'pack-headlamp': {
          title: 'Lampe Frontale ou Torche de Poche',
          reason:
            'Pratique le soir pour regagner votre tente accompagné par les askaris du camp après la coupure du générateur.',
          regionTagLabel: 'Camps de Tentes Safari',
        },
        'pack-soft-duffel-15kg': {
          title: 'Sac de Voyage Souple 15 kg Max (Pas de Valise Rigide)',
          reason:
            'Les petits avions de brousse (Mara, Serengeti, Ukunda) limitent strictement le bagage soute à 15 kg dans un sac souple.',
          regionTagLabel: 'Limite Vols Brousse',
        },
        'pack-plastic-free-cubes': {
          title: 'Pochettes de Rangement en Tissu (Zéro Plastique Jetable)',
          reason:
            'Les sacs plastiques à usage unique sont strictement interdits par la loi au Kenya comme en Tanzanie.',
          regionTagLabel: 'Loi Kenya & Tanzanie',
        },
        'pack-visas-passports': {
          title: 'Passeport (6 mois+), Kenya eTA & Vouchers Imprimés',
          reason:
            'Gardez sur papier votre eTA Kenya (et e-Visa Tanzanie pour le Serengeti) ainsi que votre bon de séjour Cradle & Trails.',
          regionTagLabel: 'Immigration & Parcs',
        },
        'pack-crisp-usd-mpesa': {
          title: 'Billets USD Récents (2013+), M-Pesa & Carte Bancaire',
          reason:
            'Des billets USD intacts émis après 2013 sont exigés en Tanzanie et pour les pourboires ; M-Pesa fonctionne partout au Kenya.',
          regionTagLabel: 'Frais Frontaliers & Pourboires',
        },
        'pack-warm-fleece': {
          title: 'Polaire Chaude ou Doudoune Légère pour Départs à 6h00',
          reason:
            'Au lever du jour, les hauts plateaux (Mara 1 600 m, Serengeti 1 500 m) descendent à 12–15°C en 4x4 ouvert.',
          regionTagLabel: 'Aubes Fraîches en Savane',
        },
        'pack-neutral-safari-wear': {
          title: 'Tenues Kaki, Olive & Sable (Éviter Bleu Vif / Noir)',
          reason:
            'Les tons neutres se fondent dans le paysage et évitent d’attirer les mouches tsé-tsé à Tsavo ou Tarangire.',
          regionTagLabel: 'Brousse & Zones Bois',
        },
        'pack-rain-shell': {
          title: 'Veste Coupe-Pluie Respirante & Housse de Sac',
          reason:
            'Votre date de départ approche des pluies vertes est-africaines : une veste compacte garde vos trajets au sec.',
          regionTagLabel: 'Météo Saisonnière',
        },
        'pack-sunhat-sunglasses': {
          title: 'Chapeau à Cordon & Lunettes Polarisées',
          reason:
            'Empêche votre chapeau de s’envoler dans les 4x4 à toit ouvrant ou en boutre vers l’île de Wasini.',
          regionTagLabel: '4x4 Ouvert & Océan',
        },
        'pack-reef-water-shoes': {
          title: 'Chaussures d’Eau / Récif & Serviette Microfibre',
          reason:
            'Protège vos pieds sur les coraux à marée basse et lors de l’embarquement sur les boutres à Diani, Wasini et Watamu.',
          regionTagLabel: 'Diani, Wasini & Watamu',
        },
        'pack-swimwear-resort': {
          title: 'Maillot, Lycra Anti-UV & Tenues en Lin Légères',
          reason:
            'Vêtements respirants idéaux pour la chaleur tropicale (29–32°C) de l’océan Indien et les dîners côtiers.',
          regionTagLabel: 'Côte Océan Indien',
        },
        'pack-waterproof-pouch': {
          title: 'Pochette Étanche Téléphone / Sac Étanche 10 L',
          reason:
            'Protège téléphone et passeport des embruns lors des sorties dauphins et snorkeling à Kisite-Mpunguti.',
          regionTagLabel: 'Boutre & Snorkeling',
        },
      },
    },
    carbon: {
      eyebrow: 'Voyage Safari Responsable',
      heading: 'Empreinte Carbone & Compensation Écologique',
      subtitle:
        'Estimez l’empreinte de votre safari (4x4, vols intérieurs, lodges solaires), basculez vers le train SGR Madaraka Express et soutenez des projets locaux est-africains.',
      packageLabel: 'Choisir le Circuit',
      travelersLabel: 'Voyageurs',
      modeLabel: 'Mode de Transfert',
      modeStandard: 'Route / Vol Régional Standard',
      modeSgrEco: 'Train SGR Madaraka Express (Éco)',
      sgrUnavailableNote: 'Cet itinéraire transfrontalier utilise le 4x4 et l’avion brousse plutôt que le train SGR.',
      sgrSavingsBadge: (kg) => `Économise ${kg} kg CO₂e en train SGR`,
      perGuestLabel: 'Par Voyageur',
      groupTotalLabel: 'Total Groupe',
      netFootprintLabel: 'Solde Net Après Compensation',
      treesEquivalent: (count) => `Équivalent env. ${count} arbres de savane/an`,
      breakdownTitle: 'Détail des Émissions (kg CO₂e)',
      driveLabel: 'Safaris en 4x4',
      transitLabel: 'Vol / Train SGR',
      lodgingLabel: 'Lodges & Camps Solaires',
      offsetsHeading: 'Projets Locaux de Compensation',
      offsetsSubtitle: 'Contribution écologique optionnelle par voyageur :',
      offsetPerGuest: (kg) => `-${kg} kg CO₂e / pers.`,
      netAfterOffsetsLabel: 'Émissions Nettes Projetées',
      ecoBookBtn: 'Appliquer ce Plan Éco au Devis',
      offsets: {
        'mara-reforestation': {
          title: 'Reboisement des Rives du Mara & Forêt Mau',
          location: 'Bassin du Maasai Mara, Kenya',
          impactNote: 'Replanter des acacias et figuiers le long des couloirs fauniques.',
        },
        'wasini-mangrove-reef': {
          title: 'Restauration des Mangroves Carbone Bleu de Wasini',
          location: 'Côte Sud du Kenya',
          impactNote: 'Protège les récifs coralliens et les herbiers marins.',
        },
        'tsavo-solar-water': {
          title: 'Forages Solaires Communautaires & Patrouilles Tsavo',
          location: 'Écosystème de Tsavo, Kenya',
          impactNote: 'Remplace les pompes diesel par l’énergie solaire propre.',
        },
      },
    },
  },

  de: {
    nav: {
      seasonalDealsPrefix: 'Saison-Angebote:',
      christmas: 'Weihnachten',
      newYear: 'Neujahr',
      serengeti: 'Serengeti',
      currencyLabel: 'Währung',
      rateLabel: 'Kurs',
      languageLabel: 'Sprache',
      packages: 'Pakete',
      savedTrips: 'Merkliste',
      calendar: 'Kalender',
      maps: 'Karten',
      gallery: 'Galerie',
      blog: 'Blog',
      aiAgent: 'KI-Team',
      carbon: 'CO₂-Bilanz',
      reviews: 'Bewertungen',
      packing: 'Packliste',
      about: 'Über uns',
      bookAndPay: 'Jetzt buchen',
      openMenuAria: 'Navigationsmenü öffnen',
      closeMenuAria: 'Navigationsmenü schließen',
      converter: {
        toggleLabel: 'Rechner',
        toggleAria: 'Interaktiven Währungsrechner öffnen',
        title: 'Live-Währungsrechner',
        amountLabel: 'Betrag eingeben',
        sourceLabel: 'Ausgangswährung',
        applyCurrencyBtn: 'Als Seitenwährung wählen',
        activeLabel: 'Aktiv',
        rateNote: 'Live-Richtwerte bezogen auf USD-Basis',
      },
    },
    hero: {
      eyebrow: 'Kenia · Tansania · Ostafrikanische Küste',
      titleLine1: 'Das Beste aus Kenia & Tansania',
      titleLine2: 'Busch, Strand & Serengeti.',
      subtitle:
        'Von den Flussüberquerungen der Maasai Mara über die weißen Strände von Diani bis zu den endlosen Ebenen der Serengeti — maßgeschneiderte Safaris mit erfahrenen lokalen Guides.',
      ctaBook: 'Jetzt Buchen & Zahlen',
      ctaExplore: 'Pakete Entdecken',
      paymentsNote: 'M-Pesa · Karte · PayPal · Überweisung',
      finderAriaLabel: 'Safari- oder Küstenpaket finden',
      experienceTypeLabel: 'Erlebnisart',
      allExperiences: 'Alle Erlebnisse',
      bushSafari: 'Busch & Safari',
      coastBeach: 'Küste & Strand',
      comboSeasonal: 'Kombi & Saison',
      tripLengthLabel: 'Reisedauer',
      anyLength: 'Jede Dauer (3–8 Tage)',
      shortEscape: 'Kurztrip (Bis 4 Tage)',
      midLength: 'Mittellang (Bis 6 Tage)',
      fullCircuit: 'Große Rundreise (Bis 8 Tage)',
      searchLabel: 'Reiseziel oder Paket suchen',
      searchPlaceholder: 'Serengeti, Maasai Mara, Diani, Weihnachten...',
      findSafaris: 'Safaris finden',
      trustCredentials: [
        '4,9/5 Bewertung · 500+ Zufriedene Gäste',
        'Erfahrene Lokale Guides',
        '30 % Anzahlung per M-Pesa · Karte · PayPal',
        'Lizenziert & Versichert · Mombasa, Kenia',
      ],
    },
    packages: {
      eyebrow: '30 % Anzahlung zur Terminsicherung',
      heading: 'Unsere Safari- & Küstenpakete',
      showingCount: (visible, total, saved) =>
        `${visible} von ${total} Reisen angezeigt${saved > 0 ? ` · ${saved} gemerkt` : ''}`,
      tabs: {
        all: 'Alle Pakete',
        bush: 'Busch & Safari',
        coast: 'Küste & Strand',
        combo: 'Kombi & Saison',
      },
      sortAriaLabel: 'Pakete sortieren',
      sortRecommended: 'Sortierung: Empfohlen',
      sortPriceAsc: 'Preis: Aufsteigend',
      sortDurationAsc: 'Dauer: Kürzeste',
      reset: 'Zurücksetzen',
      emptyTitle: 'Keine Pakete für diese Filter gefunden',
      emptyDescription:
        'Setzen Sie Ihre Filter zurück, um alle 7 Kenia- und Tansania-Pakete anzuzeigen, oder schreiben Sie Cradle and Trails Tours für eine individuelle Route.',
      resetAll: 'Alle Filter zurücksetzen',
      bestSeller: 'Bestseller',
      featured: 'Empfehlung',
      perGuest: '/ Gast',
      depositPrefix: '30 % Anzahlung:',
      bookAndPay: 'Buchen',
      save: 'Merken',
      saved: 'Gemerkt',
      items: {
        'serengeti-tanzania': {
          title: 'Serengeti, Tansania',
          categoryLabel: 'Busch & Safari',
          regionLabel: 'Nord-Tansania',
          durationLabel: '4–7 Tage',
          pricePrefix: 'Ab ',
          summary:
            'Herden der Großen Migration, dramatische Gnu-Flussüberquerungen, Großkatzen und stilvolle Camps. Inklusive Transport, Guide, Parkgebühren, Unterkunft und Mahlzeiten.',
          included: [
            '4x4 Land Cruiser Safari-Fahrzeug mit Aufstelldach',
            'Erfahrener ostafrikanischer Driver-Guide',
            'Alle Nationalpark- und Naturschutzgebühren',
            'Vollpension in Safari-Lodges oder Zeltcamps',
          ],
          itinerary: [
            {
              title: 'Abholung in Arusha & Fahrt in die Zentral-Serengeti',
              location: 'Seronera-Tal',
              details:
                'Morgendliche Abfahrt in die Serengeti mit nachmittäglicher Pirschfahrt entlang des Seronera-Flusses.',
            },
            {
              title: 'Korridore der Großen Migration',
              location: 'Zentrale & Westliche Ebenen',
              details:
                'Ganztägige Tierbeobachtung auf den Spuren von Gnus, Zebras und Leoparden samt Picknick unter Schirmakazien.',
            },
            {
              title: 'Pirschfahrt bei Sonnenaufgang & Rückkehr',
              location: 'Serengeti nach Arusha / Grenze',
              details:
                'Frühe Pirschfahrt zur aktivsten Zeit der Raubkatzen und anschließende komfortable Rückfahrt am Nachmittag.',
            },
          ],
        },
        'kenya-tanzania-combo': {
          title: 'Kenia & Tansania Kombi',
          categoryLabel: 'Kombi & Saison',
          regionLabel: 'Maasai Mara + Serengeti',
          durationLabel: '8 Tage',
          pricePrefix: 'Ab ',
          summary:
            'Erleben Sie die Große Migration länderübergreifend auf einer nahtlosen Expedition von der Maasai Mara in die Serengeti.',
          included: [
            'Reibungsloser Grenzübergang bei Isebania',
            '4x4 Pirschfahrten in Maasai Mara und Serengeti',
            'Alle Parkeintritts- und Schutzgebühren',
            '7 Nächte Vollpension in Lodges und Zeltcamps',
          ],
          itinerary: [
            {
              title: 'Von Nairobi ins Maasai Mara Reservat',
              location: 'Maasai Mara, Kenia',
              details:
                'Fahrt durch das Rift Valley in die Maasai Mara mit erster Big-Five-Pirschfahrt am Abend.',
            },
            {
              title: 'Mara-Flussüberquerungen & Savanne',
              location: 'Mara-Dreieck',
              details:
                'Ganzer Tag am Mara-Fluss mit Flusspferden, Krokodilen und saisonalen Migrationszügen.',
            },
            {
              title: 'Grenzübertritt in die Serengeti',
              location: 'Isebania in die Nord-Serengeti',
              details:
                'Begleitete Grenzformalitäten, Fahrzeugwechsel und nachmittägliche Pirschfahrt in Tansania.',
            },
          ],
        },
        'coastal-explorer': {
          title: 'Küsten-Entdecker',
          categoryLabel: 'Küste & Strand',
          regionLabel: 'Diani, Wasini, Watamu & Malindi',
          durationLabel: '4 Tage',
          pricePrefix: '',
          summary:
            'Weißer Korallensand in Diani, Delfin-Dau-Safaris bei Wasini Island und Schnorcheln in den Meeresparks von Watamu und Malindi.',
          included: [
            'Strandresort mit täglichem Frühstück und Abendessen',
            'Ganztägiger Ausflug mit traditioneller Dau nach Wasini',
            'Schnorchelausrüstung und Transfers entlang der Küste',
            'Abholung am Mombasa SGR-Bahnhof oder Moi Airport',
          ],
          itinerary: [
            {
              title: 'Ankunft am Diani Beach',
              location: 'Südküste',
              details:
                'Transfer zu Ihrem Strandresort in Diani mit entspanntem Baden in der geschützten Lagune.',
            },
            {
              title: 'Wasini Island Delfin- & Dau-Safari',
              location: 'Kisite-Mpunguti-Meerespark',
              details:
                'Segeln Sie mit einer hölzernen Dau zu Delfinen, schnorcheln Sie am Riff und genießen Sie Swahili-Küche.',
            },
            {
              title: 'Ausflug nach Watamu & Malindi',
              location: 'Nordküste',
              details:
                'Besuch der Mangrovenstege am Mida Creek, des Watamu-Meeresreservats und historischer Küstenorte.',
            },
          ],
        },
        'bush-safari': {
          title: 'Busch-Safari',
          categoryLabel: 'Busch & Safari',
          regionLabel: 'Maasai Mara, Amboseli & Tsavo',
          durationLabel: '3–5 Tage',
          pricePrefix: '',
          summary:
            'Klassische Kenia-Rundreise mit Big-Five-Safaris in der Maasai Mara, Amboseli-Elefanten vor dem Kilimandscharo und den roten Elefanten im Tsavo.',
          included: [
            'Safari-Van mit Aufstelldach oder 4x4 mit lokalem Guide',
            'Parkgebühren für ausgewählte kenianische Nationalparks',
            'Vollpension in Safari-Lodges oder Camps',
            'Trinkwasser in Flaschen während aller Pirschfahrten',
          ],
          itinerary: [
            {
              title: 'Amboseli-Ebenen & Kilimandscharo-Kulisse',
              location: 'Amboseli-Nationalpark',
              details:
                'Ankunft zur Mittagszeit und nachmittägliche Elefantenbeobachtung vor dem schneebedeckten Kilimandscharo.',
            },
            {
              title: 'Rote Elefanten in Tsavo Ost & West',
              location: 'Tsavo-Schutzgebiet',
              details:
                'Beobachtung roter Elefanten am Aruba-Damm und Besuch der glasklaren Mzima Springs.',
            },
            {
              title: 'Maasai Mara Finale oder Rückreise',
              location: 'Rift Valley / Nairobi / Mombasa',
              details:
                'Sonnenaufgangs-Pirschfahrt und anschließende Rückfahrt nach Nairobi oder mit dem SGR-Zug nach Mombasa.',
            },
          ],
        },
        'bush-beach-combo': {
          title: 'Busch & Strand Kombi',
          categoryLabel: 'Kombi & Saison',
          regionLabel: 'Maasai Mara + Diani Beach',
          durationLabel: '6 Tage',
          pricePrefix: '',
          summary:
            'Unser beliebtestes Signature-Paket: Big-Five-Pirschfahrten in der Maasai Mara kombiniert mit Erholung am Indischen Ozean am Diani Beach.',
          included: [
            '3 Nächte Safari-Camp in der Maasai Mara (Vollpension)',
            '3 Nächte Küstenresort am Diani Beach (Halbpension)',
            'Alle Pirschfahrten & Parkgebühren in der Maasai Mara',
            'Koordinierter Flug- oder SGR-Transfer vom Busch an die Küste',
          ],
          itinerary: [
            {
              title: 'Von Nairobi in die Maasai Mara',
              location: 'Maasai Mara',
              details:
                'Ankunft zum Mittagessen im Camp, gefolgt von Ihrer ersten Big-Five-Pirschfahrt.',
            },
            {
              title: 'Ganztägige Erkundung der Maasai Mara',
              location: 'Maasai Mara',
              details:
                'Beobachtung von Löwen, Geparden, Elefanten und Nashörnern in der offenen Savanne.',
            },
            {
              title: 'Busch-zu-Strand-Transfer nach Diani',
              location: 'Diani Beach, Ukunda',
              details:
                'Morgendliche Pirschfahrt und anschließender direkter Transfer an die Palmenstrände von Diani.',
            },
          ],
        },
        'christmas-package': {
          title: 'Weihnachts-Paket',
          categoryLabel: 'Kombi & Saison',
          regionLabel: 'Kenia Busch & Küste Feiertage',
          durationLabel: '8 Tage',
          pricePrefix: '',
          dateWindowLabel: '20. – 27. Dez. 2026',
          summary:
            'Festliches Familien-Special vom 20.–27. Dez. 2026 mit geführten Pirschfahrten, Heiligabend-Dinner am Meer und familienfreundlichen Lodges.',
          included: [
            'Familienfreundliche Safari-Lodges und Strandresorts',
            'Festliches Heiligabend-Dinner an der Küste inklusive',
            'Eigenes Familien-Safarifahrzeug mit entspanntem Tempo',
            'Parkgebühren, SGR-Zug oder Straßentransfers und Guide',
          ],
          itinerary: [
            {
              title: '20.–22. Dez: Wildtiere in Tsavo & Amboseli',
              location: 'Amboseli & Tsavo',
              details:
                'Starten Sie in die Festwoche mit Elefanten und Giraffen unterhalb des Kilimandscharos.',
            },
            {
              title: '23.–25. Dez: Festtage in Mombasa & Diani',
              location: 'Diani Beach',
              details:
                'Schwimmen im Indischen Ozean, Glasbodenboot am Riff und feierliches Weihnachtsessen.',
            },
            {
              title: '26.–27. Dez: Entspannung & Abreise',
              location: 'Mombasa',
              details:
                'Ruhige Morgenstunden am Strand vor dem Transfer zum SGR-Bahnhof oder Flughafen.',
            },
          ],
        },
        'new-year-package': {
          title: 'Silvester- & Neujahrs-Paket',
          categoryLabel: 'Kombi & Saison',
          regionLabel: 'Küste & Tierwelt Kenias',
          durationLabel: '7 Tage',
          pricePrefix: '',
          dateWindowLabel: '28. Dez. 2026 – 3. Jan. 2027',
          summary:
            'Begrüßen Sie 2027 vom 28. Dez. 2026 – 3. Jan. 2027 in historischen Küstenorten, bei Dau-Fahrten im Sonnenuntergang und auf Safari.',
          included: [
            'Silvester-Strandgala & Dau-Segelfahrt bei Sonnenuntergang',
            'Geführte Pirschfahrten & Altstadt-Führung Mombasa',
            '6 Nächte in Boutique-Resorts an Küste und im Busch',
            'Alle Transfers mit persönlicher Cradle & Trails Betreuung',
          ],
          itinerary: [
            {
              title: '28.–30. Dez: Swahili-Küste & Dau-Segeln',
              location: 'Mombasa & Wasini',
              details:
                'Besuchen Sie Fort Jesus, die Gewürzmärkte der Altstadt und segeln Sie im Sonnenuntergang.',
            },
            {
              title: '31. Dez – 1. Jan: Silvesterfeier am Meer',
              location: 'Diani / Nordküste',
              details:
                'Stranddinner unter Palmen zu Silvester und ein erholsamer Neujahrstag am Ozean.',
            },
            {
              title: '2.–3. Jan: Tsavo-Ost-Safari & Rückreise',
              location: 'Tsavo-Ost-Nationalpark',
              details:
                'Zum Abschluss frühe Pirschfahrten im Tsavo-Ost-Nationalpark vor der Heimreise.',
            },
          ],
        },
      },
      addOns: {
        eyebrow: 'Menü für Optionale Zusatzaktivitäten · Pro Person',
        heading: 'Optionale Ausflüge & Erlebnis-Upgrades',
        subtitle:
          'Halten Sie Ihren Grundpreis attraktiv und ergänzen Sie Ihr Angebot um besondere Erlebnisse – von der Heißluftballonfahrt in der Mara bis zur Dhau-Kreuzfahrt auf Sansibar.',
        nonResidentNote: 'Preise pro Person (internationale Nicht-Residenten)',
        filterAria: 'Optionale Aktivitäten nach Land filtern',
        tabs: {
          all: 'Alle Extras (12)',
          kenya: 'Kenia (5)',
          'tanzania-zanzibar': 'Tansania & Sansibar (7)',
        },
        activityCol: 'Aktivität',
        locationCol: 'Ort',
        priceCol: 'Geschätzter Preis',
        notesCol: 'Hinweise & Leistungen',
        perGuestSuffix: '/ Gast',
        addBtn: 'Zum Angebot',
        addedBtn: 'Ausgewählt',
        selectedSummaryTitle: (count) =>
          `${count} ${count === 1 ? 'Zusatzaktivität' : 'Zusatzaktivitäten'} ausgewählt`,
        selectedRangeLabel: (rangeFormatted) =>
          `Geschätzte Extras (Gruppe): ${rangeFormatted}`,
        bookWithAddOnsBtn: 'In Buchungsformular übernehmen',
        clearAddOnsBtn: 'Leeren',
        items: {
          'kenya-balloon-mara': {
            activity: 'Sonnenaufgangs-Heißluftballon-Safari',
            location: 'Masai Mara',
            notes:
              'Inkl. ca. 1 Std. Flug, Camp-Transfers, Champagner-Buschfrühstück und $50 Reservats-Ballongebühr.',
          },
          'kenya-balloon-amboseli': {
            activity: 'Sonnenaufgangs-Heißluftballon-Safari',
            location: 'Amboseli',
            notes:
              'Flug über die Ebenen mit Kilimandscharo-Blick + Buschfrühstück (exkl. täglicher Parkeintritt).',
          },
          'kenya-maasai-village': {
            activity: 'Kultureller Besuch eines Massai-Dorfes',
            location: 'Masai Mara / Amboseli',
            notes:
              'Geführter Dorfrundgang, traditionelle Tänze und Gehöftbesuch (direkte Zahlung an Dorfälteste).',
          },
          'kenya-nature-walk': {
            activity: 'Geführte Natur- & Buschwanderung',
            location: 'Lake Naivasha / Schutzgebiete',
            notes:
              'Fußsafari mit bewaffnetem Ranger (oder Bootsfahrt auf dem Naivasha-See + Spaziergang auf Crescent Island).',
          },
          'kenya-night-drive': {
            activity: 'Nachtpirschfahrt',
            location: 'Mara-Schutzgebiete',
            notes:
              'Nur in privaten Schutzgebieten am Rande der Masai Mara erlaubt; mit Suchscheinwerfern.',
          },
          'tz-balloon-serengeti': {
            activity: 'Sonnenaufgangs-Heißluftballon-Safari',
            location: 'Serengeti',
            notes:
              'Inkl. 1 Std. Flug, Lodge-Transfer, Champagner-Frühstück, Parkgebühr und MwSt.',
          },
          'tz-balloon-tarangire': {
            activity: 'Sonnenaufgangs-Heißluftballon-Safari',
            location: 'Tarangire',
            notes:
              'Ruhigere Alternative über Baobab-Landschaften und Elefantenherden; inkl. staatlicher Gebühren.',
          },
          'tz-olduvai-gorge': {
            activity: 'Olduvai-Schlucht & Shifting Sands',
            location: 'Ngorongoro-Region',
            notes:
              'Museumsstopp entlang der Route zwischen Ngorongoro-Krater und Serengeti.',
          },
          'znz-spice-farm': {
            activity: 'Sansibar Gewürzfarm-Tour',
            location: 'Sansibar',
            notes:
              'Halbtägige Führung mit Obstverkostung & Transfers (Eintritt allein ca. $10–$15, inkl. Guide/Transport).',
          },
          'znz-prison-island': {
            activity: 'Prison Island (Changuu) & Schnorcheln',
            location: 'Sansibar (Stone Town)',
            notes:
              'Inkl. privatem Bootstransfer, Eintritt Riesenschildkröten-Reservat ($4) und Schnorchelausrüstung.',
          },
          'znz-stone-town': {
            activity: 'Geführter Stone-Town-Rundgang',
            location: 'Sansibar',
            notes:
              '2–3-stündige historische Tour zu Old Fort, House of Wonders und Darajani-Markt.',
          },
          'znz-safari-blue': {
            activity: 'Safari Blue (Ganztägige Dhau-Fahrt)',
            location: 'Menai Bay, Sansibar',
            notes:
              'Ganztägiges Segeln, Sandbank-Pause, Schnorcheln und Meeresfrüchte-BBQ-Mittagessen.',
          },
        },
      },
    },
    calendar: {
      eyebrow: 'Aktueller Abfahrtsplan',
      heading: 'Live-Verfügbarkeitskalender',
      description:
        'Wählen Sie unten ein grünes verfügbares Datum aus, um Ihren Wunschtermin direkt in das Buchungsformular und die WhatsApp-Anfrage zu übernehmen.',
      available: 'Verfügbar',
      booked: 'Ausgebucht',
      selected: 'Ausgewählt',
      selectedDeparture: 'Gewählter Reisetermin',
      syncedNote: 'Mit Formular synchronisiert',
      chooseOpenDate: 'Freies Datum wählen',
      reserveDateBtn: 'Diesen Termin reservieren',
      monthLabels: {
        '2026-12': 'Dezember 2026',
        '2027-01': 'Januar 2027',
      },
      weekdays: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
      fullyBookedAria: 'ausgebucht',
      selectDateAria: 'Verfügbares Abreisedatum wählen',
    },
    destinations: {
      eyebrow: 'Routen in Kenia & Tansania',
      heading: 'Unsere Safari- & Küstendestinationen',
      tabs: {
        all: 'Alle Ziele (8)',
        bush: 'Busch & Tierwelt',
        coast: 'Küste & Meer',
      },
      fromLabel: 'Ab',
      inquirePrefix: 'Anfragen für',
      selectClimateAria: 'Klima anzeigen für',
      climateHint: 'Wählen Sie unten ein Reiseziel aus, um die aktuellen Klimabedingungen seiner Hauptregion anzuzeigen.',
      items: {
        'dest-serengeti': {
          name: 'Serengeti, Tansania',
          categoryLabel: 'Busch & Tierwelt',
          highlight: 'Große Migration · Big Five',
          description:
            'Endlose Ebenen mit jährlichen Gnu-Flussüberquerungen und großer Raubtierdichte.',
        },
        'dest-mara': {
          name: 'Maasai Mara',
          categoryLabel: 'Busch & Tierwelt',
          highlight: 'Große Migration · Big Five',
          description:
            'Kenias führendes Wildschutzgebiet, berühmt für Flussüberquerungen, Löwen und weite Savannen.',
        },
        'dest-amboseli': {
          name: 'Amboseli',
          categoryLabel: 'Busch & Tierwelt',
          highlight: 'Kilimandscharo-Blick',
          description:
            'Frei lebende Elefantenherden vor der schneebedeckten Kulisse des Kilimandscharos.',
        },
        'dest-tsavo': {
          name: 'Tsavo West & Ost',
          categoryLabel: 'Busch & Tierwelt',
          highlight: 'Rote Elefanten',
          description:
            'Vulkanische Lavafelder, Mzima Springs und Kenias berühmte rotstaubige Elefanten.',
        },
        'dest-diani': {
          name: 'Diani Beach',
          categoryLabel: 'Küste & Meer',
          highlight: 'Weißer Sand',
          description:
            'Palmenstrände und ruhiges türkisfarbenes Wasser an Kenias sonniger Südküste.',
        },
        'dest-wasini': {
          name: 'Wasini Island',
          categoryLabel: 'Küste & Meer',
          highlight: 'Delfin-Dau',
          description:
            'Traditionelle Holzdau-Fahrten in den Kisite-Meerespark zum Schnorcheln und Delfine beobachten.',
        },
        'dest-watamu': {
          name: 'Watamu / Malindi',
          categoryLabel: 'Küste & Meer',
          highlight: 'Meerespark',
          description:
            'Geschützte Korallengärten, Meeresschildkröten-Buchten und die Mangroven von Mida Creek.',
        },
        'dest-lamu': {
          name: 'Lamu + Mombasa',
          categoryLabel: 'Küste & Meer',
          highlight: 'Fort Jesus & Altstadt',
          description:
            'Jahrhundertealte Korallenstein-Architektur, geschnitzte Swahili-Türen und autofreie Gassen.',
        },
      },
      galleryEyebrow: 'Unterwegs in Ostafrika',
      galleryHeading: 'Von den Ebenen der Mara bis zur Swahili-Küste',
      followInstagram: 'Auf Instagram folgen',
      galleryItems: {
        'gal-mara': {
          title: 'Morgenpirsch in der Maasai Mara',
          location: 'Maasai Mara Reservat',
        },
        'gal-amboseli': {
          title: 'Elefanten vor dem Kilimandscharo',
          location: 'Amboseli-Nationalpark',
        },
        'gal-diani': {
          title: 'Dau-Segeln vor Diani & Wasini',
          location: 'Südküste, Kenia',
        },
        'gal-serengeti': {
          title: 'Zeltcamp in der Serengeti',
          location: 'Serengeti-Nationalpark, Tansania',
        },
        'gal-lamu': {
          title: 'Swahili-Altstadt & Fort Jesus',
          location: 'Küste von Lamu & Mombasa',
        },
        'gal-founder': {
          title: 'Gastfreundschaft von Mombasa bis zur Mara',
          location: 'Cradle and Trails Team',
        },
      },
      routeMap: {
        eyebrow: 'Interaktive Routenkarte · Google Maps Routes API',
        heading: 'Routenverläufe & Etappendetails Erkunden',
        subtitle:
          'Wählen Sie eine Rundreise und klicken Sie auf einen Streckenabschnitt auf der Karte oder eine Etappe daneben für Distanz, Fahrzeit und Grenzinfos.',
        circuitTabsAria: 'Ostafrika-Rundreise auswählen',
        clickLegHint: 'Klicken Sie auf eine Routenlinie oder Etappe für Details.',
        fitFullRouteBtn: 'Gesamte Route',
        totalDistanceLabel: 'Gesamtstrecke',
        totalDurationLabel: 'Gesch. Reisezeit',
        stopsCountLabel: (count) => `${count} Stopps`,
        liveRoutesBadge: 'Google Routes API',
        computeLiveRouteBtn: 'Live-Straßenroute',
        computingRouteLabel: 'Route wird berechnet...',
        guideEstimateBadge: 'Guide- / Flugschätzung',
        selectedLegEyebrow: (legNumber, totalLegs) => `Etappe ${legNumber} von ${totalLegs}`,
        distanceLabel: 'Distanz',
        durationLabel: 'Reisezeit',
        transferModeLabel: 'Transferart',
        routeSourceLabel: 'Datenquelle',
        terrainHeading: 'Straßen- & Geländehinweise',
        highlightHeading: 'Entlang dieser Etappe',
        borderHandoverHeading: 'Grenzübergabeverfahren',
        bookLegBtn: 'Ab Dieser Etappe Planen',
        openDirectionsBtn: 'Google Maps Route',
        legPrefix: (num) => `Etappe ${num}`,
        tilesFallbackNotice:
          'Live-Kartenkacheln derzeit nicht verfügbar — interaktive Koordinatenkarte aktiv.',
        vectorMapTitle: 'Interaktive Ostafrika-Routenkarte',
        modes: {
          drive: '4x4 Überlandfahrt',
          'border-drive': 'Grenzüberschreitender 4x4-Transfer',
          flight: 'Regionaler Buschflug',
          'marine-transfer': 'Küstenstraße & Dhau',
        },
        circuits: {
          'kenya-bush-coast': {
            title: 'Kenia Busch & Küste Rundreise',
            subtitle: 'Nairobi → Maasai Mara → Amboseli → Tsavo → Diani → Wasini',
          },
          'kenya-tanzania-migration': {
            title: 'Kenia + Tansania Migrationsroute',
            subtitle: 'Nairobi → Maasai Mara → Isebania → Serengeti → Ngorongoro → Sansibar',
          },
          'swahili-coast-parks': {
            title: 'Swahili-Küste & Kilimandscharo',
            subtitle: 'Lamu + Mombasa → Watamu → Tsavo → Amboseli → Diani',
          },
        },
        legs: {
          'kbc-leg-1': {
            terrainNote:
              'Asphaltstraße über die Steilwand des Großen Grabenbruchs nach Narok, danach Schotterpiste zur Masai Mara.',
            highlightSummary:
              'Aussichtspunkt am Rift Valley und erste Pirschfahrt am Nachmittag.',
          },
          'kbc-leg-2': {
            terrainNote:
              'Malerische Verbindung über Emali bis zum Kimana Gate des Amboseli-Nationalparks.',
            highlightSummary:
              'Ankunft vor dem schneebedeckten Kilimandscharo und großen Elefantenherden.',
          },
          'kbc-leg-3': {
            terrainNote:
              'Vulkanischer Korridor vorbei am Shetani-Lavafeld nach Chyulu und Tsavo West.',
            highlightSummary:
              'Unterwasser-Beobachtungsstation Mzima Springs und rote Elefanten.',
          },
          'kbc-leg-4': {
            terrainNote:
              'Hauptkorridor Mombasa–Nairobi über die Dongo-Kundu-Umgehung nach Diani Beach.',
            highlightSummary:
              'Nahtloser Übergang von der Savanne an den Korallenstrand des Indischen Ozeans.',
          },
          'kbc-leg-5': {
            terrainNote:
              'Küstenstraße bis Shimoni Pier, gefolgt von einer Dhau-Überfahrt nach Wasini.',
            highlightSummary:
              'Schnorcheln im Kisite-Mpunguti-Meerespark, Delfine und Swahili-Mittagessen.',
          },
          'ktm-leg-1': {
            terrainNote:
              'Abstieg ins Rift Valley über Mai Mahiu und Narok bis zur Masai Mara.',
            highlightSummary:
              'Abendliche Pirschfahrt entlang der Flusskorridore im Mara Triangle.',
          },
          'ktm-leg-2': {
            terrainNote:
              'Westliche Mara-Route über Lolgorien und Migori zum Grenzposten Isebania.',
            highlightSummary:
              'Begleitete Zollabfertigung, Gelbfieber-Kontrolle und nahtloser 4x4-Wechsel.',
            borderNote:
              'Ein tansanischer Partner-4x4-Land-Cruiser samt Guide erwartet Sie direkt an der Grenze.',
          },
          'ktm-leg-3': {
            terrainNote:
              'Nordtansania-Asphaltstraße ab Sirari hinein auf die Pisten der Serengeti.',
            highlightSummary:
              'Direkter Einstieg in die Korridore der Großen Tierwanderung.',
            borderNote:
              'Halten Sie Ihr Tansania-e-Visum und den Gelbfiebernachweis in Sirari bereit.',
          },
          'ktm-leg-4': {
            terrainNote:
              'Südliche Serengeti-Ebenen hinauf zum Kraterrand des Ngorongoro.',
            highlightSummary:
              'Optionaler Stopp in der Olduvai-Schlucht vor dem Blick in den Krater.',
          },
          'ktm-leg-5': {
            terrainNote:
              'Sanfter Abstieg vorbei am Lake Manyara und den Kaffeefarmen bei Karatu nach Arusha.',
            highlightSummary:
              'Kunsthandwerksmärkte in Mto wa Mbu vor Ihrem Weiterflug nach Sansibar.',
          },
          'ktm-leg-6': {
            terrainNote:
              'Inlandsflug (ca. 1 Std. 15 Min.) ab Arusha / Kilimandscharo zum Flughafen Sansibar.',
            highlightSummary:
              'Luftblick auf das Kilimandscharo-Massiv und türkisfarbene Korallenriffe.',
          },
          'scp-leg-1': {
            terrainNote:
              'Nordküstenstraße über die Brücken von Mtwapa und Kilifi nach Watamu & Malindi.',
            highlightSummary:
              'Mangroven von Mida Creek, weiße Sandbänke und Meeresschildkröten-Schutzgebiet.',
          },
          'scp-leg-2': {
            terrainNote:
              'Schotterpiste ab Sala Gate entlang des Galana-Flusses in den Tsavo-Park.',
            highlightSummary:
              'Lugard Falls, Baobab-Landschaften und große Elefantenherden.',
          },
          'scp-leg-3': {
            terrainNote:
              'Parkverbindung über die Chyulu Hills ins Amboseli-Becken.',
            highlightSummary:
              'Freier Panoramablick auf den Mount Kilimanjaro am Observation Hill.',
          },
          'scp-leg-4': {
            terrainNote:
              'Emali–Mombasa-Highway und Dongo-Kundu-Umgehung bis Diani Beach.',
            highlightSummary:
              'Entspannter Tagesausklang am warmen Indischen Ozean.',
          },
        },
      },
    },
    maps: {
      eyebrow: 'Reiserouten · Ostafrika-Karte',
      heading: 'Entdecken Sie Unsere Safari- & Küstenrouten',
      subtitle:
        'Wechseln Sie zwischen Serengeti, Maasai Mara, Amboseli und Diani Beach, um Transferzeiten zu prüfen oder Wegbeschreibungen in Google Maps zu öffnen.',
      planRouteHere: 'Route hier planen',
      openGoogleMaps: 'In Google Maps öffnen',
      inquireAbout: 'Anfragen zu',
      tilesFallback:
        'Interaktive Kartenkacheln konnten gerade nicht geladen werden. Nutzen Sie die Routenauswahl und direkten Google-Maps-Links neben der Karte.',
      viewOnGoogleMaps: 'Auf Google Maps ansehen',
      items: {
        'map-serengeti': {
          name: 'Serengeti-Nationalpark',
          country: 'Nord-Tansania',
          tagline: 'Migrationskorridore & Großkatzen',
          travelTimeNote: 'Direkte Safari-Anbindung ab Arusha und Grenze Isebania',
        },
        'map-mara': {
          name: 'Maasai Mara Reservat',
          country: 'Rift Valley, Kenia',
          tagline: 'Flussüberquerungen & Big-Five-Ebenen',
          travelTimeNote: '5,5 Std. per Fahrzeug oder 45 Min. Flug ab Nairobi Wilson',
        },
        'map-amboseli': {
          name: 'Amboseli-Nationalpark',
          country: 'Süd-Kenia',
          tagline: 'Elefantenherden & Mount Kilimandscharo',
          travelTimeNote: '4 Std. ab Nairobi · Ideal kombinierbar mit Tsavo & Mombasa',
        },
        'map-diani': {
          name: 'Diani Beach',
          country: 'Südküste, Kenia',
          tagline: 'Weißer Korallensand & Wasini-Dau-Touren',
          travelTimeNote: 'Tägliche Transfers ab Ukunda Airstrip & Mombasa SGR-Bahnhof',
        },
      },
      flightTracker: {
        eyebrow: 'Flughafen-Abholungs-Check',
        heading: 'Flugankunft & Abhol-Tracker',
        subtitle:
          'Geben Sie Ihre Flugnummer ein (z. B. KQ101, KQ604, KL571, PW715), um den Treffpunkt von Cradle and Trails Tours direkt auf der Karte zu markieren.',
        flightNumberLabel: 'Flugnummer',
        flightNumberPlaceholder: 'z. B. KQ101',
        airportOverrideLabel: 'Zielflughafen',
        autoDetectOption: 'Automatisch aus Flugcode',
        trackBtn: 'Treffpunkt anzeigen',
        sampleFlightsLabel: 'Schnellwahl:',
        invalidFlightMsg: 'Bitte eine gültige Flugnummer wie KQ101 oder KL571 eingeben.',
        airlineLabel: 'Fluggesellschaft',
        routeLabel: 'Ankunftsroute',
        etaLabel: 'Typische Ankunft (EAT)',
        meetingPointLabel: 'Treffpunkt vor Ort',
        pickupBufferLabel: 'Inklusive Wartezeit',
        distanceToSelectedLabel: 'Entfernung zum gewählten Park',
        applyPickupBtn: 'Flughafen-Abholung übernehmen',
        appliedPickupBadge: 'Im Buchungsformular ergänzt ✓',
        airportPinBadge: 'Flughafen-Treffpunkt',
      },
    },
    about: {
      founderRole: 'Safari-Zentrale & Betrieb · Mombasa, Kenia',
      eyebrow: 'Über Uns — Die Wiege des Abenteuers',
      quote:
        '„Kenia ist nicht nur ein Reiseziel. Es ist die Wiege des Abenteuers. Wir haben Cradle and Trails Tours in Mombasa aufgebaut, um der Welt das Ostafrika zu zeigen, das wir lieben — wild, herzlich und perfekt geführt.“',
      storyTitle: 'Unsere Geschichte',
      storyText:
        '2020 in Mombasa gegründet — wir begleiten Reisende von der Maasai Mara bis an die kenianische Küste.',
      missionTitle: 'Unsere Mission',
      missionText:
        'Ostafrikas Naturwunder mit geprüften lokalen Guides, fairen transparenten Preisen und idealem Reisetempo zeigen.',
      visionTitle: 'Unsere Vision',
      visionText:
        'Ostafrikas vertrauenswürdigster Reiseveranstalter zu sein — lizenziert, versichert und empfohlen von 500+ Gästen.',
      smartSupportEyebrow: 'Smarter 24/7-Support & Lokale Safari-Experten',
      smartSupportText:
        'Angetrieben von smarter Reisetechnologie und engagierten lokalen Experten bieten wir Sofortangebote, 24/7-Reisebetreuung und nahtlose Routenplanung von der ersten Anfrage bis zum letzten Transfer.',
      smartSupportHumanNote:
        'Jede Pirschfahrt, jeder Grenzübergang und jeder Küstentransfer wird vor Ort persönlich vom Team von Cradle and Trails Tours und unseren lizenzierten kenianischen Guides geleitet.',
      smartSupportCta: '24/7 KI-Team Starten',
      reviewsEyebrow: 'Verifizierte Gästebewertungen · 4,9 / 5',
      reviewsHeading: 'Vertraut von Über 500 Reisenden',
      reviewsCredentials:
        'Top-Guides · Bestpreis · Sicher & Komfortabel · Lizenziert & Versichert',
      leaveGoogleReview: 'Google-Bewertung abgeben',
      testimonials: [
        {
          quote:
            'Die Maasai Mara war traumhaft. Das Team von Cradle and Trails Tours hat sich von der Abholung bis zur letzten Pirschfahrt um alles gekümmert!',
          trip: 'Kenia & Tansania Kombi',
        },
        {
          quote:
            'Diani war eine perfekte Hochzeitsreise. Großartige Guides, faire Preise und mühelose Transfers vom Busch zum Strand.',
          trip: 'Busch & Strand Kombi',
        },
        {
          quote:
            'Unsere Familienreise zu Weihnachten war wunderbar — kinderfreundliche Lodges, herzliche Gastgeber und pünktliche Fahrer.',
          trip: 'Weihnachts-Paket',
        },
        {
          quote:
            'Die Migration in der Serengeti war lebensverändernd. Die Flussüberquerungen mit einem erfahrenen lokalen Tracker waren unvergesslich.',
          trip: 'Serengeti, Tansania',
        },
      ],
      faqEyebrow: 'Häufig Gestellte Fragen',
      faqHeading: 'Alles Wichtige vor Ihrer Abreise.',
      faqSubtitle:
        'Klare Antworten zu unserer 30-%-Anzahlung, Parkleistungen, Stornierungen und Visa für Ostafrika.',
      faqs: [
        {
          question: 'Wie buche und sichere ich meine Safari-Termine?',
          answer:
            'Wählen Sie ein Paket und leisten Sie eine Anzahlung von 30 % per M-Pesa, Kreditkarte oder PayPal, um Ihr Reisedatum und Ihre Zimmer fest zu reservieren. Der Restbetrag ist 7 Tage vor Reiseantritt fällig.',
        },
        {
          question: 'Was ist in den Paketpreisen enthalten?',
          answer:
            'Die Preise umfassen Safari-Transport, erfahrenen Driver-Guide, Nationalpark-Eintrittsgebühren, Unterkunft und Verpflegung gemäß Beschreibung. Internationale Flüge und Visa sind nicht enthalten, sofern nicht anders angegeben.',
        },
        {
          question: 'Wie lauten Ihre Stornierungs- und Umbuchungsbedingungen?',
          answer:
            'Ab 30 Tagen vor Abreise: volle Rückerstattung abzüglich 10 % Bearbeitungsgebühr. 14–29 Tage vorher: 50 % Erstattung. Weniger als 14 Tage: nicht erstattungsfähig, eine einmalige Terminänderung ist jedoch kostenlos möglich.',
        },
        {
          question: 'Sind Ihre Safaris für Alleinreisende und Familien sicher?',
          answer:
            'Ja. Alle Touren erfolgen mit lizenzierten lokalen Guides, versicherten Fahrzeugen, geprüften Partner-Lodges und 24/7-WhatsApp-Betreuung durch Cradle and Trails Tours.',
        },
        {
          question: 'Benötige ich ein Visum für Kenia oder Tansania?',
          answer:
            'Die meisten Nationalitäten benötigen eine elektronische Reisegenehmigung (eTA) für Kenia sowie ein e-Visum oder Visum bei Ankunft für Tansania. Wir unterstützen Sie Schritt für Schritt bei der Buchung.',
        },
      ],
    },
    leadership: {
      eyebrow: 'Die Menschen hinter Ihrer Reise',
      heading: 'Unser Führungsteam',
      subtitle:
        'Geführt von engagierten kenianischen Reise- und Betriebsspezialisten in Mombasa sorgt Cradle and Trails Tours Ltd dafür, dass jede Safari, Trekkingtour und Küstenauszeit sicher, reibungslos und unvergesslich wird.',
      directors: {
        'ben-otieno': {
          role: 'Geschäftsführer / CEO',
          bio: 'Leitet die Gesamtvision, strategische Partnerschaften und maßgeschneiderte Ostafrika-Safari-Erlebnisse.',
        },
        'jane-atieno': {
          role: 'Direktorin – Betrieb & Marketing',
          bio: 'Koordiniert die tägliche Tourlogistik, Gästezufriedenheit und internationale Markenpräsenz.',
        },
        'millicent-atieno': {
          role: 'Direktorin – Finanzen & Verwaltung',
          bio: 'Steuert die Finanzplanung, transparente Kundenabrechnung und gesetzliche Konformität.',
        },
        'mercy-anyango': {
          role: 'Direktorin – Projekte & Vertrieb',
          bio: 'Entwickelt individuelle Reiserouten, Gruppenbuchungen sowie exklusive Küsten- und Buschpakete.',
        },
        'alice-obiero': {
          role: 'Direktorin – Technik',
          bio: 'Treibt digitale Buchungssysteme, smarten 24/7-Reisesupport und die Fahrzeugflottentechnik voran.',
        },
      },
    },
    booking: {
      eyebrow: 'Sicher Buchen & Bezahlen',
      heading: 'Reservieren Sie Ihre Safari-Termine oder schreiben Sie Cradle and Trails Tours direkt.',
      subtitle:
        'Senden Sie Ihre Reisedaten direkt per WhatsApp an unser Büro in Mombasa oder zahlen Sie 30 % Anzahlung über M-Pesa, Karte oder PayPal.',
      deskTitle: 'Direktes Büro Mombasa',
      hours: 'Mombasa, Kenia · Mo–So 7:00 – 22:00 Uhr EAT',
      shortlistTitle: (count) => `Merkliste (${count})`,
      clickToSelect: 'Zum Auswählen klicken',
      promoEyebrow: 'Saison-Angebot · Code CRADLE10',
      promoHeading: '10 % Rabatt auf Ihr Safari-Paket',
      promoConfirmedTitle: (email) =>
        `Karibu! 10 % RABATT (CRADLE10) aktiv für ${email}`,
      promoConfirmedText:
        'Der Rabatt wird nun automatisch in Ihrer Kalkulation und Kasse abgezogen.',
      promoPlaceholder: 'sie@beispiel.de',
      promoButton: '10 % Sichern',
      promoInvalidEmail:
        'Bitte geben Sie eine gültige E-Mail-Adresse für CRADLE10 ein.',
      termsHeading: 'AGB & Datenschutzhinweis',
      termsBody: (currency) =>
        `Bedingungen: Preise in ${currency} (Basis USD). Eine Anzahlung von 30 % bestätigt die Buchung; der Restbetrag ist 7 Tage vor Abreise fällig. Routen können wetter- oder parkbedingt angepasst werden.`,
      privacyBody:
        'Datenschutz: Name, Telefon und E-Mail werden ausschließlich zur Reiseorganisation verwendet und niemals an Dritte weitergegeben. Kontaktieren Sie Cradle and Trails Tours jederzeit zur Löschung.',
      dossierEyebrow: (ref) => `Buchungsdossier bereit · Ref ${ref}`,
      dossierGreeting: (name) => `Asante, ${name}.`,
      dossierSubtitle:
        'Ihre Reisedaten sind bereit. Senden Sie diese direkt per WhatsApp an Cradle and Trails Tours oder zahlen Sie jetzt Ihre 30-%-Anzahlung.',
      packageSelected: 'Gewähltes Paket',
      dateAndGroup: 'Reisedatum & Gruppe',
      travelerSingular: 'Reisender',
      travelerPlural: 'Reisende',
      estimatedTotal: 'Geschätzter Gesamtpreis',
      depositToSecure: '30 % Anzahlung',
      sendOnWhatsApp: 'Per WhatsApp senden',
      payDepositBtn: (amount) => `30 % Anzahlung leisten (${amount})`,
      copyMessage: 'Nachricht kopieren',
      copied: 'Kopiert',
      editOrNew: 'Buchung bearbeiten oder neue Anfrage senden',
      fullNameLabel: 'Vollständiger Name',
      fullNamePlaceholder: 'Daniel Weber',
      phoneLabel: 'Telefon / WhatsApp',
      emailLabel: 'E-Mail-Adresse',
      selectPackageLabel: 'Paket auswählen',
      travelDateLabel: 'Gewünschtes Reisedatum',
      travelersLabel: 'Reisende',
      roomingLabel: 'Zimmerwahl',
      sharedTwin: 'Doppel-/Zweibettzimmer',
      privateRooming: 'Einzel-/Privatzimmer',
      messageLabel: 'Nachricht / Besondere Wünsche',
      messagePlaceholder:
        'Bevorzugte Lodges, Abholort (Nairobi oder Mombasa), Familien- oder Flitterwochenhinweise...',
      estimatedTotalLabel: 'Geschätzter Gesamtpreis:',
      promoAppliedTag: '(CRADLE10 -10 % angewendet)',
      depositLabel: '30 % Anzahlung zur Sicherung:',
      bookOnWhatsApp: 'Per WhatsApp buchen',
      payNowMethods: 'Jetzt zahlen — M-Pesa / Karte / PayPal',
      securityNote:
        'Sichere Zahlung · Antwort innerhalb von 24 Std. · Sofortiger Beleg',
      customSafariLabel: 'Individuelle Ostafrika-Safari',
      inquireInterestPrefix: 'Interesse an einem Besuch in',
      validation: {
        fullName: 'Bitte geben Sie Ihren vollständigen Namen ein (mind. 2 Zeichen).',
        phone: 'Bitte geben Sie eine gültige Telefon- oder WhatsApp-Nummer ein.',
        email: 'Bitte geben Sie eine gültige E-Mail-Adresse für Ihren Beleg ein.',
        packageId: 'Bitte wählen Sie ein Safari- oder Küstenpaket.',
        travelDate: 'Bitte wählen Sie Ihr gewünschtes Reisedatum.',
        travelers: 'Die Anzahl der Reisenden muss zwischen 1 und 20 liegen.',
      },
      stepper: {
        navAria: 'Fortschrittsschritte der Buchung',
        progressLabel: (activeStep, totalSteps, percent) =>
          `Schritt ${activeStep} von ${totalSteps} · ${percent} % ausgefüllt`,
        completedSummary: (percent) => `${percent} % bereit`,
        confirmPreferencesBtn: 'Auswahl bestätigen — Weiter zur Zahlung',
        steps: {
          details: {
            title: 'Angaben',
            subtitle: 'Name, Telefon & E-Mail',
            groupHeading: '01. Kontaktdaten',
          },
          preferences: {
            title: 'Präferenzen',
            subtitle: 'Paket, Datum & Zimmer',
            groupHeading: '02. Reisepräferenzen',
          },
          payment: {
            title: 'Zahlung',
            subtitle: 'WhatsApp, M-Pesa oder Karte',
            groupHeading: '03. Kalkulation & Zahlung',
          },
        },
        statusLabels: {
          completed: 'Erledigt',
          current: 'Aktiv',
          upcoming: 'Danach',
          attention: 'Prüfen',
        },
      },
    },
    modal: {
      closeAria: 'Paketdetails schließen',
      overviewTitle: 'Paketübersicht & Inklusivleistungen',
      itineraryTitle: 'Reiseverlauf im Überblick',
      dayPrefix: 'Tag 0',
      readyEyebrow: (ref) => `Zahlungsanfrage bereit · Ref ${ref}`,
      readyHeading: (amount, method) => `${amount} über ${method} abschließen`,
      mpesaTitle: 'M-Pesa Hinweise (Cradle and Trails Tours)',
      mpesaBody: (amount) =>
        `Schreiben Sie unserem Büro per WhatsApp über den Button unten, um die Live-M-Pesa-Zahlungsaufforderung über ${amount} zu erhalten, und teilen Sie anschließend Ihren Bestätigungscode.`,
      cardTitle: 'Visa / Mastercard / Banküberweisung',
      cardBody: (ref) =>
        `Senden Sie Ihre Referenz ${ref} an unser Büro in Mombasa, damit Cradle and Trails Tours Ihnen den verifizierten Flutterwave-/PesaPal-Kartenlink ausstellt.`,
      paypalTitle: 'Internationale PayPal-Zahlung',
      paypalBody: (amount) =>
        `Fordern Sie unseren verifizierten PayPal-Rechnungslink über ${amount} mit sofortiger WhatsApp- und E-Mail-Bestätigung an.`,
      confirmOnWhatsApp: 'Zahlung per WhatsApp bestätigen',
      editMethodBtn: 'Reisende oder Zahlungsart ändern',
      bookPayTitle: 'Sicher Buchen & Zahlen',
      bookPaySubtitle:
        'Sichern Sie Ihren Termin mit 30 % Anzahlung oder zahlen Sie vollständig.',
      travelers: 'Reisende',
      roomingPreference: 'Zimmerart',
      shared: 'Geteilt',
      private: 'Privat',
      paymentSchedule: 'Zahlungsplan',
      deposit30: '30 % Anzahlung',
      fullPayment: 'Vollzahlung',
      selectMethod: 'Zahlungsmethode wählen',
      mpesaOptionTitle: 'M-Pesa (Lipa na M-Pesa / STK Push)',
      mpesaOptionDesc: 'Sofortige kenianische Mobile-Money-Verifizierung via WhatsApp',
      cardOptionTitle: 'Karte / Überweisung (Visa, Mastercard)',
      cardOptionDesc: 'Sichere Flutterwave / PesaPal Rechnungszahlung',
      paypalOptionTitle: 'PayPal (Internationale Gäste)',
      paypalOptionDesc: 'Sicher aus dem Ausland bezahlen',
      yourNameLabel: 'Ihr Name *',
      phoneMpesaLabel: 'Telefon / M-Pesa',
      nameError:
        'Bitte geben Sie Ihren Namen ein, um Ihre Zahlungsreferenz zu erstellen.',
      amountDueNow: 'Jetzt fälliger Betrag',
      proceedToPay: (amount) => `Zur Zahlung — ${amount}`,
      prefillFormBtn: 'Stattdessen vollständiges Buchungsformular ausfüllen',
    },
    concierge: {
      title: 'Direkter WhatsApp-Concierge',
      subtitle: 'Cradle and Trails Tours · Büro Mombasa',
      closeAria: 'WhatsApp-Concierge schließen',
      viewingLabel: 'Ansicht:',
      savedBadge: (count) => `${count} gemerkt`,
      suggestedHeading: 'Vorgeschlagene Fragen zu dieser Ansicht',
      prefilledLabel: 'Vorausgefüllte Nachricht',
      resetToView: 'Auf aktuelle Ansicht zurücksetzen',
      sendOnWhatsApp: 'Auf WhatsApp senden',
      copy: 'Kopieren',
      copied: 'Kopiert',
      launcherLabel: 'WhatsApp Concierge',
      sectionNames: {
        home: 'Übersicht & Safari-Finder',
        packages: 'Safari- & Küstenpakete',
        'saved-trips': 'Gemerkte Reisen',
        calendar: 'Live-Verfügbarkeitskalender',
        destinations: 'Reiseziel-Übersicht',
        maps: 'Interaktive Safari-Karten',
        gallery: 'Reisefotogalerie',
        blog: 'Safari-Blog & Reisejournal',
        'ai-agent': 'Cradle & Trails KI-Team',
        carbon: 'CO₂-Bilanz & Öko-Ausgleich',
        about: 'Über Cradle and Trails Tours',
        leadership: 'Unser Führungsteam',
        reviews: 'Gästebewertungen & Sterne',
        requirements: 'Wichtige Reiseanforderungen',
        packing: 'Smarter Pack-Assistent',
        faq: 'FAQ & Buchungsrichtlinien',
        book: 'Buchungs- & Zahlungsschalter',
      },
    },
    requirements: {
      eyebrow: 'Vorbereitung vor Abreise',
      heading: 'Wichtige Reiseanforderungen',
      subtitle:
        'Prüfen Sie Einreisedokumente, Impfbestimmungen, Gepäcklimits für Inlandsflüge und Ihre Ausrüstung vor der Abreise nach Kenia oder Tansania.',
      scopeLabel: 'Nach Route filtern',
      scopes: {
        all: 'Ganz Ostafrika',
        kenya: 'Kenia Safari & Küste',
        'cross-border': 'Serengeti & Grenzübergang',
      },
      categories: {
        all: 'Alle Anforderungen',
        documents: 'Reisepass & Visa',
        health: 'Gesundheit & Versicherung',
        'park-luggage': 'Gepäck & Parkregeln',
        packing: 'Zahlungsmittel & Packliste',
      },
      progressLabel: (done, total, pct) => `${done} von ${total} geprüft · ${pct} % bereit`,
      resetChecklist: 'Checkliste zurücksetzen',
      mandatoryTag: 'Pflicht',
      recommendedTag: 'Wichtig',
      scopeBadges: {
        all: 'Kenia & Tansania',
        kenya: 'Einreise Kenia',
        'cross-border': 'Tansania / Grenze',
      },
      readyAriaPrefix: 'Als erledigt markieren:',
      askBenButton: (remainingCount) =>
        remainingCount > 0
          ? `Unser Team zu ${remainingCount} offenen Punkt${remainingCount === 1 ? '' : 'en'} fragen`
          : 'Alle Anforderungen mit unserem Büro bestätigen',
      proceedToBooking: 'Weiter zum Buchungsschalter',
      items: {
        'req-passport-eta': {
          title: '6 Monate gültiger Reisepass & Kenia-eTA',
          timingLabel: 'Mind. 72 Std. vor Abflug beantragen',
          summary:
            'Der Reisepass muss bei Ausreise noch mindestens 6 Monate gültig sein und 2+ freie Seiten haben. Internationale Gäste benötigen vor Abflug eine genehmigte Kenia-eTA (etakenya.go.ke).',
        },
        'req-tanzania-visa': {
          title: 'Tansania-e-Visum & Grenzgenehmigungen',
          timingLabel: '10+ Tage vor Serengeti beantragen',
          summary:
            'Erforderlich für Serengeti und Kenia + Tansania Kombi über visa.immigration.go.tz oder ausgewählte Grenzübergänge (Isebania / Namanga / JRO). Ausgedruckte Hotelbestätigung mitführen.',
        },
        'req-yellow-fever': {
          title: 'Gelbfieber-Impfzertifikat',
          timingLabel: '10+ Tage vor Grenzübertritt',
          summary:
            'Vorgeschrieben bei Einreise oder Transit (>12 Std.) aus einem Gelbfieber-Risikogebiet und wird am Landgrenzübergang zwischen Maasai Mara und Serengeti streng kontrolliert.',
        },
        'req-travel-insurance': {
          title: 'Reisekranken- & Evakuierungsversicherung',
          timingLabel: 'Mit 30 % Anzahlung abschließen',
          summary:
            'Gültige internationale Reiseversicherung inklusive medizinischer Notfallversorgung und Flugrettung aus entlegenen Nationalparks (z. B. AMREF Flying Doctors Schutz).',
        },
        'req-luggage-plastic': {
          title: '15-kg-Weichgepäck & Verbot von Einwegplastik',
          timingLabel: '15 kg Reisetasche · Plastikfrei',
          summary:
            'Kleine Buschflugzeuge (Wilson nach Mara, Serengeti oder Diani) erlauben nur weiche Reisetaschen (max. 15 kg). Einweg-Plastiktüten sind in Kenia und Tansania landesweit verboten.',
        },
        'req-park-drones': {
          title: 'Parkvorschriften & striktes Drohnenverbot',
          timingLabel: 'Park- & Luftfahrtregeln',
          summary:
            'Freizeitdrohnen sind in den Nationalparks Kenias und Tansanias ohne vorherige Genehmigung streng verboten. Bitte das Safari-Fahrzeug nur an ausgewiesenen Punkten mit Guide verlassen.',
        },
        'req-currency-cards': {
          title: 'Makellose USD-Noten, M-Pesa & Ersatzkarte',
          timingLabel: 'Saubere USD-Scheine (ab 2013)',
          summary:
            'Führen Sie unbeschädigte USD-Banknoten ab Druckjahr 2013 für Tansania-Visa und Trinkgelder mit. In Kenia werden M-Pesa, KES sowie Visa/Mastercard in den meisten Lodges akzeptiert.',
        },
        'req-safari-beach-gear': {
          title: 'Neutrale Safari-Kleidung, Riffschutz & Typ-G-Adapter',
          timingLabel: 'Busch-Lagen & Küstenausrüstung',
          summary:
            'Packen Sie Khaki-/Olivtöne samt warmer Fleecejacke für Frühpirschfahrten um 6:00 Uhr, Sonnenbrille, korallenfreundlichen LSF 50+, Badeschuhe für Wasini/Diani und einen britischen 3-Pin-Adapter (Typ G).',
        },
      },
    },
    multiCountry: {
      eyebrow: 'Grenzüberschreitende Ostafrika-Expeditionen',
      heading: 'Länderkombinationen: Safari, Küste & Berggorillas',
      subtitle:
        'Länderübergreifende Reisen in Ostafrika verbinden Kenias klassische Safaris und Küste mit Tansanias Nordcircuit und Sansibar oder dem Primaten-Trekking in Uganda und Ruanda.',
      filterAria: 'Länderkombinationen filtern',
      filters: {
        all: 'Alle Routen (4)',
        kenyaTanzania: 'Kenia + Tansania',
        primateExtension: 'Gorilla- & Primaten-Touren',
      },
      fromLabel: 'Ab',
      perGuestLabel: '/ Gast',
      routeLabel: 'Kernroute & Highlights',
      borderHandoverTag: 'Grenzübergabe',
      visaHealthTag: 'Visa & Gesundheit',
      tierCompareLabel: 'Reisestil vergleichen',
      inclusionsTitle: 'Leistungen inklusive',
      exclusionsTitle: 'Nicht enthalten',
      showBrochureBtn: (incCount, excCount) =>
        `Leistungen (${incCount}) & Ausschlüsse (${excCount}) ansehen`,
      hideBrochureBtn: 'Leistungen ausblenden',
      tiers: {
        'mid-range': {
          label: 'Mid-Range',
          summary: 'Zeltcamps & 3–4-Sterne-Lodges',
        },
        luxury: {
          label: 'Luxus',
          summary: 'Buschflüge & Boutique-Lodges',
        },
      },
      trustBrief: {
        borderTitle: 'Fahrzeugübergabe an der Grenze',
        borderBody:
          'Aufgrund regionaler Parkvorschriften erwartet Sie direkt an der Landesgrenze (z. B. Namanga oder Isebania) ein Partner-4x4 mit lokalem Guide für einen nahtlosen Fahrzeugwechsel.',
        visasHealthTitle: 'Visa & Gesundheit',
        visasHealthBody:
          'Das East African Tourist Visa gilt gemeinsam für Kenia, Uganda und Ruanda; Tansania erfordert ein separates eVisa. Ein Gelbfieber-Impfzertifikat ist für den Grenzübertritt vorgeschrieben.',
      },
      planRouteBtn: 'Am Buchungstisch planen',
      askBenBtn: 'Unser Team per WhatsApp fragen',
      items: {
        'classic-safari-beach': {
          theme: 'Klassische Safari & Strand',
          countries: 'Kenia + Tansania',
          duration: '10–14 Tage',
          logisticsNote:
            'Pirschfahrten zur Großen Migration samt direktem Weiterflug ab Arusha/Kilimandscharo nach Sansibar.',
          brochurePitch:
            'Folgen Sie der Großen Migration von Nairobi und der Masai Mara bis in die Serengeti und zum Ngorongoro-Krater, bevor Sie an die Korallenküste Sansibars weiterfliegen.',
          inclusions: [
            'Meet-and-Greet-Flughafentransfer in Nairobi sowie Abreisetransfer zum Kilimanjaro Airport (JRO) oder Shuttle nach Nairobi',
            'Sämtliche Park- und Schutzgebietsgebühren in Kenia & Tansania (Mara, Serengeti, Ngorongoro)',
            'Dedizierte 4x4-Safarifahrzeuge mit Partnerübergabe an der Grenze bei Isebania',
            'Vollpension auf Safari sowie Strandresort-Übernachtungen auf Sansibar',
            'Unbegrenzt Trinkwasser in Flaschen im Safarifahrzeug',
          ],
          exclusions: [
            'Internationale Flüge und einfache Einreisevisa für Kenia und Tansania',
            'Optionale kulturelle Besuche (Massai-Dorf) oder Heißluftballon-Safaris',
            'Reiseversicherung und verpflichtender Gelbfieber-Impfnachweis',
            'Trinkgelder, Wäscheservice, alkoholische Getränke und persönliche Ausgaben',
          ],
          borderHandover:
            '4x4-Partnerübergabe mit lokalem Tansania-Guide direkt am Grenzposten Isebania.',
          visaSummary:
            'Kenia eTA + separates Tansania-eVisa; Gelbfieber-Nachweis verpflichtend.',
          routeStops: [
            'Nairobi',
            'Masai Mara',
            'Serengeti',
            'Ngorongoro-Krater',
            'Sansibar',
          ],
        },
        'coastal-kilimanjaro-loop': {
          theme: 'Küsten- & Kilimandscharo-Runde',
          countries: 'Kenia + Tansania',
          duration: '7–10 Tage',
          logisticsNote:
            'Start ab Mombasa/Diani durch Tsavo West und Amboseli weiter über Arusha/Kilimandscharo nach Sansibar.',
          brochurePitch:
            'Verbinden Sie den Indischen Ozean bei Diani mit den roten Elefanten im Tsavo West, dem Kilimandscharo-Panorama im Amboseli und Nordtansania bis Sansibar.',
          inclusions: [
            'Meet-and-Greet-Transfer in Nairobi/Mombasa sowie Abreisetransfer nach Kilimanjaro (JRO) oder Shuttle nach Nairobi',
            'Private 4x4-Pirschfahrten in Tsavo West & Amboseli samt Fahrzeugwechsel bei Namanga/Taveta',
            'Alle Parkeintrittsgebühren sowie Küsten- und Safari-Lodges',
            'Unbegrenzt Trinkwasser in Flaschen im Safarifahrzeug',
          ],
          exclusions: [
            'Internationale Flüge und einfache Einreisevisa für Kenia und Tansania',
            'Optionale kulturelle Besuche (Massai-Dorf) oder Heißluftballon-Safaris',
            'Reiseversicherung und verpflichtender Gelbfieber-Impfnachweis',
            'Trinkgelder, Wäscheservice, alkoholische Getränke und persönliche Ausgaben',
          ],
          borderHandover:
            '4x4-Fahrzeugwechsel mit lokalem Guide an der Grenze Namanga / Taveta Richtung Arusha.',
          visaSummary:
            'Kenia eTA + separates Tansania-eVisa; Gelbfieber-Nachweis verpflichtend.',
          routeStops: [
            'Mombasa / Diani',
            'Tsavo West',
            'Amboseli',
            'Arusha / Kilimandscharo',
            'Sansibar',
          ],
        },
        'big-five-gorillas': {
          theme: 'Savanne & Berggorillas',
          countries: 'Kenia + Uganda (oder Ruanda)',
          duration: '9 Tage / 8 Nächte',
          logisticsNote:
            'Kombiniert Big-Five-Pirschfahrten in der Masai Mara mit Direktflügen nach Entebbe oder Kigali samt Gorilla-Permits.',
          brochurePitch:
            'Kombinieren Sie klassische Big-Five-Pirschfahrten mit einer der seltensten Tierbegegnungen der Welt: Drei unvergessliche Tage in Kenias Masai Mara mit Löwen, Leoparden und Geparden, gefolgt vom Flug in die nebelverhangenen Regenwälder Ugandas oder Ruandas für eine magische Stunde bei einer wildlebenden Berggorilla-Familie.',
          inclusions: [
            'Ein (1) Gorilla-Trekking-Permit pro Person (garantiert und vorab gebucht)',
            'Eintrittsgebühren für die Masai Mara und geführte Pirschfahrten im 4x4-Safarifahrzeug',
            'Regionaler Hinflug von Nairobi nach Entebbe (oder Kigali)',
            'Alle Bodentransfers in Uganda/Ruanda im privaten 4x4-Fahrzeug',
            '8 Übernachtungen in Nairobi, Masai Mara und Bwindi / Volcanoes National Park',
            'Vollverpflegung während der Safari und der Gorilla-Verlängerung',
            'Trinkwasser in Flaschen während der gesamten Reise',
          ],
          exclusions: [
            'Internationale Flüge nach Nairobi und ab Entebbe/Kigali',
            'East African Tourist Visa (deckt Kenia, Uganda und Ruanda ab)',
            'Trägergebühren beim Gorilla-Trekking (empfohlen) und optionale Golden-Monkey-Permits',
            'Reiseversicherung, Gelbfieber-Zertifikat, Trinkgelder und persönliche Getränke',
          ],
          borderHandover:
            'Direkte Begrüßung am Flughafen mit speziellem Uganda-/Ruanda-Primaten-4x4 und Guide.',
          visaSummary:
            'Ein East African Tourist Visa (KE/UG/RW); Gelbfieber-Nachweis verpflichtend.',
          routeStops: [
            'Nairobi',
            'Masai Mara',
            'Entebbe',
            'Bwindi Impenetrable Forest (oder Kigali → Volcanoes NP)',
          ],
        },
        'grand-east-africa-loop': {
          theme: 'Große Ostafrika-Rundreise',
          countries: 'Kenia + Tansania + Uganda/Ruanda',
          duration: '14–21 Tage',
          logisticsNote:
            'Unsere Flaggschiff-Expedition von der Großen Migration über den Ngorongoro-Krater bis zu den Berggorillas.',
          brochurePitch:
            'Unsere Flaggschiff-Drei-Länder-Expedition verbindet die Große Migration in Kenia und Tansania mit dem Berggorilla-Trekking in Uganda oder Ruanda.',
          inclusions: [
            'Garantiertes Gorilla-Permit sowie Parkgebühren für Mara, Serengeti und Ngorongoro',
            'Nairobi-Begrüßung, 4x4-Übergabe in Isebania, Regionalflug nach Kigali/Entebbe und Abreisetransfer',
            '13–20 Übernachtungen in handverlesenen Safari- und Regenwald-Lodges inklusive Vollpension',
            'Unbegrenzt Trinkwasser in Flaschen in allen 4x4-Safarifahrzeugen',
          ],
          exclusions: [
            'Internationale Flüge sowie East African Tourist Visa und separates Tansania-eVisa',
            'Optionale Ballon-Safari, Golden-Monkey-Permits oder kulturelle Dorfbesuche',
            'Empfohlene Trägergebühren, verpflichtendes Gelbfieber-Zertifikat und Reiseversicherung',
            'Trinkgelder, Wäscheservice, alkoholische Getränke und persönliche Ausgaben',
          ],
          borderHandover:
            'Partner-4x4-Übergabe bei Isebania sowie separates Primaten-4x4-Team ab Kigali/Entebbe.',
          visaSummary:
            'East African Tourist Visa (KE/UG/RW) + separates Tansania-eVisa; Gelbfieber Pflicht.',
          routeStops: [
            'Nairobi',
            'Masai Mara',
            'Serengeti',
            'Ngorongoro',
            'Kigali / Volcanoes NP (oder Bwindi)',
          ],
        },
      },
      builder: {
        dragHint: 'Ziehen Sie die Etappen oder nutzen Sie die Pfeile zur Reihenfolge:',
        moveEarlierAria: 'Etappe vorziehen',
        moveLaterAria: 'Etappe nach hinten schieben',
        resetOrderBtn: 'Reihenfolge zurücksetzen',
        timelineHeading: 'Chronologischer Reiseverlauf',
        timelineSubtitle: 'Tage, Unterkunfts-Kategorie & Transfers angepasst an Ihre Stopp-Folge',
        dayPrefix: 'Tag',
        nightsSingular: 'Nacht',
        nightsPlural: 'Nächte',
        borderBadge: 'Grenzübergang',
        transitHeading: 'Nächster Transfer',
        modes: {
          'road-4x4': 'Privater 4x4 Land Cruiser',
          'border-handover': '4x4-Grenzübergabe',
          'bush-flight': 'Regionaler Buschflug',
          'coastal-sgr': 'SGR-Zug / Küsten-4x4',
        },
      },
    },
    savedTrips: {
      eyebrow: 'Ihre Safari-Merkliste',
      heading: 'Gemerkte Reisen',
      subtitle:
        'Vergleichen Sie Ihre favorisierten Touren in Echtzeit oder senden Sie Ihre Merkliste direkt an Cradle and Trails Tours.',
      countBadge: (count) => `${count} Reise${count === 1 ? '' : 'n'} gemerkt`,
      emptyTitle: 'Noch keine Reisen gemerkt',
      emptyBody:
        'Tippen Sie bei einem Kenia- oder Serengeti-Paket auf „Merken“, um Ihre Favoriten hier jederzeit wiederzufinden.',
      emptyShortHint: 'Merken Sie sich Pakete oben für Ihre persönliche Safari-Auswahl.',
      browsePackages: 'Pakete ansehen',
      openDrawerBtn: 'Merkliste öffnen',
      bookAndPay: 'Buchen & Zahlen',
      selectForBooking: 'Im Formular wählen',
      removeAriaPrefix: 'Von Merkliste entfernen',
      removeLabel: 'Entfernen',
      clearAll: 'Alle löschen',
      askBenWhatsApp: (count) => `Fragen zu ${count} Reisen`,
      perGuestDeposit: (depositFormatted) => `30 % Anzahlung: ${depositFormatted}`,
      closeAria: 'Merkliste schließen',
      jumpToSection: 'Zur vollständigen Übersicht',
    },
    weather: {
      eyebrow: 'Regionaler Klimabericht',
      elevationUnit: 'm Höhe',
      currentLabel: 'Aktuelles Wetter',
      highLowLabel: 'Tag / Nacht',
      humidityLabel: 'Luftfeuchtigkeit',
      windLabel: 'Wind',
      sunshineLabel: 'Sonnenschein',
      waterTempLabel: 'Wassertemperatur',
      outlookLabel: '4-Tage-Trend',
      dayLabels: ['Heute', 'Tag 2', 'Tag 3', 'Tag 4'],
      rainChanceShort: (pct) => `${pct}% Regen`,
      packingTipLabel: 'Pack-Hinweis vor Ort',
      conditions: {
        clear: 'Sonnig & Klar',
        'partly-cloudy': 'Leicht Bewölkt',
        'scattered-showers': 'Vereinzelte Schauer',
        'coastal-breeze': 'Warme Küstenbrise',
      },
      seasons: {
        'dry-sunny': 'Trockenzeit · Beste Tierbeobachtung',
        'short-rains': 'Grüne Übergangszeit (Kleine Regen)',
        'warm-humid': 'Warme Festtags- & Kalbungszeit',
        'long-rains': 'Üppige Große Regenzeit',
      },
      regions: {
        'northern-tanzania': {
          regionName: 'Nord-Tansania · Serengeti-Ebenen',
          microclimate: 'Offenes Savannenplateau',
          packingTip: 'Frische 6-Uhr-Pirschfahrten im offenen 4x4, danach warm — winddichtes Fleece über Khaki-Schichten einpacken.',
        },
        'maasai-mara': {
          regionName: 'Rift-Valley-Hochland · Maasai Mara',
          microclimate: 'Hochland-Savanne',
          packingTip: 'Morgens kühl um 12°C — warmen Pullover, Sonnenhut und leichte Regenjacke mitnehmen.',
        },
        'amboseli-kilimanjaro': {
          regionName: 'Südliches Becken · Amboseli & Kilimandscharo',
          microclimate: 'Trockene Bergausläufer',
          packingTip: 'Klare Morgensicht auf den Kilimandscharo und trockene Tage — Sonnenbrille und leichtes Tuch empfohlen.',
        },
        'tsavo-bush': {
          regionName: 'Tsavo Ost & West Buschland',
          microclimate: 'Warme Halbtrocken-Savanne',
          packingTip: 'Warme Nachmittage um 31°C — leichte Baumwolle/Leinen, LSF 50+ und reichlich Wasser einplanen.',
        },
        'south-coast': {
          regionName: 'Kenias Südküste · Diani & Wasini',
          microclimate: 'Tropische Indik-Brise',
          packingTip: 'Ruhiges, 27°C warmes Wasser — korallenfreundlicher Sonnenschutz und Badeschuhe für Dau-Touren.',
        },
        'north-coast': {
          regionName: 'Kenias Nordküste · Watamu & Lamu',
          microclimate: 'Korallenarchipel',
          packingTip: 'Angenehme Passatwinde an der Küste — luftige Kleidung, Sonnenschutz und Schnorchelset einpacken.',
        },
      },
    },
    loyalty: {
      eyebrow: 'Stammgäste-Zirkel',
      heading: 'Safari-Treuestatus',
      subtitle:
        'Jede Safari-Buchung oder Anzahlungsanfrage erhöht Ihren Status und schaltet exklusive Rückkehrer-Vorteile frei.',
      navbarAria: (tierLabel, count) =>
        `Treuestatus: ${tierLabel} (${count} ${count === 1 ? 'Buchung' : 'Buchungen'})`,
      bookingsCountLabel: (count) =>
        `${count} ${count === 1 ? 'erfasste Buchung' : 'erfasste Buchungen'}`,
      progressNextLabel: (remaining, nextTier) =>
        `Noch ${remaining} ${remaining === 1 ? 'Reise' : 'Reisen'} bis ${nextTier}`,
      maxTierReached: 'Höchste Stammgast-Stufe erreicht',
      activePerkLabel: 'Aktueller Mitgliedervorteil',
      milestonesHeading: 'Treue-Stufen',
      unlockedBadge: 'Freigeschaltet',
      currentBadge: 'Aktiv',
      lockedBadge: (min) => `Ab ${min}+ Reisen`,
      historyHeading: 'Ihre Buchungshistorie',
      emptyHistoryTitle: 'Noch keine früheren Buchungen',
      emptyHistoryBody:
        'Senden Sie Ihre erste Safari-Buchung oder Zahlungsanfrage ab, um sofort Savannen-Silber freizuschalten.',
      bookFirstBtn: 'Erste Safari buchen',
      bookAgainBtn: 'Nächste Reise planen',
      askBenLoyaltyBtn: 'Vorteile per WhatsApp einlösen',
      clearHistoryBtn: 'Verlauf zurücksetzen',
      closeAria: 'Treueprofil schließen',
      guestCountShort: (count) => `${count} ${count === 1 ? 'Gast' : 'Gäste'}`,
      tiers: {
        explorer: {
          name: 'Neuer Entdecker',
          shortLabel: 'Entdecker',
          perkHeadline: 'Willkommenspreis · CRADLE10 möglich',
          perkDescription:
            'Ihre erste Buchung schaltet direkt beim Abschluss den Rückkehrer-Status Savannen-Silber frei.',
          requirementLabel: '0 Buchungen',
        },
        silver: {
          name: 'Savannen-Silber',
          shortLabel: 'Silber',
          perkHeadline: '5 % Rückkehrerrabatt + Prioritäts-Transfer',
          perkDescription:
            'Mit 1–2 Buchungen genießen Sie bevorzugte SGR- & Flughafentransfers in Mombasa und Nairobi.',
          requirementLabel: '1–2 Buchungen',
        },
        gold: {
          name: 'Serengeti-Gold',
          shortLabel: 'Gold',
          perkHeadline: '10 % Treuerabatt + Privater Sundowner im Busch',
          perkDescription:
            'Ab 3–4 Reisen erhalten Sie bevorzugte Camp-Lagen in der Mara & Serengeti sowie einen Sundowner.',
          requirementLabel: '3–4 Buchungen',
        },
        platinum: {
          name: 'Kilimandscharo-Platin',
          shortLabel: 'Platin',
          perkHeadline: '15 % Stammgast-Vorteil + Zimmer-Upgrade',
          perkDescription:
            'Ab 5+ Buchungen betreut Sie unser Cradle and Trails Tours Prioritäts-Desk direkt mit kostenfreien Upgrades.',
          requirementLabel: '5+ Buchungen',
        },
      },
      referral: {
        heading: 'Freunde werben & Treuepunkte',
        subtitle: 'Teilen Sie Ihren Link: jede geworbene Buchung schenkt +150 Bonuspunkte.',
        yourCodeLabel: 'Ihr Empfehlungscode',
        regenerateBtn: 'Neuer Code',
        copyLinkBtn: 'Empfehlungslink kopieren',
        copiedLinkBtn: 'Link kopiert ✓',
        shareWhatsAppBtn: 'Auf WhatsApp teilen',
        pointsStatLabel: 'Treuepunkte',
        referredCountLabel: 'Empfohlene Buchungen',
        bonusRuleHint: '1 Punkt je 10 $ Buchungswert + 150 Bonuspunkte mit Empfehlungscode.',
        bookingInputLabel: 'Empfehlungscode (Optional +150 Pkt.)',
        bookingInputPlaceholder: 'z. B. CRADLE-MARA204',
        appliedBadge: '+150 Bonuspunkte aktiviert',
        pointsBadge: (points) => `+${points} Pkt.`,
        referredByTag: (code) => `Empf.: ${code}`,
        clearAppliedBtn: 'Entfernen',
      },
    },
    footer: {
      tagline: 'Entdecken Sie die Wiege, Pfade voller Wunder',
      summary:
        'Das Beste aus Kenias Busch, Strand & Serengeti-Safaris. 2020 von Cradle and Trails Tours in Mombasa, Kenia gegründet.',
      explore: 'Entdecken',
      packagesLink: 'Safari- & Küstenpakete',
      savedTripsLink: 'Gemerkte Reisen',
      calendarLink: 'Live-Verfügbarkeitskalender',
      mapsLink: 'Safari-Routenkarten',
      galleryLink: 'Reisefotogalerie',
      blogLink: 'Safari-Reisejournal & Blog',
      aiAgentLink: '24/7 KI-Team (4 Agenten)',
      carbonLink: 'CO₂-Bilanz & Öko-Ausgleich',
      reviewsLink: 'Gästebewertungen & Sterne',
      requirementsLink: 'Wichtige Reiseanforderungen',
      packingLink: 'Smarter Pack-Assistent',
      faqLink: 'FAQ & Buchungsbedingungen',
      leadershipLink: 'Unser Führungsteam',
      devDiagnosticsBtn: 'Entwickler-Diagnose',
      contactDesk: 'Direktkontakt',
      quickCallBtn: 'Schnellanruf',
      quickCallAria: 'Buchungsbüro von Cradle and Trails Tours direkt anrufen (+254 799 558 380)',
      hours: 'Mombasa, Kenia · Mo–So 7–22 Uhr',
      googleReview: 'Google-Bewertung abgeben',
      copyright: '© 2026 Cradle and Trails Tours · Lizenzierter Reiseveranstalter.',
      paymentsAccepted: 'M-Pesa · Karte · PayPal · Überweisung akzeptiert',
    },
    brochure: {
      buttonLabel: 'PDF-Broschüre',
      buttonAria: (title) => `PDF-Broschüre für ${title} öffnen und herunterladen`,
      modalTitle: 'Druckfähige Safari-Broschüre',
      closeAria: 'Broschürenvorschau schließen',
      docEyebrow: 'Offizielle Safari- & Küstenbroschüre',
      preparedLabel: 'Erstellt am',
      currencyLabel: 'Währung',
      overviewHeading: 'Reiseübersicht',
      pricingHeading: 'Preisaufschlüsselung & Anzahlungsplan',
      baseRateRow: 'Paket-Grundpreis',
      sharedRoomRow: 'Unterbringung: Doppelzimmer',
      privateRoomRow: 'Einzelzimmer-Zuschlag',
      optionalUpgradeNote: 'Optionales Einzel-Upgrade',
      promoRow: 'Aktionscode-Rabatt',
      addOnPrefix: 'Optionales Extra',
      estimatedTotalRow: 'Geschätzter Gesamtpreis',
      deposit30Row: '30 % Anzahlung zur Terminsicherung',
      balanceDueRow: 'Restzahlung 70 % (7 Tage vor Abreise)',
      tierComparisonNote: 'Kategorie-Vergleich',
      itineraryHeading: 'Reiseverlauf Tag für Tag',
      dayPrefix: 'Tag',
      inclusionsHeading: 'Eingeschlossene Leistungen',
      exclusionsHeading: 'Nicht enthaltene Leistungen',
      logisticsHeading: 'Grenzübergang, Visa & Gesundheitsvorschriften',
      pageLabel: 'Seite',
      travelersUnit: 'Reisende',
      guestUnit: 'Gast',
      sharedRoomLabel: 'Geteiltes Doppelzimmer',
      privateRoomLabel: 'Privates Einzelzimmer',
      stageDeparture: 'Ankunft & Start',
      stageSector: 'Safari-Etappe',
      stageFinale: 'Erweiterung & Abschluss',
      configureLabel: 'Angebot vor Download anpassen',
      travelersLabel: 'Reisende',
      roomingLabel: 'Zimmerwahl',
      budgetTierLabel: 'Komfortstufe',
      downloadPdfBtn: 'PDF-Broschüre laden',
      downloadedBadge: 'PDF heruntergeladen ✓',
      bookThisBtn: 'Zur Buchung',
      renderedHint: 'Wird direkt im Browser als mehrseitiges A4-PDF erzeugt.',
    },
    gallerySection: {
      eyebrow: 'Reisefotogalerie',
      heading: 'Von den Savannen der Mara bis an die Korallenriffe',
      subtitle:
        'Entdecken Sie Eindrücke aus kenianischen und tansanischen Parks, traditionellen Daus und von unserem Team aus Mombasa.',
      filterAria: 'Galeriefotos nach Thema filtern',
      tabs: {
        all: 'Alle Fotos',
        bush: 'Busch & Tierwelt',
        coast: 'Küste & Dau',
        team: 'Team vor Ort',
      },
      viewPhotoAria: 'Foto im Vollbild ansehen',
      prevAria: 'Vorheriges Foto',
      nextAria: 'Nächstes Foto',
      closeAria: 'Vollbildansicht schließen',
      planFromPhotoBtn: 'Region anfragen',
      showingCount: (visible, total) => `${visible} von ${total} Reisefotos`,
    },
    blog: {
      eyebrow: 'Ostafrika-Reisejournal',
      heading: 'Safari-Tipps direkt von unserem Büro in Mombasa',
      subtitle:
        'Praxiswissen zu Wanderungszeiten, 4x4-Fahrzeugübergaben an den Grenzen, Busch-Strand-Kombis und 15-kg-Buschfluggepäck.',
      filterAria: 'Journal-Artikel nach Kategorie filtern',
      tabs: {
        all: 'Alle Beiträge',
        wildlife: 'Tierwelt & Gepäck',
        borders: 'Grenzen & Visa',
        coast: 'Küste & Kombis',
      },
      categoryLabels: {
        wildlife: 'Tierwelt & Gepäck',
        borders: 'Grenzen & Visa',
        coast: 'Küste & Kombis',
      },
      minReadSuffix: 'Min. Lesezeit',
      readArticleBtn: 'Artikel vollständig lesen',
      closeAria: 'Artikelleser schließen',
      takeawaysTitle: 'Wichtige Praxistipps',
      bookRouteBtn: 'Passendes Paket buchen',
      brochureBtn: 'PDF-Broschüre',
      articles: {
        'blog-migration-timing': {
          title: 'Die Große Tierwanderung timen: Mara-Fluss oder Serengeti-Ebenen',
          excerpt:
            'Wann 1,5 Millionen Gnus und Zebras zwischen Tansania und Kenia ziehen und wo die besten Camps liegen.',
          paragraphs: [
            'Die Große Migration folgt einem ganzjährigen Kreislauf zwischen Serengeti und Masai Mara. Von Juli bis September sammeln sich riesige Herden entlang des Mara-Flusses.',
            'Von Januar bis März verlagert sich das Geschehen zur Kalbungszeit in die südliche Serengeti rund um Ndutu – ideal für ruhigere Beobachtungen.',
          ],
          takeaways: [
            'Hauptsaison der Mara-Flussüberquerungen: Ende Juli bis Oktober.',
            'Kombinieren Sie Serengeti und Masai Mara für maximale Sichtungen.',
            'Zeltcamps für die Trockenzeit 4–6 Monate im Voraus reservieren.',
          ],
          relatedLabel: 'Empfehlung: Kenia & Tansania Kombi',
        },
        'blog-border-handovers': {
          title: 'Grenzübergang Isebania & Namanga: 4x4-Übergabe, Visa & Gelbfieber',
          excerpt:
            'Wie der Fahrzeugwechsel zwischen Kenia und Tansania nahtlos abläuft und welche Dokumente nötig sind.',
          paragraphs: [
            'Parkvorschriften sehen einen Wechsel auf ein lokal zugelassenes Safari-Fahrzeug an der Grenze vor. Unser Partner-4x4 erwartet Sie direkt in Namanga oder Isebania.',
            'Mit Tansania-e-Visum und internationalem Gelbfieber-Impfausweis dauert die Übergabe rund 30 bis 40 Minuten.',
          ],
          takeaways: [
            'Das East African Tourist Visa gilt für Kenia, Uganda und Ruanda (Tansania benötigt ein eigenes e-Visum).',
            'Gelbfieber-Impfpass bei Überland-Grenzübertritt mitführen.',
            'Direkte 4x4-Übergabe durch unser Partnerteam vor Ort.',
          ],
          relatedLabel: 'Empfehlung: Serengeti, Tansania',
        },
        'blog-bush-to-beach': {
          title: 'Vom Busch an den Strand in 6 Tagen: Masai Mara & Diani Beach',
          excerpt:
            'Wie Inlandsflüge nach Ukunda oder die SGR-Bahn Morgensafaris nahtlos mit dem Indischen Ozean verbinden.',
          paragraphs: [
            'Nach drei Tagen intensiver Pirschfahrten bringt Sie ein kurzer Buschflug direkt von der Masai Mara an die weißen Sandstrände von Diani.',
            'Vor Ort runden traditionelle Dau-Fahrten nach Wasini Island und Schnorcheln im Kisite-Marinepark die Reise ab.',
          ],
          takeaways: [
            'Perfekte Mischung: 3 Nächte Masai Mara + 3 Nächte Diani Beach.',
            'Wasini-Dau-Ausflug inklusive Delfinbeobachtung leicht integrierbar.',
            'Wahlweise per Buschflug oder SGR-Zug + 4x4-Transfer.',
          ],
          relatedLabel: 'Empfehlung: Busch & Strand Kombi',
        },
        'blog-packing-light-flights': {
          title: 'Richtig packen für 4x4 Land Cruiser & 15-kg-Buschflüge',
          excerpt:
            'Warum weiche Reisetaschen Pflicht sind, warum Plastiktüten verboten sind und wie Sie sich für kalte Morgenstunden kleiden.',
          paragraphs: [
            'Kleine Buschflugzeuge zwischen Nairobi, Masai Mara, Amboseli und Diani erlauben maximal 15 kg Gepäck in weichen Taschen ohne Hartschale.',
            'Einweg-Plastiktüten sind in Kenia und Tansania strikt untersagt. Neutrale Erdtöne im Zwiebellook eignen sich perfekt für kühle 6-Uhr-Pirschfahrten.',
          ],
          takeaways: [
            'Weiche Reisetasche mit maximal 15 kg Gesamtgewicht wählen.',
            'Keine Einweg-Plastiktüten oder Hobby-Drohnen mitführen.',
            'Rifffreien Sonnenschutz und UK-Typ-G-Reiseadapter einpacken.',
          ],
          relatedLabel: 'Empfehlung: Busch-Safari',
        },
      },
    },
    aiAgent: {
      eyebrow: 'Cradle & Trails KI-Arbeitskräfte',
      heading: 'Vier Spezialisierte KI-Agenten Aktiv 24/7 Für Ihre Safari',
      subtitle:
        'Setzen Sie spezialisierte KI-Agenten für Sofortangebote, WhatsApp-Lead-Nachverfolgung & CRM, kenianische 4x4-Fahrerplanung und Saison-Marketing ein — während Cradle and Trails Tours Guides vor Ort führen.',
      workforceSubtitle: 'Wählen Sie unten einen Agenten für Live-Tools, CRM-Logs oder Tourenpläne:',
      agentName: 'Mara',
      agentRole: '24/7 Anfrage- & Angebots-Agentin · Mombasa',
      highlights: [
        'Live-Angebote in USD, EUR, KES & TZS inkl. CRADLE10-Rabattprüfung',
        'Kenia–Tansania-Grenzübergang mit 4x4-Übergabe, Visa & Gelbfieber-Checks',
        '1-Klick-Buttons für Buchungsformular, PDF-Broschüre oder Merkliste',
      ],
      starterHeading: 'Sofort-Aufgabe Starten',
      starterPrompts: [
        {
          label: '6 Tage Busch & Strand für 2',
          prompt:
            'Berechne Bush & Beach Combo für 2 Reisende im Privatzimmer mit CRADLE10 und Heißluftballon in der Masai Mara.',
        },
        {
          label: 'Beste Serengeti + Mara Kombi',
          prompt:
            'Vergleiche die Kenia + Tansania Routen, 4x4-Übergabe an der Grenze und Visaregeln für Dezember.',
        },
        {
          label: 'Kurze Safari unter 600 $',
          prompt:
            'Welche Kenia-Safari- oder Strandpakete unter 600 $ pro Person passen für 4 Reisende?',
        },
        {
          label: '24. Dez. Verfügbarkeit & Gepäck',
          prompt:
            'Ist der 2026-12-24 noch frei und welche Gepäck- und Gesundheitsregeln gelten?',
        },
      ],
      greeting:
        'Jambo! Ich bin Mara, Ihre 24/7 Anfrage- und Angebots-Agentin. Teilen Sie mir Wunschparks, Reisedaten oder Gruppengröße mit — ich erstelle Ihr Angebot und direkte Buchungsaktionen.',
      contextBanner: (travelers, currency, date) =>
        `Aktiv: ${travelers} Reisende · ${currency} · Zieltermin ${date}`,
      inputLabel: 'Aufgabe für den gewählten Agenten eingeben (Angebot, CRM, Fahrer oder Kampagne)',
      inputPlaceholder:
        'z. B. Angebot 6 Tage Mara & Diani für 4 Gäste oder Abholung SGR Miritini...',
      sendBtn: 'Agent Starten',
      thinkingLabel: 'Agent führt Tools aus und erstellt Ergebnisse…',
      clearChatBtn: 'Neuer Verlauf',
      actionsHeading: 'Direkte Aktionen & Ergebnisse',
      askWhatsAppFallback: 'Cradle & Trails Desk auf WhatsApp schreiben',
      serviceNoticePrefix: 'KI-Service-Hinweis:',
      workspaceTabs: {
        chat: 'Agenten-Desk',
        log: 'CRM- & Dispatch-Log',
        stack: 'WhatsApp & Setup',
      },
      roles: {
        'inquiry-quote': {
          orderLabel: '01',
          title: '24/7 Anfragen & Angebote',
          agentName: 'Mara',
          roleTitle: '24/7 Anfrage- & Angebots-Agentin · Website & WhatsApp',
          channelLabel: 'Website + WhatsApp',
          summary:
            'Qualifiziert Reisedaten, Gruppengröße & Zimmerwünsche rund um die Uhr und berechnet 30-%-Anzahlungen.',
          greeting:
            'Jambo! Ich bin Mara, Ihre 24/7 Anfrage- und Angebots-Agentin. Nennen Sie Parks, Reisedaten und Gästezahl für Sofortpreise und 1-Klick-Aktionen.',
          highlights: [
            '24/7 Beratung für Kenia-, Tansania- und Sansibar-Safaris',
            'Sofortpreise inkl. Privatzimmer-Upgrade und CRADLE10-Code',
            '1-Klick-Buttons für Buchungsformular, PDF-Broschüre & 30-%-Anzahlung',
          ],
          starterPrompts: [
            {
              label: '6 Tage Busch & Strand für 2',
              prompt:
                'Berechne Bush & Beach Combo für 2 Reisende im Privatzimmer mit CRADLE10.',
            },
            {
              label: 'Beste Serengeti + Mara Kombi',
              prompt:
                'Vergleiche die Kenia + Tansania Routen, 4x4-Übergabe und Visaregeln für Dezember.',
            },
            {
              label: 'Kurze Safari unter 600 $',
              prompt:
                'Welche Pakete unter 600 $ pro Person passen für 4 Reisende?',
            },
            {
              label: '24. Dez. Verfügbarkeit & Visa',
              prompt:
                'Ist der 2026-12-24 frei und welche eTA- und 15-kg-Gepäckregeln gelten?',
            },
          ],
        },
        'booking-followup': {
          orderLabel: '02',
          title: 'Lead-Follow-Up & CRM',
          agentName: 'Zuri',
          roleTitle: 'Lead-Follow-Up & Buchungs-Concierge · WhatsApp & Sheets',
          channelLabel: 'WhatsApp + CRM-Tabelle',
          summary:
            'Erinnert offene Anfragen, berechnet 30-%-/70-%-Zahlungen und erfasst Flug- & Passdaten fürs CRM.',
          greeting:
            'Jambo! Ich bin Zuri, Ihre Agentin für Lead-Follow-Up & Buchungen. Nennen Sie mir eine Anfrage — ich erstelle die WhatsApp-Erinnerung und protokolliere den CRM-Datensatz.',
          highlights: [
            'Nachverfolgung offener Angebote & Erinnerung 7 Tage vor Abreise',
            'Erfassung von JKIA/Moi/SGR-Ankunftszeiten und Passgültigkeit',
            'Strukturierter CRM-/Google-Sheets-Log & WhatsApp-Direktversand',
          ],
          starterPrompts: [
            {
              label: 'Offenes Mara-Angebot nachfassen',
              prompt:
                'Erstelle einen Follow-Up-Plan für Elena Meyer (+49 170 4421, elena@example.com) für Bush & Beach Combo (2 Gäste, CRADLE10).',
            },
            {
              label: 'Serengeti-Familie im CRM erfassen',
              prompt:
                'Erfasse einen neuen CRM-Eintrag für David Kamau (+254 712 889900), Serengeti Tanzania für 4 Gäste.',
            },
            {
              label: '7-Tage-Restzahlungserinnerung',
              prompt:
                'Erstelle eine WhatsApp-Erinnerung für die 70-%-Restzahlung und Gelbfieberimpfung bei Kenya & Tanzania Combo.',
            },
            {
              label: 'Weihnachts-Anzahlungserinnerung',
              prompt:
                'Schreibe ein kurzes WhatsApp-Follow-Up für die 30-%-Anzahlung zum Weihnachts-Paket.',
            },
          ],
        },
        'ops-dispatch': {
          orderLabel: '03',
          title: 'Betrieb & Fahrer-Dispatch',
          agentName: 'Juma',
          roleTitle: 'Operations- & 4x4-Fahrer-Dispatch-Agent',
          channelLabel: 'Kalender (.ics) + Fahrer',
          summary:
            'Erstellt Abholpläne für Flughäfen/SGR/Hotels, prüft Isebania/Namanga-Übergaben und exportiert .ics-Termine.',
          greeting:
            'Jambo! Ich bin Juma, Ihr Operations- & Fahrer-Dispatch-Agent. Nennen Sie Datum, Abholort und Gästezahl für das Fahrer-Briefing samt Kalenderdatei (.ics).',
          highlights: [
            'Koordination von Mombasa Moi Airport, SGR Miritini & Nairobi JKIA',
            'Prüfung der Isebania- & Namanga-4x4-Grenzübergaben',
            'Downloadbare Kalender-Termine (.ics) & WhatsApp-Fahreranweisungen',
          ],
          starterPrompts: [
            {
              label: 'SGR Miritini Abholung 08:15 Uhr',
              prompt:
                'Erstelle ein Fahrer-Briefing für Coastal Explorer am 2026-12-20 für 4 Gäste ab SGR Miritini um 08:15 mit Fahrer Hassan.',
            },
            {
              label: 'Isebania 4x4-Übergabe prüfen',
              prompt:
                'Plane einen Dispatch für Kenya & Tanzania Combo am 2026-12-22 ab JKIA 07:00 inkl. Isebania-Grenzprotokoll.',
            },
            {
              label: '24. & 30. Dez. Verfügbarkeit',
              prompt:
                'Prüfe die Fahrzeug- und Abfahrtsverfügbarkeit am 2026-12-24 und 2026-12-30.',
            },
            {
              label: 'Tsavo Bachuma Gate 06:30 Dispatch',
              prompt:
                'Erstelle einen 06:30-Dispatch und Kalendereintrag (.ics) für Bush Safari ab Tsavo East für 3 Gäste.',
            },
          ],
        },
        'marketing-content': {
          orderLabel: '04',
          title: 'Marketing & Content',
          agentName: 'Amani',
          roleTitle: 'Saisonaler Marketing-Agent · Google, Instagram & Blog',
          channelLabel: 'GBP, IG & Blog',
          summary:
            'Entwirft Google-Business-Updates, Instagram-Texte (@cradleandtrailstours) und Blog-Gliederungen mit Live-Preisen.',
          greeting:
            'Jambo! Ich bin Amani, Ihre Marketing- & Content-Agentin. Nennen Sie mir Route oder Saison — ich entwerfe sofort fertige Google-Business-Posts, Instagram-Captions oder Blog-Ideen.',
          highlights: [
            'Google-Business-Beiträge für Migration und Diani-Festtagsreisen',
            'Instagram-Texte mit umgerechneten Live-Preisen & CRADLE10',
            'SEO-Blog-Gliederungen & WhatsApp-Broadcasts zum 1-Klick-Kopieren',
          ],
          starterPrompts: [
            {
              label: 'Google-Business-Festtagspost',
              prompt:
                'Schreibe ein Google-Business-Update für das Weihnachts-Paket mit Rabattcode CRADLE10.',
            },
            {
              label: 'Instagram-Caption Serengeti + Mara',
              prompt:
                'Verfasse eine ansprechende Instagram-Caption für Kenya & Tanzania Combo mit lokalen Guides.',
            },
            {
              label: 'Blog-Gliederung Busch & Strand',
              prompt:
                'Erstelle eine Blog-Gliederung zur Kombination aus Maasai Mara Safari und Diani Beach.',
            },
            {
              label: 'WhatsApp-VIP-Neujahrsaktion',
              prompt:
                'Schreibe einen kurzen WhatsApp-Text für das Neujahrs-Paket.',
            },
          ],
        },
      },
      quickActions: {
        crmTitle: 'Schnell-Erfassung ("Cradle & Trails Leads")',
        guestNameLabel: 'Vollständiger Name',
        guestNamePlaceholder: 'z. B. Sarah Jenkins',
        contactLabel: 'WhatsApp / Telefon',
        contactPlaceholder: 'z. B. +44 7700 900123',
        emailLabel: 'E-Mail',
        emailPlaceholder: 'gast@beispiel.de',
        departureCityLabel: 'Abflug-/Startstadt',
        departureCityPlaceholder: 'z. B. Nairobi JKIA / Mombasa',
        budgetLevelLabel: 'Budget-Stufe',
        budgetOptions: {
          budget: 'Budget',
          midRange: 'Mittelklasse (Mid-Range)',
          luxury: 'Luxus (Luxury)',
        },
        arrivalLabel: 'Flug / Hotel-Abholhinweis',
        arrivalPlaceholder: 'z. B. KQ101 JKIA 06:30 · Pass geprüft',
        logLeadBtn: 'Lead Speichern & Follow-Up Erstellen',
        dispatchTitle: 'Schneller 4x4-Fahrer- & Kalender-Dispatch (.ics)',
        pickupLocationLabel: 'Abholort',
        pickupLocationPlaceholder: 'z. B. SGR Miritini / Flughafen Mombasa',
        pickupTimeLabel: 'Abholzeit (EAT)',
        driverLabel: 'Zugewiesener Guide / Fahrer',
        driverPlaceholder: 'z. B. Leitender KPSGA-Driver-Guide',
        dispatchBtn: 'Dispatch & Kalender (.ics) Erstellen',
      },
      logView: {
        emptyTitle: 'Noch Keine Aktionen Protokolliert',
        emptyBody:
          'Beauftragen Sie einen der 4 KI-Agenten oder nutzen Sie die Schnellaktionen unten für Ihren exportierbaren Google-Sheets-Log.',
        exportCsvBtn: '"Cradle & Trails Leads" CSV laden',
        clearLogBtn: 'Protokoll Leeren',
        downloadIcsBtn: '.ics Laden',
        sendWhatsAppBtn: 'WhatsApp Öffnen',
        ownerWhatsAppAlertBtn: 'WhatsApp-Alert (Inhaber)',
        ownerEmailAlertBtn: 'E-Mail-Alert (Inhaber)',
        copyDraftBtn: 'Text Kopieren',
        copiedLabel: 'Kopiert ✓',
        countLabel: (n) => `${n} Einträge`,
      },
      crmDesk: {
        pipelineLeadsLabel: 'CRM-Leads',
        pipelineValueLabel: 'Pipeline-Wert',
        depositsDueLabel: '30 % Anzahlungen',
        activeDispatchesLabel: '4x4-Dispatches',
        searchPlaceholder: 'Gast, Ref., Flug, Paket oder Fahrer suchen…',
        filterAll: 'Alle Einträge',
        filterCrm: 'CRM-Leads',
        filterDispatch: '4x4-Dispatches',
        filterMarketing: 'Kampagnen',
        allStagesOption: 'Alle Phasen',
        stageLabel: 'Pipeline-Phase',
        dispatchStatusLabel: 'Dispatch-Status',
        stages: {
          new_lead: 'Neuer Lead',
          quote_sent: 'Angebot Gesendet',
          deposit_pending: 'Anzahlung Offen',
          confirmed_dispatch: 'Dispatch Bestätigt',
          completed: 'Abgeschlossen',
          campaign_ready: 'Kampagne Bereit',
        },
        dispatchStatuses: {
          scheduled: 'Geplant',
          en_route: 'Fahrer Unterwegs',
          picked_up: 'Gast Abgeholt',
          completed: 'Transfer Beendet',
        },
        vehicleLabel: 'Safari-Fahrzeug',
        flightRefLabel: 'Flug- / SGR-Nr.',
        flightRefPlaceholder: 'z. B. KQ604 oder SGR 08:00',
        travelDateLabel: 'Reisedatum',
        travelersLabel: 'Gäste',
        roomingLabel: 'Zimmerwahl',
        sharedTwin: 'Geteiltes Twin',
        privateRoom: 'Einzel-/Privatzimmer',
        notesLabel: 'Operative Notizen',
        notesPlaceholder: 'Pass-Check, Lodge-Wünsche, Abholhinweise…',
        liveQuoteLabel: 'Live-Kalkulation',
        autoIcsLabel: 'Kalender (.ics) beim Erstellen laden',
        convertToDispatchBtn: 'In 4x4-Dispatch Umwandeln',
        copyDispatchBriefBtn: 'Fahrer-Brief Kopieren',
        deleteRecordBtn: 'Entfernen',
        noFilterMatches: 'Keine CRM- oder Dispatch-Einträge passen zum Filter.',
        resetFiltersBtn: 'Filter Zurücksetzen',
        syncedStatusLabel: 'Mit Cradle & Trails Desk synchronisiert',
      },
      stackView: {
        heading: '4-Schritte-Setup: KI-Chat & WhatsApp',
        intro:
          'Starten Sie einen verlässlichen KI-Reiseassistenten ohne erfundene Preise oder Routen — mit geprüfter Wissensbasis, System-Prompt und automatischen Google-Sheets- & Inhaber-Alerts.',
        channelsTitle: 'Website & WhatsApp Business KI',
        channelsBody:
          'Verbinden Sie Chatbase oder Tidio (Lyro) mit cradletrailstours.com, oder nutzen Sie ManyChat / Respond.io über eine eigene WhatsApp Business API-Nummer.',
        workflowTitle: 'Automatisierte Lead-Erfassung & Alerts',
        workflowBody:
          'Speichert Anfragen über Zapier oder Make.com automatisch in Google Sheets ("Cradle & Trails Leads") und benachrichtigt per E-Mail oder WhatsApp.',
        step1Title: '01. Geprüfte Wissensbasis & Preise (Keine erfundenen Tarife)',
        step1Body:
          'Umfasst Kernpakete (ab 3-Tage Maasai Mara Gruppen-Safari $350 / KES 45.000, Wasini Delfin-Tour KES 14.000, Sansibar 4 Tage & Transfers), Inklusivleistungen sowie Saison-, eTA-, Anzahlungs- & Storno-FAQs.',
        downloadKbBtn: 'Wissensbasis (.md) laden',
        copyKbBtn: 'Wissensbasis kopieren',
        step2Title: '02. KI-Chat- & WhatsApp-Plattform wählen (1 Stunde)',
        step2WebTitle: 'Website + WhatsApp zusammen: Chatbase oder Tidio (Lyro)',
        step2WebBody:
          'cradletrailstours.com verknüpfen, Wissensbasis/Preisliste hochladen und Chat-Widget in 5 Minuten einbetten.',
        step2WaTitle: 'WhatsApp-Fokus: ManyChat oder Respond.io',
        step2WaBody:
          'Verbunden mit einer dedizierten WhatsApp Business API-Nummer (separate SIM-Karte).',
        step3Title: '03. Kopierfertige System-Prompt-Anweisungen',
        step3Body:
          'Erfragt stets (1) Reisedaten, (2) Erwachsene/Kinder, (3) Abflugstadt und (4) Budget-Stufe (Budget, Mid-Range, Luxury) und übergibt an einen menschlichen Experten.',
        copyPromptBtn: 'System-Prompt kopieren',
        step4Title: '04. Lead-Erfassung & Sofort-Alerts automatisieren (30 Min.)',
        step4TriggerLabel: 'Auslöser: Gast übermittelt Name, Kontakt, Reisedaten, Gruppengröße, Abflugstadt & Budget.',
        step4Action1Label: 'Aktion 1: Speichert den Datensatz automatisch im Google Sheet "Cradle & Trails Leads".',
        step4Action2Label: 'Aktion 2: Sendet sofort eine E-Mail- oder WhatsApp-Benachrichtigung an Cradle and Trails Tours.',
        openLeadLogBtn: 'Lead-Protokoll Öffnen',
        schemaLabel: 'Zapier / Make.com & Google-Sheets-Webhook-JSON',
        goToBookingBtn: 'Buchungs- & Zahlungsschalter Öffnen',
      },
    },
    testimonials: {
      eyebrow: 'Geprüftes Gästevertrauen',
      heading: 'Kundenbewertungen & Sterne-System',
      subtitle:
        'Lesen Sie echte Erfahrungsberichte von Familien, Paaren und Safari-Entdeckern in Kenia und Tansania — oder bewerten Sie Ihre eigene Reise.',
      averageOutOfFive: 'von 5,0',
      basedOnReviews: (count) => `Basierend auf ${count} Bewertungen`,
      recommendedBadge: (pct) => `${pct} % vergeben 4★ oder 5★`,
      starRowLabel: (stars) => `${stars}★`,
      clearStarFilter: 'Alle Sterne anzeigen',
      packageFilterLabel: 'Nach Paket filtern',
      allPackagesOption: 'Alle Safari- & Küstenpakete',
      minRatingLabel: 'Mindestbewertung',
      allRatingsOption: 'Alle Bewertungen',
      fourPlusOption: '4★ & höher',
      fiveOnlyOption: 'Nur 5★',
      sortLabel: 'Sortieren',
      sortRecent: 'Neueste zuerst',
      sortHighest: 'Beste Bewertung',
      sortHelpful: 'Hilfreichste zuerst',
      showingReviewsCount: (visible, total) => `Zeige ${visible} von ${total} Bewertungen`,
      verifiedGuestBadge: 'Verifizierter Gast',
      communityGuestBadge: 'Gäste-Eintrag',
      helpfulBtn: 'Hilfreich',
      helpfulDoneBtn: 'Als hilfreich markiert',
      bookSafariBtn: 'Dieses Paket buchen',
      writeReviewBtn: 'Reise bewerten',
      closeFormBtn: 'Formular schließen',
      formTitle: 'Teilen Sie Ihre Erfahrung mit Cradle & Trails',
      formSubtitle: 'Ihre Sternebewertung aktualisiert sofort unsere Gesamtnote und hilft anderen Gästen.',
      nameLabel: 'Ihr Name',
      namePlaceholder: 'z. B. Maya Patel',
      locationLabel: 'Stadt / Land',
      locationPlaceholder: 'z. B. München, Deutschland',
      packageLabel: 'Gebuchtes Paket',
      travelMonthLabel: 'Reisemonat',
      travelMonthPlaceholder: 'z. B. November 2026',
      ratingLabel: 'Ihre Sternebewertung',
      starAria: (stars) => `${stars} von 5 Sternen vergeben`,
      commentLabel: 'Ihr Erfahrungsbericht',
      commentPlaceholder:
        'Erzählen Sie von Ihrem Guide, den Lodges, Pirschfahrten oder der Organisation…',
      submitReviewBtn: 'Bewertung veröffentlichen',
      submittedBanner: 'Asante! Ihre Bewertung ist live und fließt in den Durchschnitt ein.',
      emptyFilteredText: 'Keine Bewertungen passen zu den gewählten Filtern.',
      resetFiltersBtn: 'Filter zurücksetzen',
      validation: {
        name: 'Bitte geben Sie Ihren Namen ein (mindestens 2 Zeichen).',
        location: 'Bitte geben Sie Ihren Wohnort oder Ihr Land an.',
        packageId: 'Bitte wählen Sie Ihr gereistes Paket aus.',
        rating: 'Bitte wählen Sie 1 bis 5 Sterne.',
        comment: 'Bitte schreiben Sie mindestens 12 Zeichen.',
      },
    },
    packing: {
      eyebrow: 'Reiseziel-Synchronisierter Ausrüstungs- & Gesundheitsplaner',
      heading: 'Smarter Pack-Assistent',
      subtitle:
        'Automatisch abgestimmt auf die Reiseziele Ihrer Merkliste und Ihre Reisezeit — inklusive Malariaprophylaxe, Typ-G-Steckeradapter, 15-kg-Buschfluggepäck und Küstenausrüstung.',
      previewTripsFallback: 'Busch & Strand + Kenia–Tansania Überblick',
      savedSyncedBanner: (titles) =>
        `Live abgestimmt auf Ihre Merkliste: ${titles}`,
      emptyPreviewBanner:
        'Es wird unsere Standard-Kombination (Busch & Strand + Serengeti) angezeigt, da Ihre Merkliste noch leer ist — wählen Sie unten Reiseziele oder merken Sie sich Pakete oben.',
      quickToggleHeading: 'Reiseziele aktivieren, um Checkliste anzupassen',
      regionalBriefHeading: 'Regionale Hinweise (Gesundheit, Strom & Gepäck)',
      advisoryShortSummaries: {
        malariaTitle: 'Malaria-Medikation',
        plugsTitle: 'Steckdosen & Adapter',
        luggageTitle: '15-kg-Tasche & Plastikverbot',
        visasTitle: 'Visa & Gelbfieber',
      },
      advisoryLabels: {
        malaria: 'Malariarisiko & Prophylaxe',
        plugs: 'Stromnetz & Stecker',
        luggage: 'Gepäck- & Umweltregeln',
        visas: 'Grenzen & Impfschutz',
      },
      advisoryValues: {
        malariaHighCoast:
          'Erhöhtes Risiko an Kenias Küste (Diani, Mombasa, Wasini) & Tiefland-Parks. Reisemedizinische Beratung für Malarone / Doxycyclin vorab + DEET-Mückenschutz einpacken.',
        malariaSafari:
          'Endemisch in Maasai Mara, Amboseli & Serengeti. Ärztlich verordnete Malariaprophylaxe mitführen und in der Dämmerung Mückenschutz auftragen.',
        plugs:
          'Typ G (britischer 3-Pin-Flachstecker) · 240V / 50Hz in allen Lodges und Strandresorts in Kenia und Tansania.',
        luggage15Kg:
          'Maximal 15 kg weiche Reisetasche für Inlands-Buschflüge (keine Hartschalenkoffer). Einweg-Plastiktüten sind streng verboten.',
        luggageStandard:
          'Weiche Taschen empfohlen für 4x4-Kofferräume & SGR-Züge. Striktes Einweg-Plastiktütenverbot in Kenia & Tansania.',
        visaCrossBorder:
          'Gelbfieber-Impfzertifikat Pflicht bei Tansania/Grenzübertritt + Kenia-eTA und separates Tansania-e-Visum.',
        visaKenyaOnly:
          'Ausgedruckte Kenia-eTA vor Abflug mitführen (Gelbfieber-Nachweis bei Einreise aus Endemiegebieten).',
      },
      progressLabel: (packed, total, pct) =>
        `${packed} von ${total} gepackt · ${pct} % bereit`,
      packedUnit: 'gepackt',
      allCategoryLabel: 'Alles anzeigen',
      categories: {
        'health-medical': 'Gesundheit & Malaria',
        'power-adapters': 'Strom & Optik',
        'documents-money': 'Visa, Geld & Gepäck',
        'safari-clothing': 'Safari-Kleidung',
        'coast-gear': 'Küste & Riff',
      },
      essentialTag: 'Wichtig',
      perGuestLabel: (count) => `Für ${count} ${count === 1 ? 'Person' : 'Personen'}`,
      customItemReason: 'Vom Reisenden zur persönlichen Packliste hinzugefügt.',
      customItemBadge: 'Eigener Punkt',
      resetPackedBtn: 'Häkchen löschen',
      addCustomHeading: 'Eigenen Gegenstand hinzufügen',
      customInputPlaceholder: 'z. B. Ersatzakku 200-400mm Teleobjektiv oder Inhalator',
      customCategoryAria: 'Kategorie für eigenen Gegenstand wählen',
      addCustomBtn: 'Hinzufügen',
      removeCustomAria: 'Eigenen Gegenstand entfernen',
      printBtn: 'Checkliste drucken',
      printPreviewBtn: 'Druckansicht',
      printPreviewTitle: 'Druckfreundliche Packliste',
      printPreviewSubtitle: 'Aufbereitet im A4-Format von Cradle and Trails Tours.',
      printNowAction: 'Jetzt drucken',
      printPreviewClose: 'Vorschau schließen',
      downloadPdfBtn: 'PDF-Checkliste laden',
      downloadedBadge: 'PDF heruntergeladen ✓',
      askBenBtn: 'Unser Büro zum Packen fragen',
      bookSavedBtn: 'Weiter zum Buchungsschalter',
      printDisclaimer:
        'Erstellt von Cradle and Trails Tours · Mombasa, Kenia · +254 799 558 380 · cradleandtrailstours@gmail.com',
      items: {
        'pack-malaria-prophylaxis': {
          title: 'Malariaprophylaxe (z. B. Malarone / Doxycyclin)',
          reason:
            'Ärztlich verordnete Malariavorsorge für Kenias Küste (Diani, Mombasa, Wasini) und Tiefland-Parks (Mara, Amboseli, Serengeti). Gemäß Arztplan 1–2 Tage vor Ankunft beginnen.',
          regionTagLabel: 'Risikozonen Kenia & Tansania',
        },
        'pack-yellow-fever-card': {
          title: 'Internationaler Gelbfieber-Impfausweis',
          reason:
            'Wird an den Grenzen Isebania, Namanga und Kilimandscharo (JRO) bei Kombination Kenia + Tansania streng kontrolliert.',
          regionTagLabel: 'Tansania & Grenzübergang',
        },
        'pack-insect-repellent': {
          title: 'Mückenschutz (30–50 % DEET oder Icaridin) & Stichheiler',
          reason:
            'Morgens und abends in Zeltcamps und an der Küste zusätzlich zu den Moskitonetzen auftragen.',
          regionTagLabel: 'Buschcamps & Küstenabende',
        },
        'pack-travel-med-kit': {
          title: 'Elektrolyte (ORS), Reiseübelkeit-Mittel & Reiseapotheke',
          reason:
            'Hilfreich bei langen 4x4-Pirschfahrten und Dau-Bootsfahrten vor Wasini; persönliche Rezepte ins Handgepäck.',
          regionTagLabel: '4x4-Pisten & Dau-Touren',
        },
        'pack-reef-sunscreen': {
          title: 'Korallenfreundlicher Sonnenschutz LSF 50+ & Lippenbalsam',
          reason:
            'Die Äquatorialsonne ist auf 1.500 m Höhe sowie an den Korallenriffen vor Diani und Kisite besonders intensiv.',
          regionTagLabel: 'Äquatorialsonne & Riffe',
        },
        'pack-type-g-adapter': {
          title: 'Reiseadapter Typ G (UK 3-Pin) · 240V / 50Hz',
          reason:
            'Sowohl Kenia als auch Tansania nutzen 240V / 50Hz mit rechteckigen 3-poligen Typ-G-Steckdosen in Lodges und Hotels.',
          regionTagLabel: 'Standard Kenia & Tansania',
        },
        'pack-power-bank': {
          title: 'USB-Powerbank (10.000–20.000 mAh) & Mehrfachlader',
          reason:
            'Unverzichtbar auf ganztägigen Pirschfahrten und in Buschcamps mit zeitgesteuerten Solargeneratoren (im Handgepäck mitführen).',
          regionTagLabel: 'Abgelegene Buschcamps',
        },
        'pack-binoculars-camera': {
          title: 'Fernglas (8x42 / 10x42) & staubdichte Kameratasche',
          reason:
            'Für Leoparden, Elefanten vor dem Kilimandscharo und Mara-Überquerungen bei gleichzeitigem Staubschutz der Linsen.',
          regionTagLabel: 'Mara, Amboseli & Serengeti',
        },
        'pack-headlamp': {
          title: 'Kompakte Stirn- oder Taschenlampe',
          reason:
            'Praktisch für den abendlichen Weg mit dem Camp-Askari zurück zum Zelt nach Abschalten der Generatoren.',
          regionTagLabel: 'Safari-Zeltcamps',
        },
        'pack-soft-duffel-15kg': {
          title: '15-kg-Weichgepäck-Reisetasche (Keine Hartschalenkoffer)',
          reason:
            'Buschflugzeuge (Wilson nach Mara, Serengeti, Ukunda) erlauben maximal 15 kg ausschließlich in flexiblen Reisetaschen.',
          regionTagLabel: 'Buschflug-Gepäcklimit',
        },
        'pack-plastic-free-cubes': {
          title: 'Stoff-Packwürfel (Keinerlei Einweg-Plastiktüten)',
          reason:
            'Einweg-Plastiktragetaschen sind in ganz Kenia und Tansania gesetzlich streng verboten.',
          regionTagLabel: 'Gesetz Kenia & Tansania',
        },
        'pack-visas-passports': {
          title: 'Reisepass (6 Mon.+), Kenia-eTA & gedruckte Voucher',
          reason:
            'Führen Sie Ausdrucke der Kenia-eTA (sowie Tansania-e-Visum für Serengeti) und Ihrer Hotelbestätigung griffbereit mit.',
          regionTagLabel: 'Einreise & Parktore',
        },
        'pack-crisp-usd-mpesa': {
          title: 'Saubere USD-Scheine (ab 2013), M-Pesa & Ersatzkarte',
          reason:
            'Makellose USD-Noten ab 2013 sind für Tansania-Gebühren und Trinkgelder nötig; M-Pesa und Kreditkarten sind in Kenia üblich.',
          regionTagLabel: 'Grenzgebühren & Trinkgeld',
        },
        'pack-warm-fleece': {
          title: 'Warmes Fleece oder leichte Daunenjacke für 6:00 Uhr',
          reason:
            'Auf den Hochplateaus (Maasai Mara 1.600 m, Serengeti 1.500 m) kühlt es bei Sonnenaufgang im offenen 4x4 auf 12–15°C ab.',
          regionTagLabel: 'Frühpirsch im Hochland',
        },
        'pack-neutral-safari-wear': {
          title: 'Khaki-, Oliv- & Sandtöne (Kein Knallblau / Schwarz)',
          reason:
            'Neutrale Erdtöne fügen sich unauffällig in die Savanne ein und vermeiden Tsetsefliegen in Tsavo oder Tarangire.',
          regionTagLabel: 'Savanne & Waldgebiete',
        },
        'pack-rain-shell': {
          title: 'Leichte atmungsaktive Regenjacke & Regenhülle',
          reason:
            'Ihr gewählter Reisemonat liegt nahe der ostafrikanischen Regenzeit — ein kompakter Regenschutz hält Sie trocken.',
          regionTagLabel: 'Saisonaler Regenschutz',
        },
        'pack-sunhat-sunglasses': {
          title: 'Sonnenhut mit Kinnriemen & polarisierte Sonnenbrille',
          reason:
            'Schützt zuverlässig vor dem Verlust des Hutes im offenen Land Cruiser oder auf dem Holz-Dau vor Wasini.',
          regionTagLabel: 'Offenes Dach & Ozean',
        },
        'pack-reef-water-shoes': {
          title: 'Badeschuhe / Riffschuhe & Mikrofaser-Handtuch',
          reason:
            'Schützt die Füße auf Korallenbänken, beim Dau-Einstieg vor Wasini und beim Schnorcheln in Diani und Watamu.',
          regionTagLabel: 'Diani, Wasini & Watamu',
        },
        'pack-swimwear-resort': {
          title: 'Badekleidung, UV-Shirt & luftiges Leinen für Abende',
          reason:
            'Atmungsaktive Kleidung für warme Tropennachmittage am Indischen Ozean (29–32°C).',
          regionTagLabel: 'Küste Indischer Ozean',
        },
        'pack-waterproof-pouch': {
          title: 'Wasserdichte Handyhülle / 10-L-Drybag',
          reason:
            'Schützt Smartphone und Dokumente vor Gischt während Delfin- und Schnorchelausflügen im Kisite-Marinepark.',
          regionTagLabel: 'Dau- & Schnorchel-Touren',
        },
      },
    },
    carbon: {
      eyebrow: 'Nachhaltige Safari-Planung',
      heading: 'CO₂-Fußabdruck & Öko-Ausgleichsrechner',
      subtitle:
        'Berechnen Sie geschätzte Safari-Emissionen über 4x4-Pirschfahrten, Inlandsflüge und Solar-Lodges — wechseln Sie zum Madaraka Express SGR-Zug oder unterstützen Sie ostafrikanische Naturschutzprojekte.',
      packageLabel: 'Reisepaket wählen',
      travelersLabel: 'Reisende',
      modeLabel: 'Transfer-Option',
      modeStandard: 'Standard Straße / Regionalflug',
      modeSgrEco: 'Madaraka Express SGR Bahn (Öko)',
      sgrUnavailableNote: 'Diese grenzüberschreitende Route nutzt 4x4 und Buschflug statt Kenias SGR-Bahn.',
      sgrSavingsBadge: (kg) => `Spart ${kg} kg CO₂e per SGR-Zug`,
      perGuestLabel: 'Pro Gast (geschätzt)',
      groupTotalLabel: 'Gruppen-Bilanz',
      netFootprintLabel: 'Netto nach Ausgleich',
      treesEquivalent: (count) => `Entspricht ca. ${count} Savannenbäumen/Jahr`,
      breakdownTitle: 'Emissions-Aufschlüsselung (kg CO₂e)',
      driveLabel: '4x4 Pirschfahrten',
      transitLabel: 'Flug / SGR-Transfer',
      lodgingLabel: 'Lodges & Solar-Camps',
      offsetsHeading: 'Ostafrikanische Ausgleichsprojekte wählen',
      offsetsSubtitle: 'Optionale Naturschutz-Beiträge pro Gast:',
      offsetPerGuest: (kg) => `-${kg} kg CO₂e / Gast`,
      netAfterOffsetsLabel: 'Verbleibende Netto-Emissionen',
      ecoBookBtn: 'Öko-Plan in Buchung übernehmen',
      offsets: {
        'mara-reforestation': {
          title: 'Aufforstung am Mara-Fluss & Mau-Wald',
          location: 'Maasai-Mara-Becken, Kenia',
          impactNote: 'Pflanzt einheimische Akazien entlang wichtiger Wildkorridore.',
        },
        'wasini-mangrove-reef': {
          title: 'Wasini & Gazi Blue-Carbon Mangroven-Schutz',
          location: 'Südküste, Kenia',
          impactNote: 'Schützt Korallenriffe und maritime CO₂-Speicher.',
        },
        'tsavo-solar-water': {
          title: 'Tsavo Solar-Wasserstellen & Wildschutz-Patrouillen',
          location: 'Tsavo-Ökosystem, Kenia',
          impactNote: 'Ersetzt Dieselpumpen durch saubere Solarenergie.',
        },
      },
    },
  },
};

export function getTranslations(language: LanguageCode): TranslationDictionary {
  return TRANSLATIONS[language] ?? TRANSLATIONS.en;
}
