import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter/opsz.css'; // premium-bundel: Inter met optische maat
import './index.css';
import './lib/closeKeyboard'; // iPhone: toetsenbord sluit na elke actie (zoals Ordo)
import App from './App';

/** Hoe lang het opstartscherm nog beweegt (0 als het er niet is of bij "Verminder beweging"). */
function splashWait(): number {
  const sp = document.getElementById('splash');
  if (!sp || sp.classList.contains('kort') || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 0;
  return Math.max(0, 1950 - performance.now());
}

// Vraag persistente opslag aan, zodat de browser de lokale data (en niet-verstuurde wijzigingen) niet zomaar opruimt.
if (navigator.storage?.persist) void navigator.storage.persist().catch(() => {});

// Opstartbeelden staan sinds 7/12 in de bewaarplek "splash-seizoen-4" (opgehaald met no-cache, zoals Aurum v85); oude bewaarplekken opruimen.
if (typeof caches !== 'undefined') for (const c of ['splash-seizoen', 'splash-seizoen-2', 'splash-seizoen-3']) void caches.delete(c).catch(() => {});

/**
 * In een Artifact kan IndexedDB ontbreken (bv. privévenster of geblokkeerde site-data). De lokale kopie is daar
 * enkel een cache — de gegevens staan in de Artifact-database — dus dan werken we met een cache in het geheugen.
 */
async function ensureLocalStorage(): Promise<void> {
  if (import.meta.env.MODE !== 'artifact') return;
  const ok = await new Promise<boolean>((resolve) => {
    try {
      const req = indexedDB.open('ournetwork-probe');
      req.onsuccess = () => {
        req.result.close();
        resolve(true);
      };
      req.onerror = () => resolve(false);
    } catch {
      resolve(false);
    }
  });
  if (ok) return;
  const [{ default: Dexie }, fake] = await Promise.all([import('dexie'), import('fake-indexeddb')]);
  Dexie.dependencies.indexedDB = fake.indexedDB;
  Dexie.dependencies.IDBKeyRange = fake.IDBKeyRange;
}

// 3/12 (Bjorn: "opstartscherm hapert op de laptop"): de app pas opbouwen als het logo en de tekst klaar zijn met bewegen (±1,95 s).
// Het opstartscherm blijft toch tot 3,69 s staan, dus je ziet niets later; zo valt het zware opbouwwerk niet in de animatie.
void Promise.all([ensureLocalStorage(), new Promise((r) => setTimeout(r, splashWait()))]).then(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
);
