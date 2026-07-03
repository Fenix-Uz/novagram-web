import { memo, useMemo } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { IRadioOption } from '../../ui/RadioGroup';

import { selectSttLanguage } from '../../../global/selectors';

import useHistoryBack from '../../../hooks/useHistoryBack';
import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import RadioGroup from '../../ui/RadioGroup';

// BCP-47 language codes offered in the STT language picker
const STT_LANGUAGE_CODES = [
  'en-US',
  'en-GB',
  'ru-RU',
  'uz-UZ',
  'de-DE',
  'fr-FR',
  'es-ES',
  'it-IT',
  'pt-PT',
  'zh-CN',
  'ja-JP',
  'ko-KR',
  'ar-SA',
  'tr-TR',
];

// Empty string maps to "Auto" (undefined in settings)
const AUTO_VALUE = '';

type OwnProps = {
  isActive?: boolean;
  onReset: () => void;
};

type StateProps = {
  sttLanguage?: string;
};

const SettingsSttLanguage = ({ isActive, sttLanguage, onReset }: OwnProps & StateProps) => {
  const { setSettingOption } = getActions();

  const lang = useLang();

  useHistoryBack({
    isActive,
    onBack: onReset,
  });

  const options = useMemo<IRadioOption[]>(() => {
    const displayNames = new Intl.DisplayNames([lang.rawCode ?? 'en'], { type: 'language' });
    const autoOption: IRadioOption = {
      value: AUTO_VALUE,
      label: lang('SttLanguagePickerAuto'),
    };
    const langOptions = STT_LANGUAGE_CODES.map<IRadioOption>((code) => ({
      value: code,
      label: displayNames.of(code) ?? code,
    }));
    return [autoOption, ...langOptions];
  }, [lang]);

  const handleLanguageChange = useLastCallback((value: string) => {
    setSettingOption({ sttLanguage: value || undefined });
  });

  return (
    <div className="settings-content custom-scroll">
      <div className="settings-item">
        <RadioGroup
          name="stt-language"
          options={options}
          selected={sttLanguage ?? AUTO_VALUE}
          onChange={handleLanguageChange}
        />
      </div>
    </div>
  );
};

export default memo(withGlobal<OwnProps>((global): Complete<StateProps> => ({
  sttLanguage: selectSttLanguage(global),
}))(SettingsSttLanguage));
