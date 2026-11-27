import {
  collection,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { TOUR_PACKAGES } from '../data/tours';
import type { AgentWorkforceExecutionRecord } from '../server/safariAgentTypes';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import type { CurrencyCode } from './travelLogic';

export const ADMIN_WORKSPACE_EMAILS = new Set([
  'otienoben385@gmail.com',
  'cradleandtrailstours@gmail.com',
]);

export function sanitizeFirestoreDocId(raw: string, fallback = 'doc'): string {
  const clean = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  return clean.length >= 1 ? clean : fallback;
}

export function isVerifiedAdminUser(user: User | null | undefined): boolean {
  if (!user || !user.emailVerified || !user.email) return false;
  return ADMIN_WORKSPACE_EMAILS.has(user.email.trim().toLowerCase());
}

export interface SanitizedUserProfilePayload {
  uid: string;
  displayName: string;
  preferredCurrency: CurrencyCode;
  referralCode?: string;
  savedPackageIds: string[];
}

export function sanitizeUserProfileForBlueprint(params: {
  uid: string;
  displayName?: string | null;
  preferredCurrency: CurrencyCode;
  referralCode?: string;
  savedPackageIds: string[];
}): SanitizedUserProfilePayload {
  const cleanUid = sanitizeFirestoreDocId(params.uid, 'user');
  const cleanName = (params.displayName ?? '').trim().slice(0, 120) || 'Safari Traveler';
  const cleanCurrency: CurrencyCode =
    params.preferredCurrency === 'KES' ||
    params.preferredCurrency === 'EUR' ||
    params.preferredCurrency === 'GBP'
      ? params.preferredCurrency
      : 'USD';
  const cleanReferral = (params.referralCode ?? '').trim().slice(0, 24);
  const cleanSaved = Array.from(
    new Set(
      params.savedPackageIds
        .map((id) => id.trim().slice(0, 80))
        .filter((id) => id.length > 0)
    )
  ).slice(0, 15);

  return {
    uid: cleanUid,
    displayName: cleanName,
    preferredCurrency: cleanCurrency,
    ...(cleanReferral ? { referralCode: cleanReferral } : {}),
    savedPackageIds: cleanSaved,
  };
}

export interface SanitizedBookingLeadPayload {
  ownerUid: string;
  ref: string;
  guestName: string;
  contact: string;
  email: string;
  packageId: string;
  packageTitle: string;
  travelDate: string;
  travelers: number;
  roomPreference: 'shared' | 'private';
  totalUsd: number;
  depositUsd: number;
  stage:
    | 'new_lead'
    | 'quote_sent'
    | 'deposit_pending'
    | 'confirmed_dispatch'
    | 'completed'
    | 'campaign_ready';
  departureCity?: string;
  notes?: string;
}

export function sanitizeBookingLeadForBlueprint(
  ownerUid: string,
  record: AgentWorkforceExecutionRecord
): SanitizedBookingLeadPayload | null {
  const crm = record.crmRecord;
  if (!crm) return null;

  const cleanUid = sanitizeFirestoreDocId(ownerUid, 'user');
  const cleanRef = sanitizeFirestoreDocId(crm.ref || record.id, 'CTT-LEAD').slice(0, 64);
  const validRef = cleanRef.length >= 2 ? cleanRef : `CTT-${cleanRef}`;
  const cleanDeparture = (crm.departureCity ?? '').trim().slice(0, 120);
  const cleanNotes = (crm.notes ?? '').trim().slice(0, 1000);

  return {
    ownerUid: cleanUid,
    ref: validRef,
    guestName: (crm.guestName || 'Safari Guest').trim().slice(0, 120) || 'Safari Guest',
    contact: (crm.contact || 'Website').trim().slice(0, 80) || 'Website',
    email: (crm.email || 'pending@guest.inquiry').trim().slice(0, 180) || 'pending@guest.inquiry',
    packageId: (crm.packageId || TOUR_PACKAGES[0].id).trim().slice(0, 80),
    packageTitle: (crm.packageTitle || TOUR_PACKAGES[0].title).trim().slice(0, 140),
    travelDate: (crm.travelDate || '2026-12-20').trim().slice(0, 20),
    travelers: Math.max(1, Math.min(20, Math.round(crm.travelers || 2))),
    roomPreference: crm.roomPreference === 'private' ? 'private' : 'shared',
    totalUsd: Math.max(0, Math.min(1000000, Math.round(crm.totalUsd || 0))),
    depositUsd: Math.max(0, Math.min(1000000, Math.round(crm.depositUsd || 0))),
    stage: crm.stage,
    ...(cleanDeparture ? { departureCity: cleanDeparture } : {}),
    ...(cleanNotes ? { notes: cleanNotes } : {}),
  };
}

export async function persistUserProfileToFirestore(params: {
  user: User;
  preferredCurrency: CurrencyCode;
  referralCode?: string;
  savedPackageIds: string[];
}): Promise<void> {
  if (!params.user.emailVerified) return;
  const uid = sanitizeFirestoreDocId(params.user.uid);
  const payload = sanitizeUserProfileForBlueprint({
    uid,
    displayName: params.user.displayName,
    preferredCurrency: params.preferredCurrency,
    referralCode: params.referralCode,
    savedPackageIds: params.savedPackageIds,
  });

  const userPath = `users/${uid}`;
  try {
    await setDoc(
      doc(db, 'users', uid),
      {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }

  if (params.user.email) {
    const privatePath = `users/${uid}/private/contact`;
    try {
      await setDoc(
        doc(db, 'users', uid, 'private', 'contact'),
        {
          uid,
          email: params.user.email.trim().slice(0, 180),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, privatePath);
    }
  }
}

export async function persistBookingLeadToFirestore(params: {
  user: User;
  record: AgentWorkforceExecutionRecord;
}): Promise<void> {
  if (!params.user.emailVerified) return;
  const payload = sanitizeBookingLeadForBlueprint(params.user.uid, params.record);
  if (!payload) return;

  const docPath = `bookingLeads/${payload.ref}`;
  try {
    await setDoc(
      doc(db, 'bookingLeads', payload.ref),
      {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
}

export function subscribeFirestoreBookingLeads(params: {
  user: User;
  onRecords: (records: AgentWorkforceExecutionRecord[]) => void;
}): Unsubscribe {
  const path = 'bookingLeads';
  const isAdmin = isVerifiedAdminUser(params.user);
  const q = isAdmin
    ? query(collection(db, path))
    : query(collection(db, path), where('ownerUid', '==', params.user.uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const records: AgentWorkforceExecutionRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Partial<SanitizedBookingLeadPayload>;
        if (!data.ref || !data.packageId || !data.packageTitle) return;
        const matchedPkg =
          TOUR_PACKAGES.find((p) => p.id === data.packageId) ?? TOUR_PACKAGES[0];
        records.push({
          id: `fs-${data.ref}`,
          role: 'booking-followup',
          agentName: 'Zuri',
          kind: 'crm_log',
          title: `${data.guestName ?? 'Safari Guest'} · ${data.packageTitle}`,
          summary: `Ref ${data.ref} · ${data.travelers ?? 2} guests on ${data.travelDate ?? '2026-12-20'}`,
          channel: 'Firestore Sync',
          createdAt: new Date().toISOString(),
          crmRecord: {
            ref: data.ref,
            guestName: data.guestName ?? 'Safari Guest',
            contact: data.contact ?? 'Website',
            email: data.email ?? 'pending@guest.inquiry',
            packageId: data.packageId,
            packageTitle: data.packageTitle,
            appsScriptPackageKey: matchedPkg.appsScriptKey,
            travelDate: data.travelDate ?? '2026-12-20',
            travelers: data.travelers ?? 2,
            roomPreference: data.roomPreference === 'private' ? 'private' : 'shared',
            totalUsd: data.totalUsd ?? 0,
            depositUsd: data.depositUsd ?? 0,
            stage: data.stage ?? 'new_lead',
            departureCity: data.departureCity ?? 'Mombasa / Nairobi',
            budgetLevel: data.roomPreference === 'private' ? 'luxury' : 'mid-range',
            notes: data.notes ?? '',
          },
        });
      });
      params.onRecords(records);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}
