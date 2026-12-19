import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  RefreshControl,
  Linking,
  Modal,
  StyleSheet,
  Platform,
  useWindowDimensions,
} from "react-native";
import {
  Search,
  MapPin,
  ShoppingBag,
  Truck,
  MessageCircle,
  X,
  Store,
  CheckCircle2,
  Wheat,
  Scissors,
  Smartphone,
  Package,
  Shirt,
  Wrench,
  Cpu,
  ExternalLink,
  LayoutGrid,
  List,
  ShieldCheck,
  ChevronRight,
  Minus,
  Plus,
  AlertCircle,
} from "lucide-react-native";
import {
  fetchProducts,
  sendOrderToHappyHour,
  HAPPYHOUR_DEEP_LINK_SCHEME,
} from "./api";
import { BuyerOrderRecord } from "./BuyerOrders";

const COLORS = {
  bg: "#070A11",
  surface: "#101726",
  surfaceElevated: "#162033",
  border: "#1E293B",
  maroon: "#991B1B",
  maroonDark: "#6B1212",
  amber: "#FBBF24",
  white: "#FFFFFF",
  textSecondary: "#CBD5E1",
  textMuted: "#94A3B8",
};

interface MarketHubDetail {
  id: string;
  badgeLabel: string;
  name: string;
  tag: string;
  popularItems: string;
  landmark: string;
  accentBg: string;
  icon: any;
}

const IBADAN_MARKET_HUBS: MarketHubDetail[] = [
  {
    id: "all",
    badgeLabel: "ALL HUBS",
    name: "All Ibadan Markets",
    tag: "METROPOLITAN",
    popularItems: "Foodstuff, Lace, Phones, Wholesale Goods",
    landmark: "Across Oyo State Capital",
    accentBg: "rgba(153, 27, 27, 0.35)",
    icon: Store,
  },
  {
    id: "bodija",
    badgeLabel: "BODIJA",
    name: "Bodija Market",
    tag: "GRAINS & TUBERS",
    popularItems: "Yam tubers, bags of rice, beans, garri, palm oil",
    landmark: "Railway Line & Secretariat Axis",
    accentBg: "rgba(180, 83, 9, 0.30)",
    icon: Wheat,
  },
  {
    id: "gbagi",
    badgeLabel: "GBAGI",
    name: "New Gbagi Market",
    tag: "LACE & TEXTILES",
    popularItems: "Swiss lace, guinea brocade, bridal fabrics, ready-to-wear",
    landmark: "Old Ife Road Express",
    accentBg: "rgba(124, 45, 18, 0.35)",
    icon: Scissors,
  },
  {
    id: "dugbe",
    badgeLabel: "DUGBE",
    name: "Dugbe Commercial Hub",
    tag: "GADGETS & TECH",
    popularItems: "Smartphones, laptops, accessories & electronics",
    landmark: "Cocoa House Axis",
    accentBg: "rgba(30, 58, 138, 0.35)",
    icon: Smartphone,
  },
  {
    id: "agbeni",
    badgeLabel: "AGBENI",
    name: "Agbeni Market",
    tag: "PROVISIONS & FMCG",
    popularItems: "Cartons of milk, sugar, biscuits, toiletries & spices",
    landmark: "Near Gege / Ogunpa Axis",
    accentBg: "rgba(131, 24, 67, 0.35)",
    icon: Package,
  },
  {
    id: "aleshinloye",
    badgeLabel: "ALESHINLOYE",
    name: "Aleshinloye Market",
    tag: "FASHION & BEAUTY",
    popularItems: "Jewelry, designer bags, perfumes, footwear",
    landmark: "Jericho / Ring Road",
    accentBg: "rgba(76, 29, 149, 0.35)",
    icon: Shirt,
  },
  {
    id: "ogunpa",
    badgeLabel: "OGUNPA",
    name: "Ogunpa / Labaowo",
    tag: "TOOLS & HARDWARE",
    popularItems: "Plumbing, electricals, tiles, generators & tools",
    landmark: "Ogunpa Central",
    accentBg: "rgba(15, 118, 110, 0.35)",
    icon: Wrench,
  },
  {
    id: "iwo_road",
    badgeLabel: "IWO ROAD",
    name: "Iwo Road Hub",
    tag: "PHONES & REPAIRS",
    popularItems: "Screen replacements, phone swaps, accessories",
    landmark: "Under Bridge Interchange",
    accentBg: "rgba(21, 128, 61, 0.35)",
    icon: Cpu,
  },
];

const DELIVERY_FEE = 1500;
const NIGERIAN_PHONE_REGEX = /^(070|080|081|090|091)\d{8}$/;

