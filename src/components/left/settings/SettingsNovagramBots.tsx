import { memo } from '../../../lib/teact/teact';
import { getActions } from '../../../global';

import botsData from '../../../config/novagramBots.json';

import useHistoryBack from '../../../hooks/useHistoryBack';
import useLang from '../../../hooks/useLang';

import Island, { IslandTitle } from '../../gili/layout/Island';
import ListItem from '../../ui/ListItem';

import styles from './SettingsNovagramBots.module.scss';

type OwnProps = {
  isActive?: boolean;
  onReset: () => void;
};

interface NovagramBotLocalized {
  en: string;
  uz: string;
  ru: string;
}

interface NovagramBot {
  id: string;
  username: string;
  name: string;
  icon: string;
  emoji: string;
  color: string;
  help: NovagramBotLocalized;
}

interface NovagramBotCategory {
  id: string;
  title: NovagramBotLocalized;
  bots: NovagramBot[];
}

const BOT_CATEGORIES: NovagramBotCategory[] = botsData.categories;

const SettingsNovagramBots = ({ isActive, onReset }: OwnProps) => {
  const { openChatByUsername } = getActions();

  const lang = useLang();

  useHistoryBack({ isActive, onBack: onReset });

  const langCode = lang.rawCode;

  return (
    <div className="settings-content custom-scroll">
      <div className={styles.header}>
        <h3 className={styles.title}>{lang('NovagramBotsTitle')}</h3>
        <p className={styles.info}>{lang('NovagramBotsInfo')}</p>
      </div>

      {BOT_CATEGORIES.map((category) => (
        <div key={category.id}>
          <IslandTitle dir={lang.isRtl ? 'rtl' : undefined}>
            {pickLocalized(category.title, langCode)}
          </IslandTitle>
          <Island>
            {category.bots.map((bot) => (
              <ListItem
                key={bot.id}
                leftElement={(
                  <span className={styles.iconSquare} style={`--bot-color: ${bot.color}`}>
                    {bot.emoji}
                  </span>
                )}
                onClick={() => openChatByUsername({ username: bot.username })}
              >
                <div className="multiline-item full-size">
                  <span className="title">{bot.name}</span>
                  <span className="subtitle">{pickLocalized(bot.help, langCode)}</span>
                </div>
              </ListItem>
            ))}
          </Island>
        </div>
      ))}
    </div>
  );
};

function pickLocalized(map: NovagramBotLocalized, langCode: string): string {
  const normalized = langCode.slice(0, 2).toLowerCase();
  switch (normalized) {
    case 'uz':
      return map.uz;
    case 'ru':
      return map.ru;
    default:
      return map.en;
  }
}

export default memo(SettingsNovagramBots);
