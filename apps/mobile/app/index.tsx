import { StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors, radii, space, typography } from "@glowly/ui";

export default function Index() {
  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.card}>
        <Text style={styles.display}>Glowly</Text>
        <Text style={styles.caption}>S0 · workspace, tokens and pipelines are wired.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    padding: space.xl,
    justifyContent: "center",
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: space.xl,
    gap: space.sm,
  },
  display: {
    ...typography.display,
    color: colors.ink,
  },
  caption: {
    ...typography.caption,
    color: colors.muted,
  },
});
