package expo.modules.progresscentricnotifications

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

/**
 * Represents a milestone point on the progress bar.
 */
class ProgressPoint : Record {
    /** Position on bar (0 to max, default max is sum of segment lengths or 100) */
    @Field
    val position: Int = 0

    /** Hex color string (e.g., "#ECB7FF") */
    @Field
    val color: String = "#FFFFFF"
}
