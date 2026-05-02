import React, { useMemo } from "react";
import {
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HABITS, useHabits } from "@/context/HabitContext";
import { useColors } from "@/hooks/useColors";

const DAYS = 30;
const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function AnalyticsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { getDailyScore, habitGrid } = useHabits();

  const scores = useMemo(
    () => Array.from({ length: DAYS }, (_, i) => getDailyScore(i)),
    [getDailyScore]
  );

  const maxScore = Math.max(...scores, 1);
  const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / DAYS);
  const bestDay = scores.indexOf(Math.max(...scores)) + 1;
  const streak = useMemo(() => {
    let s = 0;
    const today = new Date().getDate() - 1;
    for (let i = today; i >= 0; i--) {
      if (scores[i] > 0) s++;
      else break;
    }
    return s;
  }, [scores]);

  const chartWidth = Math.max(SCREEN_WIDTH - 32, DAYS * 18);
  const chartHeight = 180;

  const points = scores.map((score, i) => ({
    x: (i / (DAYS - 1)) * (chartWidth - 40) + 20,
    y: chartHeight - 20 - ((score / 100) * (chartHeight - 40)),
    score,
    day: i + 1,
  }));

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  const areaD =
    pathD +
    ` L ${points[points.length - 1].x} ${chartHeight - 20} L ${points[0].x} ${chartHeight - 20} Z`;

  // Habit completion rates
  const habitStats = HABITS.map((name, hi) => {
    const completed = habitGrid[hi]?.filter(Boolean).length ?? 0;
    const pct = Math.round((completed / DAYS) * 100);
    return { name, completed, pct };
  }).sort((a, b) => b.pct - a.pct);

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
    >
      {/* Header */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.primary }]}>
          PERFORMANCE ANALYTICS
        </Text>
        <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
          Daily score = % of habits completed
        </Text>
      </View>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        {[
          { label: "Avg Score", value: `${avgScore}%` },
          { label: "Best Day", value: `Day ${bestDay}` },
          { label: "Streak", value: `${streak}d` },
        ].map(({ label, value }) => (
          <View
            key={label}
            style={[
              styles.statCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.statValue, { color: colors.primary }]}>
              {value}
            </Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              {label}
            </Text>
          </View>
        ))}
      </View>

      {/* Chart */}
      <View
        style={[
          styles.chartCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.chartTitle, { color: colors.foreground }]}>
          Daily Performance Score
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ width: chartWidth }}>
            <SimpleLineChart
              points={points}
              chartWidth={chartWidth}
              chartHeight={chartHeight}
              pathD={pathD}
              areaD={areaD}
              colors={colors}
            />
            {/* X Axis Labels */}
            <View
              style={{
                flexDirection: "row",
                width: chartWidth,
                paddingHorizontal: 20,
              }}
            >
              {[1, 5, 10, 15, 20, 25, 30].map((d) => {
                const p = points[d - 1];
                if (!p) return null;
                return (
                  <View
                    key={d}
                    style={{
                      position: "absolute",
                      left: p.x - 8,
                    }}
                  >
                    <Text
                      style={[styles.axisLabel, { color: colors.mutedForeground }]}
                    >
                      {d}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        </ScrollView>
        <Text
          style={[styles.chartAxisTitle, { color: colors.mutedForeground }]}
        >
          Day of Month
        </Text>
      </View>

      {/* Quotes */}
      <View
        style={[
          styles.quotesCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.motivationTitle, { color: colors.primary }]}>
          MOTIVATION
        </Text>
        {[
          "Work 14-16 hours",
          "Beat Elon Musk",
          "I'm 20 now, I have no time for waste and rest.",
        ].map((q) => (
          <View key={q} style={[styles.quoteLine, { borderLeftColor: colors.primary }]}>
            <Text style={[styles.quoteText, { color: colors.foreground }]}>
              "{q}"
            </Text>
          </View>
        ))}
      </View>

      {/* Habit Breakdown */}
      <View
        style={[
          styles.breakdownCard,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.chartTitle, { color: colors.foreground }]}>
          Habit Completion Rate
        </Text>
        {habitStats.map(({ name, completed, pct }) => (
          <View key={name} style={styles.barRow}>
            <Text
              style={[styles.barLabel, { color: colors.foreground }]}
              numberOfLines={1}
            >
              {name}
            </Text>
            <View
              style={[
                styles.barTrack,
                { backgroundColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.barFill,
                  {
                    backgroundColor: colors.primary,
                    width: `${pct}%`,
                    opacity: pct > 0 ? 1 : 0,
                  },
                ]}
              />
            </View>
            <Text style={[styles.barPct, { color: colors.mutedForeground }]}>
              {completed}/30
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function SimpleLineChart({
  points,
  chartWidth,
  chartHeight,
  pathD,
  areaD,
  colors,
}: {
  points: { x: number; y: number; score: number; day: number }[];
  chartWidth: number;
  chartHeight: number;
  pathD: string;
  areaD: string;
  colors: ReturnType<typeof useColors>;
}) {
  const today = new Date().getDate() - 1;

  return (
    <View style={{ height: chartHeight, width: chartWidth, position: "relative" }}>
      {/* Y Axis Labels */}
      {[0, 25, 50, 75, 100].map((pct) => {
        const y = chartHeight - 20 - (pct / 100) * (chartHeight - 40);
        return (
          <View
            key={pct}
            style={[
              styles.gridLine,
              {
                top: y,
                width: chartWidth,
                borderTopColor: colors.border,
              },
            ]}
          >
            <Text
              style={[styles.yAxisLabel, { color: colors.mutedForeground }]}
            >
              {pct}%
            </Text>
          </View>
        );
      })}

      {/* Data Points */}
      {points.map((p, i) => {
        if (p.score === 0) return null;
        const isToday = i === today;
        return (
          <View
            key={i}
            style={[
              styles.dataPoint,
              {
                left: p.x - (isToday ? 6 : 4),
                top: p.y - (isToday ? 6 : 4),
                width: isToday ? 12 : 8,
                height: isToday ? 12 : 8,
                borderRadius: isToday ? 6 : 4,
                backgroundColor: colors.primary,
                borderWidth: isToday ? 2 : 0,
                borderColor: "#fff",
              },
            ]}
          />
        );
      })}

      {/* Score labels for selected high points */}
      {points.map((p, i) => {
        if (p.score === 0 || i % 5 !== 0) return null;
        return (
          <Text
            key={`label-${i}`}
            style={[
              styles.pointLabel,
              {
                left: p.x - 12,
                top: p.y - 18,
                color: colors.primary,
              },
            ]}
          >
            {p.score}%
          </Text>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 16 },
  sectionHeader: { marginBottom: 14 },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  sectionSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 16 },
  statCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    alignItems: "center",
  },
  statValue: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  chartCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 12,
  },
  chartAxisTitle: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 20,
  },
  axisLabel: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
  },
  quotesCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  motivationTitle: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
    marginBottom: 12,
  },
  quoteLine: {
    borderLeftWidth: 3,
    paddingLeft: 10,
    marginBottom: 10,
  },
  quoteText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    fontStyle: "italic",
    lineHeight: 20,
  },
  breakdownCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  barLabel: {
    width: 110,
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 8,
    overflow: "hidden",
  },
  barFill: {
    height: 8,
    borderRadius: 4,
  },
  barPct: {
    width: 36,
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    textAlign: "right",
  },
  gridLine: {
    position: "absolute",
    height: 1,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    alignItems: "center",
  },
  yAxisLabel: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    position: "absolute",
    left: 0,
  },
  dataPoint: {
    position: "absolute",
  },
  pointLabel: {
    position: "absolute",
    fontSize: 9,
    fontFamily: "Inter_700Bold",
  },
});
