
package com.nexora.app;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final int OVERLAY_PERMISSION_REQUEST = 7302;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(ReminderVoicePlugin.class);
        registerPlugin(FloatingBubblePlugin.class);

        super.onCreate(savedInstanceState);

        boolean enabled = getSharedPreferences(
                "nexora_bubble",
                Context.MODE_PRIVATE
        ).getBoolean("enabled", true);

        if (enabled) {
            checkBubblePermission();
        }
    }

    private void checkBubblePermission() {

        if (Settings.canDrawOverlays(this)) {
            startBubbleService();
            return;
        }

        Intent intent = new Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:" + getPackageName())
        );

        startActivityForResult(
                intent,
                OVERLAY_PERMISSION_REQUEST
        );
    }

    @Override
    protected void onActivityResult(
            int requestCode,
            int resultCode,
            Intent data
    ) {
        super.onActivityResult(requestCode, resultCode, data);

        if (requestCode == OVERLAY_PERMISSION_REQUEST) {
            boolean enabled = getSharedPreferences(
                    "nexora_bubble",
                    Context.MODE_PRIVATE
            ).getBoolean("enabled", true);

            if (enabled && Settings.canDrawOverlays(this)) {
                startBubbleService();
            }
        }
    }

    private void startBubbleService() {

        Intent serviceIntent =
                new Intent(this, FloatingBubbleService.class);

        serviceIntent.setAction(
                FloatingBubbleService.ACTION_START
        );

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            startForegroundService(serviceIntent);
        } else {
            startService(serviceIntent);
        }
    }
}
