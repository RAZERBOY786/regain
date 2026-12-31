package expo.modules.blockerengine

import android.accessibilityservice.AccessibilityService
import android.content.Context
import android.content.Intent
import android.os.Build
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
  private var lastScanTime = 0L
  private var nonDmSince = 0L

  companion object {
    private const val IG_PACKAGE = "com.instagram.android"
    private const val YT_PACKAGE = "com.google.android.youtube"

    private val IG_REEL_IDS = listOf(
      "com.instagram.android:id/clips_viewer_view_pager",
      "com.instagram.android:id/reel_viewer_root",
      "com.instagram.android:id/clips_pager",
      "com.instagram.android:id/clips_video_pager",
      "com.instagram.android:id/clips_viewer_root"
    )

    private val IG_DM_IDS = listOf(
      "com.instagram.android:id/row_thread_composer_edittext",
      "com.instagram.android:id/thread_composer_edittext",
      "com.instagram.android:id/direct_inbox_recycler_view",
      "com.instagram.android:id/direct_recycler_view",
      "com.instagram.android:id/direct_thread_header"
    )

    private val IG_LOGIN_IDS = listOf(
      "com.instagram.android:id/login_username",
      "com.instagram.android:id/login_password"
    )

    private val YT_SHORT_IDS = listOf(
      "com.google.android.youtube:id/reel_recycler",
      "com.google.android.youtube:id/reel_player_page_container",
      "com.google.android.youtube:id/reel_player",
      "com.google.android.youtube:id/shorts_pivot_bar",
      "com.google.android.youtube:id/shorts_pivot_bar_container",
      "com.google.android.youtube:id/reel_actions_bar"
    )
  }

  override fun onAccessibilityEvent(event: AccessibilityEvent?) {
    event ?: return
    val pkg = event.packageName?.toString() ?: return

    val now = System.currentTimeMillis()
    // Debounce rapid scans and rapid re-blocks to keep CPU/battery low
    if (now - lastBlockTime < 1200L || now - lastScanTime < 250L) return
    lastScanTime = now

    val prefs = getSharedPreferences("FocusShieldPrefs", Context.MODE_PRIVATE)

    // Earned Screen Time Currency / friction unlock pauses blocking entirely
    val tempAllowUntil = prefs.getLong("temp_allow_until", 0L)
    if (now < tempAllowUntil) {
      nonDmSince = 0L
      return
    }

    val focusActive = prefs.getBoolean("focus_active", false)
    val focusAppShield = prefs.getBoolean("focus_app_shield", true)
    val focusBlockedPackages = (prefs.getString("focus_blocked_packages", "") ?: "")
      .split(",").map { it.trim() }.filter { it.isNotEmpty() }
    val blockReels = prefs.getBoolean("block_reels", true)
    val blockShorts = prefs.getBoolean("block_shorts", true)
    val dmOnly = prefs.getBoolean("dm_only", false)
    val blockSnapSpotlight = prefs.getBoolean("snap_spotlight", false)
    val blockFbReels = prefs.getBoolean("fb_reels", false)

    val keywords = (prefs.getString("keywords", "") ?: "")
      .split(",").map { it.trim().lowercase() }.filter { it.isNotEmpty() }
    val domains = (prefs.getString("domains", "") ?: "")
      .split(",").map { it.trim().lowercase() }.filter { it.isNotEmpty() }

    // Focus App Shield needs only the package name — no readable view tree required,
    // so apps get blocked even on splash screens and first-launch frames.
    if (focusActive && focusAppShield && focusBlockedPackages.contains(pkg)) {
      blockAndReturn("FOCUS_APP:${labelForPackage(pkg)} (Focus Session)", now, prefs)
      return
    }

    val root = rootInActiveWindow ?: return
    var reason: String? = null

    try {
      when (pkg) {
        IG_PACKAGE -> {
          val inDm = dmOnly && isInstagramDM(root)
          if (inDm) nonDmSince = 0L

          when {
            // DM-only: allow DMs and login screens, block everything else
            dmOnly && !inDm && !isInstagramLogin(root) -> {
              if (nonDmSince == 0L) nonDmSince = now
              // Grace window so switching between DM threads or brief dialogs never kicks
              if (now - nonDmSince >= 500L) {
                reason = "Instagram (DM-Only Mode)"
              }
            }
            dmOnly -> {
              nonDmSince = 0L
            }
            blockReels && isInstagramReel(root) -> {
              reason = "Instagram Reels"
            }
          }
        }
        YT_PACKAGE -> {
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
    } finally {
      recycleQuietly(root)
    }

    if (reason != null) {
      blockAndReturn(reason, now, prefs)
    }
  }

  private fun blockAndReturn(storedReason: String, now: Long, prefs: android.content.SharedPreferences) {
    lastBlockTime = now
    nonDmSince = 0L
    prefs.edit()
      .putString("pending_interception_reason", storedReason)
      .putLong("last_block_time", now)
      .apply()

    // Kick the user back out of the blocked screen
    performGlobalAction(GLOBAL_ACTION_BACK)

    // Bring FocusShield to the front so BlockerSync routes to timer / interception
    val launchIntent = packageManager.getLaunchIntentForPackage(packageName)?.apply {
      addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
    }
    if (launchIntent != null) startActivity(launchIntent)
  }

  private fun labelForPackage(pkg: String): String = when (pkg) {
    "com.instagram.android" -> "Instagram"
    "com.google.android.youtube" -> "YouTube"
    "com.snapchat.android" -> "Snapchat"
    "com.facebook.katana" -> "Facebook"
    "com.facebook.orca" -> "Messenger"
    "com.android.chrome" -> "Chrome"
    "com.zhiliaoapp.musically" -> "TikTok"
    else -> pkg
  }

  private fun isInstagramReel(root: AccessibilityNodeInfo): Boolean {
    if (hasAnyViewId(root, IG_REEL_IDS)) return true
    // Modern Compose builds: bottom-nav Reels tab selected, or "Reel by ..." player description
    return hasSelectedTab(root, listOf("Reels")) ||
      walkTree(root) { node ->
        node.contentDescription?.toString()?.trim()?.lowercase()?.startsWith("reel by ") == true
      }
  }

  private fun isYouTubeShort(root: AccessibilityNodeInfo): Boolean {
    if (hasAnyViewId(root, YT_SHORT_IDS)) return true
    // Only when the Shorts tab is SELECTED — never the unselected bottom-nav button
    return hasSelectedTab(root, listOf("Shorts"))
  }

  private fun isInstagramDM(root: AccessibilityNodeInfo): Boolean {
    if (hasAnyViewId(root, IG_DM_IDS)) return true
    // Fallback: message composer EditText (hint is "Message..." in English builds)
    return walkTree(root) { node ->
      val cls = node.className?.toString() ?: ""
      if (!cls.contains("EditText")) return@walkTree false
      val hint = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        node.hintText?.toString()
      } else {
        null
      }
      listOf(hint, node.text?.toString(), node.contentDescription?.toString())
        .any { it?.trim()?.lowercase()?.startsWith("message") == true }
    }
  }

  private fun isInstagramLogin(root: AccessibilityNodeInfo): Boolean {
    if (hasAnyViewId(root, IG_LOGIN_IDS)) return true
    return walkTree(root) { node ->
      node.text?.toString()?.trim()?.equals("Forgot password?", ignoreCase = true) == true
    }
  }

  private fun hasAnyViewId(root: AccessibilityNodeInfo, ids: List<String>): Boolean {
    for (id in ids) {
      val nodes = try {
        root.findAccessibilityNodeInfosByViewId(id)
      } catch (_: Exception) {
        null
      } ?: continue
      try {
        if (nodes.isNotEmpty()) return true
      } finally {
        for (n in nodes) recycleQuietly(n)
      }
    }
    return false
  }

  private fun hasSelectedTab(root: AccessibilityNodeInfo, labels: List<String>): Boolean =
    walkTree(root) { node ->
      if (!node.isSelected && !isSelectedState(node)) return@walkTree false
      val cd = node.contentDescription?.toString()?.trim()
      val txt = node.text?.toString()?.trim()
      labels.any { label ->
        txt.equals(label, ignoreCase = true) ||
          cd.equals(label, ignoreCase = true) ||
          (cd != null && cd.startsWith("$label,", ignoreCase = true))
      }
    }

  private fun isSelectedState(node: AccessibilityNodeInfo): Boolean {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) return false
    val state = node.stateDescription?.toString()?.lowercase() ?: return false
    return state.contains("selected") && !state.contains("not selected")
  }

  /**
   * Breadth-first walk bounded by depth and node budget. Child nodes obtained
   * from `getChild` are recycled after visiting so repeated accessibility events
   * do not leak native memory or jank the device. Never recycles [root].
   */
  private inline fun walkTree(
    root: AccessibilityNodeInfo,
    maxDepth: Int = 26,
    maxNodes: Int = 350,
    predicate: (AccessibilityNodeInfo) -> Boolean
  ): Boolean {
    val queue = ArrayDeque<Pair<AccessibilityNodeInfo, Int>>()
    queue.add(root to 0)
    var visited = 0

    while (queue.isNotEmpty() && visited < maxNodes) {
      val (node, depth) = queue.removeFirst()
      visited++
      try {
        if (predicate(node)) return true
        if (depth < maxDepth) {
          val count = node.childCount
          for (i in 0 until count) {
            val child = try {
              node.getChild(i)
            } catch (_: Exception) {
              null
            }
            if (child != null) queue.add(child to (depth + 1))
          }
        }
      } finally {
        if (node !== root) recycleQuietly(node)
      }
    }

    // Recycle any unvisited remaining nodes (never recycle root here)
    while (queue.isNotEmpty()) {
      val (leftover) = queue.removeFirst()
      if (leftover !== root) recycleQuietly(leftover)
    }
    return false
  }

  /** Matches the address bar only, so "x.com" does not block "netflix.com". */
  private fun isBlockedSite(root: AccessibilityNodeInfo, domains: List<String>): Boolean {
    val nodes = root.findAccessibilityNodeInfosByViewId("com.android.chrome:id/url_bar") ?: return false
    try {
      val bar = nodes.firstOrNull() ?: return false
      if (bar.isFocused) return false // the user is still typing
      val host = bar.text?.toString()?.lowercase()?.trim()
        ?.substringAfter("://")
        ?.substringBefore('/')?.substringBefore('?')?.substringBefore(':')
        ?: return false
      return domains.any { host == it || host.endsWith(".$it") }
    } finally {
      for (n in nodes) recycleQuietly(n)
    }
  }

  private fun containsAny(root: AccessibilityNodeInfo, terms: List<String>): Boolean =
    walkTree(root) { node ->
      val text = node.text?.toString()?.lowercase()
      val cd = node.contentDescription?.toString()?.lowercase()
      terms.any { (text != null && text.contains(it)) || (cd != null && cd.contains(it)) }
    }

  @Suppress("DEPRECATION")
  private fun recycleQuietly(node: AccessibilityNodeInfo?) {
    try {
      node?.recycle()
    } catch (_: Exception) {
    }
  }

  override fun onInterrupt() {}
}
