import { memo, useMemo } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { FolderTabStyle } from '../../../types';
import type { IRadioOption } from '../../ui/RadioGroup';
import { SettingsScreens } from '../../../types';

import { PRODUCTION_URL } from '../../../config';
import {
  selectAutoStickerEnabled,
  selectAutoTextContent,
  selectAutoTextEnabled,
  selectAutoTranslateEnabled,
  selectHasPasscode,
  selectIsAutoDownloadDisabled,
  selectIsChatLockMasterEnabled,
  selectIsGhostModeActive,
  selectIsUnreadReminderEnabled,
  selectSendTranslateConfirmEnabled,
  selectShouldBlockDangerousFiles,
  selectShouldConfirmBeforeSend,
  selectShouldEnableSpeechToText,
  selectShouldHideFolders,
  selectShouldShowDeletedMessages,
  selectShouldShowMutualContactSymbol,
  selectShouldShowStories,
  selectShouldShowViewFirstMessage,
  selectShouldStoreMessageEditHistory,
  selectShouldTranslateVoiceMessages,
  selectShouldWarnAboutForeignUsers,
  selectSttLanguage,
  selectTextStyle,
  selectUnreadReminderMinutes,
  selectWhiteThemeAccentColor,
} from '../../../global/selectors';
import { selectSharedSettings } from '../../../global/selectors/sharedState';
import { IS_SPEECH_TO_TEXT_SUPPORTED } from '../../../util/browser/speechRecognition';
import { copyTextToClipboard } from '../../../util/clipboard';
import { requestPermission } from '../../../util/notifications';

import useFlag from '../../../hooks/useFlag';
import useHistoryBack from '../../../hooks/useHistoryBack';
import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import Island, { IslandTitle } from '../../gili/layout/Island';
import Checkbox from '../../ui/Checkbox';
import InputText from '../../ui/InputText';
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
  isChatLockMasterEnabled?: boolean;
  hasPasscode?: boolean;
  shouldTranslateVoiceMessages?: boolean;
  shouldEnableSpeechToText?: boolean;
  sttLanguage?: string;
  isUnreadReminderEnabled?: boolean;
  unreadReminderMinutes?: number;
  shouldShowDeletedMessages?: boolean;
  shouldShowViewFirstMessage?: boolean;
  shouldHideFolders?: boolean;
  shouldShowStories?: boolean;
  shouldShowMutualContactSymbol?: boolean;
  textStyle?: 'bold' | 'italic' | 'code';
  autoTextEnabled?: boolean;
  autoTextContent?: string;
  autoTranslateEnabled?: boolean;
  sendTranslateConfirmEnabled?: boolean;
  autoStickerEnabled?: boolean;
  shouldBlockDangerousFiles?: boolean;
  isAutoDownloadDisabled?: boolean;
  shouldConfirmBeforeSend?: boolean;
  folderTabStyle?: FolderTabStyle;
  whiteThemeAccentColor?: string;
  currentTheme?: string;
};

const REMINDER_MINUTE_OPTIONS = [1, 5, 10, 30, 60];
const FOLDER_TAB_STYLE_OPTIONS: Array<{ value: FolderTabStyle; labelKey: string }> = [
  { value: 'text', labelKey: 'FolderStyleText' },
  { value: 'icon', labelKey: 'FolderStyleIcon' },
  { value: 'both', labelKey: 'FolderStyleBoth' },
];
const TEXT_STYLE_OPTIONS: Array<{ value: string; labelKey: string }> = [
  { value: '', labelKey: 'TextStyleOptionNone' },
  { value: 'bold', labelKey: 'TextStyleOptionBold' },
  { value: 'italic', labelKey: 'TextStyleOptionItalic' },
  { value: 'code', labelKey: 'TextStyleOptionCode' },
];

