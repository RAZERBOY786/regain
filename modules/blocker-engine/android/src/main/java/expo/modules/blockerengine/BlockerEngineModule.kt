package expo.modules.blockerengine

import android.app.admin.DevicePolicyManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.provider.Settings
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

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
}

class BlockerEngineModule : Module() {
  private fun prefs() = appContext.reactContext
    ?.getSharedPreferences("FocusShieldPrefs", Context.MODE_PRIVATE)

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
        .apply()
      Unit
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
