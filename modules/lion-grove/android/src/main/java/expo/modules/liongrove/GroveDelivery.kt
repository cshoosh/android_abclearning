package expo.modules.liongrove

import android.app.Activity
import android.content.Context
import com.google.android.play.core.splitinstall.SplitInstallManagerFactory
import com.google.android.play.core.splitinstall.SplitInstallRequest
import com.google.android.play.core.splitinstall.SplitInstallSessionState
import com.google.android.play.core.splitinstall.SplitInstallStateUpdatedListener
import com.google.android.play.core.splitinstall.model.SplitInstallSessionStatus as Status
import expo.modules.kotlin.Promise

/** All entry points run on the UI thread, as do Play's task and state callbacks. */
internal class GroveDelivery(context: Context, private val currentActivity: () -> Activity?,
  private val onProgress: (Long, Long) -> Unit) {
  private val manager = SplitInstallManagerFactory.create(context.applicationContext)
  private val name = "liongrove"
  private val waiters = mutableListOf<Promise>()
  private var generation = 0
  private var sessionId: Int? = null
  private var confirmationShown = false
  private val listener = SplitInstallStateUpdatedListener { update(it) }

  fun installed() = name in manager.installedModules

  fun prepare(promise: Promise) {
    if (installed()) { promise.resolve(null); return }
    waiters.add(promise)
    if (waiters.size > 1) return
    val attempt = ++generation
    manager.registerListener(listener)
    manager.sessionStates.addOnSuccessListener { states ->
      if (attempt != generation) return@addOnSuccessListener
      if (installed()) { finish(); return@addOnSuccessListener }
      val pending = states.firstOrNull {
        name in it.moduleNames() && it.status() in listOf(Status.PENDING, Status.DOWNLOADING,
          Status.DOWNLOADED, Status.INSTALLING, Status.REQUIRES_USER_CONFIRMATION)
      }
      if (pending != null) {
        sessionId = pending.sessionId()
        update(pending)
      } else {
        val request = SplitInstallRequest.newBuilder().addModule(name).build()
        manager.startInstall(request).addOnSuccessListener { id ->
          if (attempt == generation) {
            sessionId = id
            if (installed()) finish()
          }
        }.addOnFailureListener { if (attempt == generation) finish(it) }
      }
    }.addOnFailureListener { if (attempt == generation) finish(it) }
  }

  private fun update(state: SplitInstallSessionState) {
    if (waiters.isEmpty() || name !in state.moduleNames()) return
    if (sessionId != null && sessionId != state.sessionId()) return
    sessionId = state.sessionId()
    onProgress(state.bytesDownloaded(), state.totalBytesToDownload())
    when (state.status()) {
      Status.INSTALLED -> finish()
      Status.FAILED, Status.CANCELED -> finish(IllegalStateException("Play delivery error ${state.errorCode()}"))
      Status.REQUIRES_USER_CONFIRMATION -> {
        if (confirmationShown) return
        val activity = currentActivity()
        try {
          confirmationShown = activity != null && manager.startConfirmationDialogForResult(state, activity, CONFIRM)
          if (!confirmationShown) finish(IllegalStateException("Download confirmation unavailable"))
        } catch (e: Exception) { finish(e) }
      }
    }
  }

  fun declined() { finish(IllegalStateException("Download declined")) }
  fun dispose() { finish(IllegalStateException("Game host closed")) }

  private fun finish(error: Exception? = null) {
    if (waiters.isEmpty()) return
    generation++
    manager.unregisterListener(listener)
    sessionId = null
    confirmationShown = false
    val pending = waiters.toList()
    waiters.clear()
    pending.forEach { if (error == null) it.resolve(null) else it.reject("GROVE_DOWNLOAD", error.message, error) }
  }

  companion object { const val CONFIRM = 30583 }
}
