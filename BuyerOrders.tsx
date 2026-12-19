import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Linking,
  Platform,
} from "react-native";
import {
  Package,
  Truck,
  MapPin,
  Store,
  Clock,
  ExternalLink,
  ShoppingBag,
  Trash2,
} from "lucide-react-native";
import { HAPPYHOUR_DEEP_LINK_SCHEME } from "./api";

const COLORS = {
  bg: "#070A11",
  surface: "#101726",
  surfaceElevated: "#162033",
  border: "#1E293B",
  maroon: "#991B1B",
  amber: "#FBBF24",
  white: "#FFFFFF",
  textSecondary: "#CBD5E1",
  textMuted: "#94A3B8",
  green: "#22C55E",
};

export interface BuyerOrderRecord {
  trackingCode: string;
  itemTitle: string;
  quantity: number;
  itemSubtotal: number;
  deliveryFee: number;
  totalAmount: number;
  sellerName: string;
  marketHub: string;
  dropoffAddress: string;
  customerPhone: string;
  createdAt: string;
  status: "Dispatched" | "In Transit" | "Delivered";
}

interface BuyerOrdersProps {
  orders: BuyerOrderRecord[];
  onBrowseMarketplace: () => void;
  onClearOrders?: () => void;
}

export default function BuyerOrders({
  orders,
  onBrowseMarketplace,
  onClearOrders,
}: BuyerOrdersProps) {
  const handleTrackOrder = async (order: BuyerOrderRecord) => {
    const deepLink = `${HAPPYHOUR_DEEP_LINK_SCHEME}?ticket=${order.trackingCode}`;
    try {
      if (Platform.OS !== "web" && (await Linking.canOpenURL(deepLink))) {
        await Linking.openURL(deepLink);
      } else {
        const msg = `Hello HappyHour Logistics! I want to track ticket ${order.trackingCode} for "${order.itemTitle}" (x${order.quantity}). Dropoff: ${order.dropoffAddress}.`;
        const url =
          Platform.OS === "web"
            ? `https://wa.me/2348032437380?text=${encodeURIComponent(msg)}`
            : `whatsapp://send?phone=2348032437380&text=${encodeURIComponent(
                msg
              )}`;
        Linking.openURL(url);
      }
    } catch {
      alert("Unable to open HappyHour Logistics link right now.");
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Your Orders</Text>
            <Text style={styles.headerSubtitle}>
              {orders.length} dispatch ticket{orders.length === 1 ? "" : "s"} in
              this session
            </Text>
          </View>

          {orders.length > 0 && onClearOrders && (
            <TouchableOpacity
              onPress={onClearOrders}
              style={styles.clearBtn}
              activeOpacity={0.8}
            >
              <Trash2 size={14} color={COLORS.textMuted} />
              <Text style={styles.clearBtnText}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        {orders.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconBox}>
              <Package size={32} color={COLORS.amber} />
            </View>
            <Text style={styles.emptyTitle}>No Orders Yet</Text>
            <Text style={styles.emptySubtitle}>
              When you dispatch an item from Ọjà Ibadan via HappyHour Logistics,
              its tracking ticket and delivery summary will appear here.
            </Text>
            <TouchableOpacity
              onPress={onBrowseMarketplace}
              activeOpacity={0.85}
              style={styles.browseBtn}
            >
              <ShoppingBag size={16} color={COLORS.amber} />
              <Text style={styles.browseBtnText}>BROWSE MARKETPLACE</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.list}>
            {orders.map((order) => (
              <View key={order.trackingCode} style={styles.orderCard}>
                {/* Ticket + Status Row */}
                <View style={styles.cardTopRow}>
                  <View style={styles.ticketBadge}>
                    <Truck size={13} color={COLORS.amber} />
                    <Text style={styles.ticketText}>{order.trackingCode}</Text>
                  </View>

                  <View style={styles.statusBadge}>
                    <Text style={styles.statusText}>
                      {order.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* Item Title & Price */}
                <Text style={styles.itemTitle} numberOfLines={2}>
                  {order.itemTitle}
                  {order.quantity > 1 ? ` (x${order.quantity})` : ""}
                </Text>

                {/* Seller & Dropoff Details */}
                <View style={styles.metaBlock}>
                  <View style={styles.metaRow}>
                    <Store size={13} color={COLORS.amber} />
                    <Text style={styles.metaText} numberOfLines={1}>
                      {order.sellerName} • {order.marketHub}
                    </Text>
                  </View>
                  <View style={styles.metaRow}>
                    <MapPin size={13} color={COLORS.amber} />
                    <Text style={styles.metaText} numberOfLines={2}>
                      {order.dropoffAddress}
                    </Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Clock size={13} color={COLORS.textMuted} />
                    <Text style={styles.metaTextMuted}>{order.createdAt}</Text>
                  </View>
                </View>

                {/* Totals */}
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>
                    Total (incl. ₦{order.deliveryFee.toLocaleString()} delivery)
                  </Text>
                  <Text style={styles.totalAmount}>
                    ₦{order.totalAmount.toLocaleString()}
                  </Text>
                </View>

                {/* Track Button */}
                <TouchableOpacity
                  onPress={() => handleTrackOrder(order)}
                  activeOpacity={0.85}
                  style={styles.trackBtn}
                >
                  <ExternalLink size={15} color={COLORS.amber} />
                  <Text style={styles.trackBtnText}>
                    TRACK WITH HAPPYHOUR
                  </Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    paddingTop: Platform.OS === "web" ? 24 : 18,
    paddingHorizontal: 16,
    paddingBottom: 110,
    maxWidth: 720,
    width: "100%",
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 22,
    fontWeight: "900",
  },
  headerSubtitle: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  clearBtnText: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: "700",
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 22,
    padding: 32,
    alignItems: "center",
    marginTop: 24,
  },
  emptyIconBox: {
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
  emptyTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 8,
  },
  emptySubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 22,
  },
  browseBtn: {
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
  browseBtnText: {
    color: COLORS.amber,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.7,
  },
  list: {
    gap: 14,
  },
  orderCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ticketBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.55)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  ticketText: {
    color: COLORS.amber,
    fontSize: 12,
    fontWeight: "800",
  },
  statusBadge: {
    backgroundColor: "rgba(34, 197, 94, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(34, 197, 94, 0.5)",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  itemTitle: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: "800",
    lineHeight: 21,
  },
  metaBlock: {
    gap: 6,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  metaText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    flex: 1,
  },
  metaTextMuted: {
    color: COLORS.textMuted,
    fontSize: 11,
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 4,
  },
  totalLabel: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  totalAmount: {
    color: COLORS.amber,
    fontSize: 16,
    fontWeight: "900",
  },
  trackBtn: {
    backgroundColor: COLORS.maroon,
    borderWidth: 1.5,
    borderColor: COLORS.amber,
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  trackBtnText: {
    color: COLORS.amber,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
});