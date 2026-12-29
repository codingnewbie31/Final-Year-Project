import { NavLink, Link } from 'react-router-dom';

export default function Nav() {
  return (
    <nav className="nav" aria-label="Main">
      <Link to="/" className="brand"><span className="brand-mark" aria-hidden="true" />Haazir</Link>
      <span className="nav-links">
        <NavLink to="/shifts">Find shifts</NavLink>
        <a href="/#fair-pay">Fair pay</a>
        <a href="/#for-business">For businesses</a>
      </span>
      <Link className="btn btn-gold btn-sm" to="/shifts">Find work</Link>
    </nav>
  );
}
