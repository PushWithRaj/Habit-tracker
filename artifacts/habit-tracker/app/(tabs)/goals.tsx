import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { WEEKLY_GOALS, useHabits } from "@/context/HabitContext";
import { useColors } from "@/hooks/useColors";

export default function GoalsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    weeklyGrid,
    achievements,
    monthlyGoals,
    toggleWeekly,
    setAchievements,
    setMonthlyGoals,
  } = useHabits();

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Platform.OS === "web" ? insets.top + 67 : 16,
          paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 90,
        },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      {/* Motivation block */}
      <View
        style={[
          styles.motivationCard,
          { backgroundColor: colors.primary + "22", borderColor: colors.primary },
        ]}
      >
        <Text style={[styles.motivationLine, { color: colors.primary }]}>
          "I can achieve anything"
        </Text>
        <Text style={[styles.motivationLine, { color: colors.foreground }]}>
          Work 14-16 hours · Beat Elon Musk
        </Text>
        <Text style={[styles.motivationLine, { color: colors.foreground }]}>
          I'm 20 now, I have no time for waste and rest.
        </Text>
        <Text style={[styles.motivationLine, { color: colors.mutedForeground }]}>
          Remember my goals
        </Text>
      </View>

      {/* Weekly Goals */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          WEEKLY GOALS
        </Text>
        <View style={styles.weeklyHeader}>
          <View style={{ width: 130 }} />
          {["W1", "W2", "W3", "W4"].map((w) => (
            <Text
              key={w}
              style={[styles.weekLabel, { color: colors.primary }]}
            >
              {w}
            </Text>
          ))}
        </View>
        {WEEKLY_GOALS.map((goal, gi) => (
          <View key={goal} style={styles.weeklyRow}>
            <Text
              style={[styles.weeklyGoalLabel, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {goal}
            </Text>
            {[0, 1, 2, 3].map((wi) => {
              const checked = weeklyGrid[gi]?.[wi] ?? false;
              return (
                <Pressable
                  key={wi}
                  onPress={() => {
                    toggleWeekly(gi, wi);
                    if (Platform.OS !== "web") {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }
                  }}
                  style={({ pressed }) => [
                    styles.weeklyCell,
                    {
                      backgroundColor: checked
                        ? colors.primary
                        : colors.background,
                      borderColor: checked ? colors.primary : colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  {checked && (
                    <Feather name="check" size={12} color="#fff" />
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {/* Achievements */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          MY ACHIEVEMENTS
        </Text>
        <TextInput
          style={[
            styles.textArea,
            {
              color: colors.foreground,
              backgroundColor: colors.background,
              borderColor: colors.border,
            },
          ]}
          multiline
          numberOfLines={6}
          placeholder="Write your achievements here..."
          placeholderTextColor={colors.mutedForeground}
          value={achievements}
          onChangeText={setAchievements}
          textAlignVertical="top"
        />
      </View>

      {/* Monthly Goals */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          MONTHLY GOALS
        </Text>
        <TextInput
          style={[
            styles.textArea,
            {
              color: colors.foreground,
              backgroundColor: colors.background,
              borderColor: colors.border,
            },
          ]}
          multiline
          numberOfLines={6}
          placeholder="Write your monthly goals here..."
          placeholderTextColor={colors.mutedForeground}
          value={monthlyGoals}
          onChangeText={setMonthlyGoals}
          textAlignVertical="top"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16 },
  motivationCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    gap: 6,
  },
  motivationLine: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    fontStyle: "italic",
    lineHeight: 20,
  },
  sectionCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.5,
    marginBottom: 14,
  },
  weeklyHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  weekLabel: {
    width: 36,
    textAlign: "center",
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  weeklyRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  weeklyGoalLabel: {
    width: 130,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  weeklyCell: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    marginHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    minHeight: 120,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
});
