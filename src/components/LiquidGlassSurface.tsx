import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

const LIQUID_GLASS_AVAILABLE =
  Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

type LiquidGlassSurfaceProps = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  tintColor?: string;
};

export function LiquidGlassSurface({ children, style, tintColor }: LiquidGlassSurfaceProps) {
  if (LIQUID_GLASS_AVAILABLE) {
    return (
      <GlassView
        glassEffectStyle="regular"
        colorScheme="light"
        tintColor={tintColor}
        style={[styles.surface, style]}>
        {children}
      </GlassView>
    );
  }

  const webBlur =
    Platform.OS === 'web'
      ? ({ backdropFilter: 'blur(18px) saturate(160%)' } as ViewStyle)
      : null;

  return (
    <View style={[styles.surface, styles.fallback, webBlur, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  surface: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
    shadowColor: '#1A1C19',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 8,
  },
  fallback: {
    backgroundColor: 'rgba(255, 255, 255, 0.74)',
  },
});
