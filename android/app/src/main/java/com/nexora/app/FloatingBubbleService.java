
package com.nexora.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.IBinder;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.TextView;

public class FloatingBubbleService extends Service {

    public static final String ACTION_START =
            "com.nexora.app.START_FLOATING_BUBBLE";

    public static final String ACTION_STOP =
            "com.nexora.app.STOP_FLOATING_BUBBLE";

    private static final String CHANNEL_ID = "nexora_bubble_service";
    private static final int NOTIFICATION_ID = 7301;
private WindowManager windowManager;
private TextView bubble;
private TextView hideButton;
private WindowManager.LayoutParams hideParams;
private boolean bubbleAdded = false;

private WindowManager.LayoutParams bubbleParams;

    @Override
    public void onCreate() {
        super.onCreate();
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {

        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            stopSelf();
            return START_NOT_STICKY;
        }

        if (!android.provider.Settings.canDrawOverlays(this)) {
            stopSelf();
            return START_NOT_STICKY;
        }

        createNotificationChannel();
        startBubbleForeground();

        if (!bubbleAdded) {
            showBubble();
        }

        return START_STICKY;
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "NEXORA Floating Bubble",
                    NotificationManager.IMPORTANCE_LOW
            );

            channel.setDescription("Keeps the NEXORA floating bubble active");

            NotificationManager manager =
                    getSystemService(NotificationManager.class);

            manager.createNotificationChannel(channel);
        }
    }

    private void startBubbleForeground() {

        Intent openIntent = getPackageManager()
                .getLaunchIntentForPackage(getPackageName());

        PendingIntent pendingIntent = null;

        if (openIntent != null) {
            openIntent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);

            int pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT;

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                pendingFlags |= PendingIntent.FLAG_IMMUTABLE;
            }

            pendingIntent = PendingIntent.getActivity(
                    this, 0, openIntent, pendingFlags
            );
        }

        Notification.Builder builder;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            builder = new Notification.Builder(this, CHANNEL_ID);
        } else {
            builder = new Notification.Builder(this);
        }

        builder.setContentTitle("NEXORA is active")
                .setContentText("Floating Shadow Bubble is running")
                .setSmallIcon(getApplicationInfo().icon)
                .setOngoing(true)
                .setCategory(Notification.CATEGORY_SERVICE);

        if (pendingIntent != null) {
            builder.setContentIntent(pendingIntent);
        }

        Notification notification = builder.build();

        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(
                    NOTIFICATION_ID,
                    notification,
                    ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE
            );
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
    }

private void showBubble() {

    int windowType;

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        windowType = WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY;
    } else {
        windowType = WindowManager.LayoutParams.TYPE_PHONE;
    }

    bubble = new TextView(this);
    bubble.setText("N");
    bubble.setTextColor(Color.WHITE);
    bubble.setTextSize(22);
    bubble.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
    bubble.setGravity(Gravity.CENTER);
    bubble.setElevation(12);

    GradientDrawable background = new GradientDrawable();
    background.setShape(GradientDrawable.OVAL);
    background.setColor(Color.rgb(112, 55, 220));
    background.setStroke(3, Color.rgb(190, 150, 255));
    bubble.setBackground(background);

    bubbleParams = new WindowManager.LayoutParams(
            dp(58), dp(58), windowType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                    | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
    );

    bubbleParams.gravity = Gravity.TOP | Gravity.START;
    bubbleParams.x = dp(16);
    bubbleParams.y = dp(180);

    hideButton = new TextView(this);
    hideButton.setText("×");
    hideButton.setTextColor(Color.WHITE);
    hideButton.setTextSize(18);
    hideButton.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
    hideButton.setGravity(Gravity.CENTER);

    GradientDrawable hideBackground = new GradientDrawable();
    hideBackground.setShape(GradientDrawable.OVAL);
    hideBackground.setColor(Color.rgb(220, 55, 75));
    hideButton.setBackground(hideBackground);

    hideParams = new WindowManager.LayoutParams(
            dp(28), dp(28), windowType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE
                    | WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
    );

    hideParams.gravity = Gravity.TOP | Gravity.START;
    hideParams.x = dp(60);
    hideParams.y = dp(170);

    hideButton.setOnClickListener(v -> hideBubble());

    bubble.setOnTouchListener(new View.OnTouchListener() {
        private int initialX;
        private int initialY;
        private float initialTouchX;
        private float initialTouchY;
        private boolean moved;

        @Override
        public boolean onTouch(View view, MotionEvent event) {
            switch (event.getAction()) {
                case MotionEvent.ACTION_DOWN:
                    initialX = bubbleParams.x;
                    initialY = bubbleParams.y;
                    initialTouchX = event.getRawX();
                    initialTouchY = event.getRawY();
                    moved = false;
                    return true;

                case MotionEvent.ACTION_MOVE:
                    float dx = event.getRawX() - initialTouchX;
                    float dy = event.getRawY() - initialTouchY;

                    if (Math.abs(dx) > dp(5) || Math.abs(dy) > dp(5)) {
                        moved = true;
                    }

                    bubbleParams.x = initialX + (int) dx;
                    bubbleParams.y = initialY + (int) dy;
                    hideParams.x = bubbleParams.x + dp(44);
                    hideParams.y = bubbleParams.y - dp(10);

                    try {
                        windowManager.updateViewLayout(bubble, bubbleParams);
                        windowManager.updateViewLayout(hideButton, hideParams);
                    } catch (Exception ignored) {
                    }
                    return true;

                case MotionEvent.ACTION_UP:
                    if (!moved) {
                        openNexora();
                    }
                    return true;
            }
            return false;
        }
    });

    try {
        windowManager.addView(bubble, bubbleParams);
        windowManager.addView(hideButton, hideParams);
        bubbleAdded = true;
    } catch (Exception e) {
        hideBubble();
        stopSelf();
    }
}

private void hideBubble() {
        getSharedPreferences(
            "nexora_bubble",
            MODE_PRIVATE
    ).edit().putBoolean("enabled", false).apply();
    if (windowManager != null) {
        if (bubble != null) {
            try {
                windowManager.removeView(bubble);
            } catch (Exception ignored) {
            }
        }

        if (hideButton != null) {
            try {
                windowManager.removeView(hideButton);
            } catch (Exception ignored) {
            }
        }
    }

    bubble = null;
    hideButton = null;
    bubbleAdded = false;
}


    private void openNexora() {
        Intent launchIntent =
                getPackageManager().getLaunchIntentForPackage(getPackageName());

        if (launchIntent != null) {
            launchIntent.addFlags(
                    Intent.FLAG_ACTIVITY_NEW_TASK
                            | Intent.FLAG_ACTIVITY_SINGLE_TOP
            );
            startActivity(launchIntent);
        }
    }

    private int dp(int value) {
        return (int) (value * getResources()
                .getDisplayMetrics().density);
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        // Do not stop the foreground service when the app leaves Recents.
        super.onTaskRemoved(rootIntent);
    }


    @Override
    public void onDestroy() {

        if (windowManager != null) {

            if (bubble != null) {
                try {
                    windowManager.removeView(bubble);
                } catch (Exception ignored) {
                }
            }

            if (hideButton != null) {
                try {
                    windowManager.removeView(hideButton);
                } catch (Exception ignored) {
                }
            }
        }

        bubble = null;
        hideButton = null;
        bubbleAdded = false;

        super.onDestroy();
    }


    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
