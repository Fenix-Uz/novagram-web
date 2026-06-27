import type { OwnProps } from './FirstLaunchTipsModal';

import { Bundles } from '../../../util/moduleLoader';

import useModuleLoader from '../../../hooks/useModuleLoader';

const FirstLaunchTipsModalAsync = (props: OwnProps) => {
  const { modal } = props;
  const FirstLaunchTipsModal = useModuleLoader(Bundles.Extra, 'FirstLaunchTipsModal', !modal);

  return FirstLaunchTipsModal ? <FirstLaunchTipsModal {...props} /> : undefined;
};

export default FirstLaunchTipsModalAsync;
