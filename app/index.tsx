import {
  dismiss,
  present,
  requestPermissionsAsync,
  setChannel,
  useNotificationPermissions,
} from "@/modules/progress-centric-notifications";
import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const CHANNEL_ID = "delivery";
const NOTIFICATION_ID = "order-123";
const APP_SCHEME = "androidprogresscentricnotificationsexpo";

// Delivery stages with progress values
const DELIVERY_STAGES = [
  {
    id: "INITIALIZING",
    title: "Order Received!",
    subText: "FoodHub",
    message: "Firing up the kitchen just for you.",
    shortCriticalText: "New",
    largeIcon: "order_init",
    progress: 10,
    showTracker: false,
    etaMinutes: 30,
  },
  {
    id: "FOOD_PREPARATION",
    title: "Cooking in Progress",
    subText: "FoodHub",
    message: "Sizzling pans, tasty vibes incoming.",
    shortCriticalText: "Cooking",
    largeIcon: "order_prep",
    progress: 30,
    showTracker: false,
    etaMinutes: 20,
  },
  {
    id: "FOOD_ENROUTE",
    title: "Out for Delivery",
    subText: "FoodHub",
    message: "Your feast is cruising through the streets.",
    shortCriticalText: "On the way",
    largeIcon: "order_enroute",
    progress: 60,
    showTracker: true,
    etaMinutes: 12,
  },
  {
    id: "FOOD_ARRIVING",
    title: "Almost There",
    subText: "FoodHub",
    message: "Your food is just steps away from you.",
    shortCriticalText: "2 min",
    largeIcon: "order_arriving",
    progress: 85,
    showTracker: true,
    etaMinutes: 2,
  },
  {
    id: "ORDER_COMPLETE",
    title: "Order Delivered",
    subText: "FoodHub",
    message: "Hot, fresh, and ready to devour.",
    shortCriticalText: "Done",
    largeIcon: "order_complete",
    progress: 100,
    showTracker: false,
    etaMinutes: 0,
  },
];

