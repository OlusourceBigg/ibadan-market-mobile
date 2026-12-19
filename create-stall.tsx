import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  Store,
  Camera,
  MapPin,
  Phone,
  CheckCircle2,
  ArrowLeft,
  ShieldCheck,
  X,
} from "lucide-react-native";

const API_BASE_URL = "https://oja-ibadan-backend.onrender.com";

const IBADAN_MARKETS = [
  "Bodija Market",
  "Gbagi Market",
  "Dugbe Market",
  "Agbeni Market",
  "Aleshinloye Market",
  "Sango Market",
  "Oje Market",
  "Oja Oba Market",
];

interface CreateStallProps {
  onBack?: () => void;
  onSuccess?: (stall: any) => void;
}

export default function CreateStallScreen({
  onBack,
  onSuccess,
}: CreateStallProps) {
  const [shopName, setShopName] = useState("");
  const [market, setMarket] = useState(IBADAN_MARKETS[0]);
  const [stallIdentifier, setStallIdentifier] = useState("");
  const [landmark, setLandmark] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [nin, setNin] = useState("");
  const [stallPhotoUri, setStallPhotoUri] = useState<string | null>(null);
  const [allocationDocUri, setAllocationDocUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const notify = (title: string, message: string) => {
    if (Platform.OS === "web") {
      window.alert(`${title}: ${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const pickImage = async (target: "stall" | "doc") => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.7,
      });

      if (!result.canceled && result.assets.length > 0) {
        if (target === "stall") {
          setStallPhotoUri(result.assets[0].uri);
        } else {
          setAllocationDocUri(result.assets[0].uri);
        }
      }
    } catch (err: any) {
      notify("Image Error", err?.message || "Could not pick image.");
    }
  };

  const uploadToCloudinary = async (uri: string): Promise<string> => {
    const formData = new FormData();
    const filename = uri.split("/").pop() || `upload-${Date.now()}.jpg`;
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : "image/jpeg";

    if (Platform.OS === "web") {
      const res = await fetch(uri);
      const blob = await res.blob();
      formData.append("image", blob, filename);
    } else {
      formData.append("image", {
        uri,
        name: filename,
        type,
      } as any);
    }

    const response = await fetch(`${API_BASE_URL}/api/upload`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();
    if (!response.ok || !data.imageUrl) {
      throw new Error(data.error || "Image upload failed.");
    }
    return data.imageUrl;
  };

  const handleSubmit = async () => {
    if (!shopName.trim() || !stallIdentifier.trim() || !whatsappPhone.trim()) {
      notify(
        "Missing Details",
        "Please enter your shop name, stall address, and WhatsApp phone number."
      );
      return;
    }

    const cleanNin = nin.replace(/\D/g, "");
    if (cleanNin.length !== 11) {
      notify(
        "Invalid NIN",
        "Please enter a valid 11-digit National Identification Number (NIN)."
      );
      return;
    }

    setSubmitting(true);
    try {
      let stallPhotoUrl = "";
      let allocationDocUrl = "";

      if (stallPhotoUri) {
        stallPhotoUrl = await uploadToCloudinary(stallPhotoUri);
      }
      if (allocationDocUri) {
        allocationDocUrl = await uploadToCloudinary(allocationDocUri);
      }

      const payload = {
        shopName: shopName.trim(),
        market,
        stallIdentifier: stallIdentifier.trim(),
        landmark: landmark.trim(),
        whatsappPhone: whatsappPhone.trim(),
        nin: cleanNin,
        // Default Ibadan center coordinates; replace with GPS picker if needed
        coordinates: {
          latitude: 7.4333,
          longitude: 3.9167,
        },
        stallPhotoUrl,
        allocationDocUrl,
      };

      const response = await fetch(`${API_BASE_URL}/api/stalls/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to register stall.");
      }

      notify(
        "Stall Verified!",
        `${shopName.trim()} has been registered on Ọjà Ibadan.`
      );

      setShopName("");
      setStallIdentifier("");
      setLandmark("");
      setWhatsappPhone("");
      setNin("");
      setStallPhotoUri(null);
      setAllocationDocUri(null);

      if (onSuccess) {
        onSuccess(data.stall);
      }
    } catch (err: any) {
      notify(
        "Registration Failed",
        err?.message || "Could not connect to Ọjà Ibadan server."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          {onBack && (
            <TouchableOpacity style={styles.backBtn} onPress={onBack}>
              <ArrowLeft color="#F8FAFC" size={20} />
            </TouchableOpacity>
          )}
          <View style={styles.headerTextWrap}>
            <Text style={styles.title}>Seller KYC & Stall Setup</Text>
            <Text style={styles.subtitle}>
              Register your physical Ibadan shop to start selling with verified
              status.
            </Text>
          </View>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          {/* Shop Name */}
          <Text style={styles.label}>Shop / Business Name *</Text>
          <View style={styles.inputRow}>
            <Store color="#F59E0B" size={18} />
            <TextInput
              style={styles.input}
              placeholder="e.g., Mama Funke Provisions"
              placeholderTextColor="#64748B"
              value={shopName}
              onChangeText={setShopName}
            />
          </View>

          {/* Market Selector */}
          <Text style={styles.label}>Select Market Hub *</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.marketRow}
          >
            {IBADAN_MARKETS.map((item) => {
              const active = market === item;
              return (
                <TouchableOpacity
                  key={item}
                  style={[styles.marketChip, active && styles.marketChipActive]}
                  onPress={() => setMarket(item)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.marketChipText,
                      active && styles.marketChipTextActive,
                    ]}
                  >
                    {item.replace(" Market", "")}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Stall Address */}
          <Text style={styles.label}>Stall / Line / Shop Number *</Text>
          <View style={styles.inputRow}>
            <MapPin color="#F59E0B" size={18} />
            <TextInput
              style={styles.input}
              placeholder="e.g., Line 3, Block B, Shop 10"
              placeholderTextColor="#64748B"
              value={stallIdentifier}
              onChangeText={setStallIdentifier}
            />
          </View>

          {/* Landmark */}
          <Text style={styles.label}>Nearest Landmark</Text>
          <View style={styles.inputRow}>
            <MapPin color="#94A3B8" size={18} />
            <TextInput
              style={styles.input}
              placeholder="e.g., Beside Central Mosque"
              placeholderTextColor="#64748B"
              value={landmark}
              onChangeText={setLandmark}
            />
          </View>

          {/* WhatsApp Phone */}
          <Text style={styles.label}>WhatsApp Phone Number *</Text>
          <View style={styles.inputRow}>
            <Phone color="#22C55E" size={18} />
            <TextInput
              style={styles.input}
              placeholder="0803 123 4567"
              placeholderTextColor="#64748B"
              keyboardType="phone-pad"
              value={whatsappPhone}
              onChangeText={setWhatsappPhone}
            />
          </View>

          {/* NIN */}
          <Text style={styles.label}>11-Digit NIN (KYC Verification) *</Text>
          <View style={styles.inputRow}>
            <ShieldCheck color="#F59E0B" size={18} />
            <TextInput
              style={styles.input}
              placeholder="Enter 11-digit NIN"
              placeholderTextColor="#64748B"
              keyboardType="number-pad"
              maxLength={11}
              value={nin}
              onChangeText={(val) => setNin(val.replace(/\D/g, ""))}
            />
          </View>

          {/* Stall Photo */}
          <Text style={styles.label}>Shopfront Photo (Optional)</Text>
          {stallPhotoUri ? (
            <View style={styles.previewWrap}>
              <Image source={{ uri: stallPhotoUri }} style={styles.preview} />
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => setStallPhotoUri(null)}
              >
                <X color="#FFFFFF" size={16} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.uploadBox}
              onPress={() => pickImage("stall")}
            >
              <Camera color="#F59E0B" size={22} />
              <Text style={styles.uploadText}>Upload Shopfront Photo</Text>
            </TouchableOpacity>
          )}

          {/* Allocation Doc */}
          <Text style={styles.label}>
            Stall Allocation Receipt / ID (Optional)
          </Text>
          {allocationDocUri ? (
            <View style={styles.previewWrap}>
              <Image
                source={{ uri: allocationDocUri }}
                style={styles.preview}
              />
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => setAllocationDocUri(null)}
              >
                <X color="#FFFFFF" size={16} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.uploadBox}
              onPress={() => pickImage("doc")}
            >
              <Camera color="#94A3B8" size={22} />
              <Text style={styles.uploadText}>Upload Verification Document</Text>
            </TouchableOpacity>
          )}

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator color="#0B0F19" />
            ) : (
              <>
                <CheckCircle2 color="#0B0F19" size={20} />
                <Text style={styles.submitText}>Submit & Verify Stall</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: "#0B0F19",
  },
  container: {
    flex: 1,
    backgroundColor: "#0B0F19",
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    maxWidth: 680,
    width: "100%",
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#1E293B",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTextWrap: {
    flex: 1,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    color: "#F8FAFC",
  },
  subtitle: {
    fontSize: 13,
    color: "#94A3B8",
    marginTop: 4,
    lineHeight: 18,
  },
  card: {
    backgroundColor: "#111827",
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: "#1E293B",
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#E2E8F0",
    marginTop: 14,
    marginBottom: 8,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0B0F19",
    borderWidth: 1,
    borderColor: "#334155",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    gap: 10,
  },
  input: {
    flex: 1,
    color: "#F8FAFC",
    fontSize: 14,
  },
  marketRow: {
    gap: 8,
    paddingVertical: 2,
  },
  marketChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#0B0F19",
    borderWidth: 1,
    borderColor: "#334155",
  },
  marketChipActive: {
    backgroundColor: "rgba(245, 158, 11, 0.16)",
    borderColor: "#F59E0B",
  },
  marketChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#94A3B8",
  },
  marketChipTextActive: {
    color: "#F59E0B",
  },
  uploadBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#475569",
    backgroundColor: "#0B0F19",
  },
  uploadText: {
    color: "#CBD5E1",
    fontSize: 14,
    fontWeight: "600",
  },
  previewWrap: {
    position: "relative",
    borderRadius: 12,
    overflow: "hidden",
  },
  preview: {
    width: "100%",
    height: 160,
    borderRadius: 12,
  },
  removeBtn: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(15, 23, 42, 0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#F59E0B",
    height: 52,
    borderRadius: 14,
    marginTop: 22,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitText: {
    color: "#0B0F19",
    fontSize: 15,
    fontWeight: "800",
  },
});