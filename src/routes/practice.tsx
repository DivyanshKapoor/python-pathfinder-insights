import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation } from '@tanstack/react-query';
import { useStudent } from '@/components/student-session';
import { supabase } from '@/integrations/supabase/client';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, Sparkles, CheckCircle2, Lightbulb, RotateCcw, Terminal, AlertTriangle, Target } from 'lucide-react';
import { Page, Code, DemoNotice } from '@/components/site';
import { concepts, getConcept, getQuestion, canSubmit, buildPracticeRecord, meta } from '@/lib/tutor';
import { getMasteryConcept, isCorrectPrediction, PROGRESS_EVENT, recordPracticeProgress, hasAnsweredQuestion } from '@/lib/progress';
import { adaptionApi } from '@/services/adaptionApi';
import type { AdaptionResult } from '@/lib/adaption';

export const Route = createFileRoute('/practice')({
  validateSearch: (s: Record<string, unknown>): { concept?: string; student_id?: string } => ({
    ...(typeof s['concept'] === 'string' ? { concept: s['concept'] } : {}),
    ...(typeof s['student_id'] === 'string' ? { student_id: s['student_id'] } : {}),
  }),
  head: () => meta('Practice Python', 'Explain short Python snippets in your own words and explore guided worked solutions.'),
  component: Practice,
});

