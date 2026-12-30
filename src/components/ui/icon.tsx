import { SymbolView } from 'expo-symbols';
import type { ColorValue } from 'react-native';

/**
 * Cross-platform icon map: SF Symbols on iOS, Material Symbols on Android/web.
 * Names mirror the Material Symbols used in the q/ HTML references.
 */
const IconNames = {
  flame: { ios: 'flame.fill', android: 'local_fire_department', web: 'local_fire_department' },
  earned: { ios: 'clock.badge.checkmark', android: 'toll', web: 'toll' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  play: { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' },
  pause: { ios: 'pause.fill', android: 'pause', web: 'pause' },
  stop: { ios: 'stop.fill', android: 'stop', web: 'stop' },
  movieOff: { ios: 'film.stack', android: 'movie_off', web: 'movie_off' },
  shorts: { ios: 'video', android: 'smart_display', web: 'smart_display' },
  chatBubble: { ios: 'bubble.left', android: 'chat_bubble', web: 'chat_bubble' },
  filter: {
    ios: 'line.3.horizontal.decrease',
    android: 'filter_alt',
    web: 'filter_alt',
  },
  home: { ios: 'house', android: 'home', web: 'home' },
  homeFilled: { ios: 'house.fill', android: 'home', web: 'home' },
  shield: { ios: 'shield', android: 'shield', web: 'shield' },
  shieldFilled: { ios: 'shield.fill', android: 'shield', web: 'shield' },
  insights: { ios: 'chart.bar', android: 'insights', web: 'insights' },
  insightsFilled: { ios: 'chart.bar.fill', android: 'insights', web: 'insights' },
  person: { ios: 'person', android: 'person', web: 'person' },
  personFilled: { ios: 'person.fill', android: 'person', web: 'person' },
  shieldLock: { ios: 'lock.shield.fill', android: 'shield_lock', web: 'shield_lock' },
  lock: { ios: 'lock.fill', android: 'lock', web: 'lock' },
  touchApp: { ios: 'hand.tap.fill', android: 'touch_app', web: 'touch_app' },
  arrowBack: { ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' },
  block: { ios: 'hand.raised.slash.fill', android: 'block', web: 'block' },
  shieldSlash: { ios: 'shield.slash.fill', android: 'gpp_maybe', web: 'gpp_maybe' },
  camera: { ios: 'camera.fill', android: 'photo_camera', web: 'photo_camera' },
  chat: { ios: 'bubble.left.fill', android: 'chat', web: 'chat' },
  school: { ios: 'graduationcap.fill', android: 'school', web: 'school' },
  search: { ios: 'magnifyingglass', android: 'search', web: 'search' },
  sparkles: { ios: 'sparkles', android: 'auto_awesome', web: 'auto_awesome' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  bolt: { ios: 'bolt.fill', android: 'bolt', web: 'bolt' },
  timer: { ios: 'timer', android: 'timer', web: 'timer' },
  calendar: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
  settings: { ios: 'gearshape.fill', android: 'settings', web: 'settings' },
  chevronRight: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  target: { ios: 'target', android: 'my_location', web: 'my_location' },
  groups: { ios: 'person.3.fill', android: 'groups', web: 'groups' },
  trophy: { ios: 'trophy.fill', android: 'emoji_events', web: 'emoji_events' },
  music: { ios: 'music.note', android: 'music_note', web: 'music_note' },
  monitor: { ios: 'desktopcomputer', android: 'monitor', web: 'monitor' },
  photo: { ios: 'photo', android: 'photo_library', web: 'photo_library' },
  palette: { ios: 'paintbrush', android: 'palette', web: 'palette' },
  taper: { ios: 'chart.bar.fill', android: 'trending_down', web: 'trending_down' },
  add: { ios: 'plus', android: 'add', web: 'add' },
  bellOff: { ios: 'bell.slash.fill', android: 'notifications_off', web: 'notifications_off' },
  clock: { ios: 'clock.fill', android: 'schedule', web: 'schedule' },
  refresh: { ios: 'repeat', android: 'repeat', web: 'repeat' },
  lightbulb: { ios: 'lightbulb.fill', android: 'lightbulb', web: 'lightbulb' },
} as const;

export type IconName = keyof typeof IconNames;

type IconProps = {
  name: IconName;
  size?: number;
  color?: ColorValue;
  style?: import('react-native').ViewStyle;
};

export function Icon({ name, size = 24, color, style }: IconProps) {
  return (
    <SymbolView
      name={IconNames[name]}
      size={size}
      tintColor={color}
      style={style}
    />
  );
}
