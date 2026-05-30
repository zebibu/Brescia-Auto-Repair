import { LinearGradient } from "expo-linear-gradient";
import { PropsWithChildren } from "react";
import {
    ScrollView,
    ScrollViewProps,
    StyleProp,
    StyleSheet,
    View,
    ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { palette } from "@/src/theme/palette";

interface ScreenProps extends PropsWithChildren {
  scroll?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
  scrollProps?: Omit<ScrollViewProps, "contentContainerStyle">;
}

export function Screen({
  children,
  scroll = true,
  contentContainerStyle,
  scrollProps,
}: ScreenProps) {
  const content = scroll ? (
    <ScrollView
      {...scrollProps}
      contentContainerStyle={[styles.content, contentContainerStyle]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, contentContainerStyle]}>{children}</View>
  );

  return (
    <LinearGradient
      colors={[palette.background, palette.backgroundSecondary]}
      style={styles.root}
    >
      <SafeAreaView edges={["top", "left", "right"]} style={styles.root}>
        {content}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 120,
  },
});
