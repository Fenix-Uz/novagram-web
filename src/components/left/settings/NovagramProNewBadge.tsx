import { memo } from '../../../lib/teact/teact';

import useLang from '../../../hooks/useLang';

import styles from './NovagramProNewBadge.module.scss';

const NovagramProNewBadge = () => {
  const lang = useLang();

  return <span className={styles.badge}>{lang('NovagramProNewBadge')}</span>;
};

export default memo(NovagramProNewBadge);
