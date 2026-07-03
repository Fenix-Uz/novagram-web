import { memo, useState } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { ApiPeer } from '../../../api/types';
import type { TabState } from '../../../global/types';

import { getPeerTitle } from '../../../global/helpers/peers';
import { selectPeer } from '../../../global/selectors';
import { verifyMaster } from '../../../util/chatLockMaster';

import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import PasswordForm from '../../common/PasswordForm';
import Button from '../../ui/Button';
import InputText from '../../ui/InputText';
import Modal from '../../ui/Modal';

import styles from './ChatLockRecoveryModal.module.scss';

export type OwnProps = {
  modal: TabState['chatLockRecoveryModal'];
};

type StateProps = {
  peer?: ApiPeer;
};

// Reset UI stays out of the DOM until the master has been mistyped this many times,
// mirroring iOS `forgotButton.isHidden = failedAttempts < 4`
const REVEAL_AFTER_ATTEMPTS = 4;

const ChatLockRecoveryModal = ({ modal, peer }: OwnProps & StateProps) => {
  const { confirmChatLockRecovery, resetChatLock, closeChatLockRecoveryModal } = getActions();

  const lang = useLang();

  const [error, setError] = useState<string>();
  const [isPincodeVisible, setIsPincodeVisible] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [confirmText, setConfirmText] = useState('');

  const isOpen = Boolean(modal);
  const chatId = modal?.chatId;
  const peerTitle = peer ? getPeerTitle(lang, peer) : undefined;
  const shouldShowReset = failedAttempts >= REVEAL_AFTER_ATTEMPTS;
  const resetToken = lang('ChatLockResetConfirmToken');
  const isResetArmed = confirmText.trim().toUpperCase() === resetToken.toUpperCase();

  const handleClearError = useLastCallback(() => {
    setError(undefined);
  });

  const handleSubmit = useLastCallback((code: string) => {
    if (!chatId) return;

    void verifyMaster(code).then((isValid) => {
      if (isValid) {
        confirmChatLockRecovery({ chatId });
      } else {
        setFailedAttempts((count) => count + 1);
        setError(lang('ChatLockWrongMaster'));
      }
    });
  });

  const handleConfirmTextChange = useLastCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setConfirmText(e.target.value);
  });

  const handleReset = useLastCallback(() => {
    resetChatLock();
  });

  const handleClose = useLastCallback(() => {
    setError(undefined);
    setIsPincodeVisible(false);
    setFailedAttempts(0);
    setConfirmText('');
    closeChatLockRecoveryModal();
  });

  return (
    <Modal
      isSlim
      isOpen={isOpen}
      hasCloseButton
      title={lang('ChatLockRecoveryTitle')}
      onClose={handleClose}
    >
      {peerTitle && <p className={styles.peer}>{peerTitle}</p>}
      <p className={styles.prompt}>{lang('ChatLockRecoveryPrompt')}</p>
      <PasswordForm
        shouldShowSubmit
        shouldDisablePasswordManager
        error={error}
        placeholder={lang('PasscodeEnterPasscodePlaceholder')}
        isPasswordVisible={isPincodeVisible}
        onClearError={handleClearError}
        onChangePasswordVisibility={setIsPincodeVisible}
        onSubmit={handleSubmit}
      />
      {shouldShowReset && (
        <div className={styles.resetSection}>
          <p className={styles.hint}>{lang('ChatLockRecoveryHint')}</p>
          <h4 className={styles.resetTitle}>{lang('ChatLockResetTitle')}</h4>
          <p className={styles.resetInfo}>{lang('ChatLockResetInfo')}</p>
          <InputText
            value={confirmText}
            label={lang('ChatLockResetConfirmPrompt', { token: resetToken })}
            onChange={handleConfirmTextChange}
          />
          <Button color="danger" disabled={!isResetArmed} onClick={handleReset}>
            {lang('ChatLockResetAction')}
          </Button>
        </div>
      )}
    </Modal>
  );
};

export default memo(withGlobal<OwnProps>(
  (global, { modal }): Complete<StateProps> => {
    const peer = modal?.chatId ? selectPeer(global, modal.chatId) : undefined;

    return {
      peer,
    };
  },
)(ChatLockRecoveryModal));
