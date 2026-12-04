import { useState, useSyncExternalStore } from 'react';
import { toast } from './Toast';

// Premium-bundel 2 · bevestiging (4/12, zoals Aurum v71).
// - useSavedFlair: de knop Opslaan wordt kort een gouden vinkje "Bewaard" (± 0,75 s), daarna gaat het verder (blad sluiten).
// - flash(...ids) + useFlashIds: de net bewaarde kaart/regel licht 1,6 s goud op.
// - milestone(tekst): gouden glas-pilletje in het midden van het scherm (2,2 s), zie <Milestones /> in Milestone.tsx.

const reduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function useSavedFlair() {
  const [saved, setSaved] = useState(false);
  const play = async () => {
    if (reduced()) return toast('Bewaard'); // zonder animatie toch een bevestiging
    setSaved(true);
    await new Promise((r) => setTimeout(r, 750));
    setSaved(false);
  };
  return { saved, play };
}

const NONE: readonly string[] = [];
let flashIds: readonly string[] = NONE;
let flashTimer: ReturnType<typeof setTimeout> | undefined;
const flashListeners = new Set<() => void>();

export function flash(...ids: string[]): void {
  flashIds = ids;
  flashListeners.forEach((l) => l());
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => {
    flashIds = NONE;
    flashListeners.forEach((l) => l());
  }, 1700);
}

export function useFlashIds(): readonly string[] {
  return useSyncExternalStore(
    (cb) => {
      flashListeners.add(cb);
      return () => flashListeners.delete(cb);
    },
    () => flashIds,
  );
}

let milestoneNow: { id: number; text: string } | null = null;
const milestoneListeners = new Set<() => void>();

export function milestone(text: string): void {
  milestoneNow = { id: Date.now(), text };
  milestoneListeners.forEach((l) => l());
  setTimeout(() => {
    if (milestoneNow && Date.now() - milestoneNow.id >= 2150) {
      milestoneNow = null;
      milestoneListeners.forEach((l) => l());
    }
  }, 2200);
}

export function useMilestone() {
  return useSyncExternalStore(
    (cb) => {
      milestoneListeners.add(cb);
      return () => milestoneListeners.delete(cb);
    },
    () => milestoneNow,
  );
}
