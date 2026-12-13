/** Credentials stay on the server. Public practice keeps an explicitly labeled mock fallback. */
import { mockAdaption, getMockStudentId } from './mockAdaption';
import { supabase } from '@/integrations/supabase/client';

export const getStudentId = getMockStudentId;

export async function adaptionApi(explanation, concept = 'loops') {
  let reason = 'Sign in to request live Adaption feedback.';
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const response = await fetch('/api/adaption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ explanation, concept }),
        signal: AbortSignal.timeout(45_000),
      });
      if (response.ok) {
        const result = await response.json();
        if (result.available !== false && result.adaptationSignal?.source === 'adaption') return result;
      }
      reason = 'Live Adaption feedback is unavailable. This is a mock keyword demo.';
    }
  } catch {
    reason = 'Live Adaption feedback is unavailable. This is a mock keyword demo.';
  }
  const result = mockAdaption(explanation);
  return { ...result, adaptationSignal: { ...result.adaptationSignal, message: `${reason} ${result.adaptationSignal.message}` } };
}

export default adaptionApi;
