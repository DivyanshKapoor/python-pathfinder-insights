import { afterEach, describe, expect, it, vi } from 'vitest';
import { adaptionApi } from '@/services/adaptionApi';

const { getSession } = vi.hoisted(() => ({ getSession: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { auth: { getSession } } }));

afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });

describe('Practice Adaption fallback', () => {
  it('uses an explicitly labeled mock when the provider is unavailable', async () => {
    getSession.mockResolvedValue({ data: { session: { access_token: 'test-session' } } });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ available: false, error: 'Adaption could not complete this request.' })));
    const result = await adaptionApi('range(5) gives 5 numbers', 'range');
    expect(result.adaptationSignal.source).toBe('mock');
    expect(result.adaptationSignal.message).toContain('Live Adaption feedback is unavailable');
    expect(result.confidence).toBe(85);
  });
  it('preserves a genuine live prediction', async () => {
    getSession.mockResolvedValue({ data: { session: { access_token: 'test-session' } } });
    const prediction = { misconception: null, confidence: 73, adaptationSignal: { source: 'adaption', studentId: null, message: 'Explanation is consistent.' }, baseModelConfidence: null };
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json(prediction)));
    expect(await adaptionApi('The loop stops before the stop value.', 'range')).toEqual(prediction);
  });
});