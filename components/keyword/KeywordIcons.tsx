/** SVG icons for keyword landing page hero sections */

export function CalculatorIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="2" width="16" height="20" rx="2" />
      <line x1="8" y1="6" x2="16" y2="6" />
      <line x1="8" y1="10" x2="8" y2="10.01" />
      <line x1="12" y1="10" x2="12" y2="10.01" />
      <line x1="16" y1="10" x2="16" y2="10.01" />
      <line x1="8" y1="14" x2="8" y2="14.01" />
      <line x1="12" y1="14" x2="12" y2="14.01" />
      <line x1="16" y1="14" x2="16" y2="14.01" />
      <line x1="8" y1="18" x2="16" y2="18" />
    </svg>
  );
}

export function DesignIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <line x1="12" y1="3" x2="12" y2="21" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <polyline points="7 8 7 7 8 7" />
      <polyline points="16 7 17 7 17 8" />
    </svg>
  );
}

export function AluminumIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="4" width="20" height="16" rx="1" />
      <line x1="12" y1="4" x2="12" y2="20" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <path d="M6 8l2-2" />
      <path d="M16 8l2-2" />
    </svg>
  );
}

export function DoorIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 2h14a1 1 0 011 1v18a1 1 0 01-1 1H5a1 1 0 01-1-1V3a1 1 0 011-1z" />
      <line x1="12" y1="2" x2="12" y2="22" />
      <circle cx="15.5" cy="12" r="0.75" fill="#fff" />
    </svg>
  );
}

export function UpvcIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M3 9h18" />
      <path d="M9 3v18" />
      <circle cx="6" cy="6" r="0.5" fill="#fff" />
    </svg>
  );
}

export function MeasureIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21.3 15.3a2.4 2.4 0 010 3.4l-2.6 2.6a2.4 2.4 0 01-3.4 0L2.7 8.7a2.41 2.41 0 010-3.4l2.6-2.6a2.41 2.41 0 013.4 0z" />
      <line x1="14.5" y1="12.5" x2="11.5" y2="9.5" />
      <line x1="11" y1="16" x2="8" y2="13" />
      <line x1="8" y1="19" x2="5" y2="16" />
      <line x1="18" y1="9" x2="15" y2="6" />
    </svg>
  );
}

export function getKeywordIcon(icon: string) {
  switch (icon) {
    case "calculator": return <CalculatorIcon />;
    case "design": return <DesignIcon />;
    case "aluminum": return <AluminumIcon />;
    case "door": return <DoorIcon />;
    case "upvc": return <UpvcIcon />;
    case "measure": return <MeasureIcon />;
    default: return <DesignIcon />;
  }
}
