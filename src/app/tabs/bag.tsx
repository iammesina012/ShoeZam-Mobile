import BagItemRow from "@/components/BagItemRow";
import Header from "@/components/Header";
import { formatCurrency } from "@/utils/money";
import ConfirmationModal from "@/components/ConfirmationModal";
import { styles } from "@/styles/bag.styles";
import { COLORS } from "@/theme/colors";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import {
  TouchableOpacity,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useBag } from "@/context/BagContext";
import { getBagLines, getBagTotal } from "@/utils/bag";
import { useState } from "react";
import type { BagItem } from "@/types";

export default function Bag() {
  const [isRemoveModalVisible, setIsRemoveModalVisible] = useState(false);
  const [selectedItemToRemove, setSelectedItemToRemove] =
    useState<BagItem | null>(null);

  const { bagItems, increaseQuantity, decreaseQuantity, removeFromBag } =
    useBag();
  // items whose product no longer exists are left out of the lines and total.
  const bagLines = getBagLines(bagItems);
  const isBagEmpty = bagLines.length === 0;
  const totalPrice = getBagTotal(bagLines);

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={styles.screen}>
      <StatusBar style="dark" />
      {/* App Bar */}
      <Header title="My Shopping Bag" />

      <ConfirmationModal
        visible={isRemoveModalVisible}
        title="Remove Item?"
        message="Are you sure you want to remove this product from your shopping bag?"
        cancelText="No"
        confirmText="Yes, remove"
        onCancel={() => {
          setIsRemoveModalVisible(false);
          setSelectedItemToRemove(null);
        }}
        onConfirm={() => {
          if (selectedItemToRemove) {
            removeFromBag(
              selectedItemToRemove.productId,
              selectedItemToRemove.color,
              selectedItemToRemove.size,
            );
          }
          setIsRemoveModalVisible(false);
          setSelectedItemToRemove(null);
        }}
      />

      {/* Empty state */}
      {isBagEmpty ? (
        <View style={styles.emptyState}>
          <Ionicons name="bag-outline" size={80} color={COLORS.secondary} />
          <Text style={styles.emptyTitle}>Your bag is empty</Text>
          <Text style={styles.emptyMessage}>
            Add a pair of shoes and they’ll show up here.
          </Text>
          <Pressable
            style={styles.emptyButton}
            onPress={() => router.replace("/tabs")}
          >
            <Text style={styles.emptyButtonText}>Browse Products</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView showsVerticalScrollIndicator={false}>
            {bagLines.map((line) => (
              <BagItemRow
                key={`${line.item.productId}-${line.item.color}-${line.item.size}`}
                line={line}
                onIncrease={(item) =>
                  increaseQuantity(item.productId, item.color, item.size)
                }
                onDecrease={(item) =>
                  decreaseQuantity(item.productId, item.color, item.size)
                }
                onRequestRemove={(item) => {
                  setSelectedItemToRemove(item);
                  setIsRemoveModalVisible(true);
                }}
              />
            ))}
          </ScrollView>

          {/* Bottom Summary */}
          <View style={styles.summary}>
            <View style={styles.totalRow}>
              <View>
                <Text style={styles.totalLabel}>Total price</Text>
              </View>

              <Text style={styles.totalPrice}>
                {formatCurrency(totalPrice)}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.checkoutButton}
              onPress={() => router.push("/checkout")}
            >
              <Text style={styles.checkoutButtonText}>Checkout</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
