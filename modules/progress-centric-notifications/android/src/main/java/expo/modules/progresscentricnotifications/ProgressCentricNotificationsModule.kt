package expo.modules.progresscentricnotifications

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.Icon
import android.os.Build
import android.os.Bundle
import androidx.annotation.RequiresApi
import androidx.core.graphics.toColorInt
import androidx.core.net.toUri
import expo.modules.interfaces.permissions.Permissions
import expo.modules.interfaces.permissions.PermissionsResponse
import expo.modules.interfaces.permissions.PermissionsStatus
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

private const val FALLBACK_CHANNEL_ID = "progress_notifications_fallback"
private const val FALLBACK_CHANNEL_NAME = "Progress Notifications"

class ProgressCentricNotificationsModule : Module() {

    private val permissionsManager: Permissions
        get() = appContext.permissions ?: throw Exceptions.PermissionsModuleNotFound()

    private val context: Context
        get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

    private val notificationManager: NotificationManager
        get() = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

    override fun definition() = ModuleDefinition {

        Name("ProgressCentricNotifications")

        // --- Permission functions ---

        AsyncFunction("requestPermissionsAsync") { promise: Promise ->
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                Permissions.askForPermissionsWithPermissionsManager(
                    permissionsManager,
                    promise,
                    Manifest.permission.POST_NOTIFICATIONS
                )
            } else {
                promise.resolve(
                    mapOf(
                        PermissionsResponse.STATUS_KEY to PermissionsStatus.GRANTED.status,
                        PermissionsResponse.GRANTED_KEY to true,
                        PermissionsResponse.CAN_ASK_AGAIN_KEY to true,
                        PermissionsResponse.EXPIRES_KEY to PermissionsResponse.PERMISSION_EXPIRES_NEVER
                    )
                )
            }
        }

