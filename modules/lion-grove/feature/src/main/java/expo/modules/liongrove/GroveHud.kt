package expo.modules.liongrove

import android.content.res.ColorStateList
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.RippleDrawable
import android.view.Gravity
import android.view.View
import android.widget.FrameLayout
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.TextView
import androidx.core.view.ViewCompat
import com.abckids.learning.liongrove.R
import kotlin.math.roundToInt

internal class GroveHud(private val overlay: FrameLayout) {
  private val context = overlay.context
  private val cream = Color.rgb(255, 240, 197)
  private val gold = Color.rgb(234, 200, 128)
  private val ink = Color.rgb(35, 62, 55)
  private fun dp(value: Int) = (value * context.resources.displayMetrics.density).roundToInt()

  private fun surface(fill: Int, edge: Int, radius: Int) = GradientDrawable().apply {
    setColor(fill)
    cornerRadius = dp(radius).toFloat()
    setStroke(dp(1), edge)
  }

  fun header(title: String, backLabel: String, onBack: () -> Unit) {
    val heading = TextView(context).apply {
      text = title
      textSize = 21f
      typeface = Typeface.create("serif", Typeface.BOLD)
      setTextColor(cream)
      gravity = Gravity.CENTER
      textDirection = View.TEXT_DIRECTION_FIRST_STRONG
      minHeight = dp(48)
      setPadding(dp(16), dp(4), dp(16), dp(4))
      background = surface(0xf0203935.toInt(), gold, 16)
      ViewCompat.setAccessibilityHeading(this, true)
    }
    overlay.addView(heading, FrameLayout.LayoutParams(-2, -2, Gravity.TOP or Gravity.CENTER_HORIZONTAL).apply {
      setMargins(dp(72), dp(12), dp(72), 0)
    })
    val back = ImageButton(context).apply {
      contentDescription = backLabel
      setImageResource(R.drawable.grove_back)
      if (this@GroveHud.overlay.layoutDirection == View.LAYOUT_DIRECTION_RTL) scaleX = -1f
      scaleType = ImageView.ScaleType.CENTER
      setPadding(0, 0, 0, 0)
      background = RippleDrawable(ColorStateList.valueOf(0x33233e37), surface(cream, gold, 16), null)
      elevation = dp(2).toFloat()
      setOnClickListener { onBack() }
    }
    overlay.addView(back, FrameLayout.LayoutParams(dp(48), dp(48), Gravity.TOP or Gravity.START).apply {
      marginStart = dp(12)
      topMargin = dp(12)
    })
  }

  fun movement(friend: String, description: String): Pair<FrameLayout, ImageView> {
    val pad = FrameLayout(context).apply {
      contentDescription = description
      isFocusable = true
      background = surface(0xda233e37.toInt(), gold, 50)
    }
    overlay.addView(pad, FrameLayout.LayoutParams(dp(82), dp(82), Gravity.BOTTOM or Gravity.LEFT).apply {
      leftMargin = dp(16)
      bottomMargin = dp(22)
    })
    val knob = ImageView(context).apply {
      setImageResource(when (friend) {
        "whale" -> R.drawable.grove_whale
        "yak" -> R.drawable.grove_yak
        "alligator" -> R.drawable.grove_alligator
        else -> R.drawable.grove_lion
      })
      scaleType = ImageView.ScaleType.CENTER
      importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO
      background = surface(cream, gold, 25)
    }
    pad.addView(knob, FrameLayout.LayoutParams(dp(46), dp(46), Gravity.CENTER))
    return pad to knob
  }
}
