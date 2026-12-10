package com.bodyhealthapp.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Saves text to a file the person picks on Android's own save screen.
 *
 * The WebView ignores the download link the web build uses for Export, so the app hands the
 * text to the system document picker instead. The picker grants access to the one file the
 * person chose, so the app needs no storage permission.
 */
@CapacitorPlugin(name = "SaveFile")
public class SaveFilePlugin extends Plugin {

    /**
     * Where the text waits, in the app's private cache, while the save screen is open.
     *
     * Capacitor writes a pending call's options into the activity's saved state when the save
     * screen covers the app; with the export text among them, a backup of a few hundred kilobytes
     * passes Android's binder limit and crashes the app (TransactionTooLargeException). So the
     * text leaves the options for this file. Capacitor still restores the small options if
     * Android ends the app behind the save screen, and the file outlives that, so the chosen
     * file is still written when the person comes back.
     */
    private File pendingFile() {
        return new File(getContext().getCacheDir(), "pending-export.txt");
    }

    @PluginMethod
    public void saveText(PluginCall call) {
        String fileName = call.getString("fileName");
        String text = call.getString("text");
        if (fileName == null || text == null) {
            call.reject("fileName and text are required");
            return;
        }
        try (OutputStream out = new FileOutputStream(pendingFile())) {
            out.write(text.getBytes(StandardCharsets.UTF_8));
        } catch (IOException e) {
            call.reject("Could not prepare the file", e);
            return;
        }
        call.getData().remove("text");
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType(call.getString("mimeType", "application/json"));
        intent.putExtra(Intent.EXTRA_TITLE, fileName);
        startActivityForResult(call, intent, "onSaveTarget");
    }

    @ActivityCallback
    private void onSaveTarget(PluginCall call, ActivityResult result) {
        File pending = pendingFile();
        Intent data = result.getData();
        Uri target = data == null ? null : data.getData();
        if (result.getResultCode() != Activity.RESULT_OK || target == null) {
            pending.delete();
            if (call != null) {
                JSObject answer = new JSObject();
                answer.put("saved", false);
                call.resolve(answer);
            }
            return;
        }
        if (!pending.isFile()) {
            if (call != null) {
                call.reject("The export was lost before it could be saved; press Export again");
            }
            return;
        }
        try (
            InputStream in = new FileInputStream(pending);
            OutputStream out = getContext().getContentResolver().openOutputStream(target)
        ) {
            if (out == null) {
                throw new IOException("No output stream for the chosen file");
            }
            byte[] buffer = new byte[64 * 1024];
            int read;
            while ((read = in.read(buffer)) != -1) {
                out.write(buffer, 0, read);
            }
        } catch (IOException | SecurityException e) {
            if (call != null) {
                call.reject("Could not write the file", e);
            }
            return;
        } finally {
            pending.delete();
        }
        if (call != null) {
            JSObject answer = new JSObject();
            answer.put("saved", true);
            call.resolve(answer);
        }
    }
}
