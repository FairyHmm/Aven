// The no-account trial: one shared "Guest" whose data stays in this browser.
// Its session marker lives here (not in the auth feature) because the storage
// mode has to read it before anything else loads.
export const SESSION_KEY = "aven:v1:auth:session";
export const TRIAL_UID = "local-user";

const WELCOME_KEY = "aven:v1:auth:trial-welcome";

export function trialSessionOn(): boolean {
  try {
    return localStorage.getItem(SESSION_KEY) === TRIAL_UID;
  } catch {
    return false;
  }
}

// Starting a trial in a Firebase build reloads the page so that every store
// comes back on the browser's storage; this carries "give them the guide"
// across that reload, once.
export function rememberTrialWelcome(): void {
  try {
    sessionStorage.setItem(WELCOME_KEY, TRIAL_UID);
  } catch {
    // Without it the trial simply starts on an empty home page.
  }
}

export function takeTrialWelcome(): boolean {
  try {
    const pending = sessionStorage.getItem(WELCOME_KEY) === TRIAL_UID;
    sessionStorage.removeItem(WELCOME_KEY);
    return pending;
  } catch {
    return false;
  }
}
