import { Link } from 'react-router-dom';
import { money, payUnit, whenLabel, urgentLabel } from '../lib/api.js';

export default function ShiftCard({ shift }) {
  const urgent = shift.isUrgent ? urgentLabel(shift.startsAt) : null;
  return (
    <article className="card">
      <div className="card-top">
        <span className="cat">{shift.category}</span>
        {urgent && <span className="urgent">{urgent}</span>}
      </div>
      <h3>{shift.title}</h3>
      <p className="where">{shift.business}, {shift.area}</p>
      <p className="pay">
        <b>{money(shift.payAmount, shift.currency)}</b>
        <span>{payUnit(shift.payUnit)}</span>
      </p>
      <div className="card-foot">
        <span className="when">{whenLabel(shift.startsAt, shift.endsAt)}</span>
        <Link className="btn btn-gold btn-sm" to={`/shifts/${shift.id}`}>
          See shift<span className="sr-only">: {shift.title}</span>
        </Link>
      </div>
    </article>
  );
}
