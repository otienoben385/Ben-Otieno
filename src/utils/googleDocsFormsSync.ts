import { CONTACT_EMAIL, TOUR_PACKAGES, WHATSAPP_NUMBER, type TourPackage } from '../data/tours';
import type { AgentWorkforceExecutionRecord } from '../server/safariAgentTypes';
import { GoogleWorkspaceApiError } from './googleSheetsSync';

export interface DriveWorkspaceFile {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface ParsedGoogleDoc {
  documentId: string;
  title: string;
  textContent: string;
  documentUrl: string;
}

export interface GoogleFormQuestionSummary {
  questionId: string;
  title: string;
}

export interface ParsedGoogleFormSummary {
  formId: string;
  title: string;
  description?: string;
  responderUri?: string;
  editUrl: string;
  questions: GoogleFormQuestionSummary[];
  responsesCount: number;
  importedLeadRecords: AgentWorkforceExecutionRecord[];
}

export function sanitizeGoogleDocIdInput(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';
  const urlMatch = /\/document\/d\/([a-zA-Z0-9-_]+)/.exec(trimmed);
  if (urlMatch?.[1]) return urlMatch[1];
  return trimmed.replace(/[^a-zA-Z0-9-_]/g, '');
}

export function sanitizeGoogleFormIdInput(rawInput: string): string {
  const trimmed = rawInput.trim();
  if (!trimmed) return '';
  const urlMatch = /\/forms\/d\/(?:e\/)?([a-zA-Z0-9-_]+)/.exec(trimmed);
  if (urlMatch?.[1]) return urlMatch[1];
  return trimmed.replace(/[^a-zA-Z0-9-_]/g, '');
}

function buildDriveFilesListUrl(mimeType: string, searchQuery = ''): string {
  const cleanSearch = searchQuery.trim().replace(/['\\]/g, '');
  const clauses = [`mimeType='${mimeType}'`, 'trashed=false'];
  if (cleanSearch.length > 0) {
    clauses.push(`name contains '${cleanSearch}'`);
  }
  const params = new URLSearchParams({
    q: clauses.join(' and '),
    orderBy: 'modifiedTime desc',
    pageSize: '20',
    fields: 'files(id,name,modifiedTime,webViewLink)',
  });
  return `https://www.googleapis.com/drive/v3/files?${params.toString()}`;
}

async function parseApiJson<T>(res: Response, fallbackMsg: string): Promise<T> {
  const payload = (await res.json().catch(() => null)) as
    | { error?: { message?: string } }
    | null;
  if (!res.ok) {
    const detail = payload?.error?.message ?? `${fallbackMsg} (HTTP ${res.status})`;
    throw new GoogleWorkspaceApiError(detail, res.status);
  }
  return payload as T;
}

export function extractTextFromGoogleDoc(rawDoc: unknown): ParsedGoogleDoc {
  const docObj = (rawDoc && typeof rawDoc === 'object' ? rawDoc : {}) as {
    documentId?: string;
    title?: string;
    body?: {
      content?: Array<{
        paragraph?: {
          elements?: Array<{ textRun?: { content?: string } }>;
        };
      }>;
    };
  };

  const documentId = docObj.documentId ?? '';
  const title = docObj.title ?? 'Untitled Document';
  const chunks: string[] = [];

  for (const block of docObj.body?.content ?? []) {
    if (!block.paragraph?.elements) continue;
    const line = block.paragraph.elements
      .map((el) => el.textRun?.content ?? '')
      .join('');
    if (line.trim().length > 0) {
      chunks.push(line.replace(/\n+$/, ''));
    }
  }

  return {
    documentId,
    title,
    textContent: chunks.join('\n'),
    documentUrl: documentId
      ? `https://docs.google.com/document/d/${encodeURIComponent(documentId)}/edit`
      : '',
  };
}

export function buildSafariProposalDocContent(params: {
  pkg: TourPackage;
  travelers: number;
  travelDate: string;
  guestName?: string;
}): { title: string; bodyText: string } {
  const safeTravelers = Math.max(1, Math.min(20, Math.round(params.travelers || 2)));
  const totalUsd = params.pkg.priceUsd * safeTravelers;
  const depositUsd = Math.round(totalUsd * 0.3);
  const guestLabel = params.guestName?.trim() || 'Valued Safari Guest';

  const title = `Cradle & Trails Proposal — ${params.pkg.title} (${guestLabel})`;
  const lines = [
    'CRADLE AND TRAILS TOURS LTD — BESPOKE SAFARI PROPOSAL',
    `Prepared For: ${guestLabel}`,
    `Package: ${params.pkg.title} (${params.pkg.durationLabel} · ${params.pkg.regionLabel})`,
    `Target Travel Date: ${params.travelDate} · Travelers: ${safeTravelers}`,
    '',
    'PACKAGE OVERVIEW & HIGHLIGHTS',
    params.pkg.summary,
    ...params.pkg.highlights.map((h) => `• ${h}`),
    '',
    'ESTIMATED INVESTMENT (USD)',
    `Base Rate: $${params.pkg.priceUsd} per traveler × ${safeTravelers} = $${totalUsd} USD`,
    `30% Deposit to Confirm Lodges & Permits: $${depositUsd} USD`,
    `Optional Private Room Upgrade: +$${params.pkg.privateUpgradePerGuestUsd} per traveler`,
    '',
    'OPERATIONS & CONCIERGE DESK',
    `Mombasa & Nairobi Operations · Email: ${CONTACT_EMAIL} · WhatsApp: +${WHATSAPP_NUMBER}`,
  ];

  return { title, bodyText: lines.join('\n') };
}

export async function listUserGoogleDocs(
  accessToken: string,
  searchQuery = ''
): Promise<DriveWorkspaceFile[]> {
  const url = buildDriveFilesListUrl(
    'application/vnd.google-apps.document',
    searchQuery
  );
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await parseApiJson<{ files?: DriveWorkspaceFile[] }>(
    res,
    'Unable to list Google Docs'
  );
  return Array.isArray(data.files) ? data.files : [];
}

export async function fetchGoogleDocContent(
  accessToken: string,
  documentIdInput: string
): Promise<ParsedGoogleDoc> {
  const cleanId = sanitizeGoogleDocIdInput(documentIdInput);
  if (!cleanId) {
    throw new GoogleWorkspaceApiError('Please provide a valid Google Doc ID or URL.', 400);
  }
  const res = await fetch(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(cleanId)}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  const raw = await parseApiJson<unknown>(res, 'Unable to read Google Doc');
  return extractTextFromGoogleDoc(raw);
}

export async function createSafariProposalGoogleDoc(params: {
  accessToken: string;
  title: string;
  bodyText: string;
}): Promise<ParsedGoogleDoc> {
  const createRes = await fetch('https://docs.googleapis.com/v1/documents', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ title: params.title }),
  });
  const created = await parseApiJson<{ documentId?: string; title?: string }>(
    createRes,
    'Unable to create Google Doc'
  );
  const docId = created.documentId;
  if (!docId) {
    throw new GoogleWorkspaceApiError('Google Docs did not return a documentId.', 500);
  }

