import { getGlobal } from '../global';

import { selectIsUnreadReminderEnabled, selectUnreadReminderMinutes } from '../global/selectors';
import { getAllNotificationsCount } from './folderManager';
import { getTranslationFn } from './localization';
import { checkIfNotificationsSupported } from './notifications';

const MINUTE_MS = 60 * 1000;
// Constant tag lets the browser collapse reminders from multiple tabs into one
const NOTIFICATION_TAG = 'novagram-unread-reminder';

export interface UnreadReminderManager {
  handleBackground: NoneToVoidFunction;
  handleForeground: NoneToVoidFunction;
  cancel: NoneToVoidFunction;
}

export function createUnreadReminderManager(): UnreadReminderManager {
  let timeoutId: number | undefined;

  // Called when the app loses focus. Schedules a reminder if the user has unread
  // messages, the feature is enabled and notifications are permitted.
  function handleBackground() {
    cancel();

    if (!checkIfNotificationsSupported() || Notification.permission !== 'granted') {
      return;
    }

    const global = getGlobal();
    if (!selectIsUnreadReminderEnabled(global) || getAllNotificationsCount() <= 0) {
      return;
    }

    const minutes = selectUnreadReminderMinutes(global);
    // Browsers throttle (and may suspend) timers in hidden/background tabs, so the
    // reminder can fire later than `minutes`, especially for the 1-minute option
    timeoutId = window.setTimeout(showReminder, minutes * MINUTE_MS);
  }

  // Called when the app regains focus. The user is back, so the reminder is moot.
  function handleForeground() {
    cancel();
  }

  function showReminder() {
    timeoutId = undefined;

    // Messages may have been read on another device while in the background. We don't
    // proactively cancel the timer on unread count 0, but this re-check covers that case
    // (the spec's "cancel on unread 0") by suppressing the notification at fire time.
    if (getAllNotificationsCount() <= 0 || Notification.permission !== 'granted') {
      return;
    }

    const lang = getTranslationFn();
    const notification = new Notification(lang('UnreadReminderTitle'), {
      body: lang('UnreadReminderNotificationBody'),
      tag: NOTIFICATION_TAG,
    });

    notification.onclick = () => {
      notification.close();
      window.focus();
    };
  }

  function cancel() {
    if (timeoutId !== undefined) {
      window.clearTimeout(timeoutId);
      timeoutId = undefined;
    }
  }

  return { handleBackground, handleForeground, cancel };
}

let manager: UnreadReminderManager | undefined;

export function getUnreadReminderManager() {
  if (!manager) {
    manager = createUnreadReminderManager();
  }

  return manager;
}
