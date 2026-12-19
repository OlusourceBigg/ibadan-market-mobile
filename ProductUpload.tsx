import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
  Switch,
  StyleSheet,
  Dimensions,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  ImagePlus,
  X,
  UploadCloud,
  CheckCircle2,
  Package,
} from "lucide-react-native";
import { uploadImageToCloudinary, createProduct } from "./api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SLOT_WIDTH = (SCREEN_WIDTH - 76) / 2;

const COLORS = {
  bg: "#070A11",
  surface: "#101726",
  border: "#1E293B",
  maroon: "#991B1B",
  amber: "#FBBF24",
  white: "#FFFFFF",
  textSecondary: "#CBD5E1",
  textMuted: "#94A3B8",
};

const CATEGORIES = [
  "Foodstuff & Tubers (Bodija)",
  "Fabrics & Textiles (Gbagi)",
  "Phones & Electronics (Dugbe/Iwo Rd)",
  "Provisions & Wholesale (Agbeni)",
  "Fashion & Beauty (Aleshinloye)",
  "Tools & Hardware (Ogunpa)",
];

const PARCEL_TIERS: Array<{
  id: "small" | "medium" | "heavy";
  label: string;
  hint: string;
}> = [
  { id: "small", label: "Small", hint: "Bike box" },
  { id: "medium", label: "Medium", hint: "Carton / bag" },
  { id: "heavy", label: "Heavy", hint: "50kg / bulk" },
];

export interface ProductUploadProps {
  activeStallId?: string;
  onPublished?: () => void;
}

