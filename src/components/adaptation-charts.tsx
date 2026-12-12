import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from 'recharts';

const learning = [
  { session: 1, yourModel: 55, baseModel: 64 },
  { session: 2, yourModel: 65, baseModel: 64 },
  { session: 3, yourModel: 76, baseModel: 64 },
  { session: 4, yourModel: 85, baseModel: 64 },
  { session: 5, yourModel: 93, baseModel: 64 },
];
const mastery = [
  { concept: 'For loops', values: [35, 50, 65, 80, 94] },
  { concept: 'While loops', values: [28, 43, 60, 76, 90] },
  { concept: 'Nested loops', values: [18, 32, 50, 69, 87] },
  { concept: 'Range', values: [40, 56, 72, 85, 96] },
  { concept: 'Break / continue', values: [25, 40, 58, 75, 91] },
  { concept: 'For-else', values: [20, 35, 53, 71, 88] },
];
const comparison = [
  { type: 'Off-by-one', yourModel: 95, baseModel: 66 },
  { type: 'Loop scope', yourModel: 92, baseModel: 63 },
  { type: 'Infinite loops', yourModel: 94, baseModel: 68 },
  { type: 'Nested iteration', yourModel: 89, baseModel: 60 },
  { type: 'Break vs continue', yourModel: 93, baseModel: 65 },
  { type: 'Loop else', yourModel: 90, baseModel: 61 },
];
const heatmap = mastery.flatMap((row, index) => row.values.map((value, session) => ({ session: session + 1, row: index, mastery: value, concept: row.concept })));
const percent = (value: number) => `${value}%`;
const tooltipStyle = { background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 8, color: 'var(--foreground)', fontSize: 12 };
const axisStyle = { fill: 'var(--muted-foreground)', fontSize: 11 };

function HeatCell({ cx = 0, cy = 0, payload }: { cx?: number; cy?: number; payload?: { mastery: number } }) {
  const value = payload?.mastery ?? 0;
  return <g><rect x={cx - 29} y={cy - 20} width={58} height={40} rx={6} fill={`color-mix(in oklch, var(--success) ${value}%, var(--card))`} /><text x={cx} y={cy + 4} textAnchor="middle" fill={value >= 65 ? 'var(--background)' : 'var(--foreground)'} fontSize={11}>{value}%</text></g>;
}