function Practice() {
  const { user } = useStudent();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const concept = getConcept(search.concept);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [prediction, setPrediction] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done'>('idle');
  const [correct, setCorrect] = useState<boolean | null>(null);
  const [progressError, setProgressError] = useState(false);
  const [alreadyAnswered, setAlreadyAnswered] = useState(false);
  const [adaptionResult, setAdaptionResult] = useState<AdaptionResult | null>(null);
  const q = getQuestion(concept.id, index);
  const masteryConcept = getMasteryConcept(concept.id);

  const save = useMutation({
    mutationFn: async () => {
      const { data: { user: verified }, error: authError } = await supabase.auth.getUser();
      if (authError || !verified) throw new Error('Please sign in again to save.');
      if (!canSubmit(answer)) throw new Error('Add an explanation before saving.');
      const { error } = await supabase.from('practice_sessions').insert(buildPracticeRecord(verified.id, concept.id, index, answer));
      if (error) throw error;
    },
  });

  function reset() {
    save.reset();
    setAnswer('');
    setPrediction('');
    setStatus('idle');
    setCorrect(null);
    setProgressError(false);
    setAlreadyAnswered(false);
    setAdaptionResult(null);
  }

  async function submit() {
    if (!canSubmit(answer) || !prediction.trim()) return;
    const isCorrect = isCorrectPrediction(prediction, q.output);
    const wasAlreadyAnswered = hasAnsweredQuestion(localStorage, concept.id, index);
    setStatus('loading');
    await new Promise(resolve => setTimeout(resolve, 600));
    try {
      const progressResult = recordPracticeProgress(localStorage, concept.id, isCorrect, index);
      window.dispatchEvent(new Event(PROGRESS_EVENT));
      setProgressError(false);
      setAlreadyAnswered(progressResult.alreadyAnswered);
    } catch {
      setProgressError(true);
    }
    // Call real Adaption API for misconception detection (falls back to mock on error)
    const result = await adaptionApi(answer, concept.id);
    setAdaptionResult(result);
    setCorrect(isCorrect);
    setStatus('done');
  }

  return (
    <Page>
      <section className="container workspace">
        <Link to="/dashboard" className="back-link"><ArrowLeft size={15} /> Your dashboard</Link>
        <DemoNotice />
        <div className="workspace-heading">
          <div>
            <span className="eyebrow">ONE CONCEPT. ONE BREAKTHROUGH.</span>
            <h1>Let’s untangle <span className="serif-word">{concept.name.toLowerCase()}.</span></h1>
            <p>Read. Think. Explain. You’ve got this.</p>
          </div>
          <div className="select-wrap">
            <label htmlFor="concept">Practice concept</label>
            <select
              id="concept"
              value={concept.id}
              onChange={event => {
                reset();
                setIndex(0);
                void navigate({ to: '/practice', search: { ...search, concept: event.target.value } });
              }}
            >
              {concepts.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </div>
        </div>

        <div className="practice-grid">
          <div>
            <div className="practice-code card">
              <div className="panel-heading">
                <span><Terminal size={16} /> A little Python</span>
                <span className="subtle">Question {index + 1}</span>
              </div>
              <Code code={q.code} />
              <div className="code-tip"><Lightbulb size={16} /> Take a moment to trace each iteration.</div>
            </div>
            <div className="think-card tone-lavender">
              <Sparkles size={20} />
              <div><strong>Think out loud.</strong><p>What changes each time? When does the loop stop? Which lines run inside the loop?</p></div>
            </div>
          </div>

          <div className="explanation-card card">
            <span className="eyebrow">YOUR TURN</span>
            <h2>What do you think happens?</h2>
            <div className="prediction-header">
              <label htmlFor="prediction">Predict the exact output. Put each printed line on a new line.</label>
              <button
                type="button"
                className="text-button small"
                onClick={() => setPrediction(q.output)}
                disabled={status !== 'idle'}
                aria-label="Fill in expected output for demo"
              >
                Use expected output
              </button>
            </div>
            <textarea
              id="prediction"
              className="output-prediction"
              placeholder={'1\n2\n3'}
              value={prediction}
              disabled={status !== 'idle'}
              onChange={event => setPrediction(event.target.value)}
            />
            <div className="answer-helper"><span>Exact matches earn +5 mastery.</span><span>Attempts earn +2.</span></div>
            <div className="prediction-header">
              <label htmlFor="explanation">Explain in your own words what this code does.</label>
              <button
                type="button"
                className="text-button small"
                onClick={() => setAnswer('range(5) gives 5 numbers')}
                disabled={status !== 'idle'}
                aria-label="Fill in demo explanation for misconception detection"
              >
                Use demo explanation
              </button>
            </div>
            <textarea
              id="explanation"
              className="explanation-input"
              placeholder="I think this loop will…"
              value={answer}
              disabled={status !== 'idle'}
              onChange={event => setAnswer(event.target.value)}
            />
            <div className="answer-helper"><span>No perfect wording needed.</span><span>{answer.length} characters</span></div>
            <button
              className="button full"
              disabled={!canSubmit(answer) || !prediction.trim() || status !== 'idle'}
              onClick={() => void submit()}
            >
              {status === 'loading' ? 'Checking your output…' : status === 'done' ? 'Solution revealed' : 'Submit explanation'}
              <ArrowRight size={17} />
            </button>
            <p className="auth-fine">Your output prediction and explanation are checked separately. Sign in to save your written practice.</p>
          </div>
        </div>

        {status === 'done' && (
          <section className="feedback card" aria-live="polite">
            <div className="feedback-title">
              <span className="concept-icon tone-mint"><CheckCircle2 size={24} /></span>
              <div><span className="eyebrow">LET’S CONNECT THE DOTS</span><h2>Your worked solution</h2></div>
            </div>
            <div className={`practice-result ${correct ? 'correct' : 'attempted'}`} role="status">
              {correct ? <CheckCircle2 size={20} /> : <Lightbulb size={20} />}
              <p>
                <strong>{correct ? 'Correct output — +5 mastery.' : 'Attempt recorded — +2 mastery.'}</strong>
                {' '}Your {masteryConcept.replace('_', ' ')} progress is saved in this browser.
              </p>
            </div>
            {alreadyAnswered && correct && (
              <p className="already-answered-notice" role="status">
                <Lightbulb size={16} /> You already mastered this question — no additional mastery gained. Try the next one!
              </p>
            )}
            {progressError && <p role="alert" className="form-error">Your progress couldn’t be saved in this browser. Check your browser storage settings and try again.</p>}
            <div className="feedback-grid">
              <div>
                <h3>What the code does</h3>
                <p>{q.explanation}</p>
                <div className="pitfall"><Lightbulb size={18} /><p>{q.pitfall}</p></div>
              </div>
              <div className="solution-output"><span className="output-label">EXPECTED OUTPUT</span><pre>{q.output}</pre></div>
            </div>
            {adaptionResult && adaptionResult.misconception ? (
              <section className="adaption-feedback card" aria-live="polite">
                <div className="adaption-header">
                  <AlertTriangle size={20} className="tone-peach" />
                  <div>
                    <span className="eyebrow">{adaptionResult.adaptationSignal.source === 'mock' ? 'MOCK KEYWORD MATCH' : 'ADAPTION FEEDBACK'}</span>
                    <h3>{adaptionResult.misconception.replace(/_/g, ' ')}</h3>
                  </div>
                </div>
                <p className="subtle">{adaptionResult.adaptationSignal.message}</p>
                <div className="confidence-comparison">
                  <div className="confidence-bar">
                    <div className="confidence-label"><Target size={14} /> {adaptionResult.adaptationSignal.source === 'mock' ? 'Mock confidence' : 'Model-estimated confidence'}</div>
                    <div className="bar-track" role="progressbar" aria-valuenow={adaptionResult.confidence} aria-valuemin={0} aria-valuemax={100}>
                      <span style={{ width: `${adaptionResult.confidence}%` }} className="bar-fill success" />
                    </div>
                    <span className="confidence-value">{adaptionResult.confidence}%</span>
                  </div>
                  {adaptionResult.baseModelConfidence !== null && <div className="confidence-bar">
                    <div className="confidence-label"><Target size={14} /> Base model</div>
                    <div className="bar-track" role="progressbar" aria-valuenow={adaptionResult.baseModelConfidence} aria-valuemin={0} aria-valuemax={100}>
                      <span style={{ width: `${adaptionResult.baseModelConfidence}%` }} className="bar-fill lavender" />
                    </div>
                    <span className="confidence-value">{adaptionResult.baseModelConfidence}%</span>
                  </div>}
                </div>
              </section>
            ) : adaptionResult ? (
              <section className="adaption-feedback card" aria-live="polite">
                <div className="adaption-header">
                  <CheckCircle2 size={20} className="tone-mint" />
                  <div>
                    <span className="eyebrow">{adaptionResult.adaptationSignal.source === 'mock' ? 'MOCK DEMO' : 'ADAPTION FEEDBACK'}</span>
                    <h3>{adaptionResult.adaptationSignal.source === 'mock' ? 'No mock keyword matched' : 'Your model’s response'}</h3>
                  </div>
                </div>
                <p className="subtle">{adaptionResult.adaptationSignal.message}</p>
              </section>
            ) : (
              <div className="model-pending">
                <Sparkles size={17} />
                <p>Misconception detection and personalized vs. base-model confidence will appear when Adaption is connected. This check compares only your exact output prediction; it does not assess your explanation.</p>
              </div>
            )}
            <div className="save-history">
              {user ? (
                <button className="button small" disabled={save.isPending || save.isSuccess} onClick={() => save.mutate()}>
                  {save.isPending ? 'Saving…' : save.isSuccess ? 'Saved to your history' : 'Save to my history'}
                </button>
              ) : <Link to="/auth" className="text-button">Sign in to save this practice</Link>}
              {save.isSuccess && <span role="status">Your explanation is saved privately.</span>}
              {save.isError && <span role="alert">Couldn’t save this practice. Please sign in again and retry.</span>}
            </div>
            <div className="feedback-actions">
              <button className="text-button" onClick={reset}><RotateCcw size={16} /> Try explaining again</button>
              <button className="button" onClick={() => { setIndex(index + 1); reset(); }}>Next question <ArrowRight size={17} /></button>
            </div>
          </section>
        )}
      </section>
    </Page>
  );
}
