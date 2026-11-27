import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTACT_PHONE_TEL,
  DESTINATIONS,
  ESSENTIAL_REQUIREMENTS,
  FAQS,
  GALLERY_PHOTOS,
  SAFARI_MAP_LOCATIONS,
  TESTIMONIALS,
  TOUR_PACKAGES,
  WHATSAPP_NUMBER,
} from '../data/tours';
import {
  SUPPORTED_LANGUAGES,
  getTranslations,
  resolveLanguageCode,
} from './translations';
import { DESTINATION_CIRCUITS } from '../utils/destinationRoutes';
import { OPTIONAL_ADD_ONS } from '../utils/optionalAddOns';
import { PACKING_CATALOG_ITEMS } from '../utils/packingAssistant';

test('resolveLanguageCode normalizes region codes and falls back to en', () => {
  assert.equal(resolveLanguageCode('en'), 'en');
  assert.equal(resolveLanguageCode('sw'), 'sw');
  assert.equal(resolveLanguageCode('sw-KE'), 'sw');
  assert.equal(resolveLanguageCode('fr-FR'), 'fr');
  assert.equal(resolveLanguageCode('de_AT'), 'de');
  assert.equal(resolveLanguageCode('es-ES'), 'en');
  assert.equal(resolveLanguageCode(undefined), 'en');
  assert.equal(resolveLanguageCode(null), 'en');
});

