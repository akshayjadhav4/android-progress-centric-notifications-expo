package expo.modules.progresscentricnotifications

import expo.modules.interfaces.permissions.Permissions
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import android.Manifest
import android.os.Build
import expo.modules.interfaces.permissions.PermissionsResponse
import expo.modules.interfaces.permissions.PermissionsStatus
import expo.modules.kotlin.Promise


class ProgressCentricNotificationsModule : Module() {

    private val permissionsManager: Permissions
        get() = appContext.permissions ?: throw Exceptions.PermissionsModuleNotFound()

    override fun definition() = ModuleDefinition {

        Name("ProgressCentricNotifications")

        AsyncFunction("requestPermissionsAsync") { promise: Promise ->
            // POST_NOTIFICATIONS is only required on Android 13 (API 33) and above
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                Permissions.askForPermissionsWithPermissionsManager(
                    permissionsManager,
                    promise,
                    Manifest.permission.POST_NOTIFICATIONS
                )
            } else {
                // On older Android versions, notification permission is granted by default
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

    }

    private fun ensureNotificationPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val hasPermission = permissionsManager.hasGrantedPermissions(
                Manifest.permission.POST_NOTIFICATIONS
            )
            if (!hasPermission) {
                throw ProgressCentricNotificationsExceptions()
            }
        }
    }
}
