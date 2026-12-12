import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useStudent } from '@/components/student-session';
import { Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { ArrowRight, Moon, Sun, Repeat2, GitBranch, Layers, MoveHorizontal, ArrowUpRight, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

export function Brand() { return <Link to="/" className="brand" aria-label="Python Path home"><span className="brand-symbol"><Repeat2 size={23}/></span>Python Path<span className="brand-dot">.</span></Link>; }
export function Header() {
  const { user } = useStudent();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [signingOut, setSigningOut] = useState(false);
  async function signOut() { setSigningOut(true); await queryClient.cancelQueries(); queryClient.clear(); const { error } = await supabase.auth.signOut(); setSigningOut(false); if (!error) await navigate({ to: "/auth", replace: true }); }
  const [dark, setDark] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  return <header className="site-header"><div className="container nav"><Brand/><nav aria-label="Main navigation"><Link to="/" hash="concepts">Explore concepts</Link><Link to="/dashboard">Your dashboard <ArrowUpRight size={14}/></Link></nav><div className="nav-actions"><button className="theme-button" aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} data-testid={ready ? 'theme-ready' : 'theme-loading'} onClick={() => { setDark(!dark); document.documentElement.classList.toggle('dark', !dark); }}>{dark ? <Sun size={18}/> : <Moon size={18}/>}</button><>{user ? <button className="button small" disabled={signingOut} onClick={() => void signOut()}>{signingOut ? "Signing out…" : "Sign out"}</button> : <Link to="/auth" className="button small">Start learning <ArrowRight size={16}/></Link>}</></div></div></header>;
}
export function Footer() { return <footer className="container footer"><Brand/><p>A little practice. A lot more understanding.</p><span>Made for your “aha!” moments <Sparkles size={14}/></span></footer>; }
export function Page({ children }: { children: ReactNode }) { return <><Header/><main>{children}</main><Footer/></>; }
export function ConceptIcon({ icon, size = 24 }: { icon: string; size?: number }) { if (icon === 'branch') return <GitBranch size={size}/>; if (icon === 'layers') return <Layers size={size}/>; if (icon === 'range') return <MoveHorizontal size={size}/>; return <Repeat2 size={size}/>; }
export function Code({ code }: { code: string }) { return <pre className="python-code"><code>{code.split('\n').map((line, i) => <span className="code-line" key={i}><span className="line-number" aria-hidden="true">{i + 1}</span><span>{line.split(/("[^"]*"|\b(?:for|in|range|print|while|if|else|break|continue)\b|\b\d+\b)/g).map((part, j) => <span key={j} className={/^"/.test(part) ? 'syntax-string' : /^(for|in|while|if|else|break|continue)$/.test(part) ? 'syntax-keyword' : /^(range|print)$/.test(part) ? 'syntax-function' : /^\d+$/.test(part) ? 'syntax-number' : ''}>{part}</span>)}</span></span>)}</code></pre>; }
export function DemoNotice() { return <div className="demo-notice"><span className="status-dot"/>Practice progress is saved in this browser <span>·</span> Adaption insights remain sample data until your model is connected.</div>; }
