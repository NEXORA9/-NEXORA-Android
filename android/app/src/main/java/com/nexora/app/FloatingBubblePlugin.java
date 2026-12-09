
package com.nexora.app;

import android.content.Intent;
import android.content.Context;
import android.os.Build;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "FloatingBubble")
public class FloatingBubblePlugin extends Plugin {

    @PluginMethod
    public void enable(PluginCall call) {
        getContext().getSharedPreferences(
                "nexora_bubble",
                Context.MODE_PRIVATE
        ).edit().putBoolean("enabled", true).apply();

        Intent intent = new Intent(
                getContext(),
                FloatingBubbleService.class
        );

        intent.setAction(FloatingBubbleService.ACTION_START);

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                getContext().startForegroundService(intent);
            } else {
                getContext().startService(intent);
            }
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not enable Floating Bubble", e);
        }
    }

    @PluginMethod
    public void isEnabled(PluginCall call) {
        boolean enabled = getContext().getSharedPreferences(
                "nexora_bubble",
                Context.MODE_PRIVATE
        ).getBoolean("enabled", true);

        JSObject result = new JSObject();
        result.put("enabled", enabled);
        call.resolve(result);
    }

    @PluginMethod
    public void disable(PluginCall call) {
        getContext().getSharedPreferences(
                "nexora_bubble",
                Context.MODE_PRIVATE
        ).edit().putBoolean("enabled", false).apply();

        Intent intent = new Intent(
                getContext(),
                FloatingBubbleService.class
        );

        intent.setAction(FloatingBubbleService.ACTION_STOP);

        getContext().stopService(intent);
        call.resolve();
    }
}
