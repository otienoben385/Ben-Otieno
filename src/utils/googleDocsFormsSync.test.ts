import assert from 'node:assert/strict';
import test from 'node:test';
import { TOUR_PACKAGES } from '../data/tours';
import {
  buildSafariProposalDocContent,
  extractTextFromGoogleDoc,
  parseGoogleFormAndResponses,
  sanitizeGoogleDocIdInput,
  sanitizeGoogleFormIdInput,
} from './googleDocsFormsSync';

test('sanitizeGoogleDocIdInput and sanitizeGoogleFormIdInput extract document and form IDs cleanly', () => {
  assert.equal(
    sanitizeGoogleDocIdInput('https://docs.google.com/document/d/1DocAbc_123/edit'),
    '1DocAbc_123'
  );
  assert.equal(
    sanitizeGoogleFormIdInput('https://docs.google.com/forms/d/1FormXyz-789/viewform'),
    '1FormXyz-789'
  );
});

test('buildSafariProposalDocContent and extractTextFromGoogleDoc format and parse proposals', () => {
  const proposal = buildSafariProposalDocContent({
    pkg: TOUR_PACKAGES[0],
    travelers: 3,
    travelDate: '2026-12-24',
    guestName: 'Grace Wanjiku',
  });
  assert.ok(proposal.title.includes('Grace Wanjiku'));
  assert.ok(proposal.bodyText.includes('30% Deposit'));

  const parsed = extractTextFromGoogleDoc({
    documentId: 'doc-123',
    title: proposal.title,
    body: {
      content: [
        { paragraph: { elements: [{ textRun: { content: 'Line 1\n' } }] } },
        { paragraph: { elements: [{ textRun: { content: 'Line 2\n' } }] } },
      ],
    },
  });
  assert.equal(parsed.documentId, 'doc-123');
  assert.equal(parsed.textContent, 'Line 1\nLine 2');
});

test('parseGoogleFormAndResponses converts Google Form submissions into CRM leads', () => {
  const summary = parseGoogleFormAndResponses(
    'form-abc',
    {
      formId: 'form-abc',
      info: { title: 'Safari Intake Form' },
      responderUri: 'https://docs.google.com/forms/d/form-abc/viewform',
      items: [
        { title: 'Full Name', questionItem: { question: { questionId: 'q1' } } },
        { title: 'WhatsApp / Phone Number', questionItem: { question: { questionId: 'q2' } } },
        { title: 'Preferred Safari Package', questionItem: { question: { questionId: 'q3' } } },
        { title: 'Number of Travelers', questionItem: { question: { questionId: 'q4' } } },
      ],
    },
    {
      responses: [
        {
          responseId: 'resp-999',
          createTime: '2026-11-27T11:00:00Z',
          respondentEmail: 'lina@example.com',
          answers: {
            q1: { textAnswers: { answers: [{ value: 'Lina Mwangi' }] } },
            q2: { textAnswers: { answers: [{ value: '+254700112233' }] } },
            q3: { textAnswers: { answers: [{ value: TOUR_PACKAGES[0].title }] } },
            q4: { textAnswers: { answers: [{ value: '4' }] } },
          },
        },
      ],
    }
  );

  assert.equal(summary.questions.length, 4);
  assert.equal(summary.responsesCount, 1);
  assert.equal(summary.importedLeadRecords.length, 1);
  assert.equal(summary.importedLeadRecords[0].crmRecord?.guestName, 'Lina Mwangi');
  assert.equal(summary.importedLeadRecords[0].crmRecord?.travelers, 4);
  assert.equal(summary.importedLeadRecords[0].crmRecord?.email, 'lina@example.com');
});