export default function CustomerMarketplace({
  onOrderDispatched,
}: {
  onOrderDispatched?: (order: BuyerOrderRecord) => void;
}) {
  const { width: windowWidth } = useWindowDimensions();
  const containerWidth = Math.min(windowWidth, 1200);
  const numColumns = containerWidth >= 1000 ? 4 : containerWidth >= 700 ? 3 : 2;
  const gridGap = 12;
  const sidePad = 16;
  const gridCardWidth =
    (containerWidth - sidePad * 2 - gridGap * (numColumns - 1)) / numColumns;

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedHub, setSelectedHub] = useState<MarketHubDetail>(
    IBADAN_MARKET_HUBS[0]
  );
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedStallId, setSelectedStallId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Seller Storefront Sheet
  const [storefrontModalVisible, setStorefrontModalVisible] = useState(false);
  const [activeStall, setActiveStall] = useState<any | null>(null);

  // Product Detail Modal
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [detailItem, setDetailItem] = useState<any | null>(null);
  const [orderQty, setOrderQty] = useState(1);

  // Fast Checkout & HappyHour Handoff Modal
  const [activeItem, setActiveItem] = useState<any | null>(null);
  const [orderModalVisible, setOrderModalVisible] = useState(false);
  const [dropoffAddress, setDropoffAddress] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [ordering, setOrdering] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderSuccessTicket, setOrderSuccessTicket] = useState<string | null>(
    null
  );

  const loadMarketData = async () => {
    try {
      const data = await fetchProducts();
      if (data && data.products) {
        setProducts(data.products);
      }
    } catch (err) {
      console.warn("Could not load marketplace catalog:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadMarketData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadMarketData();
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return ["All", ...Array.from(set)];
  }, [products]);

  const verifiedStalls = useMemo(() => {
    const map = new Map<string, { stall: any; count: number }>();
    products.forEach((p) => {
      const s = p.stallId;
      if (s && s._id) {
        const existing = map.get(s._id);
        map.set(s._id, {
          stall: s,
          count: existing ? existing.count + 1 : 1,
        });
      }
    });
    return Array.from(map.values());
  }, [products]);

  const filteredProducts = products.filter((item) => {
    const matchesHub =
      selectedHub.id === "all" ||
      (item.stallId &&
        item.stallId.market
          ?.toLowerCase()
          .includes(
            selectedHub.name.toLowerCase().split(" ")[0].toLowerCase()
          ));

    const matchesCategory =
      selectedCategory === "All" || item.category === selectedCategory;

    const matchesStall =
      !selectedStallId || item.stallId?._id === selectedStallId;

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title?.toLowerCase().includes(q) ||
      item.category?.toLowerCase().includes(q) ||
      item.stallId?.shopName?.toLowerCase().includes(q);

    return matchesHub && matchesCategory && matchesStall && matchesSearch;
  });

  const handleOpenWhatsApp = (item: any, qty = 1) => {
    const phone = item.stallId?.whatsappPhone || "08032437380";
    const cleanPhone = phone.replace(/\D/g, "").replace(/^0/, "234");
    const unitPrice = Number(item.price || 0);
    const total = unitPrice * qty;
    const qtyText = qty > 1 ? ` (x${qty} = ₦${total.toLocaleString()})` : "";
    const msg = `Ẹ n lẹ o! I saw "${item.title}" on Ọjà Ibadan (₦${unitPrice.toLocaleString()})${qtyText}. Is it still available for delivery via HappyHour?`;
    const url =
      Platform.OS === "web"
        ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`
        : `whatsapp://send?phone=${cleanPhone}&text=${encodeURIComponent(msg)}`;
    Linking.openURL(url);
  };

  const handleOpenStorefront = (stall: any) => {
    setActiveStall(stall);
    setStorefrontModalVisible(true);
  };

  const handleOpenProductDetail = (item: any) => {
    setDetailItem(item);
    setOrderQty(1);
    setDetailModalVisible(true);
  };

  const handleInitiateOrder = (item: any, qty = 1) => {
    setDetailModalVisible(false);
    setActiveItem(item);
    setOrderQty(qty);
    setOrderSuccessTicket(null);
    setOrderError(null);
    setDropoffAddress("");
    setCustomerPhone("");
    setOrderModalVisible(true);
  };

  const handleConfirmOrder = async () => {
    if (ordering) return;
    setOrderError(null);

    const cleanedAddress = dropoffAddress.trim();
    const cleanedPhone = customerPhone.replace(/\D/g, "");

    if (!cleanedAddress || cleanedAddress.length < 6) {
      setOrderError(
        "Please enter a clear delivery address in Ibadan (e.g. landmark, street, or hall)."
      );
      return;
    }

    if (!NIGERIAN_PHONE_REGEX.test(cleanedPhone)) {
      setOrderError(
        "Please enter a valid 11-digit Nigerian phone number (starting with 070, 080, 081, 090, or 091)."
      );
      return;
    }

    setOrdering(true);
    try {
      const stall = activeItem?.stallId;
      const itemSubtotal = Number(activeItem?.price || 0) * orderQty;
      const response = await sendOrderToHappyHour({
        stallId: stall?._id || "675200000000000000000001",
        productId: activeItem?._id,
        itemTitle:
          orderQty > 1 ? `${activeItem?.title} (x${orderQty})` : activeItem?.title,
        itemPrice: itemSubtotal,
        pickupDetails: {
          shopName: stall?.shopName || "Bodija Stall",
          marketHub: stall?.market || "Bodija Market",
          stallAddress: stall?.stallIdentifier || "Line 3",
          landmark: stall?.landmark || "Near Mosque",
          phone: stall?.whatsappPhone || "08032437380",
          latitude: stall?.location?.coordinates
            ? stall.location.coordinates[1]
            : 7.4333,
          longitude: stall?.location?.coordinates
            ? stall.location.coordinates[0]
            : 3.9167,
        },
        dropoffDetails: {
          address: cleanedAddress,
          recipientPhone: cleanedPhone,
        },
        parcelTier: activeItem?.parcelSize || "small",
      });

      const trackingCode =
        response?.dispatch?.trackingCode || response?.trackingCode;

      if (!trackingCode) {
        setOrderError(
          "Order was sent, but no tracking ticket was returned. Please try again."
        );
        return;
      }

      setOrderSuccessTicket(trackingCode);

      if (onOrderDispatched) {
        onOrderDispatched({
          trackingCode,
          itemTitle: activeItem?.title || "Marketplace Item",
          quantity: orderQty,
          itemSubtotal,
          deliveryFee: DELIVERY_FEE,
          totalAmount: itemSubtotal + DELIVERY_FEE,
          sellerName: stall?.shopName || "Verified Stall",
          marketHub: stall?.market || "Ibadan Market",
          dropoffAddress: cleanedAddress,
          customerPhone: cleanedPhone,
          createdAt: new Date().toLocaleString(),
          status: "Dispatched",
        });
      }
    } catch (error: any) {
      setOrderError(
        error?.message ||
          "Could not reach HappyHour Logistics. Check your connection and try again."
      );
    } finally {
      setOrdering(false);
    }
  };

  const handleOpenHappyHourApp = async () => {
    const deepLink = `${HAPPYHOUR_DEEP_LINK_SCHEME}?ticket=${
      orderSuccessTicket || ""
    }`;
    try {
      if (Platform.OS !== "web" && (await Linking.canOpenURL(deepLink))) {
        await Linking.openURL(deepLink);
      } else {
        const msg = `Hello HappyHour Logistics! I just dispatched ticket ${orderSuccessTicket} for "${activeItem?.title}" (x${orderQty}). Dropoff: ${dropoffAddress}.`;
        const url =
          Platform.OS === "web"
            ? `https://wa.me/2348032437380?text=${encodeURIComponent(msg)}`
            : `whatsapp://send?phone=2348032437380&text=${encodeURIComponent(
                msg
              )}`;
        Linking.openURL(url);
      }
    } catch {
      setOrderError("Dispatch ticket is logged in HappyHour Logistics system.");
    }
  };

  const activeItemSubtotal = Number(activeItem?.price || 0) * orderQty;
  const activeItemGrandTotal = activeItemSubtotal + DELIVERY_FEE;
  const detailSubtotal = Number(detailItem?.price || 0) * orderQty;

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
        {/* 1. TOP BRAND BAR */}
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
                ỌJÀ <Text style={{ color: COLORS.amber }}>IBADAN</Text>
              </Text>
              <Text style={styles.brandSubtitle}>Shop • Trade • Thrive</Text>
            </View>
          </View>

          <View style={styles.happyHourPill}>
            <Truck size={14} color={COLORS.amber} />
            <Text style={styles.happyHourPillText}>HAPPYHOUR</Text>
          </View>
        </View>

        {/* 2. SEARCH BAR */}
        <View style={styles.sectionPad}>
          <View style={styles.searchBox}>
            <Search size={18} color={COLORS.amber} />
            <TextInput
              placeholder="Search products, categories, or stalls..."
              placeholderTextColor={COLORS.textMuted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              style={styles.searchInput}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity
                onPress={() => setSearchQuery("")}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <X size={16} color={COLORS.textMuted} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* 3. HERO MARKET BANNER */}
        <View style={styles.sectionPad}>
          <View style={styles.heroCard}>
            <View style={styles.heroTextCol}>
              <View style={styles.heroTagBadge}>
                <Text style={styles.heroTagText}>{selectedHub.tag}</Text>
              </View>
              <Text style={styles.heroTitle}>{selectedHub.name}</Text>
              <Text style={styles.heroDesc} numberOfLines={2}>
                {selectedHub.popularItems}
              </Text>
              <View style={styles.heroLandmarkRow}>
                <MapPin size={12} color={COLORS.amber} />
                <Text style={styles.heroLandmarkText} numberOfLines={1}>
                  {selectedHub.landmark}
                </Text>
              </View>
            </View>

            <View style={styles.heroIconBox}>
              {React.createElement(selectedHub.icon, {
                size: 30,
                color: COLORS.amber,
                strokeWidth: 2,
              })}
            </View>
          </View>
        </View>

        {/* 4. MARKET HUBS STRIP */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>MARKET HUBS</Text>
            <Text style={styles.sectionBadgeText}>
              {IBADAN_MARKET_HUBS.length} Hubs
            </Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalScrollPad}
          >
            {IBADAN_MARKET_HUBS.map((hub) => {
              const isSelected = selectedHub.id === hub.id;
              const IconComponent = hub.icon;
              return (
                <TouchableOpacity
                  key={hub.id}
                  onPress={() => {
                    setSelectedHub(hub);
                    setSelectedStallId(null);
                  }}
                  activeOpacity={0.85}
                  style={[
                    styles.hubCard,
                    isSelected ? styles.hubCardActive : styles.hubCardInactive,
                  ]}
                >
                  <View
                    style={[
                      styles.hubIconCircle,
                      { backgroundColor: hub.accentBg },
                    ]}
                  >
                    <IconComponent size={20} color={COLORS.amber} />
                  </View>
                  <Text
                    style={[
                      styles.hubLabel,
                      { color: isSelected ? COLORS.amber : COLORS.white },
                    ]}
                    numberOfLines={1}
                  >
                    {hub.badgeLabel}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 5. VERIFIED STALLS STRIP */}
        {verifiedStalls.length > 0 && (
          <View style={styles.sectionBlock}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Store size={15} color={COLORS.amber} />
                <Text style={styles.sectionTitle}>VERIFIED STALLS</Text>
              </View>
              {selectedStallId && (
                <TouchableOpacity onPress={() => setSelectedStallId(null)}>
                  <Text style={styles.sectionBadgeText}>Clear Filter</Text>
                </TouchableOpacity>
              )}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalScrollPad}
            >
              {verifiedStalls.map(({ stall, count }) => {
                const isActive = selectedStallId === stall._id;
                return (
                  <TouchableOpacity
                    key={stall._id}
                    onPress={() => handleOpenStorefront(stall)}
                    activeOpacity={0.85}
                    style={[
                      styles.stallCard,
                      isActive
                        ? styles.stallCardActive
                        : styles.stallCardInactive,
                    ]}
                  >
                    <View style={styles.stallAvatar}>
                      <Store size={18} color={COLORS.amber} />
                    </View>
                    <View style={styles.stallInfo}>
                      <View style={styles.stallNameRow}>
                        <Text style={styles.stallName} numberOfLines={1}>
                          {stall.shopName}
                        </Text>
                        <ShieldCheck size={13} color={COLORS.amber} />
                      </View>
                      <Text style={styles.stallMeta} numberOfLines={1}>
                        {stall.market} • {count} item{count === 1 ? "" : "s"}
                      </Text>
                    </View>
                    <ChevronRight size={15} color={COLORS.amber} />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* 6. CATEGORY FILTER CHIPS */}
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
                  activeOpacity={0.85}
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

        {/* 7. CATALOG HEADER & VIEW TOGGLE */}
        <View style={styles.catalogHeader}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={styles.catalogTitle} numberOfLines={1}>
              {selectedHub.name}
            </Text>
            <Text style={styles.catalogCount}>
              {filteredProducts.length} item
              {filteredProducts.length === 1 ? "" : "s"} available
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

        {/* 8. PRODUCT CARDS (RESPONSIVE GRID OR FULL LIST) */}
        <View style={styles.sectionPad}>
          {loading ? (
            <ActivityIndicator
              color={COLORS.amber}
              size="large"
              style={{ marginVertical: 40 }}
            />
          ) : filteredProducts.length === 0 ? (
            <View style={styles.emptyBox}>
              <ShoppingBag size={34} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>No Items Found</Text>
              <Text style={styles.emptySubtitle}>
                Try switching market hubs, category chips, or search keywords.
              </Text>
            </View>
          ) : viewMode === "grid" ? (
            <View style={[styles.gridContainer, { gap: gridGap }]}>
              {filteredProducts.map((item) => (
                <View
                  key={item._id}
                  style={[styles.gridCard, { width: gridCardWidth }]}
                >
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => handleOpenProductDetail(item)}
                  >
                    <View style={styles.gridImageWrap}>
                      {item.imageUrls && item.imageUrls.length > 0 ? (
                        <Image
                          source={{ uri: item.imageUrls[0] }}
                          style={styles.gridImage}
                          resizeMode="cover"
                        />
                      ) : (
                        <ShoppingBag size={30} color={COLORS.amber} />
                      )}

                      {item.isNegotiable && (
                        <View style={styles.negotiableBadge}>
                          <Text style={styles.negotiableText}>NEGOTIABLE</Text>
                        </View>
                      )}

                      <View style={styles.pricePillSmall}>
                        <Text style={styles.pricePillSmallText}>
                          ₦{Number(item.price || 0).toLocaleString()}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>

                  <View style={styles.gridCardBody}>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => handleOpenProductDetail(item)}
                    >
                      <Text style={styles.gridItemTitle} numberOfLines={2}>
                        {item.title}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() =>
                        item.stallId && handleOpenStorefront(item.stallId)
                      }
                      style={styles.gridStallRow}
                    >
                      <Store size={11} color={COLORS.amber} />
                      <Text style={styles.gridStallName} numberOfLines={1}>
                        {item.stallId?.shopName || "Verified Stall"}
                      </Text>
                    </TouchableOpacity>

                    <View style={styles.gridActionRow}>
                      <TouchableOpacity
                        onPress={() => handleOpenWhatsApp(item, 1)}
                        style={styles.gridChatBtn}
                      >
                        <MessageCircle size={15} color={COLORS.amber} />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => handleInitiateOrder(item, 1)}
                        style={styles.gridOrderBtn}
                      >
                        <Truck size={13} color={COLORS.amber} />
                        <Text style={styles.gridOrderBtnText}>ORDER</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <View style={{ gap: 16 }}>
              {filteredProducts.map((item) => (
                <View key={item._id} style={styles.listCard}>
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => handleOpenProductDetail(item)}
                  >
                    <View style={styles.listImageWrap}>
                      {item.imageUrls && item.imageUrls.length > 0 ? (
                        <Image
                          source={{ uri: item.imageUrls[0] }}
                          style={styles.listImage}
                          resizeMode="cover"
                        />
                      ) : (
                        <View style={{ alignItems: "center" }}>
                          <ShoppingBag size={38} color={COLORS.amber} />
                          <Text style={styles.placeholderText}>
                            Ọjà Ibadan Verified Item
                          </Text>
                        </View>
                      )}

                      <View style={styles.pricePillLarge}>
                        <Text style={styles.pricePillLargeText}>
                          ₦{Number(item.price || 0).toLocaleString()}
                        </Text>
                      </View>

                      {item.isNegotiable && (
                        <View style={styles.negotiableBadgeLarge}>
                          <Text style={styles.negotiableText}>NEGOTIABLE</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>

                  <View style={styles.listCardBody}>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => handleOpenProductDetail(item)}
                    >
                      <Text style={styles.listItemTitle} numberOfLines={2}>
                        {item.title}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() =>
                        item.stallId && handleOpenStorefront(item.stallId)
                      }
                      style={styles.listStallRow}
                    >
                      <MapPin size={13} color={COLORS.amber} />
                      <Text style={styles.listStallText}>
                        {item.stallId?.shopName || "Verified Stall"} •{" "}
                        <Text style={{ color: COLORS.amber, fontWeight: "700" }}>
                          {item.stallId?.market || "Bodija Market"}
                        </Text>
                      </Text>
                    </TouchableOpacity>

                    <View style={styles.listActionRow}>
                      <TouchableOpacity
                        onPress={() => handleOpenWhatsApp(item, 1)}
                        activeOpacity={0.85}
                        style={styles.listBargainBtn}
                      >
                        <MessageCircle size={15} color={COLORS.amber} />
                        <Text style={styles.listBargainBtnText}>Bargain</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleInitiateOrder(item, 1)}
                        activeOpacity={0.85}
                        style={styles.listDispatchBtn}
                      >
                        <Truck size={15} color={COLORS.amber} />
                        <Text style={styles.listDispatchBtnText}>
                          BUY & DISPATCH
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* PRODUCT DETAIL MODAL */}
      <Modal
        visible={detailModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.detailSheet}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {detailItem && (
                <>
                  <View style={styles.detailImageWrap}>
                    {detailItem.imageUrls && detailItem.imageUrls.length > 0 ? (
                      <Image
                        source={{ uri: detailItem.imageUrls[0] }}
                        style={styles.detailImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <ShoppingBag size={46} color={COLORS.amber} />
                    )}

                    <TouchableOpacity
                      onPress={() => setDetailModalVisible(false)}
                      style={styles.detailCloseFloating}
                    >
                      <X size={18} color={COLORS.white} />
                    </TouchableOpacity>

                    {detailItem.isNegotiable && (
                      <View style={styles.negotiableBadgeLarge}>
                        <Text style={styles.negotiableText}>NEGOTIABLE</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.detailBody}>
                    <View style={styles.detailTopRow}>
                      <Text style={styles.detailCategory}>
                        {detailItem.category || "General Goods"}
                      </Text>
                      <Text style={styles.detailParcelTag}>
                        {(detailItem.parcelSize || "small").toUpperCase()} PARCEL
                      </Text>
                    </View>

                    <Text style={styles.detailTitle}>{detailItem.title}</Text>

                    <Text style={styles.detailPrice}>
                      ₦{Number(detailItem.price || 0).toLocaleString()}
                    </Text>

                    {/* Stall Info Card */}
                    <TouchableOpacity
                      onPress={() => {
                        setDetailModalVisible(false);
                        if (detailItem.stallId) {
                          handleOpenStorefront(detailItem.stallId);
                        }
                      }}
                      style={styles.detailStallCard}
                    >
                      <View style={styles.stallAvatar}>
                        <Store size={18} color={COLORS.amber} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={styles.stallNameRow}>
                          <Text style={styles.stallName} numberOfLines={1}>
                            {detailItem.stallId?.shopName || "Verified Stall"}
                          </Text>
                          <ShieldCheck size={14} color={COLORS.amber} />
                        </View>
                        <Text style={styles.stallMeta} numberOfLines={1}>
                          {detailItem.stallId?.market || "Ibadan Market"} •{" "}
                          {detailItem.stallId?.landmark || "Central Axis"}
                        </Text>
                      </View>
                      <ChevronRight size={16} color={COLORS.amber} />
                    </TouchableOpacity>

                    {/* Quantity Selector */}
                    <View style={styles.qtyRow}>
                      <View>
                        <Text style={styles.fieldLabel}>QUANTITY</Text>
                        <Text style={styles.qtySubtotal}>
                          Subtotal: ₦{detailSubtotal.toLocaleString()}
                        </Text>
                      </View>

                      <View style={styles.qtyControls}>
                        <TouchableOpacity
                          onPress={() =>
                            setOrderQty((q) => (q > 1 ? q - 1 : 1))
                          }
                          style={styles.qtyBtn}
                        >
                          <Minus size={16} color={COLORS.amber} />
                        </TouchableOpacity>
                        <Text style={styles.qtyValue}>{orderQty}</Text>
                        <TouchableOpacity
                          onPress={() => setOrderQty((q) => q + 1)}
                          style={styles.qtyBtn}
                        >
                          <Plus size={16} color={COLORS.amber} />
                        </TouchableOpacity>
                      </View>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.detailActions}>
                      <TouchableOpacity
                        onPress={() => handleOpenWhatsApp(detailItem, orderQty)}
                        activeOpacity={0.85}
                        style={styles.listBargainBtn}
                      >
                        <MessageCircle size={16} color={COLORS.amber} />
                        <Text style={styles.listBargainBtnText}>Bargain</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleInitiateOrder(detailItem, orderQty)}
                        activeOpacity={0.85}
                        style={styles.listDispatchBtn}
                      >
                        <Truck size={16} color={COLORS.amber} />
                        <Text style={styles.listDispatchBtnText}>
                          BUY & DISPATCH
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* SELLER STOREFRONT MODAL */}
      <Modal
        visible={storefrontModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setStorefrontModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleGroup}>
                <View style={styles.modalIconBox}>
                  <Store size={22} color={COLORS.amber} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.stallNameRow}>
                    <Text style={styles.modalTitle} numberOfLines={1}>
                      {activeStall?.shopName || "Verified Stall"}
                    </Text>
                    <ShieldCheck size={15} color={COLORS.amber} />
                  </View>
                  <Text style={styles.modalSubtitleAmber}>
                    {activeStall?.market || "Ibadan Market"}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => setStorefrontModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <X size={16} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.modalInfoCard}>
              <Text style={styles.modalInfoPrimary}>
                Stall: {activeStall?.stallIdentifier || "Registered Block"}
              </Text>
              <Text style={styles.modalInfoSecondary}>
                Landmark: {activeStall?.landmark || "Central Market Axis"}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => {
                if (activeStall?._id) {
                  setSelectedHub(IBADAN_MARKET_HUBS[0]);
                  setSelectedStallId(activeStall._id);
                }
                setStorefrontModalVisible(false);
              }}
              style={styles.primaryCtaBtn}
            >
              <Text style={styles.primaryCtaText}>
                BROWSE ALL GOODS FROM THIS STALL
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* FAST CHECKOUT & HAPPYHOUR DISPATCH HANDOFF MODAL */}
      <Modal
        visible={orderModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setOrderModalVisible(false)}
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
                    HappyHour Express Handoff
                  </Text>
                  <Text style={styles.modalInfoSecondary}>
                    Direct to your HappyHour rider network
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => setOrderModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <X size={16} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            {orderSuccessTicket ? (
              <View style={styles.successContainer}>
                <View style={styles.successCircle}>
                  <CheckCircle2 size={32} color={COLORS.amber} />
                </View>
                <Text style={styles.successHeading}>Handoff Dispatched!</Text>
                <Text style={styles.successBody}>
                  Order transmitted to the HappyHour Logistics trip queue.
                </Text>
                <View style={styles.ticketBox}>
                  <Text style={styles.ticketText}>
                    Ticket: {orderSuccessTicket}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={handleOpenHappyHourApp}
                  activeOpacity={0.85}
                  style={[
                    styles.primaryCtaBtn,
                    { width: "100%", marginTop: 8 },
                  ]}
                >
                  <ExternalLink size={16} color={COLORS.amber} />
                  <Text style={styles.primaryCtaText}>
                    OPEN IN HAPPYHOUR LOGISTICS
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => setOrderModalVisible(false)}
                  style={{ paddingVertical: 8 }}
                >
                  <Text style={styles.doneLinkText}>Done</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <>
                {activeItem && (
                  <View style={styles.orderItemPreview}>
                    <View style={{ flex: 1, paddingRight: 12 }}>
                      <Text style={styles.orderItemTitle} numberOfLines={1}>
                        {activeItem.title}
                        {orderQty > 1 ? ` (x${orderQty})` : ""}
                      </Text>
                      <Text style={styles.modalInfoSecondary}>
                        Seller:{" "}
                        {activeItem.stallId?.shopName || "Verified Stall"} (
                        {activeItem.stallId?.market || "Bodija"})
                      </Text>
                    </View>
                    <Text style={styles.orderItemPrice}>
                      ₦{activeItemSubtotal.toLocaleString()}
                    </Text>
                  </View>
                )}

                <View style={{ gap: 14, marginBottom: 16 }}>
                  <View>
                    <Text style={styles.fieldLabel}>
                      DELIVERY ADDRESS IN IBADAN
                    </Text>
                    <TextInput
                      placeholder="e.g. Queen Idia Hall, UI or Ring Road, Ibadan"
                      placeholderTextColor={COLORS.textMuted}
                      value={dropoffAddress}
                      onChangeText={(text) => {
                        setDropoffAddress(text);
                        if (orderError) setOrderError(null);
                      }}
                      style={styles.fieldInput}
                    />
                  </View>

                  <View>
                    <Text style={styles.fieldLabel}>
                      YOUR PHONE NUMBER (11 DIGITS FOR RIDER CALL)
                    </Text>
                    <TextInput
                      placeholder="e.g. 08032437380"
                      placeholderTextColor={COLORS.textMuted}
                      keyboardType="phone-pad"
                      maxLength={11}
                      value={customerPhone}
                      onChangeText={(text) => {
                        setCustomerPhone(text.replace(/\D/g, ""));
                        if (orderError) setOrderError(null);
                      }}
                      style={styles.fieldInput}
                    />
                  </View>
                </View>

                {orderError && (
                  <View style={styles.errorBanner}>
                    <AlertCircle size={16} color="#FCA5A5" />
                    <Text style={styles.errorBannerText}>{orderError}</Text>
                  </View>
                )}

                <View style={styles.feeRow}>
                  <View>
                    <Text style={styles.feeLabel}>
                      HappyHour Delivery Fee: ₦{DELIVERY_FEE.toLocaleString()}
                    </Text>
                    <Text style={styles.modalInfoSecondary}>
                      Total (Item + Delivery)
                    </Text>
                  </View>
                  <Text style={styles.feeAmount}>
                    ₦{activeItemGrandTotal.toLocaleString()}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={handleConfirmOrder}
                  disabled={ordering}
                  activeOpacity={0.85}
                  style={[
                    styles.primaryCtaBtn,
                    ordering && { opacity: 0.7 },
                  ]}
                >
                  {ordering ? (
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
    paddingTop: Platform.OS === "web" ? 20 : 16,
    paddingBottom: 110,
  },
  topBar: {
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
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
    letterSpacing: 0.4,
  },
  brandSubtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  happyHourPill: {
    backgroundColor: "rgba(153, 27, 27, 0.4)",
    borderWidth: 1,
    borderColor: COLORS.amber,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  happyHourPillText: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.6,
  },
  sectionPad: {
    paddingHorizontal: 16,
    marginBottom: 18,
  },
  sectionBlock: {
    marginBottom: 20,
  },
  horizontalScrollPad: {
    paddingHorizontal: 16,
    gap: 12,
  },
  searchBox: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 11,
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
  heroCard: {
    backgroundColor: COLORS.maroon,
    borderWidth: 1.5,
    borderColor: COLORS.amber,
    borderRadius: 20,
    padding: 16,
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
  },
  heroTagText: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  heroTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: "900",
    marginBottom: 4,
  },
  heroDesc: {
    color: "#FEF3C7",
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 8,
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
  heroIconBox: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: "rgba(7, 10, 17, 0.65)",
    borderWidth: 1.5,
    borderColor: COLORS.amber,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeader: {
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionTitle: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  sectionBadgeText: {
    color: COLORS.amber,
    fontSize: 11,
    fontWeight: "700",
  },
  hubCard: {
    width: 104,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  hubCardActive: {
    backgroundColor: "rgba(153, 27, 27, 0.4)",
    borderColor: COLORS.amber,
  },
  hubCardInactive: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  hubIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.55)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  hubLabel: {
    fontSize: 10,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: 0.3,
  },
  stallCard: {
    width: 275,
    padding: 13,
    borderRadius: 16,
    borderWidth: 1.5,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stallCardActive: {
    backgroundColor: "rgba(153, 27, 27, 0.35)",
    borderColor: COLORS.amber,
  },
  stallCardInactive: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  stallAvatar: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.maroon,
    borderWidth: 1,
    borderColor: COLORS.amber,
    alignItems: "center",
    justifyContent: "center",
  },
  stallInfo: {
    flex: 1,
  },
  stallNameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  stallName: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "800",
    flexShrink: 1,
  },
  stallMeta: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 3,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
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
  },
  gridCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    overflow: "hidden",
    marginBottom: 4,
  },
  gridImageWrap: {
    width: "100%",
    height: 150,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  gridImage: {
    width: "100%",
    height: "100%",
  },
  negotiableBadge: {
    position: "absolute",
    top: 8,
    left: 8,
    backgroundColor: COLORS.amber,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  negotiableText: {
    color: COLORS.bg,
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
    marginBottom: 6,
  },
  gridStallRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginBottom: 12,
  },
  gridStallName: {
    color: COLORS.textMuted,
    fontSize: 11,
    flex: 1,
  },
  gridActionRow: {
    flexDirection: "row",
    gap: 8,
  },
  gridChatBtn: {
    width: 38,
    height: 36,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.55)",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  gridOrderBtn: {
    flex: 1,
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
  listCard: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    overflow: "hidden",
  },
  listImageWrap: {
    width: "100%",
    height: 180,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  listImage: {
    width: "100%",
    height: "100%",
  },
  placeholderText: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 6,
  },
  pricePillLarge: {
    position: "absolute",
    bottom: 12,
    left: 12,
    backgroundColor: COLORS.maroon,
    borderWidth: 1.5,
    borderColor: COLORS.amber,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
  },
  pricePillLargeText: {
    color: COLORS.amber,
    fontSize: 15,
    fontWeight: "900",
  },
  negotiableBadgeLarge: {
    position: "absolute",
    top: 12,
    right: 12,
    backgroundColor: COLORS.amber,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  listCardBody: {
    padding: 16,
  },
  listItemTitle: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "800",
    lineHeight: 22,
    marginBottom: 6,
  },
  listStallRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 14,
  },
  listStallText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  listActionRow: {
    flexDirection: "row",
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  listBargainBtn: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.6)",
    paddingVertical: 12,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  listBargainBtnText: {
    color: COLORS.amber,
    fontSize: 13,
    fontWeight: "800",
  },
  listDispatchBtn: {
    flex: 1.3,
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
  listDispatchBtnText: {
    color: COLORS.amber,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.6,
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
    maxWidth: 640,
    width: "100%",
    alignSelf: "center",
  },
  detailSheet: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 2,
    borderTopColor: COLORS.amber,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: "hidden",
    maxWidth: 640,
    maxHeight: "90%",
    width: "100%",
    alignSelf: "center",
  },
  detailImageWrap: {
    width: "100%",
    height: 240,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  detailImage: {
    width: "100%",
    height: "100%",
  },
  detailCloseFloating: {
    position: "absolute",
    top: 14,
    left: 14,
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: "rgba(7, 10, 17, 0.78)",
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  detailBody: {
    padding: 20,
    gap: 12,
  },
  detailTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  detailCategory: {
    color: COLORS.amber,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  detailParcelTag: {
    color: COLORS.textSecondary,
    fontSize: 10,
    fontWeight: "800",
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  detailTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "900",
    lineHeight: 26,
  },
  detailPrice: {
    color: COLORS.amber,
    fontSize: 22,
    fontWeight: "900",
  },
  detailStallCard: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 4,
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 14,
  },
  qtySubtotal: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: "800",
  },
  qtyControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.amber,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyValue: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: "900",
    minWidth: 20,
    textAlign: "center",
  },
  detailActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
    marginBottom: 8,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 16,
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
  modalIconBox: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: COLORS.maroon,
    borderWidth: 1.5,
    borderColor: COLORS.amber,
    alignItems: "center",
    justifyContent: "center",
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
  modalSubtitleAmber: {
    color: COLORS.amber,
    fontSize: 12,
    fontWeight: "700",
    marginTop: 2,
  },
  modalCloseBtn: {
    backgroundColor: COLORS.border,
    padding: 7,
    borderRadius: 999,
  },
  modalInfoCard: {
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    padding: 16,
    gap: 6,
    marginBottom: 20,
  },
  modalInfoPrimary: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: "600",
  },
  modalInfoSecondary: {
    color: COLORS.textMuted,
    fontSize: 12,
    marginTop: 2,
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
  successBody: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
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
  errorBanner: {
    backgroundColor: "rgba(127, 29, 29, 0.45)",
    borderWidth: 1,
    borderColor: "#EF4444",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  errorBannerText: {
    color: "#FCA5A5",
    fontSize: 12,
    fontWeight: "700",
    flex: 1,
    lineHeight: 17,
  },
  feeRow: {
    backgroundColor: "rgba(153, 27, 27, 0.25)",
    borderWidth: 1,
    borderColor: "rgba(251, 191, 36, 0.4)",
    borderRadius: 12,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  feeLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: "700",
  },
  feeAmount: {
    color: COLORS.amber,
    fontSize: 15,
    fontWeight: "900",
  },
});