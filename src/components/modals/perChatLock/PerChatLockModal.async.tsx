import type { OwnProps } from './PerChatLockModal';

import { Bundles } from '../../../util/moduleLoader';

import useModuleLoader from '../../../hooks/useModuleLoader';

const PerChatLockModalAsync = (props: OwnProps) => {
  const { modal } = props;
  const PerChatLockModal = useModuleLoader(Bundles.Extra, 'PerChatLockModal', !modal);

  return PerChatLockModal ? <PerChatLockModal key={modal?.chatId} {...props} /> : undefined;
};

export default PerChatLockModalAsync;