  const updateRes = await fetch(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(docId)}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            insertText: {
              location: { index: 1 },
              text: `${params.bodyText}\n`,
            },
          },
        ],
      }),
    }
  );
  await parseApiJson<unknown>(updateRes, 'Unable to populate Google Doc text');

  return fetchGoogleDocContent(params.accessToken, docId);
}

export function parseGoogleFormAndResponses(
  formId: string,
  rawForm: unknown,
  rawResponses: unknown
): ParsedGoogleFormSummary {
  const formObj = (rawForm && typeof rawForm === 'object' ? rawForm : {}) as {
    formId?: string;
    info?: { title?: string; description?: string };
    responderUri?: string;
    items?: Array<{
      title?: string;
      questionItem?: { question?: { questionId?: string } };
    }>;
  };

  const resolvedId = formObj.formId ?? formId;
  const questions: GoogleFormQuestionSummary[] = [];
  const qMap = new Map<string, string>();

  for (const item of formObj.items ?? []) {
    const qid = item.questionItem?.question?.questionId;
    const title = item.title?.trim();
    if (qid && title) {
      questions.push({ questionId: qid, title });
      qMap.set(qid, title);
    }
  }

  const respList =
    rawResponses &&
    typeof rawResponses === 'object' &&
    Array.isArray((rawResponses as { responses?: unknown[] }).responses)
      ? ((rawResponses as { responses: unknown[] }).responses as Array<{
          responseId?: string;
          createTime?: string;
          respondentEmail?: string;
          answers?: Record<
            string,
            {
              textAnswers?: { answers?: Array<{ value?: string }> };
            }
          >;
        }>)
      : [];

  const importedLeadRecords: AgentWorkforceExecutionRecord[] = respList.map(
    (resp, index) => {
      let guestName = '';
      let phone = '';
      let email = resp.respondentEmail ?? '';
      let pkgText = '';
      let travelDate = '2026-12-20';
      let travelers = 2;
      const notesParts: string[] = [];

      for (const [qid, answerObj] of Object.entries(resp.answers ?? {})) {
        const qTitle = (qMap.get(qid) ?? '').toLowerCase();
        const val = (answerObj.textAnswers?.answers ?? [])
          .map((a) => a.value ?? '')
          .filter(Boolean)
          .join(', ')
          .trim();
        if (!val) continue;

        if (qTitle.includes('name')) guestName = val;
        else if (qTitle.includes('phone') || qTitle.includes('whatsapp')) phone = val;
        else if (qTitle.includes('email')) email = val;
        else if (qTitle.includes('package') || qTitle.includes('safari')) pkgText = val;
        else if (qTitle.includes('date')) travelDate = val;
        else if (qTitle.includes('guest') || qTitle.includes('traveler')) {
          travelers = Math.max(1, Math.min(20, Number.parseInt(val, 10) || 2));
        } else {
          notesParts.push(`${qMap.get(qid) ?? 'Answer'}: ${val}`);
        }
      }

      const matchedPkg =
        TOUR_PACKAGES.find(
          (p) =>
            p.title.toLowerCase() === pkgText.toLowerCase() ||
            p.id.toLowerCase() === pkgText.toLowerCase()
        ) ?? TOUR_PACKAGES[0];
      const totalUsd = matchedPkg.priceUsd * travelers;
      const ref = `FORM-${(resp.responseId ?? String(index + 1)).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12)}`;

      return {
        id: `form-${ref}`,
        role: 'booking-followup',
        agentName: 'Zuri',
        kind: 'crm_log',
        title: `${guestName || 'Google Form Guest'} · ${pkgText || matchedPkg.title}`,
        summary: `${travelers} guests · ${travelDate} · Google Forms Intake`,
        channel: 'Google Forms Intake',
        createdAt: resp.createTime ?? new Date().toISOString(),
        crmRecord: {
          ref,
          guestName: guestName || 'Google Form Guest',
          contact: phone || 'Google Form Submission',
          email: email || 'pending@guest.inquiry',
          packageId: matchedPkg.id,
          packageTitle: pkgText || matchedPkg.title,
          appsScriptPackageKey: matchedPkg.appsScriptKey,
          travelDate,
          travelers,
          roomPreference: 'shared',
          totalUsd,
          depositUsd: Math.round(totalUsd * 0.3),
          stage: 'new_lead',
          departureCity: 'Mombasa / Nairobi',
          budgetLevel: 'mid-range',
          notes: notesParts.join(' · ') || 'Submitted via Google Forms',
        },
      };
    }
  );

  return {
    formId: resolvedId,
    title: formObj.info?.title ?? 'Untitled Safari Form',
    description: formObj.info?.description,
    responderUri: formObj.responderUri,
    editUrl: `https://docs.google.com/forms/d/${encodeURIComponent(resolvedId)}/edit`,
    questions,
    responsesCount: respList.length,
    importedLeadRecords,
  };
}

