export interface PlatformSettings {
  appName: string;
  description: string;
  notificationsEnabled: boolean;
}

export interface UpdatePlatformSettingsPayload {
  appName: string;
  description: string;
  notificationsEnabled: boolean;
}