        AsyncFunction("getPermissionsAsync") { promise: Promise ->
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                Permissions.getPermissionsWithPermissionsManager(
                    permissionsManager,
                    promise,
                    Manifest.permission.POST_NOTIFICATIONS
                )
            } else {
                promise.resolve(
                    mapOf(
                        PermissionsResponse.STATUS_KEY to PermissionsStatus.GRANTED.status,
                        PermissionsResponse.GRANTED_KEY to true,
                        PermissionsResponse.CAN_ASK_AGAIN_KEY to true,
                        PermissionsResponse.EXPIRES_KEY to PermissionsResponse.PERMISSION_EXPIRES_NEVER
                    )
                )
            }
        }

        // --- Set Channel (stateless - just creates in Android, no storage) ---

        AsyncFunction("setChannel") { channelId: String, options: ChannelOptions ->
            if (channelId.isBlank()) {
                throw InvalidConfigurationException("channelId")
            }
            if (options.name.isBlank()) {
                throw InvalidConfigurationException("name")
            }
            createNotificationChannel(channelId, options)
        }

        // --- Present notification (show or update) ---
        // Same ID = update existing, new ID = create new

        AsyncFunction("present") { channelId: String, notificationId: String, config: NotificationConfig ->
            ensureNotificationPermission()
            
            // Ensure channel exists (create fallback if needed)
            val actualChannelId = ensureChannelExists(channelId)

            val notification = buildNotification(actualChannelId, notificationId, config)
            // Use tag + fixed ID to avoid hash collisions
            notificationManager.notify(notificationId, 0, notification)
        }

        // --- Dismiss notification ---

        AsyncFunction("dismiss") { notificationId: String ->
            // Use tag + fixed ID (same as present)
            notificationManager.cancel(notificationId, 0)
        }

        AsyncFunction("dismissAll") {
            notificationManager.cancelAll()
        }
    }

    // --- Helper methods ---

    private fun ensureNotificationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val hasPermission = permissionsManager.hasGrantedPermissions(
                Manifest.permission.POST_NOTIFICATIONS
            )
            if (!hasPermission) {
                throw PermissionDeniedException()
            }
        }
    }

    /**
     * Ensures a channel exists. If the requested channel doesn't exist,
     * creates a fallback channel and returns the fallback ID.
     * Returns the channel ID to use for the notification.
     */
    private fun ensureChannelExists(channelId: String): String {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            // Check if requested channel exists
            if (notificationManager.getNotificationChannel(channelId) != null) {
                return channelId
            }
            
            // Channel doesn't exist - create fallback
            if (notificationManager.getNotificationChannel(FALLBACK_CHANNEL_ID) == null) {
                val channel = NotificationChannel(
                    FALLBACK_CHANNEL_ID,
                    FALLBACK_CHANNEL_NAME,
                    NotificationManager.IMPORTANCE_HIGH
                )
                notificationManager.createNotificationChannel(channel)
            }
            return FALLBACK_CHANNEL_ID
        }
        return channelId
    }

    private fun createNotificationChannel(channelId: String, options: ChannelOptions) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val importance = when (options.importance) {
                ChannelImportance.HIGH -> NotificationManager.IMPORTANCE_HIGH
                ChannelImportance.LOW -> NotificationManager.IMPORTANCE_LOW
                ChannelImportance.MIN -> NotificationManager.IMPORTANCE_MIN
                else -> NotificationManager.IMPORTANCE_DEFAULT
            }

            val channel = NotificationChannel(
                channelId,
                options.name,
                importance
            ).apply {
                options.description?.let { description = it }
            }

            notificationManager.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(channelId: String, notificationId: String, config: NotificationConfig): Notification {
        @Suppress("DEPRECATION")
        val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            Notification.Builder(context, channelId)
        } else {
            Notification.Builder(context)
        }

        // Content
        builder.setContentTitle(config.title)
        config.message?.let { builder.setContentText(it) }
        config.subText?.let { builder.setSubText(it) }

        // Small icon (required)
        val smallIconResId = config.smallIcon?.let { getDrawableResourceId(it) } ?: 0
        if (smallIconResId != 0) {
            builder.setSmallIcon(smallIconResId)
        } else {
            // Fallback to app icon
            builder.setSmallIcon(context.applicationInfo.icon)
        }

        // Large icon
        config.largeIcon?.let { iconName ->
            val resId = getDrawableResourceId(iconName)
            if (resId != 0) {
                builder.setLargeIcon(Icon.createWithResource(context, resId))
            }
        }

        // Time
        config.`when`?.let { builder.setWhen(it) }
        config.showWhen?.let { builder.setShowWhen(it) }

        // Short critical text (Android 16 / API 36+)
        if (Build.VERSION.SDK_INT >= 36) {
            config.shortCriticalText?.let {
                builder.setShortCriticalText(it)
            }
        }

        // Behavior flags
        builder.setOngoing(config.isOngoing)
        builder.setOnlyAlertOnce(config.onlyAlertOnce)
        builder.setAutoCancel(config.autoCancel)

        // Progress Style and Promoted Ongoing (Android 16 / API 36+)
        if (Build.VERSION.SDK_INT >= 36) {
            config.progressStyle?.let { styleConfig ->
                val progressStyle = buildProgressStyle(styleConfig)
                builder.setStyle(progressStyle)
            }

            // Request promoted ongoing for lock screen expanded view + home screen chip
            val promotedExtras = Bundle()
            promotedExtras.putBoolean("android.requestPromotedOngoing", true)
            builder.addExtras(promotedExtras)
        }

        // Content intent (notification tap) - opens URL or app
        val contentIntent = createPendingIntent(config.url, notificationId, 0)
        builder.setContentIntent(contentIntent)

        // Action buttons
        config.actions?.forEachIndexed { index, action ->
            if (action.title.isNotBlank() && action.url.isNotBlank()) {
                val actionIntent = createPendingIntent(action.url, notificationId, index + 1)
                val actionBuilder = Notification.Action.Builder(
                    action.icon?.let { iconName ->
                        val resId = getDrawableResourceId(iconName)
                        if (resId != 0) Icon.createWithResource(context, resId) else null
                    },
                    action.title,
                    actionIntent
                )
                builder.addAction(actionBuilder.build())
            }
        }

        return builder.build()
    }

    /**
     * Creates a PendingIntent that opens the given URL or the app's main activity.
     */
    private fun createPendingIntent(url: String?, notificationId: String, requestCode: Int): PendingIntent {
        val intent = if (!url.isNullOrBlank()) {
            // Open the specified URL (deep link, tel:, mailto:, etc.)
            Intent(Intent.ACTION_VIEW, url.toUri()).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
        } else {
            // Default: open the app's main activity
            context.packageManager.getLaunchIntentForPackage(context.packageName)?.apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            } ?: Intent()
        }

        // Add notification ID as extra for reference
        intent.putExtra("notificationId", notificationId)

        val flags = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        } else {
            PendingIntent.FLAG_UPDATE_CURRENT
        }

        return PendingIntent.getActivity(
            context,
            notificationId.hashCode() + requestCode,
            intent,
            flags
        )
    }

    @RequiresApi(36)
    private fun buildProgressStyle(config: ProgressStyleConfig): Notification.ProgressStyle {
        val style = Notification.ProgressStyle()

        // Progress value (clamped to 0-100)
        config.progress?.let { style.setProgress(it.coerceIn(0, 100)) }

        // Indeterminate
        style.isProgressIndeterminate = config.isIndeterminate

        // Styled by progress
        style.isStyledByProgress = config.styledByProgress

        // Tracker icon
        config.trackerIcon?.let { iconName ->
            val resId = getDrawableResourceId(iconName)
            if (resId != 0) {
                style.progressTrackerIcon = Icon.createWithResource(context, resId)
            }
        }

        // Start icon
        config.startIcon?.let { iconName ->
            val resId = getDrawableResourceId(iconName)
            if (resId != 0) {
                style.progressStartIcon = Icon.createWithResource(context, resId)
            }
        }

        // End icon
        config.endIcon?.let { iconName ->
            val resId = getDrawableResourceId(iconName)
            if (resId != 0) {
                style.progressEndIcon = Icon.createWithResource(context, resId)
            }
        }

        // Segments
        config.segments?.let { segments ->
            val segmentList = segments.map { segment ->
                Notification.ProgressStyle.Segment(segment.length)
                    .setColor(parseColor(segment.color))
            }
            style.setProgressSegments(segmentList)
        }

        // Points
        config.points?.let { points ->
            val pointList = points.map { point ->
                Notification.ProgressStyle.Point(point.position)
                    .setColor(parseColor(point.color))
            }
            style.setProgressPoints(pointList)
        }

        return style
    }

    private fun getDrawableResourceId(name: String): Int {
        return context.resources.getIdentifier(
            name,
            "drawable",
            context.packageName
        )
    }

    private fun parseColor(hexColor: String): Int {
        return try {
            hexColor.toColorInt()
        } catch (e: Exception) {
            Color.WHITE
        }
    }
}
