import { Image } from 'expo-image';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

const GLOWS = {
  almond: require('@/assets/images/glow-almond.png'),
  green: require('@/assets/images/glow-green.png'),
  brown: require('@/assets/images/glow-brown.png'),
  yellow: require('@/assets/images/glow-yellow.png'),
};

export function LiquidGlassBackground() {
  const { width, height } = useWindowDimensions();
  const unit = Math.max(width, 360);

  return (
    <View style={styles.root} pointerEvents="none">
      <Image
        source={GLOWS.almond}
        style={[styles.blob, { width: unit * 1.25, height: unit * 1.25, top: -unit * 0.4, left: -unit * 0.36 }]}
        contentFit="fill"
      />
      <Image
        source={GLOWS.yellow}
        style={[styles.blob, { width: unit * 1.1, height: unit * 1.1, top: -unit * 0.28, right: -unit * 0.34 }]}
        contentFit="fill"
      />
      <Image
        source={GLOWS.green}
        style={[styles.blob, { width: unit * 1.0, height: unit * 1.0, top: height * 0.26, right: -unit * 0.44 }]}
        contentFit="fill"
      />
      <Image
        source={GLOWS.brown}
        style={[styles.blob, { width: unit * 1.15, height: unit * 1.15, bottom: height * 0.06, left: -unit * 0.44 }]}
        contentFit="fill"
      />
      <Image
        source={GLOWS.almond}
        style={[styles.blob, { width: unit * 1.2, height: unit * 1.2, bottom: -unit * 0.42, right: -unit * 0.36 }]}
        contentFit="fill"
      />
      <Image
        source={GLOWS.yellow}
        style={[styles.blob, { width: unit * 0.85, height: unit * 0.85, top: height * 0.56, left: -unit * 0.4 }]}
        contentFit="fill"
      />
      <View style={styles.sheen} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#FAFAF4',
    overflow: 'hidden',
  },
  blob: {
    position: 'absolute',
  },
  sheen: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
});