export async function listUserGoogleForms(
  accessToken: string,
  searchQuery = ''
): Promise<DriveWorkspaceFile[]> {
  const url = buildDriveFilesListUrl(
    'application/vnd.google-apps.form',
    searchQuery
  );
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = await parseApiJson<{ files?: DriveWorkspaceFile[] }>(
    res,
    'Unable to list Google Forms'
  );
  return Array.isArray(data.files) ? data.files : [];
}

export async function fetchGoogleFormWithResponses(
  accessToken: string,
  formIdInput: string
): Promise<ParsedGoogleFormSummary> {
  const cleanId = sanitizeGoogleFormIdInput(formIdInput);
  if (!cleanId) {
    throw new GoogleWorkspaceApiError('Please provide a valid Google Form ID or URL.', 400);
  }
  const safeId = encodeURIComponent(cleanId);
  const [formRes, respRes] = await Promise.all([
    fetch(`https://forms.googleapis.com/v1/forms/${safeId}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }),
    fetch(`https://forms.googleapis.com/v1/forms/${safeId}/responses`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    }),
  ]);

  const rawForm = await parseApiJson<unknown>(formRes, 'Unable to load Google Form');
  const rawResponses = respRes.ok ? await respRes.json().catch(() => ({})) : {};
  return parseGoogleFormAndResponses(cleanId, rawForm, rawResponses);
}

export async function createSafariInquiryGoogleForm(params: {
  accessToken: string;
  title?: string;
}): Promise<ParsedGoogleFormSummary> {
  const formTitle =
    params.title?.trim() || 'Cradle & Trails Tours — Safari Booking Intake';
  const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      info: {
        title: formTitle,
        documentTitle: formTitle,
      },
    }),
  });
  const created = await parseApiJson<{ formId?: string }>(
    createRes,
    'Unable to create Google Form'
  );
  const formId = created.formId;
  if (!formId) {
    throw new GoogleWorkspaceApiError('Google Forms did not return a formId.', 500);
  }

  const safeId = encodeURIComponent(formId.trim());
  const batchRes = await fetch(
    `https://forms.googleapis.com/v1/forms/${safeId}:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${params.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            updateFormInfo: {
              info: {
                description:
                  'Share your East Africa safari dates, party size, and preferred Kenya or Tanzania parks.',
              },
              updateMask: 'description',
            },
          },
          {
            createItem: {
              item: {
                title: 'Full Name',
                questionItem: {
                  question: { required: true, textQuestion: {} },
                },
              },
              location: { index: 0 },
            },
          },
          {
            createItem: {
              item: {
                title: 'WhatsApp / Phone Number',
                questionItem: {
                  question: { required: true, textQuestion: {} },
                },
              },
              location: { index: 1 },
            },
          },
          {
            createItem: {
              item: {
                title: 'Email Address',
                questionItem: {
                  question: { required: true, textQuestion: {} },
                },
              },
              location: { index: 2 },
            },
          },
          {
            createItem: {
              item: {
                title: 'Preferred Safari Package',
                questionItem: {
                  question: {
                    required: true,
                    choiceQuestion: {
                      type: 'DROP_DOWN',
                      options: TOUR_PACKAGES.map((p) => ({ value: p.title })),
                    },
                  },
                },
              },
              location: { index: 3 },
            },
          },
          {
            createItem: {
              item: {
                title: 'Preferred Travel Date (YYYY-MM-DD)',
                questionItem: {
                  question: { required: false, textQuestion: {} },
                },
              },
              location: { index: 4 },
            },
          },
          {
            createItem: {
              item: {
                title: 'Number of Travelers',
                questionItem: {
                  question: { required: false, textQuestion: {} },
                },
              },
              location: { index: 5 },
            },
          },
        ],
      }),
    }
  );
  await parseApiJson<unknown>(batchRes, 'Unable to add safari intake questions to form');
  return fetchGoogleFormWithResponses(params.accessToken, formId);
}
