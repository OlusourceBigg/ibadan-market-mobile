import React, { useState } from "react";
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  StatusBar,
  Platform,
} from "react-native";
import {
  Compass,
  Store,
  PlusSquare,
  ShieldCheck,
} from "lucide-react-native";

import CustomerMarketplace from "./CustomerMarketplace";
import MerchantDashboard from "./MerchantDashboard";
import ProductUpload from "./ProductUpload";
import CreateStall from "./create-stall";

type TabKey = "explore" | "stall" | "add" | "kyc";

const TABS: {
  key: TabKey;
  label: string;
  Icon: React.ComponentType<{ color?: string; size?: number; strokeWidth?: number }>;
}[] = [
  { key: "explore", label: "Explore", Icon: Compass },
  { key: "stall", label: "My Stall", Icon: Store },
  { key: "add", label: "Add Goods", Icon: PlusSquare },
  { key: "kyc", label: "KYC", Icon: ShieldCheck },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>("explore");

  const renderScreen = () => {
    switch (activeTab) {
      case "explore":
        return <CustomerMarketplace />;
      case "stall":
        return <MerchantDashboard />;
      case "add":
        return <ProductUpload />;
      case "kyc":
        return (
          <CreateStall
            onBack={() => setActiveTab("explore")}
            onSuccess={() => setActiveTab("stall")}
          />
        );
      default:
        return <CustomerMarketplace />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Main Content Area */}
      <View style={styles.content}>{renderScreen()}</View>

      {/* Bottom Navigation Bar */}
      <View style={styles.bottomNav}>
        <View style={styles.navInner}>
          {TABS.map(({ key, label, Icon }) => {
            const isActive = activeTab === key;
            const color = isActive ? "#F59E0B" : "#94A3B8";
            return (
              <TouchableOpacity
                key={key}
                style={[styles.navItem, isActive && styles.navItemActive]}
                onPress={() => setActiveTab(key)}
                activeOpacity={0.8}
              >
                <Icon color={color} size={20} strokeWidth={isActive ? 2.4 : 1.9} />
                <Text
                  style={[styles.navLabel, isActive && styles.navLabelActive]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B0F19",
    paddingTop:
      Platform.OS === "android"
        ? StatusBar.currentHeight || 0
        : Platform.OS === "web"
        ? 12
        : 0,
  },
  content: {
    flex: 1,
    width: "100%",
    maxWidth: 1200,
    alignSelf: "center",
  },
  bottomNav: {
    backgroundColor: "#0F172A",
    borderTopWidth: 1,
    borderTopColor: "#1E293B",
    paddingVertical: 10,
    paddingBottom: Platform.OS === "ios" ? 22 : 12,
  },
  navInner: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    width: "100%",
    maxWidth: 680,
    alignSelf: "center",
    paddingHorizontal: 8,
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 14,
    gap: 4,
    minWidth: 82,
  },
  navItemActive: {
    backgroundColor: "rgba(245, 158, 11, 0.14)",
    borderWidth: 1,
    borderColor: "rgba(245, 158, 11, 0.45)",
  },
  navLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#94A3B8",
    letterSpacing: 0.2,
  },
  navLabelActive: {
    color: "#F59E0B",
    fontWeight: "700",
  },
});