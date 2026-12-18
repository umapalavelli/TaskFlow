import { CheckCircle2, Layers3 } from 'lucide-react';
import '../auth.css';

export default function AuthLayout({ children }) {
  return <main className="auth-layout">
    <section className="auth-promo">
      <div className="brand brand-light"><span className="brand-mark"><Layers3 size={21}/></span>taskflow</div>
      <div className="promo-copy">
        <span className="eyebrow">MAKE SPACE FOR WHAT MATTERS</span>
        <h1>Good work starts with a clear plan.</h1>
        <p>Bring your tasks, priorities and deadlines together in one calm workspace.</p>
        <div className="promo-points">
          <span><CheckCircle2 size={17}/> Know what needs your attention</span>
          <span><CheckCircle2 size={17}/> Keep projects moving forward</span>
          <span><CheckCircle2 size={17}/> Celebrate progress every day</span>
        </div>
      </div>
      <span className="promo-foot">A little more focus. A lot more momentum.</span>
    </section>
    <section className="auth-panel">
      <div className="brand mobile-brand"><span className="brand-mark"><Layers3 size={20}/></span>taskflow</div>
      {children}
    </section>
  </main>;
}
