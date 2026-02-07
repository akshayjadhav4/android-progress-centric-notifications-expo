package expo.modules.progresscentricnotifications

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

/**
 * Represents a colored segment of the progress bar.
 */
class ProgressSegment : Record {
    /** Relative length of this segment */
    @Field
    val length: Int = 0

    /** Hex color string (e.g., "#86F7FA") */
    @Field
    val color: String = "#FFFFFF"
}
