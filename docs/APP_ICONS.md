# Android launcher icons

`app.json` uses two Android-specific assets:

- `assets/android-icon-foreground-safe.png`: 1024px transparent foreground, with all visible artwork inside the centered 66/108-diameter safe circle. The blue background is supplied separately by `android.adaptiveIcon.backgroundColor`.
- `assets/android-icon.png`: opaque legacy fallback using the same artwork with less padding, for launchers without adaptive icons.

Keep the foreground transparent. Do not replace it with the full-bleed iOS/store icon: adaptive launchers mask the inner viewport of the layer, cropping oversized artwork. `app.config.test.ts` verifies every visible foreground pixel stays inside the safe circle.

The padded artwork was edited with the built-in image generator from `assets/android-icon-foreground.png`, then normalized to PNG sizes using Expo image utilities. The original asset is retained. Edit prompt:

> Use case: precise-object-edit. Edit target is the provided existing app logo. Produce 1024x1024 transparent Android adaptive icon foreground. ONLY change size and position: uniformly shrink the COMPLETE original lion and A B C blocks artwork, center its visible bounds precisely at (512,512). Visible artwork must fit entirely within a centered circle of diameter 600 pixels, with at least 210 pixels completely transparent margins at all edges. Preserve original lion, facial features, colors, alphabet blocks, text A B C exactly. Do not redesign or crop anything. No backdrop, no new elements. Actual transparent alpha outside artwork.

Native icon changes require regenerating Android through Expo prebuild and installing a new native build. JavaScript updates do not replace the launcher icon. Do not edit generated Android resources directly.

References: [Android adaptive icon guidelines](https://developer.android.com/develop/ui/compose/system/icon_design_adaptive), [Expo SDK 57 app configuration](https://docs.expo.dev/versions/v57.0.0/config/app/).
