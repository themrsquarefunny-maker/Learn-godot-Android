package com.gdlearn

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.View
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.ScrollView
import android.widget.TextView
import java.io.ByteArrayInputStream
import java.io.IOException

/**
 * App local (offline): muestra el curso GDScript Fácil desde assets.
 *
 * Importante: los archivos NO se cargan con file:///android_asset/...
 * Se sirven a través de un origen propio (https://appassets.gdlearn/) usando
 * shouldInterceptRequest(). Así el WebView trata la página como un origen
 * seguro, localStorage funciona de forma fiable y no dependemos de los
 * permisos file:// que cambian según la versión de Android.
 *
 * Si algo falla, se muestra un mensaje en pantalla en vez de dejar una
 * pantalla negra sin explicación.
 */
class MainActivity : Activity() {

    private lateinit var root: FrameLayout
    private lateinit var web: WebView
    private var canGoBackInApp: Boolean = false

    private val baseUrl = "https://$ASSET_HOST/index.html"

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        root = FrameLayout(this)
        root.setBackgroundColor(Color.parseColor("#0f1218"))
        setContentView(root)

        web = try {
            WebView(this)
        } catch (t: Throwable) {
            // Algunos dispositivos sin WebView instalado llegan aquí.
            showFatal(
                "No se pudo iniciar el visor web de Android.\n\n" +
                    "Abre Play Store y actualiza \"Android System WebView\", " +
                    "o instala un navegador Chrome, y vuelve a abrir la app.\n\n" +
                    "Detalle: ${t.javaClass.simpleName}: ${t.message}"
            )
            return
        }

        web.setBackgroundColor(Color.parseColor("#0f1218"))
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true          // localStorage: progreso del curso
            databaseEnabled = true
            allowFileAccess = false           // no hace falta: servimos por intercepción
            allowContentAccess = false
            loadsImagesAutomatically = true
            builtInZoomControls = false
            displayZoomControls = false
            useWideViewPort = false
            loadWithOverviewMode = false
        }

        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView?,
                request: WebResourceRequest?
            ): WebResourceResponse? {
                val uri = request?.url ?: return null
                if (uri.host != ASSET_HOST) return null
                return serveAsset(uri.path ?: return null)
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: android.webkit.WebResourceError?
            ) {
                // Solo nos interesa el documento principal, no cada subrecurso.
                if (request?.isForMainFrame == true) {
                    showFatal(
                        "No se pudo cargar el contenido de la app.\n\n" +
                            "Detalle: ${error?.description ?: "error desconocido"}"
                    )
                }
            }
        }

        // Visibilidad de errores JS en logcat: adb logcat -s GDLearn
        web.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(msg: ConsoleMessage): Boolean {
                Log.d("GDLearn", "${msg.message()} (${msg.sourceId()}:${msg.lineNumber()})")
                return true
            }
        }

        web.addJavascriptInterface(Bridge(), "GDLearn")

        root.addView(
            web,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false)
        }

        web.loadUrl(baseUrl)
    }

    /** Sirve un archivo de app/src/main/assets como respuesta web. */
    private fun serveAsset(path: String): WebResourceResponse {
        val clean = path.trimStart('/').ifEmpty { "index.html" }
        val mime = when {
            clean.endsWith(".html") -> "text/html"
            clean.endsWith(".js") -> "application/javascript"
            clean.endsWith(".css") -> "text/css"
            clean.endsWith(".json") -> "application/json"
            clean.endsWith(".svg") -> "image/svg+xml"
            clean.endsWith(".png") -> "image/png"
            clean.endsWith(".jpg") || clean.endsWith(".jpeg") -> "image/jpeg"
            clean.endsWith(".webp") -> "image/webp"
            clean.endsWith(".woff2") -> "font/woff2"
            clean.endsWith(".ttf") -> "font/ttf"
            else -> "application/octet-stream"
        }
        val charset = if (mime.startsWith("text/") || mime.contains("javascript") || mime.contains("json")) {
            "utf-8"
        } else {
            null
        }
        return try {
            val stream = assets.open(clean)
            WebResourceResponse(mime, charset, 200, "OK", mapOf(
                "Cache-Control" to "no-cache"
            ), stream)
        } catch (e: IOException) {
            Log.w("GDLearn", "Asset no encontrado: $clean")
            WebResourceResponse(
                "text/plain",
                "utf-8",
                404,
                "Not Found",
                emptyMap(),
                ByteArrayInputStream("No encontrado: $clean".toByteArray())
            )
        }
    }

    /** Pantalla de error legible: nunca dejamos al usuario con un negro vacío. */
    private fun showFatal(message: String) {
        Log.e("GDLearn", message)
        root.removeAllViews()
        val text = TextView(this).apply {
            setTextColor(Color.parseColor("#e6edf3"))
            textSize = 15f
            setPadding(48, 96, 48, 48)
            this.text = message
        }
        val scroll = ScrollView(this)
        scroll.addView(text)
        root.addView(
            scroll,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )
    }

    /** Expuesto a JavaScript como window.GDLearn */
    inner class Bridge {
        @JavascriptInterface
        fun canGoBack(value: Boolean) {
            canGoBackInApp = value
        }
    }

    @Deprecated("Se mantiene el comportamiento clásico del botón atrás")
    override fun onBackPressed() {
        // Pide a la web que vuelva a la pantalla anterior.
        web.evaluateJavascript(
            "(function(){ try { if (window.GDLearnGoBack) { return window.GDLearnGoBack() === true; } } catch (e) { return false; } return false; })()"
        ) { result ->
            // JS devuelve "true" si navegó dentro de la app.
            if (result?.contains("true") != true && !canGoBackInApp) {
                finish()
            }
        }
    }

    override fun onDestroy() {
        if (this::web.isInitialized) {
            web.loadUrl("about:blank")
            web.destroy()
        }
        super.onDestroy()
    }

    companion object {
        private const val ASSET_HOST = "appassets.gdlearn"
    }
}
