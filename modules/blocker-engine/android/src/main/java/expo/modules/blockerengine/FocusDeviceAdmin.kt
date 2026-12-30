package expo.modules.blockerengine

import android.app.admin.DeviceAdminReceiver
import android.content.Context
import android.content.Intent

/**
 * Backs the "Prevent uninstall" Strict Mode shield: while a strict focus
 * session is running, the system dialog for disabling/uninstalling FocusShield
 * is gated behind finishing the session first.
 */
class FocusDeviceAdmin : DeviceAdminReceiver() {
  override fun onDisableRequested(context: Context, intent: Intent): CharSequence {
    val prefs = context.getSharedPreferences("FocusShieldPrefs", Context.MODE_PRIVATE)
    val lockUninstall = prefs.getBoolean("prevent_uninstall", false)
    val strictActive = prefs.getBoolean("focus_active", false) &&
      prefs.getBoolean("strict_lock", false)
    return if (lockUninstall && strictActive) {
      "Strict Mode is active! Finish your focus session before disabling uninstall protection."
    } else {
      "Disable FocusShield uninstall protection?"
    }
  }
}
