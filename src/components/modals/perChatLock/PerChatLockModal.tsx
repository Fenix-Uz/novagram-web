import { memo, useState } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { ApiPeer } from '../../../api/types';
import type { TabState } from '../../../global/types';

import { getPeerTitle } from '../../../global/helpers/peers';
import { selectPeer } from '../../../global/selectors';
import { verifyPasscode } from '../../../util/passcode';

import useTimeout from '../../../hooks/schedulers/useTimeout';
import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import PasswordForm from '../../common/PasswordForm';
import Modal from '../../ui/Modal';

import styles from './PerChatLockModal.module.scss';

export type OwnProps = {
  modal: TabState['perChatLockModal'];
};

type StateProps = {
  peer?: ApiPeer;
  timeoutUntil?: number;
};

const PerChatLockModal = ({ modal, peer, timeoutUntil }: OwnProps & StateProps) => {
  const {
    confirmPerChatLockUnlock, closePerChatLockModal, logInvalidUnlockAttempt, resetInvalidUnlockAttempts,
  } = getActions();

  const lang = useLang();

  const [error, setError] = useState<string>();
  const [isPasscodeVisible, setIsPasscodeVisible] = useState(false);

  const isOpen = Boolean(modal);
  const chatId = modal?.chatId;
  const peerTitle = peer ? getPeerTitle(lang, peer) : undefined;
  const isTimedOut = timeoutUntil !== undefined;
  const displayError = isTimedOut ? lang('FloodWait') : error;

  // Clear the shared app-wide lockout once the cooldown elapses, mirroring the lock screen
  // eslint-disable-next-line @eslint-react/purity
  useTimeout(resetInvalidUnlockAttempts, timeoutUntil ? timeoutUntil - Date.now() : undefined);

  const handleClearError = useLastCallback(() => {
    setError(undefined);
  });

  const handleSubmit = useLastCallback((passcode: string) => {
    if (!chatId || isTimedOut) return;

    void verifyPasscode(passcode).then((isValid) => {
      if (isValid) {
        resetInvalidUnlockAttempts();
        confirmPerChatLockUnlock({ chatId });
      } else {
        logInvalidUnlockAttempt();
        setError(lang('PasscodeWrong'));
      }
    });
  });

  const handleClose = useLastCallback(() => {
    setError(undefined);
    setIsPasscodeVisible(false);
    closePerChatLockModal();
  });

  return (
    <Modal
      isSlim
      isOpen={isOpen}
      hasCloseButton
      title={lang('PerChatLockUnlockTitle')}
      onClose={handleClose}
    >
      {peerTitle && <p className={styles.peer}>{peerTitle}</p>}
      <p className={styles.prompt}>{lang('PerChatLockUnlockPrompt')}</p>
      <PasswordForm
        shouldShowSubmit
        shouldDisablePasswordManager
        error={displayError}
        placeholder={lang('PasscodeEnterPasscodePlaceholder')}
        isPasswordVisible={isPasscodeVisible}
        onClearError={handleClearError}
        onChangePasswordVisibility={setIsPasscodeVisible}
        onSubmit={handleSubmit}
      />
    </Modal>
  );
};

export default memo(withGlobal<OwnProps>(
  (global, { modal }): Complete<StateProps> => {
    const peer = modal?.chatId ? selectPeer(global, modal.chatId) : undefined;

    return {
      peer,
      timeoutUntil: global.passcode.timeoutUntil,
    };
  },
)(PerChatLockModal));
