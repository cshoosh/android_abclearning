package expo.modules.liongrove

import android.content.Context
import com.google.android.play.core.splitcompat.SplitCompat
import android.app.Activity
import android.os.Bundle
import android.view.Gravity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import android.view.MotionEvent
import android.view.View
import android.widget.FrameLayout
import android.widget.TextView
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import org.godotengine.godot.Godot
import org.godotengine.godot.GodotActivity
import org.godotengine.godot.plugin.GodotPlugin
import org.godotengine.godot.plugin.UsedByGodot
import java.io.File
import kotlin.math.hypot
import kotlin.math.roundToInt

class GroveActivity : GodotActivity() {
  @Volatile private var horizontal = 0f
  @Volatile private var vertical = 0f
  @Volatile private var sound = false
  @Volatile private var centerCount = 0
  @Volatile private var leaving = false
  private var gameReady = false
  @Volatile private var resolution = 1040
  @Volatile private var inputScale = 1f
  private fun dp(v: Int) = (resources.displayMetrics.density * v).roundToInt()
  private fun label(key: String) = intent.getStringExtra(key).orEmpty()

  override fun attachBaseContext(base: Context) {
    super.attachBaseContext(base)
    SplitCompat.installActivity(this)
  }

  override fun onCreate(savedInstanceState: Bundle?) {
    sound = intent.getBooleanExtra("effects", true)
    val version = packageManager.getPackageInfo(packageName, 0).lastUpdateTime
    val folder = File(cacheDir, "lion-grove").apply { mkdirs() }
    val pack = File(folder, "grove-$version.pck")
    if (!pack.exists()) {
      val temp = File(folder, "staging.pck")
      assets.open("lion-grove.pck").use { input -> temp.outputStream().use { input.copyTo(it) } }
      check(temp.renameTo(pack))
      folder.listFiles()?.filter { it != pack }?.forEach { it.delete() }
    }
    intent.putExtra(EXTRA_COMMAND_LINE_PARAMS, arrayOf("--main-pack", pack.absolutePath,
      "--rendering-method", "gl_compatibility", "--rendering-driver", "opengl3"))
    super.onCreate(savedInstanceState)
  }

  override fun getHostPlugins(engine: Godot): Set<GodotPlugin> = setOf(object : GodotPlugin(engine) {
    override fun getPluginName() = "GroveControls"
    @UsedByGodot fun habitatId(): String = label("habitat").ifEmpty { "lion" }
    @UsedByGodot fun walkX(): Float = horizontal
    @UsedByGodot fun walkY(): Float = vertical
    @UsedByGodot fun soundEnabled(): Boolean = sound
    @UsedByGodot fun wantsExit(): Boolean = leaving
    @UsedByGodot fun finishGame() { runOnUiThread { finishGameActivity() } }
    @UsedByGodot fun touchScale(): Float = inputScale
    @UsedByGodot fun reduceResolution() {
      if (resolution <= 650) return
      resolution = maxOf(650, (resolution * .8f).roundToInt())
      runOnUiThread { updateSurface() }
    }
    @UsedByGodot fun cameraReset(): Int = centerCount
  })

  override fun onGodotMainLoopStarted() {
    super.onGodotMainLoopStarted()
    runOnUiThread { if (!isFinishing) { gameReady = true; addControls() } }
  }

  private fun updateSurface() {
    val surface = godot?.renderView?.view ?: return
    if (surface.width == 0 || surface.height == 0) return
    inputScale = minOf(1f, resolution.toFloat() / maxOf(surface.width, surface.height))
    surface.holder.setFixedSize((surface.width * inputScale).roundToInt(),
      (surface.height * inputScale).roundToInt())
  }

