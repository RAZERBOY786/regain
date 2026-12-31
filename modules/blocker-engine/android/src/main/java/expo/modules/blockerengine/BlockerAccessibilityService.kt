package expo.modules.blockerengine

import android.accessibilityservice.AccessibilityService
import android.content.Context
import android.content.Intent
import android.view.accessibility.AccessibilityEvent
import android.view.accessibility.AccessibilityNodeInfo

/**
 * Watches only the packages listed in res/xml/blocker_service_config.xml, and
 * kicks the user out of Reels/Shorts/blocked content by performing a global
 * BACK, then bringing FocusShield to the foreground so the JS side can route
 * to /interception with the pending reason.
 */
class BlockerAccessibilityService : AccessibilityService() {

  private var lastBlockTime = 0L

  override fun onAccessibilityEvent(event: AccessibilityEvent?) {
    event ?: return
    val pkg = event.packageName?.toString() ?: return

    val prefs = getSharedPreferences("FocusShieldPrefs", Context.MODE_PRIVATE)

    // Earned Screen Time Currency / friction unlock pauses blocking entirely
    val tempAllowUntil = prefs.getLong("temp_allow_until", 0L)
    if (System.currentTimeMillis() < tempAllowUntil) return

    val focusActive = prefs.getBoolean("focus_active", false)
    val blockReels = prefs.getBoolean("block_reels", true)
    val blockShorts = prefs.getBoolean("block_shorts", true)
    val dmOnly = prefs.getBoolean("dm_only", false)
    val blockSnapSpotlight = prefs.getBoolean("snap_spotlight", false)
    val blockFbReels = prefs.getBoolean("fb_reels", false)

    val keywords = (prefs.getString("keywords", "") ?: "")
      .split(",").map { it.trim().lowercase() }.filter { it.isNotEmpty() }
    val domains = (prefs.getString("domains", "") ?: "")
      .split(",").map { it.trim().lowercase() }.filter { it.isNotEmpty() }

    // Debounce prevents rapid-tap bypassing and lowers CPU/battery drain
    val now = System.currentTimeMillis()
    if (now - lastBlockTime < 500L) return

    val root = rootInActiveWindow ?: return
    var reason: String? = null

    when (pkg) {
      "com.instagram.android" -> {
        // DM-only is enforced whenever the rule is on (quick shield or focus mode).
        if (dmOnly && !isInstagramDM(root)) {
          reason = "Instagram (DM-Only Mode)"
        } else if (blockReels && isInstagramReel(root)) {
          reason = "Instagram Reels"
        }
      }
      "com.google.android.youtube" -> {
        if (blockShorts && isYouTubeShort(root)) {
          reason = "YouTube Shorts"
        } else if (keywords.isNotEmpty() && containsAny(root, keywords)) {
          reason = "Blocked Keyword (YouTube)"
        }
      }
      "com.snapchat.android" -> {
        if (blockSnapSpotlight && containsAny(root, listOf("spotlight"))) {
          reason = "Snapchat Spotlight"
        }
      }
      "com.facebook.katana" -> {
        if (blockFbReels && containsAny(root, listOf("reels"))) {
          reason = "Facebook Reels"
        }
      }
      "com.android.chrome" -> {
        if (domains.isNotEmpty() && isBlockedSite(root, domains)) {
          reason = "Blocked Website"
        } else if (keywords.isNotEmpty() && containsAny(root, keywords)) {
          reason = "Blocked Keyword (Browser)"
        }
      }
    }

    if (reason != null) {
      lastBlockTime = now
      prefs.edit()
        .putString("pending_interception_reason", reason)
        .putLong("last_block_time", now)
        .apply()

      // Kick the user back out of the Reel/Short
      performGlobalAction(GLOBAL_ACTION_BACK)

      // Bring FocusShield to the front so BlockerSync opens /interception
      val launchIntent = packageManager.getLaunchIntentForPackage(packageName)?.apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
      }
      if (launchIntent != null) startActivity(launchIntent)
    }
  }

  private fun isInstagramReel(root: AccessibilityNodeInfo): Boolean {
    val ids = listOf(
      "com.instagram.android:id/clips_viewer_view_pager",
      "com.instagram.android:id/reel_viewer_root"
    )
    return ids.any { root.findAccessibilityNodeInfosByViewId(it).isNotEmpty() }
  }

  private fun isInstagramDM(root: AccessibilityNodeInfo): Boolean {
    val dmIds = listOf(
      "com.instagram.android:id/row_thread_composer_edittext",
      "com.instagram.android:id/direct_inbox_recycler_view",
      "com.instagram.android:id/direct_thread_header"
    )
    return dmIds.any { root.findAccessibilityNodeInfosByViewId(it).isNotEmpty() }
  }

  private fun isYouTubeShort(root: AccessibilityNodeInfo): Boolean {
    val ids = listOf(
      "com.google.android.youtube:id/reel_recycler",
      "com.google.android.youtube:id/reel_player_page_container"
    )
    return ids.any { root.findAccessibilityNodeInfosByViewId(it).isNotEmpty() }
  }

  /** Matches the address bar only, so "x.com" does not block "netflix.com". */
  private fun isBlockedSite(root: AccessibilityNodeInfo, domains: List<String>): Boolean {
    val bar = root.findAccessibilityNodeInfosByViewId("com.android.chrome:id/url_bar")
      .firstOrNull() ?: return false
    if (bar.isFocused) return false // the user is still typing
    val host = bar.text?.toString()?.lowercase()?.trim()
      ?.substringAfter("://")
      ?.substringBefore('/')?.substringBefore('?')?.substringBefore(':')
      ?: return false
    return domains.any { host == it || host.endsWith(".$it") }
  }

  private fun containsAny(node: AccessibilityNodeInfo?, terms: List<String>): Boolean {
    if (node == null) return false
    val text = node.text?.toString()?.lowercase()
    if (text != null && terms.any { text.contains(it) }) return true
    for (i in 0 until node.childCount) {
      if (containsAny(node.getChild(i), terms)) return true
    }
    return false
  }

  override fun onInterrupt() {}
}
