package expo.modules.progresscentricnotifications

import expo.modules.kotlin.exception.CodedException

class PermissionDeniedException : CodedException(
    "PERMISSION_DENIED",
    "Notification permission not granted. Request permission before showing notifications.",
    null
)

class InvalidConfigurationException(field: String) : CodedException(
    "INVALID_CONFIGURATION",
    "$field cannot be empty.",
    null
)