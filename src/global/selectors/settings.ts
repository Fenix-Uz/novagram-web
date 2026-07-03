import type { GlobalState, TabArgs } from '../types';

import { getCurrentTabId } from '../../util/establishMultitabRole';
import { ACCOUNT_SLOT, getAccountsInfo } from '../../util/multiaccount';
import { selectSharedSettings } from './sharedState';
import { selectTabState } from './tabs';

const DEFAULT_UNREAD_REMINDER_MINUTES = 5;

export function selectNotifySettings<T extends GlobalState>(global: T) {
  return global.settings.byKey;
}

export function selectNotifyDefaults<T extends GlobalState>(global: T) {
  return global.settings.notifyDefaults;
}

export function selectNotifyException<T extends GlobalState>(global: T, chatId: string) {
  return global.chats.notifyExceptionById?.[chatId];
}

export function selectLanguageCode<T extends GlobalState>(global: T) {
  return selectSharedSettings(global).language.replace('-raw', '');
}

export function selectCanSetPasscode<T extends GlobalState>(global: T) {
  // TODO[passcode]: remove this when multiacc passcode is implemented
  const accounts = getAccountsInfo();
  return global.auth.rememberMe && !ACCOUNT_SLOT && Object.keys(accounts).length === 1;
}

export function selectTranslationLanguage<T extends GlobalState>(global: T) {
  return global.settings.byKey.translationLanguage || selectLanguageCode(global);
}

export function selectNewNoncontactPeersRequirePremium<T extends GlobalState>(global: T) {
  return global.settings.byKey.shouldNewNonContactPeersRequirePremium;
}

export function selectNonContactPeersPaidStars<T extends GlobalState>(global: T) {
  return global.settings.byKey.nonContactPeersPaidStars;
}

export function selectShouldHideReadMarks<T extends GlobalState>(global: T) {
  return global.settings.byKey.shouldHideReadMarks;
}

export function selectIsGhostModeActive<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.isGhostModeEnabled);
}

export function selectShouldStoreMessageEditHistory<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.shouldStoreMessageEditHistory);
}

export function selectShouldStorePerChatLocks<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.shouldStorePerChatLocks);
}

export function selectIsChatLockMasterEnabled<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.isChatLockMasterEnabled);
}

export function selectIsChatLocked<T extends GlobalState>(global: T, chatId: string) {
  return Boolean(global.chats.perChatLockIds[chatId]);
}

export function selectHasPasscode<T extends GlobalState>(global: T) {
  return Boolean(global.passcode.hasPasscode);
}

// Per-chat lock is active only when the feature is enabled, an app passcode exists to verify
// against, and the Chat Lock master credential is set (the master gates the whole feature)
export function selectShouldPromptPerChatLock<T extends GlobalState>(
  global: T, chatId: string, ...[tabId = getCurrentTabId()]: TabArgs<T>
) {
  if (!selectShouldStorePerChatLocks(global) || !selectHasPasscode(global)
    || !selectIsChatLockMasterEnabled(global)) {
    return false;
  }

  if (!selectIsChatLocked(global, chatId)) {
    return false;
  }

  return !selectTabState(global, tabId).unlockedChatIds?.[chatId];
}

export function selectShouldTranslateVoiceMessages<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.shouldTranslateVoiceMessages);
}

export function selectShouldWarnAboutForeignUsers<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.shouldWarnAboutForeignUsers);
}

export function selectShouldEnableSpeechToText<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.shouldEnableSpeechToText);
}

export function selectIsUnreadReminderEnabled<T extends GlobalState>(global: T) {
  return global.settings.byKey.isUnreadReminderEnabled ?? false;
}

export function selectUnreadReminderMinutes<T extends GlobalState>(global: T) {
  return global.settings.byKey.unreadReminderMinutes ?? DEFAULT_UNREAD_REMINDER_MINUTES;
}

export function selectSettingsKeys<T extends GlobalState>(global: T) {
  return global.settings.byKey;
}

export function selectTimezones<T extends GlobalState>(global: T) {
  return global.timezones?.byId;
}

export function selectShouldShowDeletedMessages<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.shouldShowDeletedMessages);
}

export function selectShouldShowViewFirstMessage<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.shouldShowViewFirstMessage);
}

export function selectShouldHideFolders<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.shouldHideFolders);
}

export function selectShouldShowStories<T extends GlobalState>(global: T) {
  return global.settings.byKey.shouldShowStories !== false;
}

export function selectShouldShowMutualContactSymbol<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.shouldShowMutualContactSymbol);
}

export function selectTextStyle<T extends GlobalState>(global: T) {
  return global.settings.byKey.textStyle;
}

export function selectAutoTextEnabled<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.autoTextEnabled);
}

export function selectAutoTextContent<T extends GlobalState>(global: T) {
  return global.settings.byKey.autoTextContent ?? '';
}

export function selectAutoTranslateEnabled<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.autoTranslateEnabled);
}

export function selectSendTranslateConfirmEnabled<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.sendTranslateConfirmEnabled);
}

export function selectAutoStickerEnabled<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.autoStickerEnabled);
}

export function selectShouldBlockDangerousFiles<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.shouldBlockDangerousFiles);
}

export function selectIsAutoDownloadDisabled<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.isAutoDownloadDisabled);
}

export function selectShouldConfirmBeforeSend<T extends GlobalState>(global: T) {
  return Boolean(global.settings.byKey.shouldConfirmBeforeSend);
}

export function selectSttLanguage<T extends GlobalState>(global: T) {
  return global.settings.byKey.sttLanguage;
}

export function selectWhiteThemeAccentColor<T extends GlobalState>(global: T) {
  return global.settings.byKey.whiteThemeAccentColor;
}
