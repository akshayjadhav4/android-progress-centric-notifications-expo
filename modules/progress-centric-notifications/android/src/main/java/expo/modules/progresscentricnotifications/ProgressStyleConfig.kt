package expo.modules.progresscentricnotifications

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

/**
 * Configuration for the ProgressStyle of a notification.
 */
class ProgressStyleConfig : Record {
    /** Current progress value (0 to max) */
    @Field
    val progress: Int? = null

    /** Whether progress is indeterminate (unknown duration) */
    @Field
    val isIndeterminate: Boolean = false

    /** Whether to style the notification based on progress */
    @Field
    val styledByProgress: Boolean = true

    /** Drawable resource name for the tracker icon */
    @Field
    val trackerIcon: String? = null

    /** Drawable resource name for the start icon */
    @Field
    val startIcon: String? = null

    /** Drawable resource name for the end icon */
    @Field
    val endIcon: String? = null

    /** Milestone points on the progress bar */
    @Field
    val points: List<ProgressPoint>? = null

    /** Colored segments of the progress bar */
    @Field
    val segments: List<ProgressSegment>? = null
}
