import { useCallback, useEffect, useRef, useState, type Dispatch, type MutableRefObject, type RefObject, type SetStateAction } from 'react';

// Aanraak- en muisgebaren van de netwerkkaart (7/12 uit NetworkMap.tsx gehaald, gedrag ongewijzigd):
//  * pan: slepen op de achtergrond (muis, vinger) · zoom: scrollwiel/trackpad en knijpen met twee vingers
//  * tik/klik op een persoon of het midden → openen · bewerkmodus: personen verslepen (positie via onMove)

export interface View {
  x: number;
  y: number;
  k: number;
}

const MIN_K = 0.25;
const MAX_K = 3;
export const clampK = (k: number) => Math.min(MAX_K, Math.max(MIN_K, k));

export interface MapGestureOptions {
  svg: RefObject<SVGSVGElement | null>;
  view: View;
  setView: Dispatch<SetStateAction<View>>;
  setAnimate: (on: boolean) => void;
  setHover: (id: string | null) => void;
  /** true zodra de gebruiker zelf zoomde of pande: dan niet meer automatisch passend maken */
  userMoved: MutableRefObject<boolean>;
  placed: Map<string, { x: number; y: number }>;
  editMode: boolean;
  onOpen: (id: string) => void;
  onOpenHub: () => void;
  onMove: (id: string, x: number, y: number) => void;
}

export function useMapGestures({ svg, view, setView, setAnimate, setHover, userMoved, placed, editMode, onOpen, onOpenHub, onMove }: MapGestureOptions) {
  const [drag, setDrag] = useState<{ id: string; x: number; y: number } | null>(null);
  const layout = { placed };

  const zoomAt = useCallback((factor: number, sx: number, sy: number, anim = false) => {
    userMoved.current = true;
    setAnimate(anim);
    setView((v) => {
      const k = clampK(v.k * factor);
      const f = k / v.k;
      return { k, x: sx - (sx - v.x) * f, y: sy - (sy - v.y) * f };
    });
  }, [setAnimate, setView, userMoved]); // allemaal stabiel (state-setters en een ref)

  // Scrollwiel / trackpad (niet-passief om de pagina niet mee te laten scrollen)
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt, svg]);

  // ── pointer-gebaren
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<
    | { type: 'pan'; sx: number; sy: number; v: View; node: string | null }
    | { type: 'pinch'; d: number; mx: number; my: number; v: View }
    | { type: 'drag'; id: string; dx: number; dy: number; sx: number; sy: number }
    | null
  >(null);
  const moved = useRef(false);

  const local = (e: { clientX: number; clientY: number }) => {
    const r = svg.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const nodeOf = (target: EventTarget | null) => (target as Element | null)?.closest?.('[data-node]')?.getAttribute('data-node') ?? null;

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const pt = local(e);
    pointers.current.set(e.pointerId, pt);
    svg.current?.setPointerCapture(e.pointerId);
    setAnimate(false);
    moved.current = false;
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      gesture.current = { type: 'pinch', d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, v: view };
      setDrag(null);
      return;
    }
    const node = nodeOf(e.target);
    const placed = node ? layout.placed.get(node) : null;
    if (node && placed && editMode) {
      gesture.current = { type: 'drag', id: node, dx: (pt.x - view.x) / view.k - placed.x, dy: (pt.y - view.y) / view.k - placed.y, sx: pt.x, sy: pt.y };
    } else {
      gesture.current = { type: 'pan', sx: pt.x, sy: pt.y, v: view, node };
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const pt = local(e);
    if (!pointers.current.has(e.pointerId)) {
      if (e.pointerType === 'mouse') setHover(nodeOf(e.target));
      return;
    }
    pointers.current.set(e.pointerId, pt);
    const g = gesture.current;
    if (!g) return;
    if (g.type === 'pinch' && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const k = clampK((g.v.k * d) / g.d);
      const f = k / g.v.k;
      moved.current = true;
      userMoved.current = true;
      setView({ k, x: mx - (g.mx - g.v.x) * f, y: my - (g.my - g.v.y) * f });
    } else if (g.type === 'pan') {
      if (Math.hypot(pt.x - g.sx, pt.y - g.sy) > 6) moved.current = true;
      if (moved.current) {
        userMoved.current = true;
        setView({ ...g.v, x: g.v.x + pt.x - g.sx, y: g.v.y + pt.y - g.sy });
      }
    } else if (g.type === 'drag') {
      if (Math.hypot(pt.x - g.sx, pt.y - g.sy) > 4) moved.current = true;
      if (moved.current) setDrag({ id: g.id, x: (pt.x - view.x) / view.k - g.dx, y: (pt.y - view.y) / view.k - g.dy });
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (pointers.current.size > 0) {
      // van knijpen terug naar één vinger: verder pannen vanaf hier
      const [rest] = [...pointers.current.values()];
      if (rest) gesture.current = { type: 'pan', sx: rest.x, sy: rest.y, v: view, node: null };
      return;
    }
    gesture.current = null;
    if (!g) return;
    if (g.type === 'drag') {
      if (moved.current && drag) {
        userMoved.current = true; // niet herschalen omdat de kaart iets groter/kleiner werd
        onMove(g.id, drag.x, drag.y);
      }
      else onOpen(g.id);
      setDrag(null);
    } else if (g.type === 'pan' && !moved.current) {
      if (g.node === '__hub') onOpenHub();
      else if (g.node) onOpen(g.node);
    }
  };

  return { drag, zoomAt, onPointerDown, onPointerMove, onPointerUp };
}
