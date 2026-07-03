import type { OwnProps } from './ChatLockRecoveryModal';

import { Bundles } from '../../../util/moduleLoader';

import useModuleLoader from '../../../hooks/useModuleLoader';

const ChatLockRecoveryModalAsync = (props: OwnProps) => {
  const { modal } = props;
  const ChatLockRecoveryModal = useModuleLoader(Bundles.Extra, 'ChatLockRecoveryModal', !modal);

  return ChatLockRecoveryModal ? <ChatLockRecoveryModal key={modal?.chatId} {...props} /> : undefined;
};

export default ChatLockRecoveryModalAsync;
