import { createPortal } from 'react-dom';
import { useMilestone } from './flair';

// Gouden glas-pilletje in het midden (korte zin, zonder sterretjes). Staat één keer in AppShell, naast <Toaster />.
export function Milestones() {
  const m = useMilestone();
  if (!m) return null;
  return createPortal(
    <div key={m.id} role="status" className="milestone pointer-events-none fixed left-1/2 top-1/2 z-[85]">
      {m.text}
    </div>,
    document.body,
  );
}
