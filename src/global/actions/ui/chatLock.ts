import type { ActionReturnType } from '../../types';

import { removeMaster, setupMaster } from '../../../util/chatLockMaster';
import { getCurrentTabId } from '../../../util/establishMultitabRole';
import { addActionHandler, getGlobal, setGlobal } from '../../index';
import { clearAllPerChatLocks, replaceSettings, updatePerChatLockId } from '../../reducers';
import { updateTabState } from '../../reducers/tabs';
import { selectTabState } from '../../selectors';

addActionHandler('openChatLockMasterModal', (global, actions, payload): ActionReturnType => {
  const { mode, tabId = getCurrentTabId() } = payload;
  return updateTabState(global, {
    chatLockMasterModal: { mode },
  }, tabId);
});

addActionHandler('closeChatLockMasterModal', (global, actions, payload): ActionReturnType => {
  const { tabId = getCurrentTabId() } = payload || {};
  return updateTabState(global, {
    chatLockMasterModal: undefined,
  }, tabId);
});

addActionHandler('openChatLockRecoveryModal', (global, actions, payload): ActionReturnType => {
  const { chatId, reopen, tabId = getCurrentTabId() } = payload;
  return updateTabState(global, {
    chatLockRecoveryModal: { chatId, reopen },
  }, tabId);
});

addActionHandler('closeChatLockRecoveryModal', (global, actions, payload): ActionReturnType => {
  const { tabId = getCurrentTabId() } = payload || {};
  return updateTabState(global, {
    chatLockRecoveryModal: undefined,
  }, tabId);
});

addActionHandler('setupChatLockMaster', async (global, actions, payload): Promise<void> => {
  const { code, tabId = getCurrentTabId() } = payload;

  await setupMaster(code);

  global = getGlobal();
  global = replaceSettings(global, {
    isChatLockMasterEnabled: true,
    shouldStorePerChatLocks: true,
  });
  global = updateTabState(global, {
    chatLockMasterModal: undefined,
  }, tabId);
  setGlobal(global);

  actions.showNotification({ message: { key: 'ChatLockSetupSuccess' }, tabId });
});

addActionHandler('removeChatLockMaster', async (global, actions, payload): Promise<void> => {
  const { tabId = getCurrentTabId() } = payload || {};

  await removeMaster();

  global = getGlobal();
  global = replaceSettings(global, {
    isChatLockMasterEnabled: false,
  });
  global = updateTabState(global, {
    chatLockMasterModal: undefined,
  }, tabId);
  setGlobal(global);
});

addActionHandler('resetChatLock', async (global, actions, payload): Promise<void> => {
  const { tabId = getCurrentTabId() } = payload || {};

  await removeMaster();

  global = getGlobal();
  global = clearAllPerChatLocks(global);
  // Drop every tab's session unlocks so no stale unlock survives the reset
  Object.values(global.byTabId).forEach(({ id }) => {
    global = updateTabState(global, {
      unlockedChatIds: {},
    }, id);
  });
  global = replaceSettings(global, {
    isChatLockMasterEnabled: false,
    shouldStorePerChatLocks: false,
  });
  global = updateTabState(global, {
    chatLockRecoveryModal: undefined,
  }, tabId);
  setGlobal(global);

  actions.showNotification({ message: { key: 'ChatLockResetDone' }, tabId });
});

addActionHandler('confirmChatLockRecovery', (global, actions, payload): ActionReturnType => {
  const { chatId, tabId = getCurrentTabId() } = payload;
  const { chatLockRecoveryModal, unlockedChatIds } = selectTabState(global, tabId);

  // The master unlocks this chat and removes its lock, mirroring iOS master recovery
  global = updatePerChatLockId(global, chatId, false);
  global = updateTabState(global, {
    chatLockRecoveryModal: undefined,
    unlockedChatIds: { ...unlockedChatIds, [chatId]: true },
  }, tabId);
  setGlobal(global);

  // Replay the original navigation so deep links land on the requested thread/message
  const { reopen } = chatLockRecoveryModal ?? {};
  if (reopen?.action === 'openThread') {
    actions.openThread({ ...reopen.payload, tabId });
  } else if (reopen?.action === 'openChat') {
    actions.openChat({ ...reopen.payload, tabId });
  } else {
    actions.openChat({ id: chatId, tabId });
  }
});
