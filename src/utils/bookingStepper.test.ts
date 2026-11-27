import test from 'node:test';
import assert from 'node:assert/strict';
import { computeBookingStepperState } from './bookingStepper';
import type { BookingFormData } from './travelLogic';

const BASE_FORM: BookingFormData = {
  fullName: '',
  phone: '',
  email: '',
  packageId: 'serengeti-tanzania',
  travelDate: '2026-12-20',
  travelers: 2,
  roomPreference: 'shared',
  message: '',
};

test('booking stepper starts on Details (step 1) with 0% progress when contact fields are empty', () => {
  const state = computeBookingStepperState({
    formData: BASE_FORM,
    preferencesReviewed: false,
    isSubmitted: false,
  });

  assert.equal(state.activeStepId, 'details');
  assert.equal(state.activeStepNumber, 1);
  assert.equal(state.completedStepsCount, 0);
  assert.equal(state.progressPercent, 0);
  assert.equal(state.steps[0].status, 'current');
  assert.equal(state.steps[1].status, 'upcoming');
  assert.equal(state.steps[2].status, 'upcoming');
});

test('booking stepper advances to partial progress inside Details before advancing to Preferences', () => {
  const partial = computeBookingStepperState({
    formData: {
      ...BASE_FORM,
      fullName: 'Amina Hassan',
    },
    preferencesReviewed: false,
    isSubmitted: false,
  });

  assert.equal(partial.activeStepId, 'details');
  assert.equal(partial.steps[0].completedFields, 1);
  assert.equal(partial.progressPercent, 11);

  const completedDetails = computeBookingStepperState({
    formData: {
      ...BASE_FORM,
      fullName: 'Amina Hassan',
      phone: '+254 799 558 380',
      email: 'amina@example.com',
    },
    preferencesReviewed: false,
    isSubmitted: false,
  });

  assert.equal(completedDetails.detailsComplete, true);
  assert.equal(completedDetails.activeStepId, 'preferences');
  assert.equal(completedDetails.activeStepNumber, 2);
  assert.equal(completedDetails.completedStepsCount, 1);
  assert.equal(completedDetails.progressPercent, 33);
  assert.equal(completedDetails.steps[0].status, 'completed');
  assert.equal(completedDetails.steps[1].status, 'current');
  assert.equal(completedDetails.steps[2].status, 'upcoming');
});

test('booking stepper advances to Payment (step 3) once Details and Preferences are complete, and reaches 100% on submission', () => {
  const readyForPayment = computeBookingStepperState({
    formData: {
      ...BASE_FORM,
      fullName: 'Amina Hassan',
      phone: '+254 799 558 380',
      email: 'amina@example.com',
    },
    preferencesReviewed: true,
    isSubmitted: false,
  });

  assert.equal(readyForPayment.activeStepId, 'payment');
  assert.equal(readyForPayment.activeStepNumber, 3);
  assert.equal(readyForPayment.completedStepsCount, 2);
  assert.equal(readyForPayment.progressPercent, 67);
  assert.equal(readyForPayment.paymentReady, true);
  assert.equal(readyForPayment.steps[0].status, 'completed');
  assert.equal(readyForPayment.steps[1].status, 'completed');
  assert.equal(readyForPayment.steps[2].status, 'current');

  const submitted = computeBookingStepperState({
    formData: {
      ...BASE_FORM,
      fullName: 'Amina Hassan',
      phone: '+254 799 558 380',
      email: 'amina@example.com',
    },
    preferencesReviewed: true,
    isSubmitted: true,
  });

  assert.equal(submitted.completedStepsCount, 3);
  assert.equal(submitted.progressPercent, 100);
  assert.equal(submitted.steps[0].status, 'completed');
  assert.equal(submitted.steps[1].status, 'completed');
  assert.equal(submitted.steps[2].status, 'completed');
});

test('booking stepper flags attention state and prioritizes step with validation errors', () => {
  const withErrors = computeBookingStepperState({
    formData: BASE_FORM,
    preferencesReviewed: true,
    isSubmitted: false,
    focusedStep: 'payment',
    errors: {
      fullName: 'Name required',
      travelDate: 'Date required',
    },
  });

  assert.equal(withErrors.activeStepId, 'details');
  assert.equal(withErrors.steps[0].status, 'attention');
  assert.equal(withErrors.steps[1].status, 'attention');
});
