import type { OwnProps } from './ChatLockMasterModal';

import { Bundles } from '../../../util/moduleLoader';

import useModuleLoader from '../../../hooks/useModuleLoader';

const ChatLockMasterModalAsync = (props: OwnProps) => {
  const { modal } = props;
  const ChatLockMasterModal = useModuleLoader(Bundles.Extra, 'ChatLockMasterModal', !modal);

  return ChatLockMasterModal ? <ChatLockMasterModal key={modal?.mode} {...props} /> : undefined;
};

export default ChatLockMasterModalAsync;
