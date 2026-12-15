// GET /api/readonly/v1[/...] — read-only API for the management dashboard's server (contract: netlify/lib/readonly-api.mjs).
// This app keeps no saved records: reply drafts are shown in the signed-in browser only and are never stored, so the
// API offers the app's status metadata only. It never generates, never reads the private configuration and never
// calls the model.
import { createReadonlyApi } from '../lib/readonly-api.mjs';

export const app = {
  id: 'sb-reply-drafter', name: 'Reply Drafter', url: 'https://sb-reply-drafter.netlify.app/',
  savedRecords: 'unavailable',
  notes: ['Reply drafts are not stored by this app; there is no history to report.'],
};

export const readonlyHandler = createReadonlyApi({
  app,
  otherSecrets: ['APP_PASSWORD',  'SESSION_SECRET',  'ANTHROPIC_API_KEY',  'PREVIEW_PASSWORD',  'NETLIFY_AUTH_TOKEN'],
  datasets: {
    status: {
      description: 'What this app does and what it keeps. No saved records exist.',
      query: {},
      pollMinutes: 1440,
      list: async ({ env }) => ({
        data: {
          saved_records: 'unavailable',
          saved_records_reason: 'Reply drafts are shown in the browser only and are not stored.',
          produces: 'reply drafts',
          inputs: 'the post being replied to',
          history_available: false,
          deployment: {
            commit_ref: /^[0-9a-f]{7,40}$/.test(env.COMMIT_REF || '') ? env.COMMIT_REF.slice(0, 12) : null,
            context: ['production', 'deploy-preview', 'branch-deploy', 'dev'].includes(env.CONTEXT) ? env.CONTEXT : null,
          },
        },
        status_reasons: ['no_saved_records'],
      }),
    },
  },
});

export default async (req) => readonlyHandler(req, process.env);
export const config = { path: ['/api/readonly/v1', '/api/readonly/v1/*'] };
