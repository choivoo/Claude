import { STORAGE_KEYS } from '../config';
import { loadJSON, saveJSON } from './storage';

export interface Settings {
  /** Accessibility: weaker screen shake and screen flash. */
  reduceMotion: boolean;
  muted: boolean;
}

export const settings: Settings = loadJSON<Settings>(STORAGE_KEYS.SETTINGS, {
  reduceMotion: false,
  muted: false,
});

export function saveSettings(): void {
  saveJSON(STORAGE_KEYS.SETTINGS, settings);
}
