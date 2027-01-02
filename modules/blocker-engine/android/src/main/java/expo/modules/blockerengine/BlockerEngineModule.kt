package expo.modules.blockerengine

import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.os.Build
import android.provider.Settings
import android.util.Base64
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream

/**
 * Everything React Native wants to tell the background service, delivered as a
 * single object. Fields are `var` so Expo's Record converter (reflection or
 * introspection) can always write them.
 */
class SyncRulesOptions : Record {
  @Field var focusActive: Boolean = false
  @Field var strictLock: Boolean = false
  @Field var blockReels: Boolean = true
  @Field var blockShorts: Boolean = true
  @Field var dmOnly: Boolean = false
  @Field var snapSpotlight: Boolean = false
  @Field var fbReels: Boolean = false
  @Field var preventUninstall: Boolean = false
  @Field var keywords: List<String> = emptyList()
  @Field var domains: List<String> = emptyList()
  @Field var focusAppShield: Boolean = true
  @Field var focusBlockedPackages: List<String> = emptyList()
  @Field var alwaysBlockedPackages: List<String> = emptyList()
  @Field var customAppLabels: String = ""
  @Field var notifBlockEnabled: Boolean = true
  @Field var notifFocusPackages: List<String> = emptyList()
  @Field var notifAlwaysPackages: List<String> = emptyList()
  @Field var ytStudyMode: Boolean = false
  @Field var studyKeywords: List<String> = emptyList()
}

class BlockerEngineModule : Module() {
  private val iconCache = object : LinkedHashMap<String, String>(32, 0.75f, true) {}
  private val iconCacheLock = Any()

  private fun prefs() = appContext.reactContext
    ?.getSharedPreferences("FocusShieldPrefs", Context.MODE_PRIVATE)

  @Suppress("DEPRECATION")
  private fun homePackages(pm: PackageManager): Set<String> {
    val homeIntent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
    return try {
      pm.queryIntentActivities(homeIntent, 0)
        .mapNotNull { it.activityInfo?.packageName }
        .toSet()
    } catch (_: Exception) {
      emptySet()
    }
  }

  private fun drawableToBase64(drawable: Drawable): String {
    val size = 96
    val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
    val canvas = Canvas(bitmap)
    drawable.setBounds(0, 0, size, size)
    drawable.draw(canvas)
    val stream = ByteArrayOutputStream()
    bitmap.compress(Bitmap.CompressFormat.PNG, 85, stream)
    bitmap.recycle()
    return "data:image/png;base64," + Base64.encodeToString(stream.toByteArray(), Base64.NO_WRAP)
  }