const SettingsNovagramPro = ({
  isActive,
  isGhostModeEnabled,
  shouldWarnAboutForeignUsers,
  shouldStoreMessageEditHistory,
  isChatLockMasterEnabled,
  hasPasscode,
  shouldTranslateVoiceMessages,
  shouldEnableSpeechToText,
  sttLanguage,
  isUnreadReminderEnabled,
  unreadReminderMinutes,
  shouldShowDeletedMessages,
  shouldShowViewFirstMessage,
  shouldHideFolders,
  shouldShowStories,
  shouldShowMutualContactSymbol,
  textStyle,
  autoTextEnabled,
  autoTextContent,
  autoTranslateEnabled,
  sendTranslateConfirmEnabled,
  autoStickerEnabled,
  shouldBlockDangerousFiles,
  isAutoDownloadDisabled,
  shouldConfirmBeforeSend,
  folderTabStyle,
  whiteThemeAccentColor,
  currentTheme,
  onReset,
}: OwnProps & StateProps) => {
  const {
    setSettingOption, openSettingsScreen, setSharedSettingOption, showNotification, openChatLockMasterModal,
  } = getActions();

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

  const handleChatLockToggle = useLastCallback((isChecked: boolean) => {
    // Setup/remove flow (and both settings flags) are driven by the modal's success action
    openChatLockMasterModal({ mode: isChecked ? 'setup' : 'remove' });
  });

  const handleSetPasscode = useLastCallback(() => {
    openSettingsScreen({ screen: SettingsScreens.PasscodeDisabled });
  });

  const handleOpenBots = useLastCallback(() => {
    openSettingsScreen({ screen: SettingsScreens.NovagramBots });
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

  const handleShowDeletedMessagesChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ shouldShowDeletedMessages: isChecked });
  });

  const handleShowViewFirstMessageChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ shouldShowViewFirstMessage: isChecked });
  });

  const handleHideFoldersChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ shouldHideFolders: isChecked });
  });

  const handleShowStoriesChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ shouldShowStories: isChecked });
  });

  const handleShowMutualContactSymbolChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ shouldShowMutualContactSymbol: isChecked });
  });

  const handleTextStyleChange = useLastCallback((value: string) => {
    setSettingOption({ textStyle: (value || undefined) as 'bold' | 'italic' | 'code' | undefined });
  });

  const handleAutoTextEnabledChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ autoTextEnabled: isChecked });
  });

  const handleAutoTextContentChange = useLastCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSettingOption({ autoTextContent: e.target.value });
  });

  const handleAutoTranslateChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ autoTranslateEnabled: isChecked });
  });

  const handleSendTranslateConfirmChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ sendTranslateConfirmEnabled: isChecked });
  });

  const handleAutoStickerChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ autoStickerEnabled: isChecked });
  });

  const handleBlockDangerousFilesChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ shouldBlockDangerousFiles: isChecked });
  });

  const handleAutoDownloadDisabledChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ isAutoDownloadDisabled: isChecked });
  });

  const handleConfirmBeforeSendChange = useLastCallback((isChecked: boolean) => {
    setSettingOption({ shouldConfirmBeforeSend: isChecked });
  });

  const handleFolderTabStyleChange = useLastCallback((value: string) => {
    setSharedSettingOption({ folderTabStyle: value as FolderTabStyle });
  });

  const handleOpenSttLanguage = useLastCallback(() => {
    openSettingsScreen({ screen: SettingsScreens.NovagramSttLanguage });
  });

  const handleAccentColorChange = useLastCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSettingOption({ whiteThemeAccentColor: e.target.value });
  });

  const handleAccentColorReset = useLastCallback(() => {
    setSettingOption({ whiteThemeAccentColor: undefined });
  });

  const handleShareNovagramProLink = useLastCallback(() => {
    copyTextToClipboard(PRODUCTION_URL);
    showNotification({ message: lang('ShareNovagramProLinkCopied') });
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

  const textStyleOptions = useMemo<IRadioOption[]>(() => (
    TEXT_STYLE_OPTIONS.map(({ value, labelKey }) => ({
      label: lang(labelKey as Parameters<typeof lang>[0]),
      value,
    }))
  ), [lang]);

  const folderTabStyleOptions = useMemo<IRadioOption[]>(() => (
    FOLDER_TAB_STYLE_OPTIONS.map(({ value, labelKey }) => ({
      label: lang(labelKey as Parameters<typeof lang>[0]),
      value,
    }))
  ), [lang]);

  return (
    <div className="settings-content custom-scroll">
      <div className={styles.header}>
        <img src={novagramLogoPath} alt="" className={styles.logo} />
        <h3 className={styles.title}>{lang('NovagramPro')}</h3>
        <p className={styles.info}>{lang('NovagramProInfo')}</p>
      </div>

      <Island>
        <ListItem icon="bots" narrow onClick={handleOpenBots}>
          {lang('NovagramBotsTitle')}
        </ListItem>
      </Island>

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
            {shouldEnableSpeechToText && (
              <ListItem icon="language" narrow onClick={handleOpenSttLanguage}>
                {lang('SttLanguagePickerTitle')}
                <span className="settings-item__current-value">
                  {sttLanguage ?? lang('SttLanguagePickerAuto')}
                </span>
              </ListItem>
            )}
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

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('ChatLockTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('ChatLockEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={hasPasscode ? lang('ChatLockInfo') : lang('PerChatLockNoPasscode')}
          checked={Boolean(isChatLockMasterEnabled)}
          disabled={!hasPasscode}
          onCheck={handleChatLockToggle}
        />
        {!hasPasscode && (
          <ListItem icon="lock" narrow withPrimaryColor onClick={handleSetPasscode}>
            {lang('PerChatLockSetPasscodePrompt')}
          </ListItem>
        )}
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('ShowDeletedMessagesTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('ShowDeletedMessagesEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('ShowDeletedMessagesInfo')}
          checked={Boolean(shouldShowDeletedMessages)}
          onCheck={handleShowDeletedMessagesChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('ViewFirstMessageTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('ViewFirstMessageEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('ViewFirstMessageInfo')}
          checked={Boolean(shouldShowViewFirstMessage)}
          onCheck={handleShowViewFirstMessageChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('HideFoldersTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('HideFoldersEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('HideFoldersInfo')}
          checked={Boolean(shouldHideFolders)}
          onCheck={handleHideFoldersChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('FolderStyleTitle')}</IslandTitle>
      <Island>
        <RadioGroup
          name="folder-tab-style"
          options={folderTabStyleOptions}
          selected={folderTabStyle ?? 'text'}
          onChange={handleFolderTabStyleChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('ShowStoriesTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('ShowStoriesEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('ShowStoriesInfo')}
          checked={shouldShowStories !== false}
          onCheck={handleShowStoriesChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('MutualContactSymbolTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('MutualContactSymbolEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('MutualContactSymbolInfo')}
          checked={Boolean(shouldShowMutualContactSymbol)}
          onCheck={handleShowMutualContactSymbolChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('TextStyleTitle')}</IslandTitle>
      <Island>
        <RadioGroup
          name="text-style"
          options={textStyleOptions}
          selected={textStyle ?? ''}
          onChange={handleTextStyleChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('AutoTextTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('AutoTextEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('AutoTextInfo')}
          checked={Boolean(autoTextEnabled)}
          onCheck={handleAutoTextEnabledChange}
        />
        {autoTextEnabled && (
          <InputText
            value={autoTextContent}
            label={lang('AutoTextContentLabel')}
            onChange={handleAutoTextContentChange}
          />
        )}
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('AutoTranslateTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('AutoTranslateEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('AutoTranslateInfo')}
          checked={Boolean(autoTranslateEnabled)}
          onCheck={handleAutoTranslateChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('SendTranslateConfirmTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('SendTranslateConfirmEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('SendTranslateConfirmInfo')}
          checked={Boolean(sendTranslateConfirmEnabled)}
          onCheck={handleSendTranslateConfirmChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('AutoStickerTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('AutoStickerEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('AutoStickerInfo')}
          checked={Boolean(autoStickerEnabled)}
          onCheck={handleAutoStickerChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('BlockDangerousFilesTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('BlockDangerousFilesEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('BlockDangerousFilesInfo')}
          checked={Boolean(shouldBlockDangerousFiles)}
          onCheck={handleBlockDangerousFilesChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('AutoDownloadMasterTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('AutoDownloadMasterEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('AutoDownloadMasterInfo')}
          checked={Boolean(isAutoDownloadDisabled)}
          onCheck={handleAutoDownloadDisabledChange}
        />
      </Island>

      <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('SendConfirmTitle')}</IslandTitle>
      <Island>
        <Checkbox
          label={(
            <>
              {lang('SendConfirmEnable')}
              <NovagramProNewBadge />
            </>
          )}
          subLabel={lang('SendConfirmInfo')}
          checked={Boolean(shouldConfirmBeforeSend)}
          onCheck={handleConfirmBeforeSendChange}
        />
      </Island>

      {currentTheme === 'light' && (
        <>
          <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>{lang('WhiteThemeAccentTitle')}</IslandTitle>
          <Island>
            <div className={styles.accentColorRow}>
              <div className={styles.accentColorInfo}>
                <span className={styles.accentColorLabel}>{lang('WhiteThemeAccentInfo')}</span>
              </div>
              <input
                type="color"
                className={styles.accentColorPicker}
                value={whiteThemeAccentColor ?? '#0A8CFF'}
                onChange={handleAccentColorChange}
              />
            </div>
            {whiteThemeAccentColor && (
              <ListItem narrow withPrimaryColor onClick={handleAccentColorReset}>
                {lang('WhiteThemeAccentReset')}
              </ListItem>
            )}
          </Island>
        </>
      )}

      <Island>
        <ListItem icon="link" narrow onClick={handleShareNovagramProLink}>
          {lang('ShareNovagramProLinkTitle')}
        </ListItem>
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
      isChatLockMasterEnabled: selectIsChatLockMasterEnabled(global),
      hasPasscode: selectHasPasscode(global),
      shouldTranslateVoiceMessages: selectShouldTranslateVoiceMessages(global),
      shouldEnableSpeechToText: selectShouldEnableSpeechToText(global),
      sttLanguage: selectSttLanguage(global),
      isUnreadReminderEnabled: selectIsUnreadReminderEnabled(global),
      unreadReminderMinutes: selectUnreadReminderMinutes(global),
      shouldShowDeletedMessages: selectShouldShowDeletedMessages(global),
      shouldShowViewFirstMessage: selectShouldShowViewFirstMessage(global),
      shouldHideFolders: selectShouldHideFolders(global),
      shouldShowStories: selectShouldShowStories(global),
      shouldShowMutualContactSymbol: selectShouldShowMutualContactSymbol(global),
      textStyle: selectTextStyle(global),
      autoTextEnabled: selectAutoTextEnabled(global),
      autoTextContent: selectAutoTextContent(global),
      autoTranslateEnabled: selectAutoTranslateEnabled(global),
      sendTranslateConfirmEnabled: selectSendTranslateConfirmEnabled(global),
      autoStickerEnabled: selectAutoStickerEnabled(global),
      shouldBlockDangerousFiles: selectShouldBlockDangerousFiles(global),
      isAutoDownloadDisabled: selectIsAutoDownloadDisabled(global),
      shouldConfirmBeforeSend: selectShouldConfirmBeforeSend(global),
      folderTabStyle: selectSharedSettings(global).folderTabStyle,
      whiteThemeAccentColor: selectWhiteThemeAccentColor(global),
      currentTheme: selectSharedSettings(global).theme,
    };
  },
)(SettingsNovagramPro));
