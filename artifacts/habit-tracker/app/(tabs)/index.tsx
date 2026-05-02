import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HABITS, useHabits } from "@/context/HabitContext";
import { useColors } from "@/hooks/useColors";

const DAYS = Array.from({ length: 30 }, (_, i) => i + 1);
const CELL_SIZE = 26;
const LABEL_WIDTH = 110;

export default function TrackerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { habitGrid, toggleHabit, getDailyScore, getTotalCompleted } = useHabits();
  const scrollRef = useRef<ScrollView>(null);
  const [today] = useState<number>(new Date().getDate() - 1);

  const totalCompleted = getTotalCompleted();
  const totalPossible = HABITS.length * 30;
  const overallPct = Math.round((totalCompleted / totalPossible) * 100);

  const todayScore = getDailyScore(today);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Motivation Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.card,
            borderBottomColor: colors.border,
            paddingTop:
              Platform.OS === "web" ? insets.top + 67 : insets.top + 8,
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.primary }]}>
          HABIT TRACKER
        </Text>
        <Text style={[styles.headerMonth, { color: colors.mutedForeground }]}>
          {new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </Text>
        <Text style={[styles.quote, { color: colors.foreground }]}>
          "Me and my family deserve better life after 25"
        </Text>
        <View style={styles.statsRow}>
          <StatBadge
            label="Today"
            value={`${todayScore}%`}
            colors={colors}
            highlight
          />
          <StatBadge
            label="Overall"
            value={`${overallPct}%`}
            colors={colors}
          />
          <StatBadge
            label="Completed"
            value={`${totalCompleted}`}
            colors={colors}
          />
        </View>
      </View>

      {/* Grid */}
      <ScrollView
        style={styles.gridScroll}
        contentContainerStyle={[
          styles.gridContent,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 90 },
        ]}
      >
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            {/* Day Numbers Header */}
            <View style={styles.dayHeaderRow}>
              <View style={{ width: LABEL_WIDTH }} />
              {DAYS.map((d) => (
                <View key={d} style={[styles.dayCell, { width: CELL_SIZE }]}>
                  <Text
                    style={[
                      styles.dayLabel,
                      {
                        color:
                          d - 1 === today
                            ? colors.primary
                            : colors.mutedForeground,
                        fontWeight: d - 1 === today ? "700" : "400",
                      },
                    ]}
                  >
                    {d}
                  </Text>
                </View>
              ))}
            </View>

            {/* Habit Rows */}
            {HABITS.map((habit, hi) => (
              <View key={habit} style={styles.habitRow}>
                <View style={[styles.habitLabelContainer, { width: LABEL_WIDTH }]}>
                  <Text
                    style={[styles.habitLabel, { color: colors.foreground }]}
                    numberOfLines={1}
                  >
                    {habit}
                  </Text>
                </View>
                {DAYS.map((_, di) => {
                  const checked = habitGrid[hi]?.[di] ?? false;
                  const isToday = di === today;
                  return (
                    <Pressable
                      key={di}
                      onPress={() => {
                        toggleHabit(hi, di);
                        if (Platform.OS !== "web") {
                          Haptics.impactAsync(
                            Haptics.ImpactFeedbackStyle.Light
                          );
                        }
                      }}
                      style={({ pressed }) => [
                        styles.cell,
                        {
                          width: CELL_SIZE,
                          height: CELL_SIZE,
                          backgroundColor: checked
                            ? colors.primary
                            : isToday
                            ? colors.card
                            : colors.background,
                          borderColor: checked
                            ? colors.primary
                            : isToday
                            ? colors.primary
                            : colors.border,
                          opacity: pressed ? 0.7 : 1,
                        },
                      ]}
                    >
                      {checked && (
                        <Feather name="check" size={14} color="#fff" />
                      )}
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      </ScrollView>
    </View>
  );
}

function StatBadge({
  label,
  value,
  colors,
  highlight = false,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useColors>;
  highlight?: boolean;
}) {
  return (
    <View
      style={[
        statStyles.badge,
        {
          backgroundColor: highlight ? colors.primary : colors.card,
          borderColor: highlight ? colors.primary : colors.border,
        },
      ]}
    >
      <Text
        style={[
          statStyles.value,
          { color: highlight ? "#fff" : colors.primary },
        ]}
      >
        {value}
      </Text>
      <Text
        style={[
          statStyles.label,
          { color: highlight ? "rgba(255,255,255,0.8)" : colors.mutedForeground },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  badge: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 8,
    alignItems: "center",
    marginHorizontal: 3,
  },
  value: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  label: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    letterSpacing: 2,
    marginBottom: 2,
  },
  headerMonth: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginBottom: 6,
  },
  quote: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    fontStyle: "italic",
    marginBottom: 10,
    lineHeight: 16,
  },
  statsRow: {
    flexDirection: "row",
    marginTop: 4,
  },
  gridScroll: {
    flex: 1,
  },
  gridContent: {
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  dayHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  dayCell: {
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 1,
  },
  dayLabel: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
  },
  habitRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 3,
  },
  habitLabelContainer: {
    paddingRight: 6,
    justifyContent: "center",
  },
  habitLabel: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  cell: {
    borderWidth: 1,
    borderRadius: 4,
    marginHorizontal: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
