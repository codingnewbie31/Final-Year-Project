import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { get, money } from '../lib/api.js';
import ShiftCard from '../components/ShiftCard.jsx';

export default function Landing() {
  const [summary, setSummary] = useState(null);
  const [shifts, setShifts] = useState(null);
  const [failed, setFailed] = useState(false);
  const [what, setWhat] = useState('');
  const [area, setArea] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([get('/api/summary'), get('/api/shifts?limit=6')])
      .then(([s, list]) => {
        setSummary(s);
        setShifts(list.shifts);
      })
      .catch(() => setFailed(true));
  }, []);

  function search(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (what.trim()) params.set('q', what.trim());
    if (area) params.set('area', area);
    navigate(`/shifts${params.toString() ? `?${params}` : ''}`);
  }

  const totals = summary?.totals;

  return (
    <main>
      <header className="hero">
        <div className="wrap">
          <h1>
            Part-time work near you.
            <br />
            <span className="gold">Pay shown upfront.</span>
          </h1>
          <p className="lead">
            Haazir lists shifts at cafés, shops and homes around Peshawar. See the pay, tap apply,
            show up. No walk-ins and no awkward no's.
          </p>

          <form className="search" role="search" onSubmit={search}>
            <label htmlFor="what">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
              </svg>
              <input
                id="what" value={what} onChange={(e) => setWhat(e.target.value)}
                placeholder="Waiter, rider, tutor" aria-label="Kind of work"
              />
            </label>
            <label htmlFor="area">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" /><circle cx="12" cy="10" r="2.5" />
              </svg>
              <select id="area" value={area} onChange={(e) => setArea(e.target.value)} aria-label="Area">
                <option value="">Anywhere in Peshawar</option>
                {summary?.areas.map((a) => (
                  <option key={a.area} value={a.area}>{a.area}</option>
                ))}
              </select>
            </label>
            <button className="btn btn-gold" type="submit">Find shifts</button>
          </form>

          {totals && (
            <p className="live">
              <i aria-hidden="true" />
              {totals.open_shifts} shifts open now, paying {money(totals.pay_low)} to{' '}
              {money(totals.pay_high)} an hour
            </p>
          )}
        </div>
      </header>

      <section className="rail" aria-labelledby="open-now">
        <div className="wrap">
          <div className="rail-head">
            <h2 id="open-now">Open right now</h2>
            <a className="btn btn-quiet btn-sm" href="/shifts">Browse all shifts</a>
          </div>

          {failed && (
            <p className="note">
              <strong>Shifts could not load.</strong>
              The database may be waking up. Refresh in a few seconds.
            </p>
          )}

          <div className="grid">
            {!shifts && !failed && [0, 1, 2].map((i) => <div key={i} className="skeleton" />)}
            {shifts?.map((shift) => <ShiftCard key={shift.id} shift={shift} />)}
          </div>

          {shifts?.length === 0 && (
            <p className="note">
              <strong>No shifts are open at the moment.</strong>
              New ones are posted through the day.
            </p>
          )}
        </div>
      </section>

      <section className="band steps" id="how">
        <div className="wrap">
          <h2 className="sec-h">From search to shift in three steps</h2>
          <ol>
            <li>
              <h3>Make your profile once</h3>
              <p>Your skills, the hours you are free, and your CV. About three minutes.</p>
            </li>
            <li>
              <h3>Pick a shift with the pay on it</h3>
              <p>Search by area and hours. Urgent shifts sit at the top.</p>
            </li>
            <li>
              <h3>Apply in one tap</h3>
              <p>See when the business reviews, accepts or rejects you.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="band" id="fair-pay" style={{ paddingTop: 0 }}>
        <div className="wrap sides">
          <div className="side side-soft">
            <h2>Every shift shows its pay. No exceptions.</h2>
            <p style={{ color: 'var(--muted)' }}>
              This is not a promise in the small print. The database refuses to store a shift
              without a real wage on it, so an unpaid listing cannot exist.
            </p>
            <ul>
              <li>Hourly, daily, weekly, monthly or per shift</li>
              <li>Compared against similar work nearby</li>
              <li>Shown before you apply, never after</li>
            </ul>
            <a className="btn btn-ink" href="/shifts">See the pay on every shift</a>
          </div>
          <div className="side side-ink" id="for-business">
            <h2>Someone called in sick? Fill the shift today.</h2>
            <p style={{ color: '#c0b8aa' }}>
              Post in about two minutes and mark it urgent to reach nearby workers straight away.
            </p>
            <ul>
              <li>Free to post</li>
              <li>Urgent shifts rise to the top with a countdown</li>
              <li>Review applicants in one place</li>
            </ul>
            <span className="btn btn-gold" aria-disabled="true" style={{ opacity: .85 }}>
              Posting opens soon
            </span>
          </div>
        </div>
      </section>

      <section style={{ paddingBottom: 20 }}>
        <div className="wrap">
          <div className="closing">
            <div>
              <h2>Built for the people the big job sites forget.</h2>
              <p>
                Students between classes, workers who want the rate in writing, and the shop on the
                corner that needs a hand by six.
              </p>
            </div>
            <a className="btn btn-gold" href="/shifts">Find a shift</a>
          </div>
        </div>
      </section>
    </main>
  );
}
