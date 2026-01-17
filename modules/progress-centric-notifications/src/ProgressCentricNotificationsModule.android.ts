import { NativeModule, requireNativeModule } from 'expo';

import { ProgressCentricNotificationsModuleEvents } from './ProgressCentricNotifications.types';

declare class ProgressCentricNotificationsModule extends NativeModule<ProgressCentricNotificationsModuleEvents> {
  PI: number;
  hello(): string;
  setValueAsync(value: string): Promise<void>;
}

// This call loads the native module object from the JSI.
export default requireNativeModule<ProgressCentricNotificationsModule>('ProgressCentricNotifications');
