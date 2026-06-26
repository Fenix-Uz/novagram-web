import { memo } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import { selectIsGhostModeActive } from '../../../global/selectors';

import useFlag from '../../../hooks/useFlag';
import useHistoryBack from '../../../hooks/useHistoryBack';
import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import Island, { IslandTitle } from '../../gili/layout/Island';
import Checkbox from '../../ui/Checkbox';
import ListItem from '../../ui/ListItem';
import AboutNovagram from './AboutNovagram';

import styles from './SettingsNovagramPro.module.scss';

import novagramLogoPath from '../../../assets/novagram-logo.png';

type OwnProps = {
  isActive?: boolean;
  onReset: () => void;
};

type StateProps = {
  isGhostModeEnabled?: boolean;
};

const SettingsNovagramPro = ({ isActive, isGhostModeEnabled, onReset }: OwnProps & StateProps) => {
  const { setSettingOption } = getActions();

  const [isAboutOpen, openAbout, closeAbout] = useFlag(false);

  const lang = useLang();

  useHistoryBack({
    isActive,
    onBack: onReset,
  });

  const handleGhostModeChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ isGhostModeEnabled: isChecked });
  });

  return (
    <div className="settings-content custom-scroll">
      <div className={styles.header}>
        <img src={novagramLogoPath} alt="" className={styles.logo} />
        <h3 className={styles.title}>{lang('NovagramPro')}</h3>
        <p className={styles.info}>{lang('NovagramProInfo')}</p>
      </div>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('GhostModeTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={lang('GhostModeEnable')}
          subLabel={lang('GhostModeInfo')}
          checked={Boolean(isGhostModeEnabled)}
          onCheck={handleGhostModeChange}
        />
      </Island>

      <Island>
        <ListItem icon="info" narrow onClick={openAbout}>
          {lang('NovagramAboutTitle')}
        </ListItem>
      </Island>

      <AboutNovagram isOpen={isAboutOpen} onClose={closeAbout} />
    </div>
  );
};

export default memo(withGlobal<OwnProps>(
  (global): Complete<StateProps> => {
    return {
      isGhostModeEnabled: selectIsGhostModeActive(global),
    };
  },
)(SettingsNovagramPro));