export default function AdaptationCharts() {
  return <div className="adaptation-charts">
    <section className="card chart-card adaptation-learning" aria-labelledby="learning-title">
      <div className="panel-heading"><h2 id="learning-title">Learning Curve</h2><span className="sample-tag">5 MOCK SESSIONS</span></div>
      <p className="subtle">Misconception detection accuracy improves as the personalized model adapts.</p>
      <div className="rechart-frame" role="img" aria-label="Mock learning curve: Your Model rises from 55% to 93% over five sessions; Base Model stays at 64%.">
        <ResponsiveContainer width="100%" height="100%"><LineChart data={learning} margin={{ top: 12, right: 20, left: 0, bottom: 18 }} accessibilityLayer>
          <CartesianGrid stroke="var(--border)" strokeDasharray="4 5" vertical={false} />
          <XAxis dataKey="session" ticks={[1, 2, 3, 4, 5]} tick={axisStyle} axisLine={false} tickLine={false} label={{ value: 'Practice session', position: 'insideBottom', offset: -12, fill: 'var(--muted-foreground)', fontSize: 11 }} />
          <YAxis domain={[0, 100]} tickFormatter={percent} tick={axisStyle} axisLine={false} tickLine={false} width={48} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => `${value}%`} labelFormatter={(value) => `Session ${value}`} />
          <Legend verticalAlign="top" height={36} />
          <Line type="monotone" dataKey="yourModel" name="Your Model" stroke="var(--success)" strokeWidth={3} dot={{ r: 5 }} activeDot={{ r: 7 }} isAnimationActive={false} />
          <Line type="monotone" dataKey="baseModel" name="Base Model" stroke="var(--lavender-ink)" strokeWidth={2} strokeDasharray="6 5" dot={{ r: 4 }} isAnimationActive={false} />
        </LineChart></ResponsiveContainer>
      </div>
      <p className="adaptation-takeaway"><strong>+38 percentage points</strong> for Your Model, compared with an unchanged baseline.</p>
    </section>
    <section className="card chart-card" aria-labelledby="heatmap-title">
      <div className="panel-heading"><h2 id="heatmap-title">Concept Mastery Heatmap</h2><span className="sample-tag">MOCK MASTERY</span></div>
      <p className="subtle">Each cell is a concept’s example mastery score. Stronger color means greater mastery.</p>
      <div className="heatmap-scroll" tabIndex={0} role="img" aria-label="Mock concept mastery heatmap: six concepts across five sessions, with increasing mastery in every row.">
        <div className="rechart-heatmap"><ResponsiveContainer width="100%" height="100%"><ScatterChart margin={{ top: 12, right: 28, left: 0, bottom: 18 }}>
          <XAxis type="number" dataKey="session" domain={[0.5, 5.5]} ticks={[1, 2, 3, 4, 5]} tickFormatter={(value) => `S${value}`} tick={axisStyle} axisLine={false} tickLine={false} label={{ value: 'Practice session', position: 'insideBottom', offset: -12, fill: 'var(--muted-foreground)', fontSize: 11 }} />
          <YAxis type="number" dataKey="row" domain={[-0.5, 5.5]} reversed ticks={[0, 1, 2, 3, 4, 5]} tickFormatter={(value: number) => mastery[value]?.concept ?? ''} tick={axisStyle} axisLine={false} tickLine={false} width={112} />
          <Tooltip cursor={false} content={({ active, payload }) => {
            const cell = payload?.[0]?.payload as typeof heatmap[number] | undefined;
            return active && cell ? <div className="heat-tooltip"><strong>{cell.concept}</strong><p>Session {cell.session} · {cell.mastery}% mastery</p></div> : null;
          }} />
          <Scatter data={heatmap} shape={<HeatCell />} isAnimationActive={false} />
        </ScatterChart></ResponsiveContainer></div>
      </div>
      <div className="mastery-scale"><span>0%</span><i /><span>100% mastery</span></div>
    </section>
    <section className="card chart-card" aria-labelledby="comparison-title">
      <div className="panel-heading"><h2 id="comparison-title">Model Comparison</h2><span className="sample-tag">SESSION 5</span></div>
      <p className="subtle">Detection accuracy across six misconception types after five mock sessions. Higher is better.</p>
      <div className="rechart-comparison" role="img" aria-label="Mock grouped bar chart: Your Model outperforms Base Model on all six misconception types in session five.">
        <ResponsiveContainer width="100%" height="100%"><BarChart data={comparison} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 0 }} accessibilityLayer>
          <CartesianGrid stroke="var(--border)" strokeDasharray="4 5" horizontal={false} />
          <XAxis type="number" domain={[0, 100]} tickFormatter={percent} tick={axisStyle} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="type" width={114} tick={axisStyle} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => `${value}%`} cursor={{ fill: 'var(--muted)' }} />
          <Legend verticalAlign="top" height={36} />
          <Bar dataKey="yourModel" name="Your Model" fill="var(--success)" radius={[0, 4, 4, 0]} maxBarSize={14} isAnimationActive={false} />
          <Bar dataKey="baseModel" name="Base Model" fill="var(--lavender-ink)" radius={[0, 4, 4, 0]} maxBarSize={14} isAnimationActive={false} />
        </BarChart></ResponsiveContainer>
      </div>
    </section>
    <details className="card adaptation-data"><summary>View mock chart data</summary><div className="adaptation-table-scroll">
      <table><caption>Learning curve · accuracy</caption><thead><tr><th>Session</th><th>Your Model</th><th>Base Model</th></tr></thead><tbody>{learning.map(row => <tr key={row.session}><th>{row.session}</th><td>{row.yourModel}%</td><td>{row.baseModel}%</td></tr>)}</tbody></table>
      <table><caption>Concept mastery</caption><thead><tr><th>Concept</th>{learning.map(row => <th key={row.session}>S{row.session}</th>)}</tr></thead><tbody>{mastery.map(row => <tr key={row.concept}><th>{row.concept}</th>{row.values.map((value, index) => <td key={index}>{value}%</td>)}</tr>)}</tbody></table>
      <table><caption>Session 5 · detection accuracy</caption><thead><tr><th>Misconception</th><th>Your Model</th><th>Base Model</th></tr></thead><tbody>{comparison.map(row => <tr key={row.type}><th>{row.type}</th><td>{row.yourModel}%</td><td>{row.baseModel}%</td></tr>)}</tbody></table>
    </div></details>
  </div>;
}
