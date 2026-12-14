package com.wavebench.editor

import android.net.Uri
import android.os.Bundle
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts
import java.util.concurrent.atomic.AtomicBoolean

class MainActivity : ComponentActivity() {
    private var webView: WebView? = null
    private var pendingFileChooser: ValueCallback<Array<Uri>>? = null
    private var pendingExportBytes: ByteArray? = null
    private val exportInProgress = AtomicBoolean(false)

    private val openAudioFiles = registerForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
        pendingFileChooser?.onReceiveValue(uris.toTypedArray())
        pendingFileChooser = null
    }

    private val createWavFile = registerForActivityResult(ActivityResultContracts.CreateDocument("audio/wav")) { uri ->
        val bytes = pendingExportBytes
        pendingExportBytes = null
        exportInProgress.set(false)
        if (uri == null || bytes == null) return@registerForActivityResult
        runCatching {
            val output = contentResolver.openOutputStream(uri)
                ?: error("Impossible d’ouvrir le fichier de destination")
            output.use { it.write(bytes) }
        }.onSuccess {
            Toast.makeText(this, "WAV exporté", Toast.LENGTH_SHORT).show()
        }.onFailure {
            Toast.makeText(this, "Échec de l’export WAV", Toast.LENGTH_LONG).show()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = android.graphics.Color.rgb(16, 20, 24)
        window.navigationBarColor = android.graphics.Color.rgb(16, 20, 24)

        val view = WebView(this)
        webView = view
        view.settings.javaScriptEnabled = true
        view.settings.domStorageEnabled = true
        view.settings.allowFileAccess = true
        view.settings.allowContentAccess = true
        view.settings.mediaPlaybackRequiresUserGesture = true
        view.webViewClient = WebViewClient()
        view.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                pendingFileChooser?.onReceiveValue(null)
                pendingFileChooser = filePathCallback
                return try {
                    openAudioFiles.launch(arrayOf("audio/*"))
                    true
                } catch (error: Exception) {
                    pendingFileChooser?.onReceiveValue(null)
                    pendingFileChooser = null
                    Toast.makeText(this@MainActivity, "Impossible d’ouvrir le sélecteur audio", Toast.LENGTH_LONG).show()
                    false
                }
            }
        }
        view.addJavascriptInterface(NativeBridge(), "NativeBridge")
        view.loadUrl("file:///android_asset/index.html")
        setContentView(view)
    }

    override fun onDestroy() {
        pendingFileChooser?.onReceiveValue(null)
        pendingFileChooser = null
        webView?.apply {
            stopLoading()
            loadUrl("about:blank")
            removeJavascriptInterface("NativeBridge")
            destroy()
        }
        webView = null
        super.onDestroy()
    }

    private inner class NativeBridge {
        @JavascriptInterface
        fun exportWav(filename: String, base64PcmWav: String) {
            if (!exportInProgress.compareAndSet(false, true)) {
                runOnUiThread {
                    Toast.makeText(this@MainActivity, "Un export est déjà en cours", Toast.LENGTH_SHORT).show()
                }
                return
            }
            val bytes = runCatching {
                Base64.decode(base64PcmWav, Base64.DEFAULT)
            }.getOrNull()
            if (bytes == null || bytes.size < 44 || String(bytes, 0, 4, Charsets.US_ASCII) != "RIFF") {
                exportInProgress.set(false)
                runOnUiThread {
                    Toast.makeText(this@MainActivity, "Fichier WAV invalide", Toast.LENGTH_LONG).show()
                }
                return
            }
            pendingExportBytes = bytes
            val safeName = filename.replace(Regex("[^A-Za-z0-9._-]"), "_")
                .ifBlank { "DSK-AUDIONYX-Export.wav" }
            runOnUiThread { createWavFile.launch(safeName) }
        }

        @JavascriptInterface
        fun notifyUser(message: String) {
            runOnUiThread {
                Toast.makeText(this@MainActivity, message.take(120), Toast.LENGTH_SHORT).show()
            }
        }
    }
}
