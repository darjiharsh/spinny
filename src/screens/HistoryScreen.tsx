import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  RefreshControl,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSpinStore, SpinRecord } from "../store/spinStore";
import { styles } from "../styles/HistoryScreen.styles";

const HistoryScreen: React.FC = () => {
  const { spinHistory, startHistoryListener, stopHistoryListener } =
    useSpinStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Start real-time listener
    const unsubscribe = startHistoryListener();

    // Cleanup function to stop listener when component unmounts
    return () => {
      stopHistoryListener();
    };
  }, [startHistoryListener, stopHistoryListener]);

  const onRefresh = async () => {
    setRefreshing(true);
    // Since we have real-time updates, we don't need to manually reload
    // Just wait a moment to show the refresh indicator
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const formatDate = (timestamp: number) => {
    try {
      if (!timestamp || typeof timestamp !== "number") {
        console.warn(
          "HistoryScreen: Invalid timestamp provided:",
          timestamp
        );
        return "Unknown date";
      }
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) {
        console.warn(
          "HistoryScreen: Invalid date created from timestamp:",
          timestamp
        );
        return "Invalid date";
      }
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch (error) {
      console.error("HistoryScreen: Error formatting date:", error);
      return "Date error";
    }
  };

  const getRewardIcon = (prize: string): string => {
    if (!prize || typeof prize !== "string") return "gift";

    const lowerPrize = prize.toLowerCase();
    if (lowerPrize.includes("coin")) return "cash";
    if (lowerPrize.includes("gem")) return "diamond";
    if (lowerPrize.includes("gift")) return "gift";
    if (lowerPrize.includes("bonus")) return "trophy";
    if (lowerPrize.includes("jackpot")) return "medal";
    if (lowerPrize.includes("special")) return "star";
    if (lowerPrize.includes("lucky")) return "leaf";
    if (lowerPrize.includes("rare")) return "diamond";
    return "gift";
  };

  const renderSpinItem = ({ item }: { item: SpinRecord }) => {
    // Add safety checks to prevent crashes
    if (!item || !item.segment) {
      console.warn("Invalid spin item:", item);
      return null;
    }

    const segment = item.segment;
    const color = segment.color || "#ff6b6b";
    const label = segment.label || "Unknown";
    const prize = segment.prize || "No prize";
    const timestamp = item.timestamp || Date.now();

    return (
      <View style={styles.spinItem}>
        <LinearGradient
          colors={[color + "20", color + "10"]}
          style={styles.spinItemGradient}
        >
          <View style={styles.spinItemContent}>
            <View style={styles.spinItemLeft}>
              <View style={[styles.segmentColor, { backgroundColor: color }]} />
              <View style={styles.spinItemInfo}>
                <Text style={styles.segmentLabel}>{label}</Text>
                <Text style={styles.prizeText}>{prize}</Text>
                <Text style={styles.timestampText}>
                  {formatDate(timestamp)}
                </Text>
              </View>
            </View>

            <View style={styles.spinItemRight}>
              <Ionicons
                name={getRewardIcon(prize) as any}
                size={24}
                color={color}
              />
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={styles.emptyStateIcon}>
        <Ionicons name="radio-button-off" size={48} color="#666" />
      </View>
      <Text style={styles.emptyStateTitle}>No Spins Yet</Text>
      <Text style={styles.emptyStateText}>
        Start spinning the wheel to see your history here!
      </Text>
    </View>
  );

  const renderHeader = () => {
    const historyLength = spinHistory?.length || 0;
    return (
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Spin History</Text>
        <Text style={styles.headerSubtitle}>
          {historyLength} {historyLength === 1 ? "spin" : "spins"} recorded
        </Text>
      </View>
    );
  };

  return (
    <LinearGradient
      colors={["#1a1a2e", "#16213e", "#0f3460"]}
      style={styles.container}
    >
      <FlatList
        data={spinHistory || []}
        renderItem={renderSpinItem}
        keyExtractor={(item, index) => item?.id || `spin-${index}`}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#fff"
            colors={["#ff6b6b"]}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </LinearGradient>
  );
};

export default HistoryScreen;