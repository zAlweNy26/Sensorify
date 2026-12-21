package it.alwe.sensorify.widget;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.SharedPreferences;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.View;
import android.widget.RemoteViews;
import it.alwe.sensorify.R;
import java.time.LocalDate;
import java.util.function.Consumer;

/**
 * Today's steps. It reads the step counter once per update, without keeping the sensor on, and
 * shows a dash when the device has no counter or the permission is not granted.
 */
public class StepsWidgetProvider extends AppWidgetProvider {

    private static final String TAG = "StepsWidget";
    private static final String PREFS = "widget_steps";
    private static final String KEY_DAY = "day";
    private static final String KEY_BASELINE = "baseline";
    private static final long READ_TIMEOUT_MS = 3000;

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        // The read finishes after this method returns, so the receiver must stay alive until it does.
        BroadcastReceiver.PendingResult pending = goAsync();
        SensorManager sensors = context.getSystemService(SensorManager.class);
        Sensor counter = sensors == null ? null : sensors.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
        if (counter == null) {
            show(context, manager, appWidgetIds, WidgetValues.UNKNOWN);
            pending.finish();
            return;
        }

        Consumer<Float> onCounter = value -> {
            onCounterRead(context, manager, appWidgetIds, value);
            pending.finish();
        };
        new CounterRead(sensors, new Handler(Looper.getMainLooper()), onCounter).start(counter);
    }

    private static void onCounterRead(Context context, AppWidgetManager manager, int[] appWidgetIds, Float counter) {
        if (counter == null) {
            show(context, manager, appWidgetIds, WidgetValues.UNKNOWN);
            return;
        }

        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        DailySteps.Reading reading = DailySteps.compute(
            counter.longValue(),
            LocalDate.now().toString(),
            prefs.getString(KEY_DAY, null),
            prefs.getLong(KEY_BASELINE, 0)
        );
        prefs.edit()
            .putString(KEY_DAY, reading.day())
            .putLong(KEY_BASELINE, reading.baseline())
            .apply();
        show(context, manager, appWidgetIds, WidgetValues.count(reading.steps()));
    }

    private static void show(Context context, AppWidgetManager manager, int[] appWidgetIds, String text) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_steps);
        views.setTextViewText(R.id.steps_value, text);
        views.setContentDescription(R.id.steps_value, WidgetText.value(context, R.string.widget_steps_label, text));
        views.setViewVisibility(R.id.steps_hint, WidgetValues.UNKNOWN.equals(text) ? View.VISIBLE : View.GONE);
        views.setOnClickPendingIntent(R.id.widget_root, WidgetLinks.openApp(context));
        manager.updateAppWidget(appWidgetIds, views);
    }

    /** One reading of the step counter, or null when none arrives in time. */
    private static final class CounterRead implements SensorEventListener, Runnable {

        private final SensorManager sensors;
        private final Handler handler;
        private final Consumer<Float> onValue;
        private boolean done;

        CounterRead(SensorManager sensors, Handler handler, Consumer<Float> onValue) {
            this.sensors = sensors;
            this.handler = handler;
            this.onValue = onValue;
        }

        void start(Sensor counter) {
            try {
                if (!sensors.registerListener(this, counter, SensorManager.SENSOR_DELAY_NORMAL, handler)) {
                    finish(null);
                    return;
                }
            }
            catch (SecurityException error) {
                Log.w(TAG, "Step counter needs the activity recognition permission", error);
                finish(null);
                return;
            }
            handler.postDelayed(this, READ_TIMEOUT_MS);
        }

        @Override
        public void onSensorChanged(SensorEvent event) {
            finish(event.values[0]);
        }

        @Override
        public void onAccuracyChanged(Sensor sensor, int accuracy) {}

        @Override
        public void run() {
            finish(null);
        }

        private void finish(Float value) {
            if (done)
                return;
            done = true;
            sensors.unregisterListener(this);
            handler.removeCallbacks(this);
            onValue.accept(value);
        }
    }
}
