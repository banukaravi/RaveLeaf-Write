package org.raveleaf.write;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle state) {
        registerPlugin(DocumentExport.class);
        super.onCreate(state);
    }

    @CapacitorPlugin(name = "DocumentExport")
    public static class DocumentExport extends Plugin {
        @PluginMethod public void save(PluginCall call) {
            if (call.getString("content") == null) {
                call.reject("Missing document");
                return;
            }
            Intent picker = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            picker.addCategory(Intent.CATEGORY_OPENABLE);
            picker.setType("application/octet-stream");
            picker.putExtra(Intent.EXTRA_TITLE, call.getString("name"));
            startActivityForResult(call, picker, "writeDocument");
        }

        @ActivityCallback private void writeDocument(PluginCall call, ActivityResult result) {
            if (call == null) return;
            Intent data = result.getData();
            if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) {
                call.resolve(new JSObject().put("saved", false));
                return;
            }
            Uri uri = data.getData();
            getBridge().execute(() -> {
                try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
                    if (out == null) throw new java.io.IOException();
                    out.write(call.getString("content").getBytes(StandardCharsets.UTF_8));
                } catch (Exception ex) {
                    call.reject("Could not write the document", ex);
                    return;
                }
                call.resolve(new JSObject().put("saved", true));
            });
        }
    }
}
