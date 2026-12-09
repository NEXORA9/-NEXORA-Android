
package com.nexora.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

public class ReminderBootReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context context, Intent intent) {

        if (intent == null) return;

        String action = intent.getAction();

        if (Intent.ACTION_BOOT_COMPLETED.equals(action)) {
            try {
                ReminderAlarmReceiver.restoreAlarms(context);
                Log.d("NEXORA", "Saved reminders restored after reboot");
            } catch (Exception e) {
                Log.e("NEXORA", "Reminder boot restore failed", e);
            }
        }
    }
}
