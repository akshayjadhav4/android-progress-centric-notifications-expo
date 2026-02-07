package expo.modules.progresscentricnotifications

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

/**
 * Notification action button configuration.
 */
class NotificationAction : Record {
    /** Button title */
    @Field
    val title: String = ""

    /** URL to open when action is tapped (e.g., "myapp://orders/123", "tel:+1234567890") */
    @Field
    val url: String = ""

    /** Optional drawable resource name for action icon */
    @Field
    val icon: String? = null
}

/**
 * Full notification configuration.
 */
class NotificationConfig : Record {
    // Content
    /** Notification title */
    @Field
    val title: String = ""

    /** Notification body text */
    @Field
    val message: String? = null

    /** Header subtext */
    @Field
    val subText: String? = null

    /** Short critical text */
    @Field
    val shortCriticalText: String? = null

    // Time
    /** Timestamp in milliseconds (e.g., System.currentTimeMillis() for now, or future time for ETA) */
    @Field
    val `when`: Long? = null

    /** Whether to show the timestamp. Defaults to true if `when` is set. */
    @Field
    val showWhen: Boolean? = null

    // Icons
    /** Drawable resource name for small icon */
    @Field
    val smallIcon: String? = null

    /** Drawable resource name for large icon */
    @Field
    val largeIcon: String? = null

    // Progress Style
    /** Progress bar configuration */
    @Field
    val progressStyle: ProgressStyleConfig? = null

    // Actions
    /** Action buttons */
    @Field
    val actions: List<NotificationAction>? = null

    // Behavior
    /** Whether notification is ongoing (cannot be dismissed). Defaults to false. */
    @Field
    val isOngoing: Boolean = false

    /** Whether to only alert (sound/vibration) once. Subsequent updates won't trigger alerts. Defaults to true. */
    @Field
    val onlyAlertOnce: Boolean = true

    /** Whether to auto-dismiss notification when tapped. Defaults to false. */
    @Field
    val autoCancel: Boolean = false

    // Deep linking
    /** URL to open when notification is tapped (e.g., "myapp://orders/123") */
    @Field
    val url: String? = null
}
