package com.gdlearn

import android.annotation.SuppressLint
import android.app.Activity
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.webkit.ConsoleMessage
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient

/**
 * App local (offline): muestra el curso GDScript Fácil desde assets.
 * El botón "atrás" de Android navega dentro de la app y solo cierra
 * cuando ya estás en el menú principal.
 *
 * Notas:
 * - Los scripts deben vivir en <head> (los datos del curso se cargan antes
 *   que app.js) y app.js espera a DOMContentLoaded para usar #app.
 * - Los errores de JavaScript se ven con: adb logcat -s GDLearn
 */
class MainActivity : Activity() {

    private lateinit var web: WebView
    private var canGoBackInApp: Boolean = false

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        web = WebView(this)
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true          // localStorage: progreso del curso
            allowFileAccess = true
            allowContentAccess = false
        }

        // Todo es local: nunca abrir enlaces en un navegador externo.
        web.webViewClient = WebViewClient()
        web.addJavascriptInterface(Bridge(), "GDLearn")

        // Registro de mensajes de la consola JS (depuración).
        web.webChromeClient = object : WebChromeClient() {
            override fun onConsoleMessage(msg: ConsoleMessage): Boolean {
                Log.d("GDLearn", msg.message() + " (" + msg.sourceId() + ":" + msg.lineNumber() + ")")
                return true
            }
        }

        web.loadUrl("file:///android_asset/index.html")
        setContentView(web)

        // Pantalla completa bajo la barra de estado (mejor uso del espacio)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false)
        }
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
            "(function(){ if (window.GDLearnGoBack) { return window.GDLearnGoBack(); } return false; })()"
        ) { result ->
            // JS devuelve "true" si navegó dentro de la app.
            if (result?.contains("true") != true && !canGoBackInApp) {
                finish()
            }
        }
    }
}
