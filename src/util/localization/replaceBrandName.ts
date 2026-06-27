import { APP_NAME } from '../../config';

const STOCK_BRAND_REGEXP = /\bTelegram\b/g;

// The remote language packs ship Telegram's brand name. Swap it for ours at resolution
// time so every UI string reads "Novagram" without re-translating the whole pack. Matches
// the brand word only (not usernames like `TelegramTips` or lowercase `telegram.org` URLs).
export function replaceBrandName(value: string): string {
  if (!value.includes('Telegram')) return value;
  return value.replace(STOCK_BRAND_REGEXP, APP_NAME);
}