test('all supported languages provide complete translations for packages, destinations, gallery, maps, about, and booking', () => {
  assert.deepEqual(
    SUPPORTED_LANGUAGES.map((l) => l.code),
    ['en', 'sw', 'fr', 'de']
  );

  for (const lang of SUPPORTED_LANGUAGES) {
    const t = getTranslations(lang.code);
    assert.ok(t.nav.packages.length > 0);
    assert.ok(t.hero.titleLine1.length > 0);
    assert.ok(t.booking.heading.length > 0);
    assert.equal(t.about.faqs.length, FAQS.length);
    assert.equal(t.about.testimonials.length, TESTIMONIALS.length);

    for (const pkg of TOUR_PACKAGES) {
      const translatedPkg = t.packages.items[pkg.id];
      assert.ok(translatedPkg, `Missing package translation for ${pkg.id} in ${lang.code}`);
      assert.ok(translatedPkg.title.length > 0);
      assert.ok(translatedPkg.summary.length > 0);
      assert.equal(translatedPkg.itinerary.length, pkg.itinerary.length);
    }

    for (const dest of DESTINATIONS) {
      const translatedDest = t.destinations.items[dest.id];
      assert.ok(translatedDest, `Missing destination translation for ${dest.id} in ${lang.code}`);
      assert.ok(translatedDest.name.length > 0);
      assert.ok(translatedDest.description.length > 0);
    }

    for (const photo of GALLERY_PHOTOS) {
      const translatedGal = t.destinations.galleryItems[photo.id];
      assert.ok(translatedGal, `Missing gallery translation for ${photo.id} in ${lang.code}`);
      assert.ok(translatedGal.title.length > 0);
      assert.ok(translatedGal.location.length > 0);
    }

    for (const loc of SAFARI_MAP_LOCATIONS) {
      const translatedMap = t.maps.items[loc.id];
      assert.ok(translatedMap, `Missing map translation for ${loc.id} in ${lang.code}`);
      assert.ok(translatedMap.name.length > 0);
      assert.ok(translatedMap.tagline.length > 0);
    }

    assert.ok(t.nav.rateLabel.length > 0);
    assert.ok(t.nav.savedTrips.length > 0);
    assert.ok(t.destinations.fromLabel.length > 0);
    assert.ok(t.requirements.heading.length > 0);
    assert.ok(t.savedTrips.heading.length > 0);
    assert.ok(t.concierge.sectionNames.requirements.length > 0);
    assert.ok(t.concierge.sectionNames['saved-trips'].length > 0);
    assert.ok(t.footer.requirementsLink.length > 0);
    assert.ok(t.footer.savedTripsLink.length > 0);
    assert.ok(t.footer.leadershipLink.length > 0);
    assert.ok(t.footer.devDiagnosticsBtn.length > 0);
    assert.ok(t.concierge.sectionNames.leadership.length > 0);
    assert.ok(t.leadership.eyebrow.length > 0);
    assert.ok(t.leadership.heading.length > 0);
    assert.ok(t.leadership.subtitle.length > 20);
    for (const directorId of [
      'ben-otieno',
      'jane-atieno',
      'millicent-atieno',
      'mercy-anyango',
      'alice-obiero',
    ] as const) {
      assert.ok(t.leadership.directors[directorId].role.length > 0);
      assert.ok(t.leadership.directors[directorId].bio.length > 15);
    }
    assert.ok(t.footer.quickCallBtn.length > 0);
    assert.ok(t.footer.quickCallAria.includes('Cradle and Trails Tours'));
    assert.ok(t.footer.quickCallAria.includes('799 558 380'));
    assert.equal(CONTACT_PHONE_TEL, `tel:+${WHATSAPP_NUMBER}`);
    assert.ok(t.destinations.selectClimateAria.length > 0);
    assert.ok(t.destinations.climateHint.length > 0);
    assert.ok(t.weather.eyebrow.length > 0);
    assert.equal(t.weather.dayLabels.length, 4);
    assert.ok(t.weather.rainChanceShort(20).includes('20'));
    for (const condKey of ['clear', 'partly-cloudy', 'scattered-showers', 'coastal-breeze'] as const) {
      assert.ok(t.weather.conditions[condKey].length > 0);
    }
    for (const seasonKey of ['dry-sunny', 'short-rains', 'warm-humid', 'long-rains'] as const) {
      assert.ok(t.weather.seasons[seasonKey].length > 0);
    }
    for (const regionKey of [
      'northern-tanzania',
      'maasai-mara',
      'amboseli-kilimanjaro',
      'tsavo-bush',
      'south-coast',
      'north-coast',
    ] as const) {
      assert.ok(t.weather.regions[regionKey].regionName.length > 0);
      assert.ok(t.weather.regions[regionKey].microclimate.length > 0);
      assert.ok(t.weather.regions[regionKey].packingTip.length > 0);
    }
    assert.ok(t.loyalty.eyebrow.length > 0);
    assert.ok(t.loyalty.heading.length > 0);
    assert.ok(t.loyalty.navbarAria('Savannah Silver', 2).includes('2'));
    assert.ok(t.loyalty.bookingsCountLabel(3).includes('3'));
    assert.ok(t.loyalty.progressNextLabel(1, 'Serengeti Gold').includes('1'));
    for (const tierId of ['explorer', 'silver', 'gold', 'platinum'] as const) {
      assert.ok(t.loyalty.tiers[tierId].name.length > 0);
      assert.ok(t.loyalty.tiers[tierId].shortLabel.length > 0);
      assert.ok(t.loyalty.tiers[tierId].perkHeadline.length > 0);
      assert.ok(t.loyalty.tiers[tierId].perkDescription.length > 0);
      assert.ok(t.loyalty.tiers[tierId].requirementLabel.length > 0);
    }
    assert.ok(t.multiCountry.eyebrow.length > 0);
    assert.ok(t.multiCountry.heading.length > 0);
    assert.ok(t.multiCountry.subtitle.length > 0);
    assert.ok(t.multiCountry.trustBrief.borderTitle.length > 0);
    assert.ok(t.multiCountry.trustBrief.borderBody.includes('Namanga'));
    assert.ok(t.multiCountry.trustBrief.borderBody.includes('Isebania'));
    assert.ok(t.multiCountry.trustBrief.visasHealthTitle.length > 0);
    assert.ok(t.multiCountry.trustBrief.visasHealthBody.length > 0);
    assert.ok(t.multiCountry.tiers['mid-range'].label.length > 0);
    assert.ok(t.multiCountry.tiers['mid-range'].summary.length > 0);
    assert.ok(t.multiCountry.tiers.luxury.label.length > 0);
    assert.ok(t.multiCountry.tiers.luxury.summary.length > 0);
    for (const circuitId of [
      'classic-safari-beach',
      'coastal-kilimanjaro-loop',
      'big-five-gorillas',
      'grand-east-africa-loop',
    ] as const) {
      assert.ok(t.multiCountry.items[circuitId].theme.length > 0);
      assert.ok(t.multiCountry.items[circuitId].countries.length > 0);
      assert.ok(t.multiCountry.items[circuitId].duration.length > 0);
      assert.ok(t.multiCountry.items[circuitId].logisticsNote.length > 0);
      assert.ok(t.multiCountry.items[circuitId].brochurePitch.length > 40);
      assert.ok(t.multiCountry.items[circuitId].inclusions.length >= 4);
      assert.ok(t.multiCountry.items[circuitId].exclusions.length >= 4);
      assert.ok(t.multiCountry.items[circuitId].borderHandover.length > 0);
      assert.ok(t.multiCountry.items[circuitId].visaSummary.length > 0);
      assert.ok(t.multiCountry.items[circuitId].routeStops.length >= 4);
    }
    assert.ok(t.multiCountry.inclusionsTitle.length > 0);
    assert.ok(t.multiCountry.exclusionsTitle.length > 0);
    assert.ok(t.multiCountry.showBrochureBtn(7, 4).includes('7'));
    assert.ok(t.multiCountry.hideBrochureBtn.length > 0);
    assert.ok(t.booking.stepper.navAria.length > 0);
    assert.ok(t.booking.stepper.progressLabel(1, 3, 33).includes('33'));
    assert.ok(t.booking.stepper.completedSummary(67).includes('67'));
    assert.ok(t.booking.stepper.confirmPreferencesBtn.length > 0);
    for (const stepKey of ['details', 'preferences', 'payment'] as const) {
      assert.ok(t.booking.stepper.steps[stepKey].title.length > 0);
      assert.ok(t.booking.stepper.steps[stepKey].subtitle.length > 0);
      assert.ok(t.booking.stepper.steps[stepKey].groupHeading.length > 0);
    }
    for (const statusKey of ['completed', 'current', 'upcoming', 'attention'] as const) {
      assert.ok(t.booking.stepper.statusLabels[statusKey].length > 0);
    }
    for (const req of ESSENTIAL_REQUIREMENTS) {
      const translatedReq = t.requirements.items[req.id];
      assert.ok(translatedReq, `Missing requirement translation for ${req.id} in ${lang.code}`);
      assert.ok(translatedReq.title.length > 0);
      assert.ok(translatedReq.timingLabel.length > 0);
      assert.ok(translatedReq.summary.length > 0);
    }
  }

  assert.equal(getTranslations('sw').nav.packages, 'Vifurushi');
  assert.equal(getTranslations('fr').nav.packages, 'Circuits');
  assert.equal(getTranslations('de').nav.packages, 'Pakete');
});

