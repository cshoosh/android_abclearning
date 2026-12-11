package expo.modules.aggregatecrashes

import android.app.ActivityManager
import android.app.ApplicationExitInfo
import android.content.Context
import android.content.pm.ApplicationInfo
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class AggregateCrashesModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("AggregateCrashes")
    AsyncFunction("consumeCounts") { enabled: Boolean ->
      val context = appContext.reactContext ?: return@AsyncFunction mapOf("native_crash" to 0, "anr" to 0)
      val prefs = context.getSharedPreferences("aggregate-exits", Context.MODE_PRIVATE)
      val now = System.currentTimeMillis()
      val previous = prefs.getLong("checked", 0L)
      val wasEnabled = prefs.getBoolean("enabled", false)
      val allowed = enabled && context.applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE == 0
      prefs.edit().putLong("checked", now).putBoolean("enabled", allowed).commit()
      // Baseline after install or a development/preview run. Never import test crashes.
      if (!allowed || !wasEnabled || previous == 0L || Build.VERSION.SDK_INT < 30) {
        return@AsyncFunction mapOf("native_crash" to 0, "anr" to 0)
      }
      val manager = context.getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
      val exits = manager.getHistoricalProcessExitReasons(context.packageName, 0, 32)
        .filter { it.timestamp > previous && it.timestamp >= now - 7L * 86400000 && it.processName == context.packageName }
      val crashes = exits.count { it.reason == ApplicationExitInfo.REASON_CRASH || it.reason == ApplicationExitInfo.REASON_CRASH_NATIVE }
      val anrs = exits.count { it.reason == ApplicationExitInfo.REASON_ANR }
      mapOf("native_crash" to crashes, "anr" to anrs)
    }
  }
}
