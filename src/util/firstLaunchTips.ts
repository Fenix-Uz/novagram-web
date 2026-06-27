const FIRST_LAUNCH_TIPS_KEY_PREFIX = 'firstLaunchTips_';
const SHOWN_VALUE = 'shown';

export function shouldShowFirstLaunchTips(userId: string): boolean {
  return localStorage.getItem(`${FIRST_LAUNCH_TIPS_KEY_PREFIX}${userId}`) !== SHOWN_VALUE;
}

export function markFirstLaunchTipsShown(userId: string) {
  localStorage.setItem(`${FIRST_LAUNCH_TIPS_KEY_PREFIX}${userId}`, SHOWN_VALUE);
}
