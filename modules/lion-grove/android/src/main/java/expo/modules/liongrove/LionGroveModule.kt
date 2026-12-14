package expo.modules.liongrove

import android.app.Activity
import android.content.Intent
import expo.modules.kotlin.Promise
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class LionGroveModule : Module() {
  private var session: Promise? = null
  private val request = 30582
  private var delivery: GroveDelivery? = null
  private fun downloads(): GroveDelivery = delivery ?: GroveDelivery(requireNotNull(appContext.reactContext), {
    appContext.currentActivity
  }, { downloaded, total ->
    sendEvent("onDownloadProgress", mapOf("downloaded" to downloaded, "total" to total))
  }).also { delivery = it }

  override fun definition() = ModuleDefinition {
    Name("NativeLionGrove")
    Events("onDownloadProgress")
    AsyncFunction("isInstalled") { downloads().installed() }.runOnQueue(Queues.MAIN)
    AsyncFunction("prepare") { promise: Promise -> downloads().prepare(promise) }.runOnQueue(Queues.MAIN)
    AsyncFunction("open") { labels: Map<String, String>, effects: Boolean, rtl: Boolean, promise: Promise ->
      val activity = appContext.currentActivity
      if (activity == null || session != null) {
        promise.reject("GROVE_BUSY", "Game activity is unavailable", null)
        return@AsyncFunction
      }
      val intent = Intent().setClassName(activity.packageName, "expo.modules.liongrove.GroveActivity")
      labels.forEach { (key, value) -> intent.putExtra(key, value) }
      intent.putExtra("effects", effects)
      intent.putExtra("rtl", rtl)
      session = promise
      try {
        activity.startActivityForResult(intent, request)
      } catch (e: Exception) {
        session = null
        promise.reject("GROVE_OPEN", e.message, e)
      }
    }.runOnQueue(Queues.MAIN)
    OnActivityResult { _, result ->
      if (result.requestCode == GroveDelivery.CONFIRM && result.resultCode != Activity.RESULT_OK) delivery?.declined()
      if (result.requestCode == request) {
        val pending = session
        session = null
        if (result.resultCode == Activity.RESULT_OK) pending?.resolve(null)
        else pending?.reject("GROVE_EXIT", "The game closed unexpectedly", null)
      }
    }
    OnDestroy {
      android.os.Handler(android.os.Looper.getMainLooper()).post { delivery?.dispose(); delivery = null }
      session = null
    }
  }
}
