/** Geanimeerd thema-icoon (zelfde als Ordo, Bjorn 30/11): zon = stralen om beurten korter, maan = wiegen + 5 sterretjes. CSS: .th-anim in index.css. */
export function ThemeGlyph({ light, size = 20 }: { light: boolean; size?: number }) {
  return (
    <svg className="th-anim" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {light ? (
        <><path className="th-mn" d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path className="th-st th-s1" d="M19 2.50l0.60 1.40 1.40 0.60-1.40 0.60-0.60 1.40-0.60-1.40-1.40-0.60 1.40-0.60Z"/><path className="th-st th-s2" d="M22 7.50l0.39 0.91 0.91 0.39-0.91 0.39-0.39 0.91-0.39-0.91-0.91-0.39 0.91-0.39Z"/><path className="th-st th-s3" d="M15.6 0.50l0.33 0.77 0.77 0.33-0.77 0.33-0.33 0.77-0.33-0.77-0.77-0.33 0.77-0.33Z"/><path className="th-st th-s4" d="M23.2 2.20l0.30 0.70 0.70 0.30-0.70 0.30-0.30 0.70-0.30-0.70-0.70-0.30 0.70-0.30Z"/><path className="th-st th-s5" d="M16.6 6.50l0.27 0.63 0.63 0.27-0.63 0.27-0.27 0.63-0.27-0.63-0.63-0.27 0.63-0.27Z"/></>
      ) : (
        <><circle cx="12" cy="12" r="4"/><path className="th-ry" pathLength="1" d="M12 4V.5"/><path className="th-ry" pathLength="1" d="M12 20v3.5"/><path className="th-ry th-r2" pathLength="1" d="M6.34 6.34L3.87 3.87"/><path className="th-ry th-r2" pathLength="1" d="M17.66 17.66l2.47 2.47"/><path className="th-ry th-r3" pathLength="1" d="M4 12H.5"/><path className="th-ry th-r3" pathLength="1" d="M20 12h3.5"/><path className="th-ry th-r4" pathLength="1" d="M6.34 17.66l-2.47 2.47"/><path className="th-ry th-r4" pathLength="1" d="M17.66 6.34l2.47-2.47"/></>
      )}
    </svg>
  );
}
