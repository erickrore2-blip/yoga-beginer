import { SESSION, type Session } from '../data/program';
import { POSE } from '../data/poses';

/** Devuelve la sesión por id; `pose-<id>` crea una práctica corta de una sola postura. */
export function getSession(id: string): Session | null {
  if (SESSION[id]) return SESSION[id];
  if (id.startsWith('pose-')) {
    const p = POSE[id.slice(5)];
    if (!p) return null;
    return { id, code: 'Postura', name: p.name, focus: p.cue, kind: 'flexibilidad', steps: [{ pose: p.id, breaths: 6, sides: true }] };
  }
  return null;
}
