import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { get } from '../lib/api.js';
import ShiftCard from '../components/ShiftCard.jsx';

export default function Browse() {
  const [params, setParams] = useSearchParams();
  const [summary, setSummary] = useState(null);
  const [shifts, setShifts] = useState(null);
  const [failed, setFailed] = useState(false);

  const category = params.get('category') ?? '';
  const area = params.get('area') ?? '';
  const urgent = params.get('urgent') === 'true';
  const q = params.get('q') ?? '';

  useEffect(() => {
    get('/api/summary').then(setSummary).catch(() => {});
  }, []);

  useEffect(() => {
    setShifts(null);
    setFailed(false);
    const search = new URLSearchParams();
    if (category) search.set('category', category);
    if (area) search.set('area', area);
    if (urgent) search.set('urgent', 'true');
    if (q) search.set('q', q);
    get(`/api/shifts?${search}`)
      .then((data) => setShifts(data.shifts))
      .catch(() => setFailed(true));
  }, [category, area, urgent, q]);

  function toggle(key, value) {
    const next = new URLSearchParams(params);
    if (next.get(key) === String(value)) next.delete(key);
    else next.set(key, String(value));
    setParams(next, { replace: true });
  }

  return (
    <main className="band">
      <div className="wrap">
        <h1 className="sec-h">
          {q ? `Shifts matching "${q}"` : 'Shifts open in Peshawar'}
        </h1>
        <p className="lead" style={{ margin: '14px 0 0', maxWidth: '48ch' }}>
          Every one shows its pay. Urgent shifts start within a few hours.
        </p>

        <div className="filters" role="group" aria-label="Filter shifts">
          <button
            type="button" className="chip" aria-pressed={urgent}
            onClick={() => toggle('urgent', true)}
          >
            Urgent only
          </button>
          {summary?.categories.map((c) => (
            <button
              key={c.slug} type="button" className="chip" aria-pressed={category === c.slug}
              onClick={() => toggle('category', c.slug)}
            >
              {c.name} ({c.open_shifts})
            </button>
          ))}
          {summary?.areas.map((a) => (
            <button
              key={a.area} type="button" className="chip" aria-pressed={area === a.area}
              onClick={() => toggle('area', a.area)}
            >
              {a.area}
            </button>
          ))}
        </div>

        {failed && (
          <p className="note">
            <strong>Shifts could not load.</strong>
            The database may be waking up. Refresh in a few seconds.
          </p>
        )}

        <div className="grid">
          {!shifts && !failed && [0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton" />)}
          {shifts?.map((shift) => <ShiftCard key={shift.id} shift={shift} />)}
        </div>

        {shifts?.length === 0 && (
          <p className="note">
            <strong>Nothing matches those filters.</strong>
            Try removing one, or look at every open shift.
          </p>
        )}
      </div>
    </main>
  );
}
