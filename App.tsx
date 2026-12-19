import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  StatusBar,
} from "react-native";
import {
  Compass,
  Package,
  Store,
  PlusSquare,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react-native";

import CustomerMarketplace from "./CustomerMarketplace";
import MerchantDashboard from "./MerchantDashboard";
import ProductUpload from "./ProductUpload";
import CreateStall from "./create-stall";

const COLORS = {
  bg: "#070A11",
  surface: "#101726",
  border: "#1E293B",
  maroon: "#991B1B",
  amber: "#FBBF24",
  white: "#FFFFFF",
  textMuted: "#94A3B8",
  textSecondary: "#CBD5E1",
};

type AppMode = "buyer" | "seller";
type BuyerTab = "explore" | "orders";
type SellerTab = "dashboard" | "upload" | "kyc";

export default function App() {
  const [mode, setMode] = useState<AppMode>("buyer");
  const [buyerTab, setBuyerTab] = useState<BuyerTab>("explore");
  const [sellerTab, setSellerTab] = useState<SellerTab>("dashboard");

  const renderBuyerOrdersPlaceholder = () => (
    <View style={styles.placeholderScreen}>
      <View style={styles.placeholderCard}>
        <View style={styles.placeholderIconBox}>
          <Package size={32} color={COLORS.amber} />
        </View>
        <Text style={styles.placeholderTitle}>Your Orders & Tracking</Text>
        <Text style={styles.placeholderSubtitle}>
          Every order you dispatch via HappyHour Logistics will appear here with
          its tracking code and live status.
        </Text>
        <TouchableOpacity
          onPress={() => setBuyerTab("explore")}
          activeOpacity={0.85}
          style={styles.placeholderCta}
        >
          <ShoppingBag size={16} color={COLORS.amber} />
          <Text style={styles.placeholderCtaText}>BROWSE MARKETPLACE</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderContent = () => {
    if (mode === "buyer") {
      if (buyerTab === "orders") return renderBuyerOrdersPlaceholder();
      return <CustomerMarketplace />;
    }

    if (sellerTab === "upload") return <ProductUpload />;
    if (sellerTab === "kyc") return <CreateStall />;
    return <MerchantDashboard />;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.content}>{renderContent()}</View>

      {/* Bottom Navigation Bar */}
      <View style={styles.navBar}>
        <View style={styles.navInner}>
          {mode === "buyer" ? (
            <>
              <TouchableOpacity
                onPress={() => setBuyerTab("explore")}
                activeOpacity={0.85}
                style={[
                  styles.navItem,
                  buyerTab === "explore" && styles.navItemActive,
                ]}
              >
                <Compass
                  size={20}
                  color={
                    buyerTab === "explore" ? COLORS.amber : COLORS.textMuted
                  }
                />
                <Text
                  style={[
                    styles.navLabel,
                    buyerTab === "explore" && styles.navLabelActive,
                  ]}
                  numberOfLines={1}
                >
                  Explore
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setBuyerTab("orders")}
                activeOpacity={0.85}
                style={[
                  styles.navItem,
                  buyerTab === "orders" && styles.navItemActive,
                ]}
              >
                <Package
                  size={20}
                  color={
                    buyerTab === "orders" ? COLORS.amber : COLORS.textMuted
                  }
                />
                <Text
                  style={[
                    styles.navLabel,
                    buyerTab === "orders" && styles.navLabelActive,
                  ]}
                  numberOfLines={1}
                >
                  Orders
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setMode("seller")}
                activeOpacity={0.85}
                style={styles.navItemSwitch}
              >
                <Store size={20} color={COLORS.amber} />
                <Text style={styles.navLabelSwitch} numberOfLines={1}>
                  Sell
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                onPress={() => {
                  setMode("buyer");
                  setBuyerTab("explore");
                }}
                activeOpacity={0.85}
                style={styles.navItemSwitch}
              >
                <ShoppingBag size={20} color={COLORS.amber} />
                <Text style={styles.navLabelSwitch} numberOfLines={1}>
                  Shop
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setSellerTab("dashboard")}
                activeOpacity={0.85}
                style={[
                  styles.navItem,
                  sellerTab === "dashboard" && styles.navItemActive,
                ]}
              >
                <Store
                  size={20}
                  color={
                    sellerTab === "dashboard" ? COLORS.amber : COLORS.textMuted
                  }
                />
                <Text
                  style={[
                    styles.navLabel,
                    sellerTab === "dashboard" && styles.navLabelActive,
                  ]}
                  numberOfLines={1}
                >
                  My Stall
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setSellerTab("upload")}
                activeOpacity={0.85}
                style={[
                  styles.navItem,
                  sellerTab === "upload" && styles.navItemActive,
                ]}
              >
                <PlusSquare
                  size={20}
                  color={
                    sellerTab === "upload" ? COLORS.amber : COLORS.textMuted
                  }
                />
                <Text
                  style={[
                    styles.navLabel,
                    sellerTab === "upload" && styles.navLabelActive,
                  ]}
                  numberOfLines={1}
                >
                  Add Goods
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setSellerTab("kyc")}
                activeOpacity={0.85}
                style={[
                  styles.navItem,
                  sellerTab === "kyc" && styles.navItemActive,
                ]}
              >
                <ShieldCheck
                  size={20}
                  color={sellerTab === "kyc" ? COLORS.amber : COLORS.textMuted}
                />
                <Text
                  style={[
                    styles.navLabel,
                    sellerTab === "kyc" && styles.navLabelActive,
                  ]}
                  numberOfLines={1}
                >
                  KYC
                </Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight || 0 : 0,
  },
  content: {
    flex: 1,
  },
  navBar: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 10,
    paddingBottom: Platform.OS === "ios" ? 24 : 10,
  },
  navInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    maxWidth: 640,
    width: "100%",
    alignSelf: "center",
    gap: 6,
  },
  navItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "transparent",
    gap: 4,
  },
  navItemActive: {
    backgroundColor: "rgba(153, 27, 27, 0.35)",
    borderColor: COLORS.amber,
  },
  navItemSwitch: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.4)",
    backgroundColor: "rgba(7, 10, 17, 0.65)",
    gap: 4,
  },
  navLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.textMuted,
  },
  navLabelActive: {
    color: COLORS.amber,
    fontWeight: "800",
  },
  navLabelSwitch: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.amber,
  },
  placeholderScreen: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  placeholderCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 22,
    padding: 28,
    alignItems: "center",
  },
  placeholderIconBox: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: COLORS.maroon,
    borderWidth: 1.5,
    borderColor: COLORS.amber,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  placeholderTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 8,
    textAlign: "center",
  },
  placeholderSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 22,
  },
  placeholderCta: {
    backgroundColor: COLORS.maroon,
    borderWidth: 1.5,
    borderColor: COLORS.amber,
    paddingVertical: 13,
    paddingHorizontal: 20,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  placeholderCtaText: {
    color: COLORS.amber,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.7,
  },
});