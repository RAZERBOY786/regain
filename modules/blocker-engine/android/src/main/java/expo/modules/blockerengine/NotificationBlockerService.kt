package expo.modules.blockerengine

import android.app.Notification
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.service.notification.NotificationListenerService
import android.service.notification.StatusBarNotification

/**
 * Cancels notifications from apps the user picked to silence — either during
 * focus sessions ("focus") or all day ("always"). Requires Notification Access.
 *
 * Never touches:
 *  - FocusShield's own notifications
 *  - system UI / core android notifications
 *  - the phone dialer, incoming/active calls or alarms
 *  - ongoing & foreground-service notifications (music players, navigation, calls)
 */
class NotificationBlockerService : NotificationListenerService() {

  private var prefsListener: SharedPreferences.OnSharedPreferenceChangeListener? = null
  private var cachedDialerPackage: String? = null

  override fun onListenerConnected() {
    super.onListenerConnected()
    val prefs = getSharedPreferences("FocusShieldPrefs", Context.MODE_PRIVATE)
    sweepActiveNotifications(prefs)
    if (prefsListener == null) {
      val listener = SharedPreferences.OnSharedPreferenceChangeListener { p, key ->
        if (
          key == "notif_block_enabled" ||
          key == "notif_focus_packages" ||
          key == "notif_always_packages" ||
          key == "focus_active"
        ) {
          sweepActiveNotifications(p)
        }
      }
      prefs.registerOnSharedPreferenceChangeListener(listener)
      prefsListener = listener
    }
  }

  override fun onListenerDisconnected() {
    unregisterPrefsListener()
    super.onListenerDisconnected()
  }

  override fun onDestroy() {
    unregisterPrefsListener()
    super.onDestroy()
  }

  private fun unregisterPrefsListener() {
    prefsListener?.let {
      try {
        getSharedPreferences("FocusShieldPrefs", Context.MODE_PRIVATE)
          .unregisterOnSharedPreferenceChangeListener(it)
      } catch (_: Exception) {
      }
    }
    prefsListener = null
  }

  override fun onNotificationPosted(sbn: StatusBarNotification?) {
    sbn ?: return
    try {
      val prefs = getSharedPreferences("FocusShieldPrefs", Context.MODE_PRIVATE)
      if (shouldBlock(sbn, prefs)) {
        cancelNotification(sbn.key)
      }
    } catch (_: Exception) {
      // Ignore transient listener teardown races
    }
  }

  private fun dialerPackage(): String {
    cachedDialerPackage?.let { return it }
    val resolved = try {
      val intent = Intent(Intent.ACTION_DIAL)
      @Suppress("DEPRECATION")
      val ri = packageManager.resolveActivity(intent, 0)
      ri?.activityInfo?.packageName
    } catch (_: Exception) {
      null
    }
    cachedDialerPackage = resolved ?: ""
    return resolved ?: ""
  }

  private fun csvSet(raw: String?): Set<String> {
    if (raw.isNullOrBlank()) return emptySet()
    return raw.split(",").map { it.trim() }.filter { it.isNotEmpty() }.toSet()
  }

  private fun shouldBlock(sbn: StatusBarNotification, prefs: SharedPreferences): Boolean {
    val pkg = sbn.packageName ?: return false
    if (
      pkg.isBlank() ||
      pkg == packageName ||
      pkg == "android" ||
      pkg == "com.android.systemui"
    ) {
      return false
    }

    val dialer = dialerPackage()
    if (dialer.isNotEmpty() && pkg == dialer) return false

    // Never silence calls, alarms, media controls or ongoing playback/navigation
    val n = sbn.notification ?: return false
    val flags = n.flags
    if ((flags and Notification.FLAG_ONGOING_EVENT) != 0) return false
    if ((flags and Notification.FLAG_FOREGROUND_SERVICE) != 0) return false
    val category = n.category
    if (
      category == Notification.CATEGORY_CALL ||
      category == Notification.CATEGORY_ALARM ||
      category == Notification.CATEGORY_TRANSPORT ||
      category == Notification.CATEGORY_NAVIGATION
    ) {
      return false
    }

    if (!prefs.getBoolean("notif_block_enabled", true)) return false

    val alwaysPkgs = csvSet(prefs.getString("notif_always_packages", ""))
    if (pkg in alwaysPkgs) return true

    val focusPkgs = csvSet(prefs.getString("notif_focus_packages", ""))
    if (focusPkgs.isNotEmpty() && prefs.getBoolean("focus_active", false) && pkg in focusPkgs) {
      return true
    }

    return false
  }

  /** Cancels matching notifications that are already sitting in the shade. */
  private fun sweepActiveNotifications(prefs: SharedPreferences) {
    try {
      val active = activeNotifications ?: return
      for (sbn in active) {
        try {
          if (shouldBlock(sbn, prefs)) {
            cancelNotification(sbn.key)
          }
        } catch (_: Exception) {
        }
      }
    } catch (_: Exception) {
      // Permission not connected yet
    }
  }
}
