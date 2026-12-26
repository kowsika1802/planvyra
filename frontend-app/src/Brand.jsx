
function Brand({ showTagline = false }) {
  return (
    <div className="brand">
      <svg
        viewBox="0 0 100 100"
        width="48"
        height="48"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="5" y="5" width="90" height="90" rx="23" fill="#172B4D" />

        <rect x="20" y="22" width="17" height="55" rx="5" fill="#2563EB" />
        <rect x="43" y="22" width="17" height="36" rx="5" fill="#14B8A6" />
        <rect x="66" y="22" width="17" height="22" rx="5" fill="#F59E0B" />
      </svg>

      <div className="brand-text">
        <h2>Planvyra</h2>
        {showTagline && <p>Plan. Track. Deliver.</p>}
      </div>
    </div>
  );
}

export default Brand;
