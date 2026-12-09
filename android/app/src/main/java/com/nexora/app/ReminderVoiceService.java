
package com.nexora.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.speech.tts.TextToSpeech;

import androidx.core.app.NotificationCompat;

import java.util.Locale;

public class ReminderVoiceService extends Service {

    public static final String ACTION_START =
            "com.nexora.app.REMINDER_VOICE_START";

    public static final String ACTION_STOP =
            "com.nexora.app.REMINDER_VOICE_STOP";

    public static final String EXTRA_TEXT = "reminder_text";
    public static final String EXTRA_ID = "reminder_id";

    private static final String CHANNEL_ID = "nexora_reminder_voice";
    private static final int NOTIFICATION_ID = 7303;

    private TextToSpeech textToSpeech;
    private String reminderText = "";
    private boolean isReady = false;
    private static volatile boolean isActive = false;
private static volatile int activeAlarmId = -1;

    private Handler handler;
    public static boolean isReminderActive() {
    return isActive;
}

public static int getActiveReminderId() {
    return activeAlarmId;
}
    private PowerManager.WakeLock wakeLock;

    @Override
    public void onCreate() {
        super.onCreate();
        handler = new Handler(Looper.getMainLooper());
        createNotificationChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {

        if (intent == null) {
            stopReminder();
            return START_NOT_STICKY;
        }

        String action = intent.getAction();
if (ACTION_STOP.equals(action)) {
    int requestedId = intent.getIntExtra(EXTRA_ID, -1);

    if (requestedId == -1 || requestedId == activeAlarmId) {
        stopReminder();
        return START_NOT_STICKY;
    }

    return START_NOT_STICKY;
}

        if (ACTION_START.equals(action)) {

            reminderText = intent.getStringExtra(EXTRA_TEXT);
            activeAlarmId = intent.getIntExtra(EXTRA_ID, -1);

            if (reminderText == null || reminderText.trim().isEmpty()) {
                stopReminder();
                return START_NOT_STICKY;
            }

            isActive = true;

            startForegroundNotification();
            acquireWakeLock();

            if (textToSpeech == null) {
                initializeTextToSpeech();
            } else if (isReady) {
                speakReminder();
            }
        }

        return START_STICKY;
    }

    private void initializeTextToSpeech() {

        textToSpeech = new TextToSpeech(
                getApplicationContext(),
                status -> {
                    if (status == TextToSpeech.SUCCESS) {

                        int result = textToSpeech.setLanguage(
                                new Locale("en", "IN")
                        );

                        if (result == TextToSpeech.LANG_MISSING_DATA
                                || result == TextToSpeech.LANG_NOT_SUPPORTED) {
                            textToSpeech.setLanguage(Locale.US);
                        }

                        textToSpeech.setSpeechRate(1.08f);
                        textToSpeech.setPitch(1.15f);

                        isReady = true;

                        if (isActive) {
                            speakReminder();
                        }

                    } else {
                        stopReminder();
                    }
                }
        );
    }

    private void speakReminder() {

        if (!isActive || !isReady || textToSpeech == null) {
            return;
        }

        textToSpeech.setOnUtteranceProgressListener(
                new android.speech.tts.UtteranceProgressListener() {

                    @Override
                    public void onStart(String utteranceId) {
                    }

                    @Override
                    public void onDone(String utteranceId) {
                        handler.postDelayed(() -> {
                            if (isActive) {
                                speakReminder();
                            }
                        }, 1500);
                    }

                    @Override
                    public void onError(String utteranceId) {
                        handler.postDelayed(() -> {
                            if (isActive) {
                                speakReminder();
                            }
                        }, 3000);
                    }
                }
        );

        textToSpeech.speak(
                reminderText,
                TextToSpeech.QUEUE_FLUSH,
                null,
                "NEXORA_REMINDER"
        );
    }

    private void startForegroundNotification() {

        Intent stopIntent = new Intent(this, ReminderVoiceService.class);
        stopIntent.setAction(ACTION_STOP);
        stopIntent.putExtra(EXTRA_ID, activeAlarmId);

        PendingIntent stopPendingIntent = PendingIntent.getService(
                this,
                activeAlarmId,
                stopIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification notification = new NotificationCompat.Builder(this, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_launcher_foreground)
                .setContentTitle("NEXORA Voice Alert")
                .setContentText("Voice alert is repeating until you stop it.")
                .setOngoing(true)
                .setCategory(NotificationCompat.CATEGORY_ALARM)
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .addAction(
                        android.R.drawable.ic_media_pause,
                        "STOP",
                        stopPendingIntent
                )
                .build();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(
                    NOTIFICATION_ID,
                    notification,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
            );
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
    }

    private void createNotificationChannel() {

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {

            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "Smart Reminder Voice",
                    NotificationManager.IMPORTANCE_HIGH
            );

            channel.setDescription("Repeating NEXORA voice alerts");

            NotificationManager manager =
                    getSystemService(NotificationManager.class);

            manager.createNotificationChannel(channel);
        }
    }

    private void acquireWakeLock() {

        if (wakeLock != null && wakeLock.isHeld()) {
            return;
        }

        PowerManager powerManager =
                (PowerManager) getSystemService(POWER_SERVICE);

        wakeLock = powerManager.newWakeLock(
                PowerManager.PARTIAL_WAKE_LOCK,
                "NEXORA:ReminderVoice"
        );

        wakeLock.acquire(10 * 60 * 1000L);
    }

    private void stopReminder() {

        isActive = false;
        activeAlarmId = -1;

        if (handler != null) {
            handler.removeCallbacksAndMessages(null);
        }

        if (textToSpeech != null) {
            textToSpeech.stop();
            textToSpeech.shutdown();
            textToSpeech = null;
        }

        isReady = false;

        if (wakeLock != null && wakeLock.isHeld()) {
            wakeLock.release();
            wakeLock = null;
        }

        stopForeground(true);
        stopSelf();
    }

    @Override
    public void onDestroy() {

        isActive = false;
        activeAlarmId = -1;

        if (handler != null) {
            handler.removeCallbacksAndMessages(null);
        }

        if (textToSpeech != null) {
            textToSpeech.stop();
            textToSpeech.shutdown();
            textToSpeech = null;
        }

        if (wakeLock != null && wakeLock.isHeld()) {
            wakeLock.release();
            wakeLock = null;
        }

        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
