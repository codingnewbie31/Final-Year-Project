import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { get, money, payUnit, whenLabel, urgentLabel } from '../lib/api.js';

export default function ShiftDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    setData(null);
    setError(null);
    get(`/api/shifts/${id}`).then(setData).catch((e) => setError(e.message));
  }, [id]);

  if (error) {
    return (
      <main className="band">
        <div className="wrap">
          <p className="note"><strong>{error}</strong>
            <Link className="btn btn-quiet btn-sm" to="/shifts" style={{ marginTop: 14 }}>
              Back to all shifts
            </Link>
          </p>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="band">
        <div className="wrap"><div className="skeleton" style={{ height: 320 }} /></div>
      </main>
    );
  }

  const { shift, skills, benchmark, verdict } = data;
  const urgent = shift.isUrgent ? urgentLabel(shift.startsAt) : null;

  // Where this shift's rate sits against the others nearby, as a percentage.
  // With a single rate to compare to there is no range, only above, below or equal.
  const spread = benchmark && benchmark.high > benchmark.low
    ? Math.min(100, Math.max(0, ((shift.hourly_rate - benchmark.low) / (benchmark.high - benchmark.low)) * 100))
    : 50 + 50 * Math.sign(shift.hourly_rate - (benchmark?.low ?? shift.hourly_rate));
  const others = benchmark && `${benchmark.compared_with} similar shift${benchmark.compared_with === 1 ? '' : 's'}`;

  return (
    <main className="band">
      <div className="wrap">
        <Link className="back" to="/shifts">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m15 5-7 7 7 7" />
          </svg>
          All shifts
        </Link>

        <div className="detail">
          <div>
            <p className="card-top" style={{ justifyContent: 'flex-start', gap: 12 }}>
              <span className="cat">{shift.category}</span>
              {urgent && <span className="urgent">{urgent}</span>}
            </p>
            <h1>{shift.title}</h1>
            <p className="where" style={{ fontSize: 17, marginTop: 10 }}>
              {shift.business}, {shift.area}, {shift.city}
            </p>

            <p style={{ marginTop: 24, fontSize: 17 }}>{shift.description}</p>
            {shift.requirements && (
              <p style={{ marginTop: 14, color: 'var(--muted)' }}>{shift.requirements}</p>
            )}

            {skills.length > 0 && (
              <>
                <h2 style={{ fontSize: 20, marginTop: 28 }}>What you need</h2>
                <div className="skills">{skills.map((s) => <span key={s}>{s}</span>)}</div>
              </>
            )}

            {shift.businessAbout && (
              <>
                <h2 style={{ fontSize: 20, marginTop: 28 }}>About {shift.business}</h2>
                <p style={{ marginTop: 8, color: 'var(--muted)' }}>{shift.businessAbout}</p>
              </>
            )}
          </div>

          <aside>
            <div className="panel">
              <p className="pay">
                <b>{money(shift.payAmount, shift.currency)}</b>
                <span>{payUnit(shift.payUnit)}</span>
              </p>
              {shift.payUnit !== 'HOURLY' && (
                <p style={{ color: 'var(--muted)', fontSize: 14, marginTop: 6 }}>
                  About {money(shift.hourly_rate)} an hour
                </p>
              )}

              <dl className="meta">
                <div><dt>When</dt><dd>{whenLabel(shift.startsAt, shift.endsAt)}</dd></div>
                <div><dt>Where</dt><dd>{shift.area}</dd></div>
                {shift.hoursPerWeek && (
                  <div><dt>Hours a week</dt><dd>{shift.hoursPerWeek}</dd></div>
                )}
                <div><dt>Status</dt><dd>{shift.status === 'OPEN' ? 'Taking applicants' : 'Closed'}</dd></div>
              </dl>

              <button className="btn btn-gold" style={{ width: '100%', marginTop: 20 }} disabled>
                Applying opens soon
              </button>
              <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 10, textAlign: 'center' }}>
                Accounts are being built next.
              </p>
            </div>

            {benchmark && verdict && (
              <div className="bench">
                <div className="bench-head">
                  <span>{shift.category} in {shift.area} usually pays</span>
                  <b>
                    {money(benchmark.low)}
                    {benchmark.high > benchmark.low && ` to ${money(benchmark.high)}`}
                  </b>
                </div>
                <div
                  className="bench-track"
                  role="img"
                  aria-label={`This shift pays about ${money(shift.hourly_rate)} an hour, ${verdict}, compared with ${others}.`}
                >
                  <span className="bench-range" style={{ left: '0%', right: '0%' }} />
                  <span className="bench-dot" style={{ left: `${spread}%` }} />
                </div>
                <p>
                  This shift works out at <b>{money(shift.hourly_rate)} an hour</b>, {verdict},
                  next to {others} nearby.
                </p>
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