export default function ProductUpload({
  activeStallId = "675200000000000000000001",
  onPublished,
}: ProductUploadProps) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("10");
  const [isNegotiable, setIsNegotiable] = useState(true);
  const [parcelSize, setParcelSize] = useState<"small" | "medium" | "heavy">(
    "small"
  );
  const [localPhotos, setLocalPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [publishedSuccess, setPublishedSuccess] = useState(false);

  const handlePickPhotos = async () => {
    if (localPhotos.length >= 4) {
      alert("You can attach up to 4 product photos.");
      return;
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      alert("Allow gallery access to upload product photos.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: 4 - localPhotos.length,
      quality: 0.8,
    });

    if (!result.canceled && result.assets) {
      const picked = result.assets.map((a) => a.uri);
      setLocalPhotos((prev) => [...prev, ...picked].slice(0, 4));
    }
  };

  const handleRemovePhoto = (index: number) => {
    setLocalPhotos((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handlePublish = async () => {
    const numericPrice = Number(price.replace(/[^0-9.]/g, ""));
    const numericStock = Math.max(1, parseInt(stock, 10) || 1);

    if (!title.trim() || !numericPrice) {
      alert("Enter a product title and a valid Naira price.");
      return;
    }

    setSubmitting(true);
    setPublishedSuccess(false);
    try {
      const uploadedUrls: string[] = [];
      for (let i = 0; i < localPhotos.length; i++) {
        setStatusMessage(
          `Uploading photo ${i + 1} of ${localPhotos.length}...`
        );
        const url = await uploadImageToCloudinary(localPhotos[i]);
        uploadedUrls.push(url);
      }

      setStatusMessage("Indexing product in stall catalog...");
      await createProduct({
        stallId: activeStallId,
        title: title.trim(),
        category,
        price: numericPrice,
        isNegotiable,
        stock: numericStock,
        parcelSize,
        imageUrls: uploadedUrls,
      });

      setStatusMessage(null);
      setPublishedSuccess(true);
      setTitle("");
      setPrice("");
      setStock("10");
      setLocalPhotos([]);
      if (onPublished) onPublished();
    } catch (err: any) {
      setStatusMessage(null);
      alert(err.message || "Could not publish product.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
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
                ADD <Text style={{ color: COLORS.amber }}>GOODS</Text>
              </Text>
              <Text style={styles.brandSubtitle}>
                Publish to Storefront Catalog
              </Text>
            </View>
          </View>

          <View style={styles.counterPill}>
            <Package size={13} color={COLORS.amber} />
            <Text style={styles.counterPillText}>
              {localPhotos.length}/4 PHOTOS
            </Text>
          </View>
        </View>

        {publishedSuccess && (
          <View style={styles.successBanner}>
            <CheckCircle2 size={18} color={COLORS.amber} />
            <Text style={styles.successBannerText}>
              Product published to the live marketplace catalog.
            </Text>
          </View>
        )}

        {/* 2x2 PHOTO GRID CARD */}
        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>PRODUCT MEDIA</Text>
            <TouchableOpacity
              onPress={handlePickPhotos}
              style={styles.smallMaroonBtn}
            >
              <ImagePlus size={14} color={COLORS.amber} />
              <Text style={styles.smallMaroonBtnText}>ADD PHOTOS</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.photoGrid}>
            {[0, 1, 2, 3].map((slot) => {
              const uri = localPhotos[slot];
              return (
                <View key={slot} style={styles.photoSlot}>
                  {uri ? (
                    <>
                      <Image
                        source={{ uri }}
                        style={styles.slotImage}
                        resizeMode="cover"
                      />
                      <TouchableOpacity
                        onPress={() => handleRemovePhoto(slot)}
                        style={styles.removePhotoBtn}
                      >
                        <X size={13} color={COLORS.amber} />
                      </TouchableOpacity>
                    </>
                  ) : (
                    <TouchableOpacity
                      onPress={handlePickPhotos}
                      style={styles.emptySlotBtn}
                    >
                      <ImagePlus size={22} color={COLORS.textMuted} />
                      <Text style={styles.slotLabel}>Slot {slot + 1}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* LISTING DETAILS CARD */}
        <View style={[styles.card, { gap: 16 }]}>
          <View>
            <Text style={styles.fieldLabel}>PRODUCT TITLE</Text>
            <TextInput
              placeholder="e.g. Bumper Yam Tubers (Set of 5)"
              placeholderTextColor={COLORS.textMuted}
              value={title}
              onChangeText={setTitle}
              style={styles.fieldInput}
            />
          </View>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.fieldLabel}>PRICE (₦)</Text>
              <TextInput
                placeholder="28500"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="numeric"
                value={price}
                onChangeText={setPrice}
                style={styles.fieldInput}
              />
            </View>

            <View style={{ width: 110 }}>
              <Text style={styles.fieldLabel}>STOCK</Text>
              <TextInput
                placeholder="10"
                placeholderTextColor={COLORS.textMuted}
                keyboardType="numeric"
                value={stock}
                onChangeText={setStock}
                style={styles.fieldInput}
              />
            </View>
          </View>

          <View>
            <Text style={styles.fieldLabel}>CATEGORY</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8 }}
            >
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setCategory(cat)}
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
                      {cat.split(" (")[0]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          <View>
            <Text style={styles.fieldLabel}>HAPPYHOUR PARCEL TIER</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {PARCEL_TIERS.map((tier) => {
                const active = parcelSize === tier.id;
                return (
                  <TouchableOpacity
                    key={tier.id}
                    onPress={() => setParcelSize(tier.id)}
                    style={[
                      styles.tierBtn,
                      active ? styles.tierBtnActive : styles.tierBtnInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.tierLabel,
                        { color: active ? COLORS.amber : COLORS.white },
                      ]}
                    >
                      {tier.label}
                    </Text>
                    <Text style={styles.tierHint}>{tier.hint}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.switchTitle}>Allow Price Bargaining</Text>
              <Text style={styles.switchSubtitle}>
                Shows Negotiable badge on catalog cards
              </Text>
            </View>
            <Switch
              value={isNegotiable}
              onValueChange={setIsNegotiable}
              trackColor={{ false: "#334155", true: COLORS.maroon }}
              thumbColor={isNegotiable ? COLORS.amber : COLORS.textMuted}
            />
          </View>
        </View>

        <TouchableOpacity
          onPress={handlePublish}
          disabled={submitting}
          activeOpacity={0.85}
          style={styles.primaryCtaBtn}
        >
          {submitting ? (
            <>
              <ActivityIndicator color={COLORS.amber} />
              <Text style={styles.primaryCtaText}>
                {statusMessage || "PUBLISHING..."}
              </Text>
            </>
          ) : (
            <>
              <UploadCloud size={18} color={COLORS.amber} />
              <Text style={styles.primaryCtaText}>
                PUBLISH PRODUCT TO STALL
              </Text>
            </>
          )}
        </TouchableOpacity>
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
    paddingTop: 48,
    paddingHorizontal: 16,
    paddingBottom: 110,
  },
  topBar: {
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
  counterPill: {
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
  counterPillText: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: "900",
  },
  successBanner: {
    backgroundColor: "rgba(153, 27, 27, 0.4)",
    borderWidth: 1.5,
    borderColor: COLORS.amber,
    borderRadius: 16,
    padding: 14,
    marginBottom: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  successBannerText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "700",
    flex: 1,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 20,
    padding: 16,
    marginBottom: 20,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  cardTitle: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  smallMaroonBtn: {
    backgroundColor: COLORS.maroon,
    borderWidth: 1,
    borderColor: COLORS.amber,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  smallMaroonBtnText: {
    color: COLORS.amber,
    fontSize: 10,
    fontWeight: "900",
  },
  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  photoSlot: {
    width: SLOT_WIDTH,
    height: 112,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  slotImage: {
    width: "100%",
    height: "100%",
  },
  removePhotoBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    backgroundColor: "rgba(7, 10, 17, 0.88)",
    borderWidth: 1,
    borderColor: COLORS.amber,
    padding: 5,
    borderRadius: 999,
  },
  emptySlotBtn: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  slotLabel: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 6,
  },
  fieldLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.7,
    marginBottom: 7,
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
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipActive: {
    backgroundColor: COLORS.amber,
    borderColor: COLORS.amber,
  },
  chipInactive: {
    backgroundColor: COLORS.bg,
    borderColor: COLORS.border,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "800",
  },
  tierBtn: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
  },
  tierBtnActive: {
    backgroundColor: COLORS.maroon,
    borderColor: COLORS.amber,
  },
  tierBtnInactive: {
    backgroundColor: COLORS.bg,
    borderColor: COLORS.border,
  },
  tierLabel: {
    fontSize: 12,
    fontWeight: "900",
  },
  tierHint: {
    color: COLORS.textMuted,
    fontSize: 10,
    marginTop: 2,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  switchTitle: {
    color: COLORS.white,
    fontSize: 13,
    fontWeight: "700",
  },
  switchSubtitle: {
    color: COLORS.textMuted,
    fontSize: 11,
    marginTop: 2,
  },
  primaryCtaBtn: {
    backgroundColor: COLORS.maroon,
    borderWidth: 2,
    borderColor: COLORS.amber,
    paddingVertical: 16,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primaryCtaText: {
    color: COLORS.amber,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1,
  },
});