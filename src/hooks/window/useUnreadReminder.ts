import { useEffect } from '../../lib/teact/teact';

import { getUnreadReminderManager } from '../../util/unreadReminder';
import { getIsInBackground } from './useBackgroundMode';

// Schedules a notification reminder when the user leaves the app with unread messages.
export default function useUnreadReminder() {
  const manager = getUnreadReminderManager();

  // Subscribe to the signal directly (not `useBackgroundMode`, which also fires on the
  // initial state) so the reminder is scheduled only on a real foreground -> background
  // transition, never when a tab opens already backgrounded (e.g. via Ctrl+click).
  useEffect(() => getIsInBackground.subscribe(() => {
    if (getIsInBackground()) {
      manager.handleBackground();
    } else {
      manager.handleForeground();
    }
  }), [manager]);

  useEffect(() => manager.cancel, [manager]);
}
