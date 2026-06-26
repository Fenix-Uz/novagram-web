import { memo } from '../../../lib/teact/teact';

import { APP_NAME } from '../../../config';

import useLang from '../../../hooks/useLang';

import Modal from '../../ui/Modal';

import styles from './AboutNovagram.module.scss';

import novagramLogoPath from '../../../assets/novagram-logo.png';

type OwnProps = {
  isOpen?: boolean;
  onClose: NoneToVoidFunction;
};

const FEATURE_KEYS = ['NovagramFeatureGhost', 'NovagramFeatureAccounts', 'NovagramFeatureSync'] as const;

const AboutNovagram = ({ isOpen, onClose }: OwnProps) => {
  const lang = useLang();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      isSlim
      hasCloseButton
      title={APP_NAME}
    >
      <div className={styles.content}>
        <img src={novagramLogoPath} alt={APP_NAME} className={styles.logo} />
        <h3 className={styles.name}>{APP_NAME}</h3>
        <div className={styles.version}>{`${APP_NAME} ${APP_VERSION}`}</div>
        <p className={styles.tagline}>{lang('NovagramAboutTagline')}</p>
        <ul className={styles.features}>
          {FEATURE_KEYS.map((key) => (
            <li key={key} className={styles.feature}>{lang(key)}</li>
          ))}
        </ul>
      </div>
    </Modal>
  );
};

export default memo(AboutNovagram);
