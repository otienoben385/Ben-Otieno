import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {
  evaluateStartupPreflight,
  formatEnvPreview,
  inspectEnvironmentStatus,
  inspectModuleResolutions,
  parseTypeScriptOutput,
} from './diagnostics';

test('formatEnvPreview masks secret API keys without exposing raw secrets', () => {
  const sampleSecret = 'AIzaSySuperSecretKey1234567890';
  const secretResult = formatEnvPreview(sampleSecret, true);
  assert.equal(secretResult.configured, true);
  assert.ok(!secretResult.preview.includes('SuperSecretKey'));
  assert.ok(secretResult.preview.includes('AIza'));
  assert.ok(secretResult.preview.includes(`${sampleSecret.length} chars`));

  const unsetSecret = formatEnvPreview('', true, 'Optional');
  assert.equal(unsetSecret.configured, false);
  assert.equal(unsetSecret.preview, 'Unset (Optional)');
});

test('inspectEnvironmentStatus reports expected scope and boolean availability', () => {
  const status = inspectEnvironmentStatus({
    GEMINI_API_KEY: 'test-gemini-secret-key-xyz',
    VITE_GOOGLE_MAPS_API_KEY: '',
    PORT: '3000',
    DISABLE_HMR: 'true',
  });

  const gemini = status.find((item) => item.key === 'GEMINI_API_KEY');
  const maps = status.find((item) => item.key === 'VITE_GOOGLE_MAPS_API_KEY');
  const mapId = status.find((item) => item.key === 'VITE_GOOGLE_MAPS_MAP_ID');

  assert.equal(gemini?.configured, true);
  assert.equal(gemini?.scope, 'server');
  assert.ok(!gemini?.preview.includes('secret-key-xyz'));

  assert.equal(maps?.configured, false);
  assert.equal(maps?.scope, 'client');

  assert.equal(mapId?.configured, false);
  assert.ok(mapId?.preview.includes('DEMO_MAP_ID'));
});

test('parseTypeScriptOutput extracts file, line, column, TS error code, and message cleanly', () => {
  const sampleOutput = [
    'src/App.tsx(12,24): error TS2307: Cannot find module \'./components/MissingWidget\' or its corresponding type declarations.',
    'server.ts:45:9 - error TS2304: Cannot find name \'undefinedHelper\'.',
  ].join('\n');

  const parsed = parseTypeScriptOutput(sampleOutput);
  assert.equal(parsed.length, 2);

  assert.equal(parsed[0].file, 'src/App.tsx');
  assert.equal(parsed[0].line, 12);
  assert.equal(parsed[0].column, 24);
  assert.equal(parsed[0].code, 'TS2307');
  assert.equal(parsed[0].severity, 'error');
  assert.ok(parsed[0].message.includes('MissingWidget'));

  assert.equal(parsed[1].file, 'server.ts');
  assert.equal(parsed[1].line, 45);
  assert.equal(parsed[1].code, 'TS2304');
});

test('inspectModuleResolutions resolves core workspace packages and entry files', () => {
  const projectRoot = path.resolve(process.cwd());
  const modules = inspectModuleResolutions(projectRoot);

  const reactMod = modules.find((m) => m.specifier === 'react');
  const viteMod = modules.find((m) => m.specifier === 'vite');
  const serverFile = modules.find((m) => m.specifier === 'server.ts');

  assert.equal(reactMod?.resolved, true);
  assert.ok(reactMod?.resolvedPath?.includes('react'));
  assert.equal(viteMod?.resolved, true);
  assert.equal(serverFile?.resolved, true);
});

test('evaluateStartupPreflight detects missing node_modules, vite init failure, and missing allowedHosts', () => {
  const checks = evaluateStartupPreflight({
    projectRoot: '/tmp/fake-project',
    port: 3000,
    viteInitStatus: 'failed',
    viteInitError: 'Cannot find package vite imported from server.ts',
    moduleResolutions: [
      {
        specifier: 'node_modules',
        kind: 'directory',
        resolved: false,
        resolvedPath: null,
        error: 'Missing directory: node_modules',
      },
      {
        specifier: 'vite',
        kind: 'npm-package',
        resolved: false,
        resolvedPath: null,
        error: "Cannot resolve module 'vite'",
      },
    ],
    envStatus: inspectEnvironmentStatus({}),
    viteConfigContent: 'export default defineConfig({});',
  });

  const nodeModulesCheck = checks.find((c) => c.id === 'node-modules');
  const viteCheck = checks.find((c) => c.id === 'vite-middleware');
  const hostCheck = checks.find((c) => c.id === 'vite-allowed-hosts');

  assert.equal(nodeModulesCheck?.status, 'fail');
  assert.equal(viteCheck?.status, 'fail');
  assert.ok(viteCheck?.detail.includes('Cannot find package vite'));
  assert.equal(hostCheck?.status, 'warn');
});