test('destinations routeMap and packages addOns are fully translated across all 4 languages', () => {
  for (const lang of SUPPORTED_LANGUAGES) {
    const t = getTranslations(lang.code);
    assert.ok(t.destinations.routeMap.heading.length > 0);
    assert.ok(t.destinations.routeMap.bookLegBtn.length > 0);
    for (const circuit of DESTINATION_CIRCUITS) {
      assert.ok(t.destinations.routeMap.circuits[circuit.id].title.length > 0);
      assert.ok(t.destinations.routeMap.circuits[circuit.id].subtitle.length > 0);
      for (const leg of circuit.legs) {
        const legCopy = t.destinations.routeMap.legs[leg.id];
        assert.ok(legCopy, `Missing route leg translation ${leg.id} in ${lang.code}`);
        assert.ok(legCopy.terrainNote.length > 10);
        assert.ok(legCopy.highlightSummary.length > 10);
      }
    }

    assert.ok(t.packages.addOns.heading.length > 0);
    assert.ok(t.packages.addOns.selectedSummaryTitle(2).includes('2'));
    for (const addOn of OPTIONAL_ADD_ONS) {
      const addOnCopy = t.packages.addOns.items[addOn.id];
      assert.ok(addOnCopy, `Missing add-on translation ${addOn.id} in ${lang.code}`);
      assert.ok(addOnCopy.activity.length > 0);
      assert.ok(addOnCopy.location.length > 0);
      assert.ok(addOnCopy.notes.length > 10);
    }

    assert.ok(t.nav.gallery.length > 0);
    assert.ok(t.nav.blog.length > 0);
    assert.ok(t.footer.galleryLink.length > 0);
    assert.ok(t.footer.blogLink.length > 0);
    assert.ok(t.concierge.sectionNames.blog.length > 0);

    assert.ok(t.brochure.buttonLabel.length > 0);
    assert.ok(t.brochure.downloadPdfBtn.length > 0);
    assert.ok(t.brochure.estimatedTotalRow.length > 0);
    assert.ok(t.brochure.deposit30Row.length > 0);

    assert.ok(t.gallerySection.heading.length > 0);
    assert.ok(t.gallerySection.showingCount(4, 6).includes('4'));

    assert.ok(t.blog.heading.length > 0);
    assert.ok(t.blog.readArticleBtn.length > 0);
    for (const articleId of [
      'blog-migration-timing',
      'blog-border-handovers',
      'blog-bush-to-beach',
      'blog-packing-light-flights',
    ]) {
      const art = t.blog.articles[articleId];
      assert.ok(art, `Missing blog translation ${articleId} in ${lang.code}`);
      assert.ok(art.title.length > 0);
      assert.ok(art.paragraphs.length >= 2);
      assert.ok(art.takeaways.length >= 3);
    }

    assert.ok(t.nav.aiAgent.length > 0);
    assert.ok(t.nav.reviews.length > 0);
    assert.ok(t.footer.aiAgentLink.length > 0);
    assert.ok(t.footer.reviewsLink.length > 0);
    assert.ok(t.concierge.sectionNames['ai-agent'].length > 0);
    assert.ok(t.concierge.sectionNames.reviews.length > 0);

    assert.ok(t.about.smartSupportText.length > 20);
    assert.ok(t.about.smartSupportHumanNote.length > 15);
    assert.ok(t.about.smartSupportCta.length > 0);
    assert.ok(t.aiAgent.heading.length > 0);
    assert.equal(t.aiAgent.highlights.length, 3);
    assert.equal(t.aiAgent.starterPrompts.length, 4);
    assert.ok(t.aiAgent.contextBanner(2, 'USD', '2026-12-20').includes('2'));
    for (const roleKey of [
      'inquiry-quote',
      'booking-followup',
      'ops-dispatch',
      'marketing-content',
    ] as const) {
      const roleCopy = t.aiAgent.roles[roleKey];
      assert.ok(roleCopy.title.length > 0);
      assert.ok(roleCopy.agentName.length > 0);
      assert.equal(roleCopy.highlights.length, 3);
      assert.equal(roleCopy.starterPrompts.length, 4);
    }
    assert.ok(t.aiAgent.stackView.downloadKbBtn.length > 0);
    assert.ok(t.aiAgent.stackView.copyPromptBtn.length > 0);
    assert.ok(t.aiAgent.stackView.step1Title.length > 0);
    assert.ok(t.aiAgent.stackView.step4Title.length > 0);
    assert.ok(t.aiAgent.quickActions.departureCityLabel.length > 0);
    assert.ok(t.aiAgent.logView.ownerEmailAlertBtn.length > 0);
    assert.ok(t.aiAgent.logView.ownerWhatsAppAlertBtn.length > 0);
    assert.ok(t.aiAgent.crmDesk.pipelineLeadsLabel.length > 0);
    assert.ok(t.aiAgent.crmDesk.convertToDispatchBtn.length > 0);
    assert.ok(t.aiAgent.crmDesk.stages.confirmed_dispatch.length > 0);
    assert.ok(t.aiAgent.crmDesk.dispatchStatuses.en_route.length > 0);

    assert.ok(t.testimonials.heading.length > 0);
    assert.ok(t.testimonials.basedOnReviews(6).includes('6'));
    assert.ok(t.testimonials.recommendedBadge(95).includes('95'));
    assert.ok(t.testimonials.starAria(5).includes('5'));
    assert.ok(t.testimonials.validation.comment.length > 0);

    assert.ok(t.nav.packing.length > 0);
    assert.ok(t.nav.carbon.length > 0);
    assert.ok(t.nav.converter.title.length > 0);
    assert.ok(t.nav.converter.applyCurrencyBtn.length > 0);
    assert.ok(t.footer.packingLink.length > 0);
    assert.ok(t.footer.carbonLink.length > 0);
    assert.ok(t.concierge.sectionNames.packing.length > 0);
    assert.ok(t.concierge.sectionNames.carbon.length > 0);
    assert.ok(t.maps.flightTracker.heading.length > 0);
    assert.ok(t.maps.flightTracker.applyPickupBtn.length > 0);
    assert.ok(t.multiCountry.builder.timelineHeading.length > 0);
    assert.ok(t.multiCountry.builder.modes['border-handover'].length > 0);
    assert.ok(t.loyalty.referral.heading.length > 0);
    assert.ok(t.loyalty.referral.pointsBadge(150).includes('150'));
    assert.ok(t.carbon.heading.length > 0);
    assert.ok(t.carbon.sgrSavingsBadge(48).includes('48'));
    assert.ok(t.carbon.offsets['mara-reforestation'].title.length > 0);
    assert.ok(t.carbon.offsets['wasini-mangrove-reef'].title.length > 0);
    assert.ok(t.carbon.offsets['tsavo-solar-water'].title.length > 0);
    assert.ok(t.packing.heading.length > 0);
    assert.ok(t.packing.printPreviewBtn.length > 0);
    assert.ok(t.packing.printDisclaimer.includes('799 558 380'));
    assert.ok(t.packing.savedSyncedBanner('Serengeti').includes('Serengeti'));
    assert.ok(t.packing.progressLabel(3, 12, 25).includes('25'));
    for (const item of PACKING_CATALOG_ITEMS) {
      const pItem = t.packing.items[item.id];
      assert.ok(pItem, `Missing packing translation ${item.id} in ${lang.code}`);
      assert.ok(pItem.title.length > 0);
      assert.ok(pItem.reason.length > 10);
      assert.ok(pItem.regionTagLabel.length > 0);
    }
  }
});
