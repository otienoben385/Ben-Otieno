import type { BookingFormData, BookingValidationErrors } from './travelLogic';

export type BookingStepId = 'details' | 'preferences' | 'payment';

export type BookingStepStatus = 'completed' | 'current' | 'upcoming' | 'attention';

export interface BookingStepItem {
  id: BookingStepId;
  number: number;
  status: BookingStepStatus;
  completedFields: number;
  totalFields: number;
  hasError: boolean;
}

export interface BookingStepperState {
  steps: BookingStepItem[];
  activeStepId: BookingStepId;
  activeStepNumber: number;
  completedStepsCount: number;
  totalSteps: number;
  progressPercent: number;
  detailsComplete: boolean;
  preferencesComplete: boolean;
  paymentReady: boolean;
  isSubmitted: boolean;
}

export interface ComputeBookingStepperInput {
  formData: BookingFormData;
  preferencesReviewed: boolean;
  isSubmitted: boolean;
  focusedStep?: BookingStepId | null;
  errors?: BookingValidationErrors;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function evaluateDetailsCompletion(formData: BookingFormData): {
  completedFields: number;
  totalFields: number;
  isComplete: boolean;
} {
  const hasName = formData.fullName.trim().length >= 2;
  const digitsOnly = formData.phone.replace(/[^\d+]/g, '');
  const hasPhone = digitsOnly.length >= 7;
  const hasEmail = EMAIL_PATTERN.test(formData.email.trim());

  const completedFields = [hasName, hasPhone, hasEmail].filter(Boolean).length;
  return {
    completedFields,
    totalFields: 3,
    isComplete: completedFields === 3,
  };
}

export function evaluatePreferencesCompletion(formData: BookingFormData): {
  completedFields: number;
  totalFields: number;
  isValid: boolean;
} {
  const hasPackage = formData.packageId.trim().length > 0;
  const hasDate = formData.travelDate.trim().length > 0;
  const hasTravelers =
    Number.isInteger(formData.travelers) &&
    formData.travelers >= 1 &&
    formData.travelers <= 20;

  const completedFields = [hasPackage, hasDate, hasTravelers].filter(Boolean).length;
  return {
    completedFields,
    totalFields: 3,
    isValid: completedFields === 3,
  };
}

export function computeBookingStepperState(
  input: ComputeBookingStepperInput
): BookingStepperState {
  const { formData, preferencesReviewed, isSubmitted, focusedStep, errors } = input;

  const detailsEval = evaluateDetailsCompletion(formData);
  const prefsEval = evaluatePreferencesCompletion(formData);

  const detailsHasError = Boolean(errors?.fullName || errors?.phone || errors?.email);
  const preferencesHasError = Boolean(
    errors?.packageId || errors?.travelDate || errors?.travelers
  );

  const detailsComplete = detailsEval.isComplete;
  const preferencesComplete =
    prefsEval.isValid && (preferencesReviewed || isSubmitted);
  const paymentReady = detailsComplete && prefsEval.isValid;
  const paymentCompleted = isSubmitted;

  let activeStepId: BookingStepId;
  if (isSubmitted) {
    activeStepId = 'payment';
  } else if (detailsHasError) {
    activeStepId = 'details';
  } else if (preferencesHasError) {
    activeStepId = 'preferences';
  } else if (focusedStep) {
    activeStepId = focusedStep;
  } else if (!detailsComplete) {
    activeStepId = 'details';
  } else if (!preferencesComplete) {
    activeStepId = 'preferences';
  } else {
    activeStepId = 'payment';
  }

  const detailsStatus: BookingStepStatus = detailsHasError
    ? 'attention'
    : detailsComplete
      ? 'completed'
      : activeStepId === 'details'
        ? 'current'
        : 'upcoming';

  const preferencesStatus: BookingStepStatus = preferencesHasError
    ? 'attention'
    : preferencesComplete
      ? 'completed'
      : activeStepId === 'preferences'
        ? 'current'
        : 'upcoming';

  const paymentStatus: BookingStepStatus = paymentCompleted
    ? 'completed'
    : activeStepId === 'payment'
      ? 'current'
      : 'upcoming';

  const steps: BookingStepItem[] = [
    {
      id: 'details',
      number: 1,
      status: detailsStatus,
      completedFields: detailsEval.completedFields,
      totalFields: detailsEval.totalFields,
      hasError: detailsHasError,
    },
    {
      id: 'preferences',
      number: 2,
      status: preferencesStatus,
      completedFields: prefsEval.completedFields,
      totalFields: prefsEval.totalFields,
      hasError: preferencesHasError,
    },
    {
      id: 'payment',
      number: 3,
      status: paymentStatus,
      completedFields: paymentCompleted ? 1 : paymentReady ? 1 : 0,
      totalFields: 1,
      hasError: false,
    },
  ];

  const completedStepsCount = [
    detailsComplete,
    preferencesComplete,
    paymentCompleted,
  ].filter(Boolean).length;

  let progressPercent = 0;
  if (isSubmitted) {
    progressPercent = 100;
  } else if (detailsComplete && preferencesComplete) {
    progressPercent = 67;
  } else if (detailsComplete) {
    progressPercent = 33;
  } else {
    progressPercent = Math.round((detailsEval.completedFields / 3) * 33);
  }

  const activeStepNumber =
    activeStepId === 'details' ? 1 : activeStepId === 'preferences' ? 2 : 3;

  return {
    steps,
    activeStepId,
    activeStepNumber,
    completedStepsCount,
    totalSteps: 3,
    progressPercent,
    detailsComplete,
    preferencesComplete,
    paymentReady,
    isSubmitted,
  };
}
