import { ClientOnly, createFileRoute, Link } from '@tanstack/react-router';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Page } from '@/components/site';
import AdaptationCharts from '@/components/adaptation-charts';
import { meta } from '@/lib/tutor';

export const Route = createFileRoute('/adaptation')({
  head: () => meta('Adaptation insights', 'Explore five mock sessions of learning curves, concept mastery, and personalized versus base-model accuracy.'),
  component: AdaptationPage,
});

function AdaptationPage() {
  return <Page><section className="container workspace adaptation-page">
    <Link to="/dashboard" className="back-link"><ArrowLeft size={15} />Your dashboard</Link>
    <div className="demo-notice"><Sparkles size={16} />Demo only: all charts use mock data, not your practice history or live Adaption predictions.</div>
    <div className="workspace-heading"><div><span className="eyebrow">A MODEL THAT LEARNS WITH YOU</span><h1>Small sessions. <span className="serif-word">Clear improvement.</span></h1><p>See how personalization could improve understanding across five practice sessions.</p></div><span className="sample-tag">ADAPTION NOT CONNECTED</span></div>
    <ClientOnly fallback={<p className="subtle">Loading mock charts…</p>}><AdaptationCharts /></ClientOnly>
  </section></Page>;
}
