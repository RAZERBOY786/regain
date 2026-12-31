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
 * single object. (Sync `Function`s are limited to 8 arguments, and a Record
 * also keeps the JS call site readable.)
 */
class SyncRulesOptions : Record {
  @Field val focusActive: Boolean = false
  @Field val strictLock: Boolean = false
  @Field val blockReels: Boolean = true
  @Field val blockShorts: Boolean = true
  @Field val dmOnly: Boolean = false
  @Field val snapSpotlight: Boolean = false
  @Field val fbReels: Boolean = false
  @Field val preventUninstall: Boolean = false
  @Field val keywords: List<String> = emptyList()
  @Field val domains: List<String> = emptyList()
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
      // Compare full component prefixes so "com.foo" never matches "com.foo.bar"
      enabled.split(':').any { entry ->
        entry.substringBefore('/') == ctx.packageName
      }
    }

    Function("openAccessibilitySettings") {
      val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      appContext.reactContext?.startActivity(intent)
      return@Function null
    }

    Function("requestDeviceAdmin") {
      val ctx = appContext.reactContext ?: return@Function null
      val comp = ComponentName(ctx, FocusDeviceAdmin::class.java)
      val intent = Intent(DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN).apply {
        putExtra(DevicePolicyManager.EXTRA_DEVICE_ADMIN, comp)
        putExtra(
          DevicePolicyManager.EXTRA_ADD_EXPLANATION,
          "Prevents uninstalling FocusShield during Strict Mode."
        )
        addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
      }
      ctx.startActivity(intent)
      null
    }

    Function("syncRules") { options: SyncRulesOptions ->
      val editor = prefs()?.edit() ?: return@Function null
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
        .apply()
      null
    }

    Function("grantTempUnlock") { minutes: Int ->
      val until = System.currentTimeMillis() + (minutes * 60_000L)
      prefs()?.edit()?.putLong("temp_allow_until", until)?.apply()
      null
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
