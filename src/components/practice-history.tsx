import { Link } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useStudent } from './student-session';
import { supabase } from '@/integrations/supabase/client';
import { getConcept } from '@/lib/tutor';
export function PracticeHistory() {
 const { user, ready } = useStudent();
 const history = useMutation({ mutationFn: async () => { const { data, error } = await supabase.from('practice_sessions').select('id, concept, explanation, created_at').order('created_at', { ascending: false }).limit(50); if (error) throw error; return data; } });
 return <section className="card private-history"><div className="panel-heading"><h2>Your private practice history</h2><span className="sample-tag">REAL ACTIVITY</span></div><p className="subtle">Your saved explanations are separate from browser mastery below. Practice history does not measure mastery.</p>{!ready ? <p className="subtle">Checking sign-in…</p> : !user ? <Link to="/auth" className="text-button">Sign in to save your practice</Link> : <><button className="button small" disabled={history.isPending} onClick={() => history.mutate()}>{history.isPending ? 'Loading your history…' : 'View saved practice'}</button>{history.isError && <p role="alert" className="form-error">Your history couldn’t load. Please try again.</p>}{history.isSuccess && (history.data.length === 0 ? <p className="history-empty">No saved practice yet. Explain a snippet and choose “Save to my history” to start.</p> : <div className="history-list">{history.data.map(item => <article className="history-item" key={item.id}><div><strong>{getConcept(item.concept).name}</strong><span>{new Date(item.created_at).toLocaleDateString()}</span></div><p>{item.explanation}</p></article>)}</div>)}</>}</section>;
}
