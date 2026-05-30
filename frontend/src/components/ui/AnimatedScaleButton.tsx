import * as Haptics from "expo-haptics";
import { ReactNode } from "react";
import {
    ActivityIndicator,
    Pressable,
    PressableProps,
    StyleSheet,
    Text,
    ViewStyle,
} from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from "react-native-reanimated";

import { palette } from "@/src/theme/palette";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface AnimatedScaleButtonProps extends Omit<
  PressableProps,
  "style" | "children"
> {
  title: string;
  variant?: "primary" | "secondary" | "ghost";
  compact?: boolean;
  loading?: boolean;
  children?: ReactNode;
}

export function AnimatedScaleButton({
  title,
  variant = "primary",
  compact = false,
  loading = false,
  disabled,
  onPress,
  children,
  ...rest
}: AnimatedScaleButtonProps) {
  const scale = useSharedValue(1);
  const isDisabled = disabled || loading;

  const animatedStyle = useAnimatedStyle<ViewStyle>(() => ({
    transform: [{ scale: scale.value }],
  }));

  async function handlePress(
    event: Parameters<NonNullable<PressableProps["onPress"]>>[0],
  ) {
    await Haptics.selectionAsync();
    onPress?.(event);
  }

  return (
    <AnimatedPressable
      {...rest}
      disabled={isDisabled}
      onPress={handlePress}
      onPressIn={() => {
        scale.value = withSpring(0.96, { damping: 18, stiffness: 320 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 14, stiffness: 280 });
      }}
      style={[
        styles.base,
        styles[variant],
        compact ? styles.compact : styles.regular,
        animatedStyle,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === "ghost" ? palette.text : palette.background}
        />
      ) : (
        <Text
          style={[
            styles.label,
            variant === "ghost" ? styles.ghostLabel : styles.filledLabel,
          ]}
        >
          {title}
        </Text>
      )}
      {children}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    borderRadius: 18,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
  },
  regular: {
    minHeight: 54,
    paddingHorizontal: 18,
  },
  compact: {
    minHeight: 40,
    paddingHorizontal: 14,
  },
  primary: {
    backgroundColor: palette.accent,
  },
  secondary: {
    backgroundColor: palette.success,
  },
  ghost: {
    backgroundColor: "rgba(255,255,255,0.06)",
    borderColor: palette.border,
    borderWidth: 1,
  },
  disabled: {
    opacity: 0.55,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
  },
  filledLabel: {
    color: palette.background,
  },
  ghostLabel: {
    color: palette.text,
  },
});
