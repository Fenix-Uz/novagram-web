import type { FC } from '../../../lib/teact/teact';
import { memo, useEffect } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import { SettingsScreens } from '../../../types';

import { FAQ_URL, PRIVACY_URL } from '../../../config';
import buildClassName from '../../../util/buildClassName';

import useFlag from '../../../hooks/useFlag';
import useHistoryBack from '../../../hooks/useHistoryBack';
import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import ChatExtra from '../../common/profile/ChatExtra';
import ProfileInfo from '../../common/profile/ProfileInfo';
import Island from '../../gili/layout/Island';
import ConfirmDialog from '../../ui/ConfirmDialog';
import ListItem from '../../ui/ListItem';

import styles from './SettingsMain.module.scss';

import duckPath from '../../../assets/novagram-analytics-duck.png';
import novagramLogoPath from '../../../assets/novagram-logo.png';

type OwnProps = {
  isActive?: boolean;
  onReset: () => void;
};

type StateProps = {
  sessionCount: number;
  currentUserId?: string;
};

const SettingsMain: FC<OwnProps & StateProps> = ({
  isActive,
  currentUserId,
  sessionCount,
  onReset,
}) => {
  const {
    loadMoreProfilePhotos,
    openSupportChat,
    openUrl,
    openSettingsScreen,
  } = getActions();

  const [isSupportDialogOpen, openSupportDialog, closeSupportDialog] = useFlag(false);

  const lang = useLang();

  useEffect(() => {
    if (currentUserId) {
      loadMoreProfilePhotos({ peerId: currentUserId, isPreload: true });
    }
  }, [currentUserId]);

  useHistoryBack({
    isActive,
    onBack: onReset,
  });

  const handleOpenSupport = useLastCallback(() => {
    openSupportChat();
    closeSupportDialog();
  });

  return (
    <div className={buildClassName(styles.root, 'settings-main-scroll', 'custom-scroll')}>
      <div className={styles.selfProfile}>
        {currentUserId && (
          <ProfileInfo
            peerId={currentUserId}
            isActive={Boolean(isActive)}
            canPlayVideo={Boolean(isActive)}
            isForSettings
          />
        )}
        {currentUserId && (
          <ChatExtra
            chatOrUserId={currentUserId}
            isInSettings
          />
        )}
      </div>
      <div className={styles.menuSection}>
        <Island>
          <ListItem
            leftElement={<img src={novagramLogoPath} alt="" className={styles.brandLogo} />}
            onClick={() => openSettingsScreen({ screen: SettingsScreens.NovagramPro })}
          >
            <div className="multiline-item full-size">
              <span className="title">{lang('NovagramPro')}</span>
              <span className="subtitle">{lang('NovagramProSubtitle')}</span>
            </div>
          </ListItem>
          <ListItem
            leftElement={<img src={duckPath} alt="" className={styles.rowDuck} />}
            onClick={() => openSettingsScreen({ screen: SettingsScreens.Analytics })}
          >
            <div className="multiline-item full-size">
              <span className="title">{lang('NovagramAnalytics')}</span>
              <span className="subtitle">{lang('NovagramAnalyticsRowSubtitle')}</span>
            </div>
          </ListItem>
        </Island>
        <Island>
          <ListItem
            icon="settings"
            narrow
            onClick={() => openSettingsScreen({ screen: SettingsScreens.General })}
          >
            {lang('TelegramGeneralSettingsViewController')}
          </ListItem>
          <ListItem
            icon="animations"
            narrow
            onClick={() => openSettingsScreen({ screen: SettingsScreens.Performance })}
          >
            {lang('MenuAnimations')}
          </ListItem>
          <ListItem
            icon="unmute"
            narrow
            onClick={() => openSettingsScreen({ screen: SettingsScreens.Notifications })}
          >
            {lang('Notifications')}
          </ListItem>
          <ListItem
            icon="data"
            narrow
            onClick={() => openSettingsScreen({ screen: SettingsScreens.DataStorage })}
          >
            {lang('DataSettings')}
          </ListItem>
          <ListItem
            icon="lock"
            narrow
            onClick={() => openSettingsScreen({ screen: SettingsScreens.Privacy })}
          >
            {lang('PrivacySettings')}
          </ListItem>
          <ListItem
            icon="folder"
            narrow
            onClick={() => openSettingsScreen({ screen: SettingsScreens.Folders })}
          >
            {lang('Filters')}
          </ListItem>
          <ListItem
            icon="active-sessions"
            narrow
            onClick={() => openSettingsScreen({ screen: SettingsScreens.ActiveSessions })}
          >
            {lang('SessionsTitle')}
            {sessionCount > 0 && (<span className="settings-item__current-value">{sessionCount}</span>)}
          </ListItem>
          <ListItem
            icon="language"
            narrow
            onClick={() => openSettingsScreen({ screen: SettingsScreens.Language })}
          >
            {lang('Language')}
            <span className="settings-item__current-value">{lang.languageInfo.nativeName}</span>
          </ListItem>
          <ListItem
            icon="stickers"
            narrow
            onClick={() => openSettingsScreen({ screen: SettingsScreens.Stickers })}
          >
            {lang('MenuStickers')}
          </ListItem>
        </Island>
        <Island>
          <ListItem
            icon="ask-support"
            narrow
            onClick={openSupportDialog}
          >
            {lang('AskAQuestion')}
          </ListItem>
          <ListItem
            icon="help"
            narrow
            onClick={() => openUrl({ url: FAQ_URL })}
          >
            {lang('MenuTelegramFaq')}
          </ListItem>
          <ListItem
            icon="privacy-policy"
            narrow
            onClick={() => openUrl({ url: PRIVACY_URL })}
          >
            {lang('MenuPrivacyPolicy')}
          </ListItem>
        </Island>
      </div>
      <ConfirmDialog
        isOpen={isSupportDialogOpen}
        confirmLabel={lang('OK')}
        title={lang('AskAQuestion')}
        textParts={lang('MenuAskText', undefined, { withNodes: true, renderTextFilters: ['br'] })}
        confirmHandler={handleOpenSupport}
        onClose={closeSupportDialog}
      />
    </div>
  );
};

export default memo(withGlobal<OwnProps>(
  (global): Complete<StateProps> => {
    const { currentUserId } = global;

    return {
      sessionCount: global.activeSessions.orderedHashes.length,
      currentUserId,
    };
  },
)(SettingsMain));
