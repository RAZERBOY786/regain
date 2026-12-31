export const FOCUS_APP_PACKAGES = {
  instagram: 'com.instagram.android',
  youtube: 'com.google.android.youtube',
  snapchat: 'com.snapchat.android',
  facebook: 'com.facebook.katana',
  messenger: 'com.facebook.orca',
  whatsapp: 'com.whatsapp',
  chrome: 'com.android.chrome',
  tiktok: 'com.zhiliaoapp.musically',
} as const;

export type FocusAppKey = keyof typeof FOCUS_APP_PACKAGES;

export const FOCUS_APP_LABELS: Record<FocusAppKey, string> = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  snapchat: 'Snapchat',
  facebook: 'Facebook',
  messenger: 'Messenger',
  whatsapp: 'WhatsApp',
  chrome: 'Chrome',
  tiktok: 'TikTok',
};

export function selectedFocusPackages(apps: Record<FocusAppKey, boolean>): string[] {
  return (Object.keys(FOCUS_APP_PACKAGES) as FocusAppKey[])
    .filter((key) => Boolean(apps?.[key]))
    .map((key) => FOCUS_APP_PACKAGES[key]);
}