export default function Index() {
  const [permission, requestPermission] = useNotificationPermissions();
  const [currentStage, setCurrentStage] = useState(-1);
  const [isChannelReady, setIsChannelReady] = useState(false);

  // Setup channel on mount
  useEffect(() => {
    setupChannel();
  }, []);

  const setupChannel = async () => {
    try {
      await setChannel(CHANNEL_ID, {
        name: "Delivery Updates",
        description: "Live delivery tracking notifications",
        importance: "high",
      });
      setIsChannelReady(true);
    } catch (error) {
      console.error("Failed to create channel:", error);
    }
  };

  const handleRequestPermission = async () => {
    const result = await requestPermissionsAsync();
    if (!result.granted) {
      Alert.alert(
        "Permission Required",
        "Please enable notifications to see the demo",
      );
    }
  };

  const showNotification = async (stageIndex: number) => {
    if (!permission?.granted) {
      Alert.alert(
        "Permission Required",
        "Please grant notification permission first",
      );
      return;
    }

    const stage = DELIVERY_STAGES[stageIndex];
    setCurrentStage(stageIndex);

    // Calculate ETA timestamp (current time + eta minutes)
    const etaTimestamp = Date.now() + stage.etaMinutes * 60 * 1000;

    try {
      await present(CHANNEL_ID, NOTIFICATION_ID, {
        // Content
        title: stage.title,
        subText: stage.subText,
        message: stage.message,
        shortCriticalText: stage.shortCriticalText, // Android 16+ only

        // Icons
        smallIcon: "noti_icon",
        largeIcon: stage.largeIcon,

        // Time - show ETA
        when: etaTimestamp,
        showWhen: stage.progress < 100, // Hide time when delivered

        // Behavior
        isOngoing: stage.progress < 100,

        // Deep linking
        url: `${APP_SCHEME}://orders/${NOTIFICATION_ID}`,

        // Progress style (Android 16+ only)
        progressStyle: {
          progress: stage.progress,
          // Colored segments
          segments: [
            { length: stage.progress, color: "#00BCD4" }, // Completed (cyan/teal)
            { length: 100 - stage.progress, color: "#E0E0E0" }, // Remaining (gray)
          ],
          // Progress bar icons
          startIcon: "cafe",
          endIcon: "home",
          // Only show tracker when driver is moving
          ...(stage.showTracker && { trackerIcon: "tracker" }),
        },

        // Action buttons
        actions:
          stage.progress < 100
            ? [
                {
                  title: "Track",
                  url: `${APP_SCHEME}://orders/${NOTIFICATION_ID}/track`,
                },
                { title: "Call", url: "tel:+1234567890" },
              ]
            : [],
      });
    } catch (error) {
      console.error("Failed to show notification:", error);
      Alert.alert("Error", String(error));
    }
  };

  const dismissNotification = async () => {
    try {
      await dismiss(NOTIFICATION_ID);
      setCurrentStage(-1);
    } catch (error) {
      console.error("Failed to dismiss:", error);
    }
  };

  const runFullDemo = async () => {
    if (!permission?.granted) {
      Alert.alert(
        "Permission Required",
        "Please grant notification permission first",
      );
      return;
    }

    // Run through all stages with delays
    for (let i = 0; i < DELIVERY_STAGES.length; i++) {
      await showNotification(i);
      if (i < DELIVERY_STAGES.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Progress Notifications Demo</Text>
      <Text style={styles.subtitle}>Delivery Tracking Example</Text>

      {/* Permission Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Permission</Text>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Status:</Text>
          <Text
            style={[
              styles.statusValue,
              { color: permission?.granted ? "#22c55e" : "#ef4444" },
            ]}
          >
            {permission?.status ?? "unknown"}
          </Text>
        </View>
        {!permission?.granted && (
          <Pressable style={styles.button} onPress={handleRequestPermission}>
            <Text style={styles.buttonText}>Request Permission</Text>
          </Pressable>
        )}
      </View>

      {/* Channel Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Channel</Text>
        <View style={styles.statusRow}>
          <Text style={styles.statusLabel}>Ready:</Text>
          <Text
            style={[
              styles.statusValue,
              { color: isChannelReady ? "#22c55e" : "#ef4444" },
            ]}
          >
            {isChannelReady ? "Yes" : "No"}
          </Text>
        </View>
      </View>

      {/* Demo Controls */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <Pressable
          style={[styles.button, styles.primaryButton]}
          onPress={runFullDemo}
        >
          <Text style={styles.buttonText}>Run Full Demo (Auto)</Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.dangerButton]}
          onPress={dismissNotification}
        >
          <Text style={styles.buttonText}>Dismiss Notification</Text>
        </Pressable>
      </View>

      {/* Stage Buttons */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Manual Stages</Text>
        <Text style={styles.hint}>
          Tap to update notification to each stage
        </Text>
        {DELIVERY_STAGES.map((stage, index) => (
          <Pressable
            key={stage.id}
            style={[
              styles.stageButton,
              currentStage === index && styles.stageButtonActive,
            ]}
            onPress={() => showNotification(index)}
          >
            <View style={styles.stageHeader}>
              <Text style={styles.stageProgress}>{stage.progress}%</Text>
              <Text style={styles.stageTitle}>{stage.title}</Text>
              {stage.etaMinutes > 0 && (
                <Text style={styles.stageEta}>{stage.etaMinutes}m</Text>
              )}
            </View>
            <Text style={styles.stageMessage}>{stage.message}</Text>
            <View style={styles.stageMeta}>
              <Text style={styles.stageMetaText}>
                largeIcon: {stage.largeIcon}
              </Text>
              <Text style={styles.stageMetaText}>
                tracker: {stage.showTracker ? "yes" : "no"}
              </Text>
            </View>
          </Pressable>
        ))}
      </View>

      {/* Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Info</Text>
        <Text style={styles.infoText}>Channel ID: {CHANNEL_ID}</Text>
        <Text style={styles.infoText}>Notification ID: {NOTIFICATION_ID}</Text>
        <Text style={styles.infoText}>
          Deep Link: {APP_SCHEME}://orders/{NOTIFICATION_ID}
        </Text>
        <Text style={styles.hint}>
          Tap the notification to test deep linking back to this app.
        </Text>
      </View>

      {/* Features Being Tested */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Features Tested</Text>
        <View style={styles.featureList}>
          <Text style={styles.featureItem}>- title, subText, message</Text>
          <Text style={styles.featureItem}>- shortCriticalText (API 36+)</Text>
          <Text style={styles.featureItem}>- when (ETA timestamp)</Text>
          <Text style={styles.featureItem}>- smallIcon, largeIcon</Text>
          <Text style={styles.featureItem}>- isOngoing, actions</Text>
          <Text style={styles.featureItem}>- progressStyle.progress</Text>
          <Text style={styles.featureItem}>
            - progressStyle.segments (colors)
          </Text>
          <Text style={styles.featureItem}>
            - progressStyle.startIcon (cafe)
          </Text>
          <Text style={styles.featureItem}>- progressStyle.endIcon (home)</Text>
          <Text style={styles.featureItem}>
            - progressStyle.trackerIcon (tracker)
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginTop: 16,
    color: "#1f2937",
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    color: "#6b7280",
    marginBottom: 24,
  },
  section: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    color: "#1f2937",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  statusLabel: {
    fontSize: 14,
    color: "#6b7280",
    marginRight: 8,
  },
  statusValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  button: {
    backgroundColor: "#3b82f6",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: "#22c55e",
  },
  dangerButton: {
    backgroundColor: "#ef4444",
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  stageButton: {
    backgroundColor: "#f9fafb",
    borderRadius: 8,
    padding: 12,
    marginTop: 8,
    borderWidth: 2,
    borderColor: "transparent",
  },
  stageButtonActive: {
    borderColor: "#3b82f6",
    backgroundColor: "#eff6ff",
  },
  stageHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  stageProgress: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#3b82f6",
    width: 45,
  },
  stageTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1f2937",
  },
  stageMessage: {
    fontSize: 14,
    color: "#6b7280",
    marginLeft: 45,
  },
  stageEta: {
    fontSize: 12,
    color: "#f59e0b",
    fontWeight: "600",
    marginLeft: "auto",
    backgroundColor: "#fef3c7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  stageMeta: {
    marginLeft: 45,
    marginTop: 4,
    flexDirection: "row",
    gap: 8,
  },
  stageMetaText: {
    fontSize: 11,
    color: "#9ca3af",
  },
  hint: {
    fontSize: 12,
    color: "#9ca3af",
    marginTop: 4,
    fontStyle: "italic",
  },
  infoText: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 4,
    fontFamily: "monospace",
  },
  featureList: {
    marginTop: 4,
  },
  featureItem: {
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 2,
  },
});
