
package com.nexora.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.PowerManager;

import java.util.Calendar;
import java.util.Map;

public class ReminderAlarmReceiver extends BroadcastReceiver {

    public static final String ACTION_VOICE_ALARM =
            "com.nexora.app.REMINDER_VOICE_ALARM";

    public static final String EXTRA_ID = "reminder_id";
    public static final String EXTRA_TEXT = "reminder_text";
    public static final String EXTRA_HOUR = "reminder_hour";
    public static final String EXTRA_MINUTE = "reminder_minute";
    public static final String EXTRA_REPEAT = "reminder_repeat";

    private static final String PREFS_NAME = "nexora_saved_reminders";

    private static String key(int id, String field) {
        return "reminder_" + id + "_" + field;
    }

    public static void scheduleAlarm(
            Context context, int id, String text, int hour, int minute) {
        scheduleAlarm(context, id, text, hour, minute, true);
    }

    public static void scheduleAlarm(
            Context context,
            int id,
            String text,
            int hour,
            int minute,
            boolean repeat) {

        validate(id, text, hour, minute);

        Calendar calendar = Calendar.getInstance();
        calendar.set(Calendar.HOUR_OF_DAY, hour);
        calendar.set(Calendar.MINUTE, minute);
        calendar.set(Calendar.SECOND, 0);
        calendar.set(Calendar.MILLISECOND, 0);

        if (calendar.getTimeInMillis() <= System.currentTimeMillis()) {
            calendar.add(Calendar.DAY_OF_YEAR, 1);
        }

        scheduleAlarmAt(
                context, id, text, hour, minute,
                repeat, calendar.getTimeInMillis()
        );
    }

    private static void validate(
            int id, String text, int hour, int minute) {

        if (id < 0 || text == null || text.trim().isEmpty()
                || hour < 0 || hour > 23
                || minute < 0 || minute > 59) {
            throw new IllegalArgumentException("Invalid alarm details");
        }
    }

    private static void scheduleAlarmAt(
            Context context,
            int id,
            String text,
            int hour,
            int minute,
            boolean repeat,
            long triggerAt) {

        AlarmManager alarmManager =
                (AlarmManager) context.getSystemService(
                        Context.ALARM_SERVICE);

        if (alarmManager == null) {
            throw new IllegalStateException("AlarmManager unavailable");
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
                && !alarmManager.canScheduleExactAlarms()) {
            throw new SecurityException(
                    "Exact alarm permission is not granted");
        }

        Intent intent = new Intent(context, ReminderAlarmReceiver.class);
        intent.setAction(ACTION_VOICE_ALARM);
        intent.putExtra(EXTRA_ID, id);
        intent.putExtra(EXTRA_TEXT, text);
        intent.putExtra(EXTRA_HOUR, hour);
        intent.putExtra(EXTRA_MINUTE, minute);
        intent.putExtra(EXTRA_REPEAT, repeat);

        PendingIntent pendingIntent = PendingIntent.getBroadcast(
                context,
                id,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT
                        | PendingIntent.FLAG_IMMUTABLE
        );

        Intent showIntent = new Intent(context, MainActivity.class);
        showIntent.setFlags(
                Intent.FLAG_ACTIVITY_NEW_TASK |
                Intent.FLAG_ACTIVITY_CLEAR_TOP
        );

        PendingIntent showPendingIntent = PendingIntent.getActivity(
                context,
                id,
                showIntent,
                PendingIntent.FLAG_UPDATE_CURRENT |
                PendingIntent.FLAG_IMMUTABLE
        );

        AlarmManager.AlarmClockInfo alarmClockInfo =
                new AlarmManager.AlarmClockInfo(
                        triggerAt,
                        showPendingIntent
                );

        alarmManager.setAlarmClock(
                alarmClockInfo,
                pendingIntent
        );

        SharedPreferences prefs =
                context.getSharedPreferences(
                        PREFS_NAME, Context.MODE_PRIVATE);

        prefs.edit()
                .putString(key(id, "text"), text)
                .putInt(key(id, "hour"), hour)
                .putInt(key(id, "minute"), minute)
                .putBoolean(key(id, "repeat"), repeat)
                .putLong(key(id, "triggerAt"), triggerAt)
                .apply();
    }

    public static void cancelAlarm(Context context, int id) {

        AlarmManager alarmManager =
                (AlarmManager) context.getSystemService(
                        Context.ALARM_SERVICE);

        if (alarmManager != null) {
            Intent intent = new Intent(
                    context, ReminderAlarmReceiver.class);
            intent.setAction(ACTION_VOICE_ALARM);

            PendingIntent pendingIntent = PendingIntent.getBroadcast(
                    context,
                    id,
                    intent,
                    PendingIntent.FLAG_UPDATE_CURRENT
                            | PendingIntent.FLAG_IMMUTABLE
            );

            alarmManager.cancel(pendingIntent);
            pendingIntent.cancel();
        }

        removeSavedReminder(context, id);
    }

