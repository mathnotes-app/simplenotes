import React, { useRef, useState } from 'react';
import { View, Text, type GestureResponderEvent } from 'react-native';
import { Canvas, Circle, LinearGradient, RadialGradient, Rect, SweepGradient, vec } from '@shopify/react-native-skia';
import { hexToHsv, hsvToHex } from '../../utils/inkColor';
import { useTheme } from '../../hooks/useTheme';

const radius = 81;
const center = vec(radius, radius);
const hues = ['#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ff0000'];

export function InkColorWheel({ color, onChange }: { color: string; onChange: (color: string) => void }) {
  const theme = useTheme();
  const [preview, setPreview] = useState(() => hexToHsv(color));
  const current = useRef(preview);
  const angle = preview.h * Math.PI / 3;
  const hex = hsvToHex(preview);
  function controls(brightness: boolean) {
    function update({ nativeEvent: { locationX, locationY } }: GestureResponderEvent) {
      const x = locationX - radius;
      const y = locationY - radius;
      const next = brightness
        ? { ...current.current, v: Math.max(0, Math.min(1, 1 - locationY / (2 * radius))) }
        : { ...current.current, h: (Math.atan2(y, x) * 3 / Math.PI + 6) % 6,
            s: Math.min(1, Math.hypot(x, y) / radius) };
      current.current = next;
      setPreview(next);
    }
    return {
      onStartShouldSetResponder: () => true,
      onResponderGrant: update,
      onResponderMove: update,
      onResponderRelease: () => onChange(hsvToHex(current.current)),
      onResponderTerminate: () => {
        current.current = hexToHsv(color);
        setPreview(current.current);
      },
    };
  }
  return <View>
    <View style={{ flexDirection: 'row', justifyContent: 'space-evenly', paddingVertical: 8 }}>
      <View {...controls(false)} testID="ink-color-wheel">
        <Canvas pointerEvents="none" style={{ width: radius * 2, height: radius * 2 }}>
          <Circle c={center} r={radius}><SweepGradient c={center} colors={hues} /></Circle>
          <Circle c={center} r={radius}>
            <RadialGradient c={center} r={radius} colors={['white', '#ffffff00']} />
          </Circle>
        </Canvas>
        <View pointerEvents="none" style={{ position: 'absolute', width: 18, height: 18, borderRadius: 9,
          borderWidth: 2, borderColor: preview.v > 0.65 ? 'black' : 'white', backgroundColor: hex,
          left: radius - 9 + Math.cos(angle) * preview.s * radius,
          top: radius - 9 + Math.sin(angle) * preview.s * radius }} />
      </View>
      <View {...controls(true)} testID="ink-brightness">
        <Canvas pointerEvents="none" style={{ width: 44, height: radius * 2 }}>
          <Rect x={10} y={0} width={24} height={radius * 2}>
            <LinearGradient start={vec(0, 0)} end={vec(0, radius * 2)}
              colors={[hsvToHex({ ...preview, v: 1 }), 'black']} />
          </Rect>
        </Canvas>
        <View pointerEvents="none" style={{ position: 'absolute', left: 5, width: 34, height: 8, borderWidth: 1,
          backgroundColor: 'white', borderRadius: 4, top: (1 - preview.v) * radius * 2 - 4 }} />
      </View>
    </View>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
      <View style={{ width: 32, height: 22, backgroundColor: hex, borderColor: theme.colors.divider, borderWidth: 1, borderRadius: 6 }} />
      <Text style={{ color: theme.colors.text }}>{hex}</Text>
    </View>
  </View>;
}
