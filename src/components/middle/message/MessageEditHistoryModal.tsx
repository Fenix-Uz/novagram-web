import { memo } from '../../../lib/teact/teact';

import type { ApiMessage } from '../../../api/types';

import buildClassName from '../../../util/buildClassName';
import { formatDateTimeToString } from '../../../util/dates/oldDateFormat';

import useLang from '../../../hooks/useLang';

import Modal from '../../ui/Modal';

import styles from './MessageEditHistoryModal.module.scss';

type OwnProps = {
  isOpen?: boolean;
  message: ApiMessage;
  onClose: NoneToVoidFunction;
};

const MS_IN_SECOND = 1000;

const MessageEditHistoryModal = ({ isOpen, message, onClose }: OwnProps) => {
  const lang = useLang();

  const history = message.editHistory || [];
  const versions = [
    ...history.map((version) => ({ text: version.text, date: version.date, isCurrent: false })),
    { text: message.content.text?.text || '', date: message.editDate || message.date, isCurrent: true },
  ];

  return (
    <Modal
      isOpen={isOpen}
      title={lang('EditHistoryTitle')}
      hasCloseButton
      onClose={onClose}
    >
      <div className={styles.list}>
        {versions.map((version, index) => (
          <div
            key={`${version.date}_${index}`}
            className={buildClassName(styles.version, version.isCurrent && styles.current)}
          >
            <div className={styles.meta}>
              <span className={styles.date}>{formatDateTimeToString(version.date * MS_IN_SECOND, lang.code)}</span>
              {version.isCurrent && <span className={styles.badge}>{lang('EditHistoryCurrent')}</span>}
            </div>
            <div className={styles.text}>
              {version.text || <i className={styles.empty}>{lang('EditHistoryNoText')}</i>}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
};

export default memo(MessageEditHistoryModal);
