import { memo, useEffect, useState } from '../../../lib/teact/teact';

import type { NovagramStats } from '../../../util/novagramAnalytics';

import { fetchNovagramStats, isNovagramAnalyticsEnabled } from '../../../util/novagramAnalytics';

import useHistoryBack from '../../../hooks/useHistoryBack';
import useLang from '../../../hooks/useLang';

import Island from '../../gili/layout/Island';

import styles from './NovagramAnalytics.module.scss';

import duckPath from '../../../assets/novagram-analytics-duck.png';

type OwnProps = {
  isActive?: boolean;
  onReset: () => void;
};

const NovagramAnalytics = ({ isActive, onReset }: OwnProps) => {
  const lang = useLang();

  const [stats, setStats] = useState<NovagramStats | undefined>();
  const [isLoading, setIsLoading] = useState(() => isNovagramAnalyticsEnabled());

  useHistoryBack({ isActive, onBack: onReset });

  useEffect(() => {
    if (!isNovagramAnalyticsEnabled()) {
      return undefined;
    }

    let isMounted = true;

    void fetchNovagramStats().then((result) => {
      if (!isMounted) {
        return;
      }
      setStats(result);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  function formatStat(value?: number) {
    if (isLoading) {
      return '…';
    }
    if (value === undefined) {
      return '—';
    }
    return lang.number(value);
  }

  return (
    <div className="settings-content custom-scroll">
      <div className={styles.hero}>
        <img src={duckPath} alt="" className={styles.duck} />
        <h3 className={styles.title}>{lang('NovagramAnalyticsTitle')}</h3>
        <p className={styles.info}>{lang('NovagramAnalyticsInfo')}</p>
      </div>

      <Island className={styles.statIsland}>
        <div className={styles.statRow}>
          <div className={styles.statText}>
            <span className={styles.statLabel}>{lang('NovagramAnalyticsDevices')}</span>
            <span className={styles.statSubLabel}>{lang('NovagramAnalyticsDevicesInfo')}</span>
          </div>
          <span className={styles.statValue}>{formatStat(stats?.deviceCount)}</span>
        </div>
      </Island>

      <Island className={styles.statIsland}>
        <div className={styles.statRow}>
          <div className={styles.statText}>
            <span className={styles.statLabel}>{lang('NovagramAnalyticsAccounts')}</span>
            <span className={styles.statSubLabel}>{lang('NovagramAnalyticsAccountsInfo')}</span>
          </div>
          <span className={styles.statValue}>{formatStat(stats?.accountCount)}</span>
        </div>
      </Island>

      {!isNovagramAnalyticsEnabled() && (
        <p className={styles.note}>{lang('NovagramAnalyticsUnavailable')}</p>
      )}
    </div>
  );
};

export default memo(NovagramAnalytics);
