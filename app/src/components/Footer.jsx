export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div style={{ maxWidth: 300, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span className="brand"><span className="brand-mark" aria-hidden="true" />Haazir</span>
          <span>Fair, fast, nearby work for everyone. A final year project by Danyal Fayaz.</span>
        </div>
        <div style={{ display: 'flex', gap: 46, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <strong style={{ color: 'var(--paper)' }}>Find work</strong>
            <a href="/shifts">Browse shifts</a>
            <a href="/#how">How it works</a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            <strong style={{ color: 'var(--paper)' }}>About</strong>
            <a href="https://github.com/codingnewbie31/Final-Year-Project">Source code</a>
            <a href="/#fair-pay">Why pay is shown</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
