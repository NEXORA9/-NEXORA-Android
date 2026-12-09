
package com.nexora.app;

import android.app.AlarmManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import com.getcapacitor.Plugin;
import com.getcapacitor.JSObject;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "ReminderVoice")
public class ReminderVoicePlugin extends Plugin {

    @PluginMethod
    public void getStatus(PluginCall call) {
        JSObject result = new JSObject();
        result.put("active", ReminderVoiceService.isReminderActive());
        result.put("id", ReminderVoiceService.getActiveReminderId());
        call.resolve(result);
    }

    @PluginMethod
    public void getExactAlarmStatus(PluginCall call) {
        boolean granted = true;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            AlarmManager alarmManager =
                    (AlarmManager) getContext().getSystemService(
                            android.content.Context.ALARM_SERVICE);
            granted = alarmManager != null
                    && alarmManager.canScheduleExactAlarms();
        }

        JSObject result = new JSObject();
        result.put("granted", granted);
        call.resolve(result);
    }

    @PluginMethod
    public void openExactAlarmSettings(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) {
            call.resolve();
            return;
        }

        try {
            Intent intent = new Intent(
                    Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                    Uri.parse("package:" + getContext().getPackageName())
            );
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not open exact alarm settings", e);
        }
    }

    @PluginMethod
    public void start(PluginCall call) {
        String text = call.getString("text");

        if (text == null || text.trim().isEmpty()) {
            call.reject("Reminder text is required");
            return;
        }

        Intent intent = new Intent(getContext(), ReminderVoiceService.class);
        intent.setAction(ReminderVoiceService.ACTION_START);
        intent.putExtra(ReminderVoiceService.EXTRA_TEXT, text);

        Integer id = call.getInt("id");
        if (id != null) {
            intent.putExtra(ReminderVoiceService.EXTRA_ID, id);
        }

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                getContext().startForegroundService(intent);
            } else {
                getContext().startService(intent);
            }
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not start reminder voice service", e);
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        Intent intent = new Intent(getContext(), ReminderVoiceService.class);
        intent.setAction(ReminderVoiceService.ACTION_STOP);

        Integer id = call.getInt("id");
        if (id != null) {
            intent.putExtra(ReminderVoiceService.EXTRA_ID, id);
        }

        try {
            getContext().startService(intent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not stop reminder voice service", e);
        }
    }

    @PluginMethod
    public void schedule(PluginCall call) {
        Integer id = call.getInt("id");
        String text = call.getString("text");
        Integer hour = call.getInt("hour");
        Integer minute = call.getInt("minute");

        Boolean repeatValue = call.getBoolean("repeat");
        boolean repeat = repeatValue == null || repeatValue;

        if (id == null || id < 0 ||
                text == null || text.trim().isEmpty() ||
                hour == null || hour < 0 || hour > 23 ||
                minute == null || minute < 0 || minute > 59) {
            call.reject("Invalid reminder details");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            AlarmManager alarmManager =
                    (AlarmManager) getContext().getSystemService(
                            android.content.Context.ALARM_SERVICE);

            if (alarmManager == null ||
                    !alarmManager.canScheduleExactAlarms()) {
                call.reject("Exact alarm permission required");
                return;
            }
        }

        try {
            ReminderAlarmReceiver.scheduleAlarm(
                    getContext(), id, text, hour, minute, repeat);
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not schedule voice alarm", e);
        }
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        Integer id = call.getInt("id");

        if (id == null || id < 0) {
            call.reject("Invalid reminder ID");
            return;
        }

        try {
            ReminderAlarmReceiver.cancelAlarm(getContext(), id);
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not cancel voice alarm", e);
        }
    }
}
