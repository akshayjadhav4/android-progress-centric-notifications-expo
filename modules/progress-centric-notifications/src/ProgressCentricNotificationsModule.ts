import { registerWebModule, NativeModule } from 'expo';

import { ChangeEventPayload } from './ProgressCentricNotifications.types';

type ProgressCentricNotificationsModuleEvents = {
  onChange: (params: ChangeEventPayload) => void;
}

class ProgressCentricNotificationsModule extends NativeModule<ProgressCentricNotificationsModuleEvents> {
  PI = Math.PI;
  async setValueAsync(value: string): Promise<void> {
    this.emit('onChange', { value });
  }
  hello() {
    return 'Hello world! 👋';
  }
};

export default registerWebModule(ProgressCentricNotificationsModule, 'ProgressCentricNotificationsModule');
