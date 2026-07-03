import { memo, useState } from '../../../lib/teact/teact';
import { getActions } from '../../../global';

import type { TabState } from '../../../global/types';

import { verifyMaster } from '../../../util/chatLockMaster';

import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import PasswordForm from '../../common/PasswordForm';
import Modal from '../../ui/Modal';

import styles from './ChatLockMasterModal.module.scss';

export type OwnProps = {
  modal: TabState['chatLockMasterModal'];
};

const ChatLockMasterModal = ({ modal }: OwnProps) => {
  const { setupChatLockMaster, removeChatLockMaster, closeChatLockMasterModal } = getActions();

  const lang = useLang();

  const [error, setError] = useState<string>();
  const [isPincodeVisible, setIsPincodeVisible] = useState(false);
  const [firstCode, setFirstCode] = useState<string>();

  const isOpen = Boolean(modal);
  const isRemoveMode = modal?.mode === 'remove';
  const isConfirmStep = !isRemoveMode && firstCode !== undefined;
  const formKey = isRemoveMode ? 'remove' : (isConfirmStep ? 'confirm' : 'enter');

  const title = isRemoveMode
    ? lang('ChatLockRemoveTitle')
    : (isConfirmStep ? lang('ChatLockConfirmTitle') : lang('ChatLockSetupTitle'));
  const prompt = isRemoveMode
    ? lang('ChatLockRemovePrompt')
    : (isConfirmStep ? lang('ChatLockConfirmPrompt') : lang('ChatLockSetupPrompt'));

  const handleClearError = useLastCallback(() => {
    setError(undefined);
  });

  const handleSubmit = useLastCallback((code: string) => {
    if (isRemoveMode) {
      void verifyMaster(code).then((isValid) => {
        if (isValid) {
          removeChatLockMaster();
        } else {
          setError(lang('ChatLockWrongMaster'));
        }
      });
      return;
    }

    // First setup step: remember the entry and advance to the confirmation step
    if (firstCode === undefined) {
      setFirstCode(code);
      return;
    }

    if (code === firstCode) {
      setupChatLockMaster({ code });
    } else {
      setFirstCode(undefined);
      setError(lang('ChatLockMismatch'));
    }
  });

  const handleClose = useLastCallback(() => {
    setError(undefined);
    setFirstCode(undefined);
    setIsPincodeVisible(false);
    closeChatLockMasterModal();
  });

  return (
    <Modal
      isSlim
      isOpen={isOpen}
      hasCloseButton
      title={title}
      onClose={handleClose}
    >
      <p className={styles.prompt}>{prompt}</p>
      <PasswordForm
        key={formKey}
        shouldShowSubmit
        shouldDisablePasswordManager
        error={error}
        placeholder={lang('PasscodeEnterPasscodePlaceholder')}
        isPasswordVisible={isPincodeVisible}
        onClearError={handleClearError}
        onChangePasswordVisibility={setIsPincodeVisible}
        onSubmit={handleSubmit}
      />
    </Modal>
  );
};

export default memo(ChatLockMasterModal);
