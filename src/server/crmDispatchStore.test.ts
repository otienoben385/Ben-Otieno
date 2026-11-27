import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  clearDeskLogs,
  deleteDeskLog,
  patchDeskLog,
  readDeskLogsFromFile,
  upsertDeskLogs,
} from './crmDispatchStore.ts';
import {
  buildWorkforceQuickCrmLead,
  buildWorkforceQuickDispatch,
} from '../utils/agenticWorkforce.ts';

test('crmDispatchStore persists, patches, deletes, and clears CRM and dispatch records cleanly', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cradle-crm-test-'));
  const storePath = path.join(tmpDir, 'desk-logs.json');

  try {
    assert.deepEqual(readDeskLogsFromFile(storePath), []);

    const lead = buildWorkforceQuickCrmLead({
      guestName: 'Grace Wanjiku',
      contact: '+254 700 123456',
      email: 'grace@example.com',
      packageId: 'coastal-explorer',
      travelers: 3,
      roomPreference: 'shared',
      travelDate: '2026-12-28',
      currency: 'USD',
    });

    const dispatch = buildWorkforceQuickDispatch({
      packageId: 'bush-safari',
      travelDate: '2026-12-29',
      travelers: 3,
      pickupLocation: 'SGR Miritini Terminus',
      pickupTime: '08:00',
      driverName: 'Joseph Karanja',
      guestName: 'Grace Wanjiku',
      flightRef: 'SGR 08:00',
    });

    const inserted = upsertDeskLogs([lead, dispatch], storePath);
    assert.equal(inserted.added.length, 2);
    assert.equal(inserted.records.length, 2);

    const patchedLead = patchDeskLog(
      lead.id,
      { stage: 'deposit_pending', notes: '30% deposit link sent' },
      storePath
    );
    assert.equal(patchedLead.updated?.crmRecord?.stage, 'deposit_pending');
    assert.equal(patchedLead.updated?.crmRecord?.notes, '30% deposit link sent');

    const patchedDispatch = patchDeskLog(
      dispatch.id,
      { dispatchStatus: 'en_route', driverOrGuide: 'Salim Bakari' },
      storePath
    );
    assert.equal(patchedDispatch.updated?.icsDispatch?.dispatchStatus, 'en_route');
    assert.equal(patchedDispatch.updated?.icsDispatch?.driverOrGuide, 'Salim Bakari');

    const delRes = deleteDeskLog(lead.id, storePath);
    assert.equal(delRes.removed, true);
    assert.equal(delRes.records.length, 1);

    const cleared = clearDeskLogs(storePath);
    assert.deepEqual(cleared, []);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
