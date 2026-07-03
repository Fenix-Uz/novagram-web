import { memo, useEffect, useRef, useState } from '../../../lib/teact/teact';
import { getActions, withGlobal } from '../../../global';

import type { SpeechRecognitionInstance } from '../../../util/browser/speechRecognition';

import { selectSttLanguage } from '../../../global/selectors';
import { IS_SPEECH_TO_TEXT_SUPPORTED, SpeechRecognitionClass } from '../../../util/browser/speechRecognition';
import buildClassName from '../../../util/buildClassName';

import useLang from '../../../hooks/useLang';
import useLastCallback from '../../../hooks/useLastCallback';

import Button from '../../ui/Button';

import styles from './SpeechToTextButton.module.scss';

type OwnProps = {
  className?: string;
  onTextDictated: (text: string) => void;
};

type StateProps = {
  sttLanguage?: string;
};

const SpeechToTextButton = ({ className, sttLanguage, onTextDictated }: OwnProps & StateProps) => {
  const { showNotification } = getActions();

  const recognitionRef = useRef<SpeechRecognitionInstance>();
  const [isListening, setIsListening] = useState(false);

  const lang = useLang();

  const stopRecognition = useLastCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    recognition.onresult = undefined;
    recognition.onerror = undefined;
    recognition.onend = undefined;
    recognition.abort();
    recognitionRef.current = undefined;
    setIsListening(false);
  });

  const startRecognition = useLastCallback(() => {
    if (!SpeechRecognitionClass) return;

    const recognition = new SpeechRecognitionClass();
    recognition.lang = sttLanguage ?? navigator.language;
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const { results } = event;
      const transcript = results[results.length - 1][0].transcript.trim();
      if (transcript) {
        onTextDictated(transcript);
      }
    };
    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        showNotification({ message: lang('SpeechToTextPermissionDenied') });
      }

      stopRecognition();
    };
    recognition.onend = () => {
      recognitionRef.current = undefined;
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    // Chrome throws synchronously (e.g. InvalidStateError) if `start` is called on an active instance
    try {
      recognition.start();
    } catch {
      stopRecognition();
    }
  });

  const handleClick = useLastCallback(() => {
    if (isListening) {
      stopRecognition();
      return;
    }

    startRecognition();
  });

  useEffect(() => stopRecognition, [stopRecognition]);

  if (!IS_SPEECH_TO_TEXT_SUPPORTED) {
    return undefined;
  }

  return (
    <Button
      round
      faded
      color="translucent"
      className={buildClassName(styles.button, isListening && styles.listening, className)}
      ariaLabel={lang('SpeechToTextTitle')}
      iconName="microphone"
      onClick={handleClick}
    />
  );
};

export default memo(withGlobal<OwnProps>((global): Complete<StateProps> => ({
  sttLanguage: selectSttLanguage(global),
}))(SpeechToTextButton));