  override fun definition() = ModuleDefinition {
    Name("BlockerEngine")

    Function("isAccessibilityEnabled") {
      val ctx = appContext.reactContext ?: return@Function false
      val enabled = Settings.Secure.getString(
        ctx.contentResolver,
        Settings.Secure.ENABLED_ACCESSIBILITY_SERVICES
      ) ?: return@Function false
      // Compare the package component before '/' so "com.foo" never matches "com.foo.bar"
      enabled.split(':').any { entry ->
        entry.substringBefore('/').trim() == ctx.packageName
      }
    }

    Function("openAccessibilitySettings") {
      val ctx = appContext.reactContext ?: return@Function Unit
      try {
        val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        ctx.startActivity(intent)
      } catch (_: Exception) {
        // Swallow launch failures; JS surface checks isAccessibilityEnabled afterwards
      }
      Unit
    }

    Function("isDeviceAdminActive") {
      val ctx = appContext.reactContext ?: return@Function false
      val dpm = ctx.getSystemService(Context.DEVICE_POLICY_SERVICE) as? DevicePolicyManager
        ?: return@Function false
      val comp = ComponentName(ctx, FocusDeviceAdmin::class.java)
      dpm.isAdminActive(comp)
    }

    Function("requestDeviceAdmin") {
      val ctx = appContext.reactContext ?: return@Function Unit
      try {
        val comp = ComponentName(ctx, FocusDeviceAdmin::class.java)
        val intent = Intent(DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN).apply {
          putExtra(DevicePolicyManager.EXTRA_DEVICE_ADMIN, comp)
          putExtra(
            DevicePolicyManager.EXTRA_ADD_EXPLANATION,
            "Prevents uninstalling FocusShield while uninstall protection is enabled."
          )
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        ctx.startActivity(intent)
      } catch (_: Exception) {
        // Some devices open the generic security settings instead
        try {
          val fallback = Intent(Settings.ACTION_SECURITY_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
          }
          ctx.startActivity(fallback)
        } catch (_: Exception) {
        }
      }
      Unit
    }

    Function("removeDeviceAdmin") {
      val ctx = appContext.reactContext ?: return@Function Unit
      val dpm = ctx.getSystemService(Context.DEVICE_POLICY_SERVICE) as? DevicePolicyManager
        ?: return@Function Unit
      val comp = ComponentName(ctx, FocusDeviceAdmin::class.java)
      if (dpm.isAdminActive(comp)) {
        // Apps may remove their own active admin directly
        dpm.removeActiveAdmin(comp)
      }
      Unit
    }

    Function("syncRules") { options: SyncRulesOptions ->
      val editor = prefs()?.edit() ?: return@Function Unit
      editor
        .putBoolean("focus_active", options.focusActive)
        .putBoolean("strict_lock", options.strictLock)
        .putBoolean("block_reels", options.blockReels)
        .putBoolean("block_shorts", options.blockShorts)
        .putBoolean("dm_only", options.dmOnly)
        .putBoolean("snap_spotlight", options.snapSpotlight)
        .putBoolean("fb_reels", options.fbReels)
        .putBoolean("prevent_uninstall", options.preventUninstall)
        .putString("keywords", options.keywords.joinToString(","))
        .putString("domains", options.domains.joinToString(","))
        .putBoolean("focus_app_shield", options.focusAppShield)
        .putString("focus_blocked_packages", options.focusBlockedPackages.joinToString(","))
        .putString("always_blocked_packages", options.alwaysBlockedPackages.joinToString(","))
        .putString("custom_app_labels", options.customAppLabels)
        .putBoolean("notif_block_enabled", options.notifBlockEnabled)
        .putString("notif_focus_packages", options.notifFocusPackages.joinToString(","))
        .putString("notif_always_packages", options.notifAlwaysPackages.joinToString(","))
        .putBoolean("yt_study_mode", options.ytStudyMode)
        .putString("study_keywords", options.studyKeywords.joinToString(","))
        .apply()
      Unit
    }

    Function("isNotificationAccessEnabled") {
      val ctx = appContext.reactContext ?: return@Function false
      val enabled = Settings.Secure.getString(
        ctx.contentResolver,
        "enabled_notification_listeners"
      ) ?: return@Function false
      enabled.split(':').any { entry ->
        entry.substringBefore('/').trim() == ctx.packageName
      }
    }

    Function("openNotificationAccessSettings") {
      val ctx = appContext.reactContext ?: return@Function Unit
      try {
        val intent = Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS).apply {
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        ctx.startActivity(intent)
      } catch (_: Exception) {
        try {
          val fallback = Intent(Settings.ACTION_SETTINGS).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
          }
          ctx.startActivity(fallback)
        } catch (_: Exception) {
        }
      }
      Unit
    }

    /**
     * Lists every installed app / game with a launcher icon as JSON:
     * [{"packageName":"...","label":"...","isGame":true|false}, ...]
     * Excludes FocusShield itself, home launchers and core system UI so the user
     * cannot accidentally lock themselves out of their phone.
     */
    Function("getInstalledApps") {
      val ctx = appContext.reactContext ?: return@Function "[]"
      val pm = ctx.packageManager ?: return@Function "[]"
      val intent = Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
      val ignoredPackages = homePackages(pm) + setOf(
        ctx.packageName,
        "android",
        "com.android.systemui",
        "com.android.settings",
        "com.samsung.android.settings"
      )

      val seen = HashSet<String>()
      val entries = mutableListOf<Triple<String, String, Boolean>>()
      @Suppress("DEPRECATION")
      val resolved = try {
        pm.queryIntentActivities(intent, 0)
      } catch (_: Exception) {
        emptyList()
      }

      for (ri in resolved) {
        val pkg = ri.activityInfo?.packageName ?: continue
        if (pkg.isBlank() || pkg in ignoredPackages || !seen.add(pkg)) continue
        val label = try {
          ri.loadLabel(pm)?.toString()?.trim().takeUnless { it.isNullOrEmpty() } ?: pkg
        } catch (_: Exception) {
          pkg
        }
        val isGame = try {
          if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            pm.getApplicationInfo(pkg, 0).category == ApplicationInfo.CATEGORY_GAME
          } else {
            false
          }
        } catch (_: Exception) {
          false
        }
        entries.add(Triple(pkg, label, isGame))
      }

      val sorted = entries.sortedBy { it.second.lowercase() }
      val array = JSONArray()
      for ((pkg, label, isGame) in sorted) {
        array.put(
          JSONObject()
            .put("packageName", pkg)
            .put("label", label)
            .put("isGame", isGame)
        )
      }
      array.toString()
    }

    /** Returns a base64 PNG data URI for an app's icon (cached in memory). */
    Function("getAppIcon") { packageName: String ->
      if (packageName.isBlank()) return@Function ""
      synchronized(iconCacheLock) {
        iconCache[packageName]?.let { return@Function it }
      }
      val ctx = appContext.reactContext ?: return@Function ""
      val encoded = try {
        val drawable = ctx.packageManager.getApplicationIcon(packageName)
        drawableToBase64(drawable)
      } catch (_: Exception) {
        ""
      }
      if (encoded.isNotEmpty()) {
        synchronized(iconCacheLock) {
          iconCache[packageName] = encoded
          while (iconCache.size > 150) {
            val eldest = iconCache.keys.firstOrNull() ?: break
            iconCache.remove(eldest)
          }
        }
      }
      encoded
    }

    Function("grantTempUnlock") { minutes: Int ->
      val p = prefs() ?: return@Function Unit
      val clampedMinutes = minutes.coerceIn(1, 120)
      val until = System.currentTimeMillis() + (clampedMinutes * 60_000L)
      p.edit().putLong("temp_allow_until", until).apply()
      Unit
    }

    Function("consumePendingInterception") {
      val prefs = prefs() ?: return@Function ""
      val reason = prefs.getString("pending_interception_reason", "") ?: ""
      if (reason.isNotEmpty()) {
        prefs.edit().putString("pending_interception_reason", "").apply()
      }
      reason
    }
  }
}
