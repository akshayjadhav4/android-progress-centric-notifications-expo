package expo.modules.progresscentricnotifications

import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.Enumerable

/**
 * Channel importance level.
 */
enum class ChannelImportance(val value: String) : Enumerable {
    DEFAULT("default"),
    HIGH("high"),
    LOW("low"),
    MIN("min")
}

/**
 * Channel configuration options.
 */
class ChannelOptions : Record {
    /** Notification channel name (shown in settings) */
    @Field
    val name: String = ""

    /** Channel description */
    @Field
    val description: String? = null

    /** Channel importance level */
    @Field
    val importance: ChannelImportance = ChannelImportance.DEFAULT
}
