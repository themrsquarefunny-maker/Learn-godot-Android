package com.gdlearn

import android.annotation.SuppressLint
import android.app.Activity
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.ViewGroup
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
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
    private var web: WebView? = null
    private var canGoBackInApp: Boolean = false

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        root = FrameLayout(this)
        root.setBackgroundColor(BG)
        setContentView(root)

        val view: WebView = try {
            WebView(this)
        } catch (t: Throwable) {
            // Dispositivos sin proveedor de WebView instalado.
            showFatal(
                "No se pudo iniciar el visor web de Android.\n\n" +
                    "Actualiza \"Android System WebView\" desde Play Store " +
                    "e intenta de nuevo.\n\n" +
                    "Detalle: ${t.javaClass.simpleName}: ${t.message}"
            )
            return
        }

        view.setBackgroundColor(BG)
        view.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true          // localStorage: progreso del curso
            databaseEnabled = true
            allowFileAccess = false           // servimos por intercepción
            allowContentAccess = false
            loadsImagesAutomatically = true
            builtInZoomControls = false
            displayZoomControls = false
        }

        view.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                webView: WebView?,
                request: WebResourceRequest?
            ): WebResourceResponse? {
                val uri = request?.url ?: return null
                if (uri.host != ASSET_HOST) return null
                return serveAsset(uri.path ?: return null)
            }

            override fun onReceivedError(
                webView: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                // Solo el documento principal: los subrecursos no son críticos.
                if (request?.isForMainFrame == true) {
                    showFatal(
                        "No se pudo cargar el contenido de la app.\n\n" +
                            "Detalle: ${error?.description ?: "error desconocido"}"
                    )
                }
            }

            override fun onPageFinished(webView: WebView?, url: String?) {
                Log.d(TAG, "Página cargada: $url")
            }
        }

        // Los errores de JavaScript se ven con: adb logcat -s GDLearn
        view.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(msg: ConsoleMessage): Boolean {
                Log.d(TAG, "JS ${msg.message()} (${msg.sourceId()}:${msg.lineNumber()})")
                return true
            }
        }

        view.addJavascriptInterface(Bridge(), "GDLearn")

        root.addView(
            view,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        )
        web = view

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false)
        }

        view.loadUrl("https://$ASSET_HOST/index.html")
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
            else -> "application/octet-stream"
        }
        val charset: String? = if (mime.startsWith("text/") || mime.contains("javascript") ||
            mime.contains("json")
        ) "utf-8" else null

        return try {
            WebResourceResponse(
                mime, charset, 200, "OK",
                mapOf("Cache-Control" to "no-cache"),
                assets.open(clean)
            )
        } catch (e: IOException) {
            Log.w(TAG, "Asset no encontrado: $clean")
            WebResourceResponse(
                "text/plain", "utf-8", 404, "Not Found",
                HashMap<String, String>(),
                ByteArrayInputStream("No encontrado: $clean".toByteArray())
            )
        }
    }

    /** Pantalla de error legible: nunca dejamos un negro vacío. */
    private fun showFatal(message: String) {
        Log.e(TAG, message)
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
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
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
        val view = web
        if (view == null) {
            finish()
            return
        }
        // Pide a la web que vuelva a la pantalla anterior.
        view.evaluateJavascript(
            "(function(){ try { if (window.GDLearnGoBack) " +
                "{ return window.GDLearnGoBack() === true; } } catch (e) {} return false; })()"
        ) { result ->
            if (result?.contains("true") != true && !canGoBackInApp) {
                finish()
            }
        }
    }

    override fun onDestroy() {
        web?.let { view ->
            view.loadUrl("about:blank")
            view.destroy()
        }
        web = null
        super.onDestroy()
    }

    companion object {
        private const val TAG = "GDLearn"
        private const val ASSET_HOST = "appassets.gdlearn"
        private val BG: Int = Color.parseColor("#0f1218")
    }
}
