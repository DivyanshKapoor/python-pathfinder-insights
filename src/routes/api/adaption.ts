import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/api/adaption')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleAdaption } = await import('@/lib/adaption.server');
        return handleAdaption(request, {
          SUPABASE_URL: process.env['SUPABASE_URL'],
          SUPABASE_PUBLISHABLE_KEY: process.env['SUPABASE_PUBLISHABLE_KEY'],
          ADAPTION_API_KEY: process.env['ADAPTION_API_KEY'],
          ADAPTION_MODEL_ID: process.env['ADAPTION_MODEL_ID'],
        });
      },
    },
  },
});