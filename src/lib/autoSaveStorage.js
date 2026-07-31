/**
 * Utility for Local Storage Auto-Save Persistence of CV / Resume Data
 */

export const AUTOSAVE_STORAGE_PREFIX = 'cv_autosave_';

/**
 * Gets the localStorage key for a specific resume ID
 */
export function getAutoSaveStorageKey(resumeId) {
  return `${AUTOSAVE_STORAGE_PREFIX}${resumeId || 'draft'}`;
}

/**
 * Persists the current state of CV data to localStorage
 */
export function saveCVToLocalStorage(resumeId, cvData) {
  if (!resumeId || !cvData) return false;
  try {
    const payload = {
      cvData,
      savedAt: new Date().toISOString(),
      resumeId,
    };
    localStorage.setItem(getAutoSaveStorageKey(resumeId), JSON.stringify(payload));
    return true;
  } catch (err) {
    console.error('Failed to save CV data to localStorage:', err);
    return false;
  }
}

/**
 * Retrieves auto-saved CV data from localStorage
 */
export function loadCVFromLocalStorage(resumeId) {
  if (!resumeId) return null;
  try {
    const item = localStorage.getItem(getAutoSaveStorageKey(resumeId));
    if (!item) return null;
    const parsed = JSON.parse(item);
    return parsed;
  } catch (err) {
    console.error('Failed to load CV data from localStorage:', err);
    return null;
  }
}

/**
 * Removes auto-saved CV data from localStorage
 */
export function clearCVFromLocalStorage(resumeId) {
  if (!resumeId) return;
  try {
    localStorage.removeItem(getAutoSaveStorageKey(resumeId));
  } catch (err) {
    console.error('Failed to clear local storage CV data:', err);
  }
}

/**
 * Formats saved timestamp for user-friendly UI display
 */
export function formatSavedTime(isoString) {
  if (!isoString) return '';
  try {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  } catch {
    return '';
  }
}
