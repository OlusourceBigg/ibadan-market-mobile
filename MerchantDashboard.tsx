import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  RefreshControl,
  Linking,
  Modal,
  TextInput,
  StyleSheet,
  Dimensions,
} from "react-native";
import {
  Store,
  ShieldCheck,
  MapPin,
  Package,
  Truck,
  Plus,
  LayoutGrid,
  List,
  Search,
  X,
  CheckCircle2,
  ExternalLink,
  Layers,
  Tag,
} from "lucide-react-native";
import {
  fetchProducts,
  sendOrderToHappyHour,
  HAPPYHOUR_DEEP_LINK_SCHEME,
} from "./api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const GRID_CARD_WIDTH = (SCREEN_WIDTH - 44) / 2;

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
};

interface MerchantDashboardProps {
  activeStall?: any;
  onNavigateToUpload?: () => void;
  onNavigateToKyc?: () => void;
}

export default function MerchantDashboard({
  activeStall,
  onNavigateToUpload,
  onNavigateToKyc,
}: MerchantDashboardProps) {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // HappyHour Seller Dispatch Modal
  const [dispatchItem, setDispatchItem] = useState<any | null>(null);
  const [dispatchModalVisible, setDispatchModalVisible] = useState(false);
  const [buyerAddress, setBuyerAddress] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [sendingDispatch, setSendingDispatch] = useState(false);
  const [ticketCode, setTicketCode] = useState<string | null>(null);

  const loadStallCatalog = async () => {
    try {
      const data = await fetchProducts();
      if (data && data.products) {
        setProducts(data.products);
      }
    } catch (err) {
      console.warn("Could not load stall catalog:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadStallCatalog();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadStallCatalog();
  };

  const stallProducts = useMemo(() => {
    if (activeStall?._id) {
      const own = products.filter((p) => p.stallId?._id === activeStall._id);
      if (own.length > 0) return own;
    }
    return products;
  }, [products, activeStall]);

  const stallProfile = useMemo(() => {
    if (activeStall) return activeStall;
    const firstStall = products.find((p) => p.stallId)?.stallId;
    return (
      firstStall || {
        _id: "675200000000000000000001",
        shopName: "Iya Moria Tuber & Grains Depot",
        market: "Bodija Market",
        stallIdentifier: "Line 4, Shed 18, Yam Section",
        landmark: "Beside Railway Track, near Mosque",
        whatsappPhone: "08032437380",
        isVerified: true,
      }
    );
  }, [activeStall, products]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    stallProducts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["All", ...Array.from(set)];
  }, [stallProducts]);

  const filteredProducts = stallProducts.filter((item) => {
    const matchesCat =
      selectedCategory === "All" || item.category === selectedCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const totalUnits = useMemo(
    () => stallProducts.reduce((sum, item) => sum + Number(item.stock || 0), 0),
    [stallProducts]
  );

  const negotiableCount = useMemo(
    () => stallProducts.filter((item) => item.isNegotiable).length,
    [stallProducts]
  );

  const handleOpenDispatch = (item: any) => {
    setDispatchItem(item);
    setTicketCode(null);
    setBuyerAddress("");
    setBuyerPhone("");
    setDispatchModalVisible(true);
  };

  const handleRequestRider = async () => {
    if (!buyerAddress.trim() || !buyerPhone.trim()) {
      alert("Enter the buyer's delivery address and phone number.");
      return;
    }

    setSendingDispatch(true);
    try {
      const stall = dispatchItem?.stallId || stallProfile;
      const response = await sendOrderToHappyHour({
        stallId: stall?._id || "675200000000000000000001",
        productId: dispatchItem?._id,
        itemTitle: dispatchItem?.title,
        itemPrice: dispatchItem?.price,
        pickupDetails: {
          shopName: stall?.shopName || "Ibadan Stall",
          marketHub: stall?.market || "Bodija Market",
          stallAddress: stall?.stallIdentifier || "Line 4",
          landmark: stall?.landmark || "Central Market Axis",
          phone: stall?.whatsappPhone || "08032437380",
          latitude: stall?.location?.coordinates
            ? stall.location.coordinates[1]
            : 7.4333,
          longitude: stall?.location?.coordinates
            ? stall.location.coordinates[0]
            : 3.9167,
        },
        dropoffDetails: {
          address: buyerAddress.trim(),
          recipientPhone: buyerPhone.trim(),
        },
        parcelTier: dispatchItem?.parcelSize || "small",
      });

      if (response && response.dispatch) {
        setTicketCode(response.dispatch.trackingCode);
      }
    } catch (err: any) {
      alert(err.message || "Could not transmit dispatch ticket.");
    } finally {
      setSendingDispatch(false);
    }
  };

  const handleOpenHappyHour = async () => {
    const deepLink = `${HAPPYHOUR_DEEP_LINK_SCHEME}?ticket=${ticketCode || ""}`;
    try {
      const supported = await Linking.canOpenURL(deepLink);
      if (supported) {
        await Linking.openURL(deepLink);
      } else {
        const msg = `Hello HappyHour Logistics! Seller pickup ticket ${ticketCode} at ${stallProfile.shopName} (${stallProfile.market}) for "${dispatchItem?.title}". Dropoff: ${buyerAddress}.`;
        Linking.openURL(
          `whatsapp://send?phone=2348032437380&text=${encodeURIComponent(msg)}`
        );
      }
    } catch {
      alert("Dispatch ticket logged in HappyHour Logistics.");
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.amber}
            colors={[COLORS.amber, COLORS.maroon]}
          />
        }
      >
        {/* TOP BRAND BAR */}
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.logoFrame}>
              <Image
                source={require("./assets/oja-logo.png")}
                style={styles.logoImage}
                resizeMode="cover"
              />
            </View>
            <View>
              <Text style={styles.brandTitle}>
                MY <Text style={{ color: COLORS.amber }}>STALL</Text>
              </Text>
              <Text style={styles.brandSubtitle}>Seller Storefront Console</Text>
            </View>
          </View>

          {onNavigateToUpload && (
            <TouchableOpacity
              onPress={onNavigateToUpload}
              activeOpacity={0.85}
              style={styles.addGoodsBtn}
            >
              <Plus size={14} color={COLORS.amber} />
              <Text style={styles.addGoodsBtnText}>ADD GOODS</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* STOREFRONT HERO BANNER */}
        <View style={styles.sectionPad}>
          <View style={styles.heroCard}>
            <View style={styles.heroTextCol}>
              <View style={styles.heroTagBadge}>
                <ShieldCheck size={11} color={COLORS.amber} />
                <Text style={styles.heroTagText}>{stallProfile.market}</Text>
              </View>
              <Text style={styles.heroTitle} numberOfLines={2}>
                {stallProfile.shopName}
              </Text>
              <Text style={styles.heroDesc} numberOfLines={1}>
                {stallProfile.stallIdentifier}
              </Text>
              <View style={styles.heroLandmarkRow}>
                <MapPin size={12} color={COLORS.amber} />
                <Text style={styles.heroLandmarkText} numberOfLines={1}>
                  {stallProfile.landmark}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={onNavigateToKyc}
              activeOpacity={0.85}
              style={styles.heroKycBox}
            >
              <Store size={26} color={COLORS.amber} />
              <Text style={styles.heroKycLabel}>KYC</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 3-TILE KPI SUMMARY STRIP */}
        <View style={styles.kpiRow}>
          <View style={styles.kpiCard}>
            <Package size={16} color={COLORS.amber} />
            <Text style={styles.kpiValue}>{stallProducts.length}</Text>
            <Text style={styles.kpiLabel}>Active Listings</Text>
          </View>

          <View style={styles.kpiCard}>
            <Layers size={16} color={COLORS.amber} />
            <Text style={styles.kpiValue}>{totalUnits}</Text>
            <Text style={styles.kpiLabel}>Units in Stock</Text>
          </View>

          <View style={styles.kpiCard}>
            <Tag size={16} color={COLORS.amber} />
            <Text style={styles.kpiValue}>{negotiableCount}</Text>
            <Text style={styles.kpiLabel}>Negotiable</Text>
          </View>
        </View>

        {/* SEARCH BAR */}
        <View style={styles.sectionPad}>
          <View style={styles.searchBox}>
            <Search size={18} color={COLORS.amber} />
            <TextInput
              placeholder="Filter stall inventory..."
              placeholderTextColor={COLORS.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.searchInput}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <X size={16} color={COLORS.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* CATEGORY CHIPS */}
        <View style={styles.sectionBlock}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScrollPad}
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              const shortLabel = cat.split(" (")[0];
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setSelectedCategory(cat)}
                  style={[
                    styles.chip,
                    active ? styles.chipActive : styles.chipInactive,
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: active ? COLORS.bg : COLORS.textSecondary },
                    ]}
                  >
                    {shortLabel}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* INVENTORY HEADER + GRID/LIST TOGGLE */}
        <View style={styles.catalogHeader}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.catalogTitle}>Stall Inventory</Text>
            <Text style={styles.catalogCount}>
              {filteredProducts.length} item
              {filteredProducts.length === 1 ? "" : "s"} ready for HappyHour
              pickup
            </Text>
          </View>

          <View style={styles.viewToggleBox}>
            <TouchableOpacity
              onPress={() => setViewMode("grid")}
              style={[
                styles.viewToggleBtn,
                viewMode === "grid" && styles.viewToggleBtnActive,
              ]}
            >
              <LayoutGrid
                size={16}
                color={viewMode === "grid" ? COLORS.amber : COLORS.textMuted}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setViewMode("list")}
              style={[
                styles.viewToggleBtn,
                viewMode === "list" && styles.viewToggleBtnActive,
              ]}
            >
              <List
                size={16}
                color={viewMode === "list" ? COLORS.amber : COLORS.textMuted}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* SELLER PRODUCT GRID / LIST */}
        <View style={styles.sectionPad}>
          {loading ? (
            <ActivityIndicator
              color={COLORS.amber}
              size="large"
              style={{ marginVertical: 40 }}
            />
          ) : filteredProducts.length === 0 ? (
            <View style={styles.emptyBox}>
              <Package size={34} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>No Matching Stock</Text>
              <Text style={styles.emptySubtitle}>
                Publish goods on the Add Goods tab to list them here.
              </Text>
            </View>
          ) : viewMode === "grid" ? (
            <View style={styles.gridContainer}>
              {filteredProducts.map((item) => (
                <View key={item._id} style={styles.gridCard}>
                  <View style={styles.gridImageWrap}>
                    {item.imageUrls && item.imageUrls.length > 0 ? (
                      <Image
                        source={{ uri: item.imageUrls[0] }}
                        style={styles.gridImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <Package size={28} color={COLORS.amber} />
                    )}

                    <View style={styles.qtyBadge}>
                      <Text style={styles.qtyBadgeText}>
                        QTY {item.stock ?? 1}
                      </Text>
                    </View>

                    <View style={styles.pricePillSmall}>
                      <Text style={styles.pricePillSmallText}>
                        ₦{Number(item.price || 0).toLocaleString()}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.gridCardBody}>
                    <Text style={styles.gridItemTitle} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={styles.parcelHint}>
                      PARCEL: {(item.parcelSize || "small").toUpperCase()}
                    </Text>

                    <TouchableOpacity
                      onPress={() => handleOpenDispatch(item)}
                      style={styles.gridOrderBtn}
                    >
                      <Truck size={13} color={COLORS.amber} />
                      <Text style={styles.gridOrderBtnText}>DISPATCH</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {filteredProducts.map((item) => (
                <View key={item._id} style={styles.listRowCard}>
                  <View style={styles.listThumb}>
                    {item.imageUrls && item.imageUrls.length > 0 ? (
                      <Image
                        source={{ uri: item.imageUrls[0] }}
                        style={{ width: 64, height: 64 }}
                        resizeMode="cover"
                      />
                    ) : (
                      <Package size={22} color={COLORS.amber} />
                    )}
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.listRowTitle} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Text style={styles.listRowPrice}>
                      ₦{Number(item.price || 0).toLocaleString()} • Qty{" "}
                      {item.stock ?? 1}
                    </Text>
                    <Text style={styles.parcelHint}>
                      {(item.parcelSize || "small").toUpperCase()} PARCEL
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => handleOpenDispatch(item)}
                    style={styles.shipPillBtn}
                  >
                    <Truck size={13} color={COLORS.amber} />
                    <Text style={styles.gridOrderBtnText}>SHIP</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* SELLER -> HAPPYHOUR PICKUP HANDOFF MODAL */}
      <Modal
        visible={dispatchModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDispatchModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeaderDivider}>
              <View style={styles.modalTitleGroup}>
                <View style={styles.modalIconBoxSmall}>
                  <Truck size={18} color={COLORS.amber} />
                </View>
                <View>
                  <Text style={styles.modalTitle}>
                    Request HappyHour Dispatch
                  </Text>
                  <Text style={styles.modalInfoSecondary}>
                    Stall pickup to buyer address
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => setDispatchModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <X size={16} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            {ticketCode ? (
              <View style={styles.successContainer}>
                <View style={styles.successCircle}>
                  <CheckCircle2 size={32} color={COLORS.amber} />
                </View>
                <Text style={styles.successHeading}>
                  Pickup Sent to HappyHour
                </Text>
                <View style={styles.ticketBox}>
                  <Text style={styles.ticketText}>Ticket: {ticketCode}</Text>
                </View>

                <TouchableOpacity
                  onPress={handleOpenHappyHour}
                  activeOpacity={0.85}
                  style={[styles.primaryCtaBtn, { width: "100%", marginTop: 8 }]}
                >
                  <ExternalLink size={16} color={COLORS.amber} />
                  <Text style={styles.primaryCtaText}>
                    OPEN IN HAPPYHOUR LOGISTICS
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setDispatchModalVisible(false)}
                  style={{ paddingVertical: 8 }}
                >
                  <Text style={styles.doneLinkText}>Done</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {dispatchItem && (
                  <View style={styles.orderItemPreview}>
                    <Text
                      style={[styles.orderItemTitle, { flex: 1, paddingRight: 12 }]}
                      numberOfLines={1}
                    >
                      {dispatchItem.title}
                    </Text>
                    <Text style={styles.orderItemPrice}>
                      ₦{Number(dispatchItem.price || 0).toLocaleString()}
                    </Text>
                  </View>
                )}

                <View style={{ gap: 14, marginBottom: 18 }}>
                  <View>
                    <Text style={styles.fieldLabel}>
                      BUYER DROPOFF ADDRESS
                    </Text>
                    <TextInput
                      placeholder="e.g. Ring Road / Jericho, Ibadan"
                      placeholderTextColor={COLORS.textMuted}
                      value={buyerAddress}
                      onChangeText={setBuyerAddress}
                      style={styles.fieldInput}
                    />
                  </View>

                  <View>
                    <Text style={styles.fieldLabel}>BUYER PHONE NUMBER</Text>
                    <TextInput
                      placeholder="e.g. 08032437380"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="phone-pad"
                      value={buyerPhone}
                      onChangeText={setBuyerPhone}
                      style={styles.fieldInput}
                    />
                  </View>
                </View>

                <TouchableOpacity
                  onPress={handleRequestRider}
                  disabled={sendingDispatch}
                  activeOpacity={0.85}
                  style={styles.primaryCtaBtn}
                >
                  {sendingDispatch ? (
                    <ActivityIndicator color={COLORS.amber} />
                  ) : (
                    <>
                      <Truck size={17} color={COLORS.amber} />
                      <Text style={styles.primaryCtaText}>
                        DISPATCH VIA HAPPYHOUR
                      </Text>
                    </>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    paddingTop: 48,
    paddingBottom: 110,
  },
  topBar: {
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logoFrame: {
    width: 42,
    height: 42,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: COLORS.amber,
    backgroundColor: COLORS.surface,
  },
  logoImage: {
    width: 42,
    height: 42,
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: COLORS.white,
  },
  brandSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  addGoodsBtn: {
    backgroundColor: COLORS.maroon,
    borderWidth: 1.5,
    borderColor: COLORS.amber,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  addGoodsBtnText: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
  sectionPad: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  sectionBlock: {
    marginBottom: 22,
  },
  horizontalScrollPad: {
    paddingHorizontal: 16,
    gap: 12,
  },
  heroCard: {
    backgroundColor: COLORS.maroon,
    borderWidth: 1.5,
    borderColor: COLORS.amber,
    borderRadius: 20,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  heroTextCol: {
    flex: 1,
    paddingRight: 14,
    alignItems: "flex-start",
  },
  heroTagBadge: {
    backgroundColor: "rgba(7, 10, 17, 0.75)",
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.6)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  heroTagText: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
  heroTitle: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 4,
  },
  heroDesc: {
    color: "#FEF3C7",
    fontSize: 12,
    marginBottom: 6,
  },
  heroLandmarkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  heroLandmarkText: {
    color: COLORS.amber,
    fontSize: 11,
    fontWeight: "700",
  },
  heroKycBox: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: "rgba(7, 10, 17, 0.65)",
    borderWidth: 1.5,
    borderColor: COLORS.amber,
    alignItems: "center",
    justifyContent: "center",
  },
  heroKycLabel: {
    color: COLORS.amber,
    fontSize: 9,
    fontWeight: "900",
    marginTop: 4,
  },
  kpiRow: {
    paddingHorizontal: 16,
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 14,
  },
  kpiValue: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "900",
    marginTop: 6,
  },
  kpiLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 2,
  },
  searchBox: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchInput: {
    flex: 1,
    color: COLORS.white,
    fontSize: 14,
    paddingVertical: 0,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipActive: {
    backgroundColor: COLORS.amber,
    borderColor: COLORS.amber,
  },
  chipInactive: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "800",
  },
  catalogHeader: {
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  catalogTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "900",
  },
  catalogCount: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  viewToggleBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  viewToggleBtn: {
    padding: 7,
    borderRadius: 8,
  },
  viewToggleBtnActive: {
    backgroundColor: COLORS.maroon,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  gridCard: {
    width: GRID_CARD_WIDTH,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 14,
  },
  gridImageWrap: {
    width: "100%",
    height: 135,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  gridImage: {
    width: "100%",
    height: "100%",
  },
  qtyBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(7, 10, 17, 0.88)",
    borderWidth: 1,
    borderColor: COLORS.amber,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  qtyBadgeText: {
    color: COLORS.amber,
    fontSize: 9,
    fontWeight: "900",
  },
  pricePillSmall: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: COLORS.maroon,
    borderWidth: 1,
    borderColor: COLORS.amber,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  pricePillSmallText: {
    color: COLORS.amber,
    fontSize: 12,
    fontWeight: "900",
  },
  gridCardBody: {
    padding: 12,
  },
  gridItemTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 18,
    minHeight: 36,
    marginBottom: 4,
  },
  parcelHint: {
    color: COLORS.textMuted,
    fontSize: 10,
    fontWeight: "700",
    marginBottom: 10,
  },
  gridOrderBtn: {
    height: 36,
    backgroundColor: COLORS.maroon,
    borderWidth: 1,
    borderColor: COLORS.amber,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  gridOrderBtnText: {
    color: COLORS.amber,
    fontSize: 11,
    fontWeight: "900",
  },
  listRowCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  listThumb: {
    width: 64,
    height: 64,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  listRowTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },
  listRowPrice: {
    color: COLORS.amber,
    fontSize: 12,
    fontWeight: "900",
    marginTop: 4,
  },
  shipPillBtn: {
    backgroundColor: COLORS.maroon,
    borderWidth: 1,
    borderColor: COLORS.amber,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  emptyBox: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.border,
    borderRadius: 20,
    padding: 32,
    alignItems: "center",
  },
  emptyTitle: {
    color: COLORS.textSecondary,
    fontSize: 15,
    fontWeight: "800",
    marginTop: 12,
  },
  emptySubtitle: {
    color: COLORS.textMuted,
    fontSize: 12,
    textAlign: "center",
    marginTop: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.85)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 2,
    borderTopColor: COLORS.amber,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
  },
  modalHeaderDivider: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitleGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
    paddingRight: 8,
  },
  modalIconBoxSmall: {
    backgroundColor: COLORS.maroon,
    padding: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.amber,
  },
  modalTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "900",
  },
  modalInfoSecondary: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
  modalCloseBtn: {
    backgroundColor: COLORS.border,
    padding: 7,
    borderRadius: 999,
  },
  primaryCtaBtn: {
    backgroundColor: COLORS.maroon,
    borderWidth: 2,
    borderColor: COLORS.amber,
    paddingVertical: 15,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryCtaText: {
    color: COLORS.amber,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
  },
  successContainer: {
    padding: 16,
    alignItems: "center",
    gap: 12,
  },
  successCircle: {
    width: 58,
    height: 58,
    borderRadius: 999,
    backgroundColor: COLORS.maroon,
    borderWidth: 2,
    borderColor: COLORS.amber,
    alignItems: "center",
    justifyContent: "center",
  },
  successHeading: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "900",
  },
  ticketBox: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.amber,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 12,
  },
  ticketText: {
    color: COLORS.amber,
    fontSize: 14,
    fontWeight: "800",
  },
  doneLinkText: {
    color: COLORS.textMuted,
    fontSize: 13,
    fontWeight: "700",
  },
  orderItemPreview: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderItemTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
  },
  orderItemPrice: {
    color: COLORS.amber,
    fontSize: 15,
    fontWeight: "900",
  },
  fieldLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.7,
    marginBottom: 6,
  },
  fieldInput: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: COLORS.white,
    fontSize: 14,
  },
});