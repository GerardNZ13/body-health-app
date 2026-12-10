package com.bodyhealthapp.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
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

    @PluginMethod
    public void saveText(PluginCall call) {
        String fileName = call.getString("fileName");
        String text = call.getString("text");
        if (fileName == null || text == null) {
            call.reject("fileName and text are required");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType(call.getString("mimeType", "application/json"));
        intent.putExtra(Intent.EXTRA_TITLE, fileName);
        startActivityForResult(call, intent, "onSaveTarget");
    }

    /**
     * Keeps the export text out of the activity's saved state.
     *
     * While the save screen covers the app, Capacitor's default writes the call's whole options
     * into the saved state twice, and a backup of a few hundred kilobytes then passes Android's
     * binder limit and crashes the app (TransactionTooLargeException). The call stays in memory
     * for the normal return; if Android ended the app meanwhile, the callback gets no call and
     * the person presses Export again.
     */
    @Override
    protected Bundle saveInstanceState() {
        return null;
    }

    @ActivityCallback
    private void onSaveTarget(PluginCall call, ActivityResult result) {
        if (call == null) {
            return;
        }
        Intent data = result.getData();
        Uri target = data == null ? null : data.getData();
        JSObject answer = new JSObject();
        if (result.getResultCode() != Activity.RESULT_OK || target == null) {
            answer.put("saved", false);
            call.resolve(answer);
            return;
        }
        String text = call.getString("text");
        if (text == null) {
            call.reject("The export text was lost before it could be saved; press Export again");
            return;
        }
        try (OutputStream out = getContext().getContentResolver().openOutputStream(target)) {
            if (out == null) {
                throw new IOException("No output stream for the chosen file");
            }
            out.write(text.getBytes(StandardCharsets.UTF_8));
        } catch (IOException | SecurityException e) {
            call.reject("Could not write the file", e);
            return;
        }
        answer.put("saved", true);
        call.resolve(answer);
    }
}