    private static void removeSavedReminder(Context context, int id) {

        SharedPreferences prefs =
                context.getSharedPreferences(
                        PREFS_NAME, Context.MODE_PRIVATE);

        prefs.edit()
                .remove(key(id, "text"))
                .remove(key(id, "hour"))
                .remove(key(id, "minute"))
                .remove(key(id, "repeat"))
                .remove(key(id, "triggerAt"))
                .apply();
    }

    public static void restoreAlarms(Context context) {

        AlarmManager alarmManager =
                (AlarmManager) context.getSystemService(
                        Context.ALARM_SERVICE);

        if (alarmManager == null) return;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
                && !alarmManager.canScheduleExactAlarms()) {
            android.util.Log.w(
                    "NEXORA", "Exact alarm permission unavailable after reboot");
            return;
        }

        SharedPreferences prefs =
                context.getSharedPreferences(
                        PREFS_NAME, Context.MODE_PRIVATE);

        long now = System.currentTimeMillis();

        for (Map.Entry<String, ?> entry :
                prefs.getAll().entrySet()) {

            String storedKey = entry.getKey();

            if (!storedKey.startsWith("reminder_")
                    || !storedKey.endsWith("_triggerAt")) {
                continue;
            }

            try {
                String idText = storedKey.substring(
                        "reminder_".length(),
                        storedKey.length() - "_triggerAt".length()
                );

                int id = Integer.parseInt(idText);

                String text = prefs.getString(
                        key(id, "text"), null);

                int hour = prefs.getInt(
                        key(id, "hour"), -1);

                int minute = prefs.getInt(
                        key(id, "minute"), -1);

                boolean repeat = prefs.getBoolean(
                        key(id, "repeat"), false);

                long triggerAt = prefs.getLong(
                        key(id, "triggerAt"), 0L);

                if (text == null || hour < 0 || hour > 23
                        || minute < 0 || minute > 59
                        || triggerAt <= 0) {
                    removeSavedReminder(context, id);
                    continue;
                }

                if (triggerAt <= now) {

                    if (!repeat) {
                        removeSavedReminder(context, id);
                        continue;
                    }

                    Calendar next = Calendar.getInstance();
                    next.set(Calendar.HOUR_OF_DAY, hour);
                    next.set(Calendar.MINUTE, minute);
                    next.set(Calendar.SECOND, 0);
                    next.set(Calendar.MILLISECOND, 0);

                    if (next.getTimeInMillis() <= now) {
                        next.add(Calendar.DAY_OF_YEAR, 1);
                    }

                    triggerAt = next.getTimeInMillis();
                }

                scheduleAlarmAt(
                        context, id, text, hour, minute,
                        repeat, triggerAt
                );

            } catch (Exception e) {
                android.util.Log.e(
                        "NEXORA",
                        "Could not restore saved reminder",
                        e
                );
            }
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {

        if (intent == null
                || !ACTION_VOICE_ALARM.equals(intent.getAction())) {
            return;
        }

        int id = intent.getIntExtra(EXTRA_ID, -1);
        String reminderText = intent.getStringExtra(EXTRA_TEXT);
        int hour = intent.getIntExtra(EXTRA_HOUR, -1);
        int minute = intent.getIntExtra(EXTRA_MINUTE, -1);
        boolean repeat = intent.getBooleanExtra(EXTRA_REPEAT, true);

        if (reminderText == null || reminderText.trim().isEmpty()
                || id < 0 || hour < 0 || hour > 23
                || minute < 0 || minute > 59) {
            return;
        }

        PowerManager powerManager =
                (PowerManager) context.getSystemService(
                        Context.POWER_SERVICE);

        PowerManager.WakeLock wakeLock = null;

        try {
            if (powerManager != null) {
                wakeLock = powerManager.newWakeLock(
                        PowerManager.PARTIAL_WAKE_LOCK,
                        "NEXORA:AlarmReceiver"
                );
                wakeLock.acquire(10 * 1000L);
            }

            if (repeat) {
                scheduleAlarm(
                        context, id, reminderText,
                        hour, minute, true);
            } else {
                removeSavedReminder(context, id);
            }

            Intent serviceIntent =
                    new Intent(context, ReminderVoiceService.class);

            serviceIntent.setAction(ReminderVoiceService.ACTION_START);
            serviceIntent.putExtra(
                    ReminderVoiceService.EXTRA_TEXT, reminderText);
            serviceIntent.putExtra(
                    ReminderVoiceService.EXTRA_ID, id);

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(serviceIntent);
            } else {
                context.startService(serviceIntent);
            }

        } catch (Exception e) {
            android.util.Log.e(
                    "NEXORA", "Could not start reminder voice", e);
        } finally {
            if (wakeLock != null && wakeLock.isHeld()) {
                wakeLock.release();
            }
        }
    }
}
