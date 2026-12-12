import { createFileRoute, Link } from '@tanstack/react-router';
import { ArrowRight, BookOpen, Target, Sparkles, TrendingUp, ArrowUpRight, Check, Clock3 } from 'lucide-react';
import { Page, ConceptIcon, DemoNotice } from '@/components/site';
import { useStudent } from '@/components/student-session';
import { PracticeHistory } from '@/components/practice-history';
import { concepts, getConcept, meta } from '@/lib/tutor';
import { masteryConcepts, useLearningProgress, type PracticeActivity } from '@/lib/progress';

export const Route = createFileRoute('/dashboard')({
  validateSearch: (s: Record<string, unknown>): { tab?: string; student_id?: string } => ({
    ...(typeof s['tab'] === 'string' ? { tab: s['tab'] } : {}),
    ...(typeof s['student_id'] === 'string' ? { student_id: s['student_id'] } : {}),
  }),
  head: () => meta('Your learning dashboard', 'Explore concept mastery, Python practice, and a preview of personalized adaptation insights.'),
  component: Dashboard,
});

function formatActivityTime(activity: PracticeActivity) {
  return new Date(activity.timestamp).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function Dashboard() {
  const { user } = useStudent();
  const search = Route.useSearch();
  const adaptation = search.tab === 'adaptation';
  const { mastery, activity } = useLearningProgress();
  const averageMastery = Math.round(masteryConcepts.reduce((total, concept) => total + mastery[concept.id], 0) / masteryConcepts.length);
  const conceptsPracticed = new Set(activity.map(item => item.masteryConcept)).size;

  return (
    <Page>
      <section className="container workspace">
        <DemoNotice />
        <div className="workspace-heading">
          <div>
            <span className="eyebrow">PROGRESS, NOT PERFECTION.</span>
            <h1>A little wiser, <span className="serif-word">every loop.</span></h1>
            <p>Your practice progress, saved in this browser.</p>
          </div>
          <Link to="/practice" search={{ concept: 'for' }} className="button">Let’s practice <ArrowRight size={17} /></Link>
        </div>
        <PracticeHistory key={user?.id ?? 'guest'} />
        <div className="dashboard-tabs">
          <Link to="/dashboard" search={{ ...search, tab: 'overview' }} className={!adaptation ? 'active' : ''}><BookOpen size={16} /> Overview</Link>
          <Link to="/dashboard" search={{ ...search, tab: 'adaptation' }} className={adaptation ? 'active' : ''}><Sparkles size={16} /> Adaptation insights <span className="sample-tag">SAMPLE</span></Link>
        </div>

        {adaptation ? <Adaptation /> : (
          <>
            <div className="stats-grid">
              <div className="stat-card card">
                <span className="stat-icon tone-mint"><BookOpen size={21} /></span>
                <div><span>Concept groups practiced</span><strong>{conceptsPracticed} <small>/ 3</small></strong><p>A foundation worth building</p></div>
              </div>
              <div className="stat-card card">
                <span className="stat-icon tone-lavender"><Target size={21} /></span>
                <div><span>Average mastery</span><strong>{averageMastery}<small>%</small></strong><p>Every explanation counts</p></div>
              </div>
              <div className="stat-card card">
                <span className="stat-icon tone-peach"><TrendingUp size={21} /></span>
                <div><span>Recent practice attempts</span><strong>{activity.length}</strong><p>Saved in this browser</p></div>
              </div>
            </div>

            <div className="dashboard-grid">
              <section className="card mastery-card">
                <div className="panel-heading"><h2>Your building blocks</h2><span className="sample-tag">LOCAL PROGRESS</span></div>
                <p className="subtle">+5 for a correct output prediction, +2 for an attempt. Mastery is capped at 100%.</p>
                {masteryConcepts.map(concept => (
                  <div className="mastery-row" key={concept.id}>
                    <span className={`concept-icon tone-${concept.tone}`}><ConceptIcon icon={concept.icon} size={19} /></span>
                    <div>
                      <div className="mastery-label"><strong>{concept.name}</strong><span>{mastery[concept.id]}%</span></div>
                      <div
                        className="progress-track"
                        role="progressbar"
                        aria-label={`${concept.name} mastery`}
                        aria-valuenow={mastery[concept.id]}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <span style={{ width: `${mastery[concept.id]}%` }} />
                      </div>
                    </div>
                    <Link to="/practice" search={{ concept: concept.practiceConcept }} className="practice-link" aria-label={`Practice ${concept.name}`}>Practice <ArrowUpRight size={15} /></Link>
                  </div>
                ))}
              </section>

              <aside>
                <div className="recommend-card tone-lavender">
                  <Sparkles size={24} />
                  <span className="eyebrow">YOUR NEXT SMALL STEP</span>
                  <h2>Loops inside loops?<br />Let’s slow it down.</h2>
                  <p>Nested loops are easier when you trace one iteration at a time.</p>
                  <Link to="/practice" search={{ concept: 'nested' }} className="button">Practice nested loops <ArrowRight size={16} /></Link>
                </div>
                <div className="card activity-card">
                  <div className="panel-heading"><h2>Recent activity</h2><Clock3 size={17} /></div>
                  <p className="subtle activity-intro">Your latest practice attempts, with dates and times.</p>
                  {activity.length === 0 ? (
                    <div className="activity-empty">
                      <p>No practice yet.</p>
                      <span>Submit a practice answer and it will appear here with its timestamp.</span>
                    </div>
                  ) : activity.slice(0, 6).map((item, index) => (
                    <div className="activity-row" key={`${item.timestamp}-${item.concept}-${index}`}>
                      <span><Check size={14} /></span>
                      <div>
                        <strong>{getConcept(item.concept).name}</strong>
                        <p>{item.correct ? 'Correct output' : 'Practice attempt'} · +{item.gained} mastery</p>
                      </div>
                      <small><time dateTime={item.timestamp}>{formatActivityTime(item)}</time></small>
                    </div>
                  ))}
                </div>
              </aside>
            </div>
          </>
        )}
      </section>
    </Page>
  );
}

function Adaptation() {
  return (
    <div className="adaptation-grid">
      <section className="card chart-card">
        <div className="panel-heading"><h2>A model that learns with you</h2><span className="sample-tag">SAMPLE DATA</span></div>
        <p className="subtle">Misconception detection accuracy over practice sessions</p>
        <div className="chart-legend"><span><i />Your model</span><span><i className="base-dot" />Base model</span></div>
        <svg viewBox="0 0 620 240" className="learning-chart" role="img" aria-label="Sample learning curve: personalized model rises from 55 to 91 percent, base model stays near 65 percent">
          {[0, 1, 2, 3].map(n => <g key={n}><line x1="45" x2="600" y1={25 + n * 55} y2={25 + n * 55} /><text x="5" y={30 + n * 55}>{100 - n * 20}%</text></g>)}
          <path className="base-line" d="M45 128 L125 125 L205 130 L285 120 L365 123 L445 118 L525 116 L600 121" />
          <path className="model-line" d="M45 151 L125 134 L205 114 L285 102 L365 78 L445 61 L525 48 L600 39" />
          {[45, 125, 205, 285, 365, 445, 525, 600].map((x, i) => <text x={x - 5} y="224" key={x}>{i + 1}</text>)}
        </svg>
        <p className="chart-caption">Practice session</p>
      </section>
      <section className="card chart-card">
        <div className="panel-heading"><h2>Your model vs. base model</h2></div>
        <p className="subtle">Illustrative detection accuracy — not a live result</p>
        <div className="comparison"><span>Your model <strong>91%</strong></span><div className="progress-track"><span style={{ width: '91%' }} /></div><span>Base model <strong>65%</strong></span><div className="progress-track base"><span style={{ width: '65%' }} /></div></div>
        <div className="comparison-note"><TrendingUp size={20} /><p>Personalization is designed to recognize how you think, not just what you type.</p></div>
      </section>
      <section className="card chart-card">
        <div className="panel-heading"><h2>Understanding, over time</h2><span className="sample-tag">SAMPLE HEATMAP</span></div>
        <p className="subtle">Concept mastery across six example sessions</p>
        <div className="heatmap">
          {concepts.map((concept, i) => <div className="heatmap-row" key={concept.id}><span>{concept.name}</span>{[0, 1, 2, 3, 4, 5].map(j => <span key={j} className={`heat-cell level-${Math.min(4, Math.floor((j + 6 - i) / 3))}`} title={`Sample ${concept.name}, session ${j + 1}: ${Math.min(95, 10 + (j + 6 - i) * 8)}%`}>{Math.min(95, 10 + (j + 6 - i) * 8)}%</span>)}</div>)}
          <div className="heatmap-row heat-labels"><span>Session</span>{[1, 2, 3, 4, 5, 6].map(i => <span key={i}>{i}</span>)}</div>
        </div>
      </section>
      <section className="card chart-card">
        <span className="concept-icon tone-peach"><Target size={22} /></span>
        <h2>Your thinking patterns</h2>
        <p className="subtle">Example misconception profile</p>
        <div className="pattern-row"><span>Off-by-one errors</span><strong>73%</strong></div>
        <div className="progress-track"><span style={{ width: '73%' }} /></div>
        <div className="pattern-row"><span>Loop variable scope</span><strong>45%</strong></div>
        <div className="progress-track"><span style={{ width: '45%' }} /></div>
        <p className="pattern-note">These are sample patterns, not an assessment of you. Real insights will come from your connected Adaption model.</p>
      </section>
    </div>
  );
}
