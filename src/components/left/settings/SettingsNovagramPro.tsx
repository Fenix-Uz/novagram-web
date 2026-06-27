import { memo, useMemo } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { IRadioOption } from '../../ui/RadioGroup';
import { SettingsScreens } from '../../../types';

import {
  selectHasPasscode,
  selectIsGhostModeActive,
  selectIsUnreadReminderEnabled,
  selectShouldEnableSpeechToText,
  selectShouldStoreMessageEditHistory,
  selectShouldStorePerChatLocks,
  selectShouldTranslateVoiceMessages,
  selectShouldWarnAboutForeignUsers,
  selectUnreadReminderMinutes,
} from '../../../global/selectors';
import { IS_SPEECH_TO_TEXT_SUPPORTED } from '../../../util/browser/speechRecognition';
import { requestPermission } from '../../../util/notifications';

import useFlag from '../../../hooks/useFlag';
import useHistoryBack from '../../../hooks/useHistoryBack';
import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import Island, { IslandTitle } from '../../gili/layout/Island';
import Checkbox from '../../ui/Checkbox';
import ListItem from '../../ui/ListItem';
import RadioGroup from '../../ui/RadioGroup';
import AboutNovagram from './AboutNovagram';
import NovagramProNewBadge from './NovagramProNewBadge';

import styles from './SettingsNovagramPro.module.scss';

import novagramLogoPath from '../../../assets/novagram-logo.png';

type OwnProps = {
  isActive?: boolean;
  onReset: () => void;
};

type StateProps = {
  isGhostModeEnabled?: boolean;
  shouldWarnAboutForeignUsers?: boolean;
  shouldStoreMessageEditHistory?: boolean;
  shouldStorePerChatLocks?: boolean;
  hasPasscode?: boolean;
  shouldTranslateVoiceMessages?: boolean;
  shouldEnableSpeechToText?: boolean;
  isUnreadReminderEnabled?: boolean;
  unreadReminderMinutes?: number;
};

const REMINDER_MINUTE_OPTIONS = [1, 5, 10, 30, 60];

const SettingsNovagramPro = ({
  isActive,
  isGhostModeEnabled,
  shouldWarnAboutForeignUsers,
  shouldStoreMessageEditHistory,
  shouldStorePerChatLocks,
  hasPasscode,
  shouldTranslateVoiceMessages,
  shouldEnableSpeechToText,
  isUnreadReminderEnabled,
  unreadReminderMinutes,
  onReset,
}: OwnProps & StateProps) => {
  const { setSettingOption, openSettingsScreen } = getActions();

  const [isAboutOpen, openAbout, closeAbout] = useFlag(false);

  const lang = useLang();

  useHistoryBack({
    isActive,
    onBack: onReset,
  });

  const handleGhostModeChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ isGhostModeEnabled: isChecked });
  });

  const handleEditHistoryChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ shouldStoreMessageEditHistory: isChecked });
  });

  const handlePerChatLockChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ shouldStorePerChatLocks: isChecked });
  });

  const handleSetPasscode = useLastCallback(() => {
    openSettingsScreen({ screen: SettingsScreens.PasscodeDisabled });
  });

  const handleVoiceTranslateChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ shouldTranslateVoiceMessages: isChecked });
  });

  const handleForeignUserWarningChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ shouldWarnAboutForeignUsers: isChecked });
  });

  const handleSpeechToTextChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ shouldEnableSpeechToText: isChecked });
  });

  const handleUnreadReminderChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ isUnreadReminderEnabled: isChecked });

    if (isChecked) {
      void requestPermission();
    }
  });

  const handleReminderMinutesChange = useLastCallback((value: string) => {
    setSettingOption({ unreadReminderMinutes: Number(value) });
  });

  const reminderMinuteOptions = useMemo<IRadioOption[]>(() => (
    REMINDER_MINUTE_OPTIONS.map((minutes) => ({
      label: lang('UnreadReminderMinutesCount', { count: minutes }, { pluralValue: minutes }),
      value: String(minutes),
    }))
  ), [lang]);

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

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('EditHistorySettingTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('EditHistorySettingEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('EditHistorySettingInfo')}
          checked={Boolean(shouldStoreMessageEditHistory)}
          onCheck={handleEditHistoryChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('VoiceTranslateTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('VoiceTranslateEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('VoiceTranslateInfo')}
          checked={Boolean(shouldTranslateVoiceMessages)}
          onCheck={handleVoiceTranslateChange}
        />
      </Island>

      {IS_SPEECH_TO_TEXT_SUPPORTED && (
        <>
          <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('SpeechToTextTitle')}</IslandTitle>
          <Island>
            <Checkbox
              label={(
                <>
                  {lang('SpeechToTextEnable')}
                  <NovagramProNewBadge />
                </>
              )}
              subLabel={lang('SpeechToTextInfo')}
              checked={Boolean(shouldEnableSpeechToText)}
              onCheck={handleSpeechToTextChange}
            />
          </Island>
        </>
      )}

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('ForeignUserWarningTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('ForeignUserWarningEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('ForeignUserWarningInfo')}
          checked={Boolean(shouldWarnAboutForeignUsers)}
          onCheck={handleForeignUserWarningChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('UnreadReminderTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('UnreadReminderEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('UnreadReminderInfo')}
          checked={Boolean(isUnreadReminderEnabled)}
          onCheck={handleUnreadReminderChange}
        />
      </Island>

      {isUnreadReminderEnabled && (
        <>
          <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('UnreadReminderMinutes')}</IslandTitle>
          <Island>
            <RadioGroup
              name="unread-reminder-minutes"
              options={reminderMinuteOptions}
              selected={String(unreadReminderMinutes)}
              onChange={handleReminderMinutesChange}
            />
          </Island>
        </>
      )}

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('PerChatLockTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('PerChatLockEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={hasPasscode ? lang('PerChatLockInfo') : lang('PerChatLockNoPasscode')}
          checked={Boolean(shouldStorePerChatLocks)}
          disabled={!hasPasscode}
          onCheck={handlePerChatLockChange}
        />
        {!hasPasscode && (
          <ListItem icon="lock" narrow withPrimaryColor onClick={handleSetPasscode}>
            {lang('PerChatLockSetPasscodePrompt')}
          </ListItem>
        )}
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
      shouldWarnAboutForeignUsers: selectShouldWarnAboutForeignUsers(global),
      shouldStoreMessageEditHistory: selectShouldStoreMessageEditHistory(global),
      shouldStorePerChatLocks: selectShouldStorePerChatLocks(global),
      hasPasscode: selectHasPasscode(global),
      shouldTranslateVoiceMessages: selectShouldTranslateVoiceMessages(global),
      shouldEnableSpeechToText: selectShouldEnableSpeechToText(global),
      isUnreadReminderEnabled: selectIsUnreadReminderEnabled(global),
      unreadReminderMinutes: selectUnreadReminderMinutes(global),
    };
  },
)(SettingsNovagramPro));