  private fun addControls() {
    godot?.renderView?.view?.addOnLayoutChangeListener { _, l, t, r, b, oldL, oldT, oldR, oldB ->
      if (r-l != oldR-oldL || b-t != oldB-oldT) updateSurface()
    }
    updateSurface()
    val overlay = FrameLayout(this)
    overlay.layoutDirection = if (intent.getBooleanExtra("rtl", false)) View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
    addContentView(overlay, FrameLayout.LayoutParams(-1, -1))
    ViewCompat.setOnApplyWindowInsetsListener(overlay) { v, insets ->
      val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
      v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
      insets
    }
    ViewCompat.requestApplyInsets(overlay)
    fun control(text: String, description: String, gravity: Int, width: Int, height: Int, margin: Int = 16): TextView {
      val view = TextView(this).apply {
        this.text = text
        contentDescription = description
        this.gravity = Gravity.CENTER
        textSize = 17f
        setTextColor(Color.rgb(255, 244, 210))
        setPadding(dp(10), 0, dp(10), 0)
        background = GradientDrawable().apply {
          setColor(0xe52a4638.toInt())
          cornerRadius = dp(30).toFloat()
          setStroke(dp(1), 0x889eb39b.toInt())
        }
      }
      val lp = FrameLayout.LayoutParams(if (width < 0) width else dp(width), dp(height), gravity)
      lp.setMargins(dp(margin), dp(16), dp(margin), dp(22))
      overlay.addView(view, lp)
      return view
    }
    val hud = GroveHud(overlay)
    hud.header(label("title"), label("back"), ::closeGame)
    val (pad, knob) = hud.movement(label("habitat"), label("move"))
    pad.setOnClickListener {
      vertical = -1f
      pad.postDelayed({ vertical = 0f }, 250)
    }
    var downX = 0f
    var downY = 0f
    var dragged = false
    pad.setOnTouchListener { _, event ->
      when (event.actionMasked) {
        MotionEvent.ACTION_DOWN -> { downX = event.x; downY = event.y; dragged = false }
        MotionEvent.ACTION_MOVE -> {
          val x = (event.x - downX) / (pad.width * .38f)
          val y = (event.y - downY) / (pad.height * .38f)
          val length = hypot(x, y)
          if (length > .12f) dragged = true
          horizontal = x / maxOf(length, 1f)
          vertical = y / maxOf(length, 1f)
          val travel = (pad.width - knob.width) / 2f
          knob.translationX = horizontal * travel
          knob.translationY = vertical * travel
        }
        MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
          horizontal = 0f; vertical = 0f
          knob.translationX = 0f; knob.translationY = 0f
          if (!dragged && event.actionMasked == MotionEvent.ACTION_UP) pad.performClick()
        }
      }
      true
    }
    control("◎", label("center"), Gravity.BOTTOM or Gravity.RIGHT, 48, 48).setOnClickListener { centerCount++ }
    if (intent.getBooleanExtra("effects", true)) {
      val button = control("♫", label("mute"), Gravity.BOTTOM or Gravity.RIGHT, 48, 48, 75)
      button.setOnClickListener {
        sound = !sound
        button.text = if (sound) "♫" else "×"
        button.contentDescription = label(if (sound) "mute" else "unmute")
      }
    }
    val hint = control(label("touch"), label("touch"), Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL, -2, 38)
    (hint.layoutParams as FrameLayout.LayoutParams).apply { bottomMargin = dp(115); hint.layoutParams = this }
    hint.textSize = 13f
    hint.postDelayed({ hint.visibility = View.GONE }, 4800)
  }

  override fun onPause() { horizontal = 0f; vertical = 0f; super.onPause() }
  @Deprecated("Godot handles system back through this callback")
  override fun onBackPressed() = closeGame()
  private fun closeGame() {
    if (!gameReady) { finishGameActivity(); return }
    leaving = true
    // A lost graphics context may stop the render loop from acknowledging dismissal.
    window.decorView.postDelayed({ if (!isFinishing) finishGameActivity() }, 800)
  }
  private fun finishGameActivity() { setResult(Activity.RESULT_OK); finish() }
  override fun onGodotForceQuit(instance: Godot) {
    runOnUiThread { if (!isFinishing) finishGameActivity() }
  }
  override fun onDestroy() {
    super.onDestroy()
    // One engine instance per process. Dispose this dedicated game process after returning to Expo.
    if (isFinishing) android.os.Process.killProcess(android.os.Process.myPid())
  }
}
