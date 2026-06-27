import { memo } from '../../../lib/teact/teact';
import { getActions, getGlobal } from '../../../global';

import type { TabState } from '../../../global/types';
import type { IconName } from '../../../types/icons';
import type { RegularLangKey } from '../../../types/language';

import { markFirstLaunchTipsShown } from '../../../util/firstLaunchTips';

import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import Icon from '../../common/icons/Icon';
import Button from '../../ui/Button';
import Modal from '../../ui/Modal';

import styles from './FirstLaunchTipsModal.module.scss';

export type OwnProps = {
  modal: TabState['isFirstLaunchTipsModalOpen'];
};

type Tip = {
  icon: IconName;
  textKey: RegularLangKey;
};

const TIPS: Tip[] = [
  { icon: 'eye-crossed', textKey: 'NovagramFeatureGhost' },
  { icon: 'user', textKey: 'NovagramFeatureAccounts' },
  { icon: 'reload-arrows', textKey: 'NovagramFeatureSync' },
];

const FirstLaunchTipsModal = ({ modal }: OwnProps) => {
  const { closeFirstLaunchTipsModal } = getActions();
  const lang = useLang();
  const isOpen = Boolean(modal);

  const handleClose = useLastCallback(() => {
    const { currentUserId } = getGlobal();
    if (currentUserId) {
      markFirstLaunchTipsShown(currentUserId);
    }

    closeFirstLaunchTipsModal();
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      className={styles.root}
    >
      <div className={styles.content}>
        <h2 className={styles.title}>{lang('FirstLaunchTipsTitle')}</h2>
        <p className={styles.subtitle}>{lang('FirstLaunchTipsSubtitle')}</p>
        <div className={styles.tips}>
          {TIPS.map((tip) => (
            <div key={tip.textKey} className={styles.tip}>
              <span className={styles.tipIcon}>
                <Icon name={tip.icon} />
              </span>
              <span className={styles.tipText}>{lang(tip.textKey)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="dialog-buttons mt-2">
        <Button onClick={handleClose}>
          {lang('FirstLaunchTipsClose')}
        </Button>
      </div>
    </Modal>
  );
};

export default memo(FirstLaunchTipsModal);
