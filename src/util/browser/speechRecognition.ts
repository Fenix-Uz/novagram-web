import { IS_TOUCH_ENV } from './windowEnvironment';

// The Web Speech API constructor is only exposed on Chromium-based desktop browsers,
// so we declare the minimal surface we rely on instead of the full DOM typings.
export interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: NoneToVoidFunction;
  abort: NoneToVoidFunction;
  onresult?: (event: SpeechRecognitionEvent) => void;
  onerror?: (event: SpeechRecognitionErrorEvent) => void;
  onend?: NoneToVoidFunction;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

const SPEECH_API_WINDOW = window as unknown as {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

export const SpeechRecognitionClass = SPEECH_API_WINDOW.SpeechRecognition ?? SPEECH_API_WINDOW.webkitSpeechRecognition;

// Progressive enhancement: dictation only works on Chromium desktop browsers.
export const IS_SPEECH_TO_TEXT_SUPPORTED = Boolean(SpeechRecognitionClass) && !IS_TOUCH_ENV;
