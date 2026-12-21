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
import android.os.SystemClock;
import android.util.Log;
import android.widget.RemoteViews;
import it.alwe.sensorify.R;
import java.time.LocalDate;
import java.util.function.Consumer;

/**
 * Today's steps, with a gauge toward the daily goal. It reads the step counter once per update,
 * without keeping the sensor on, and shows a dash when the device has no counter or the permission is not granted.
 */
public class StepsWidgetProvider extends AppWidgetProvider {

    private static final String TAG = "StepsWidget";
    private static final String PREFS = "widget_steps";
    private static final String KEY_DAY = "day";
    private static final String KEY_BASELINE = "baseline";
    private static final String KEY_BOOT = "boot";
    private static final long READ_TIMEOUT_MS = 3000;

    /**
     * What one update draws. {@code hintRes} is set only when the value is unknown, and says why;
     * {@code percent} fills the gauge and is 0 when unknown.
     */
    private record Shown(String text, boolean known, long percent, int hintRes) {}

    private static final Shown NO_SENSOR = new Shown(WidgetValues.UNKNOWN, false, 0, R.string.widget_steps_hint_no_sensor);
    private static final Shown NO_READING = new Shown(WidgetValues.UNKNOWN, false, 0, R.string.widget_steps_hint);

    /** Where to draw one update. */
    private record Update(Context context, AppWidgetManager manager, int[] appWidgetIds) {}

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        // The read finishes after this method returns, so the receiver must stay alive until it does.
        BroadcastReceiver.PendingResult pending = goAsync();
        Update update = new Update(context, manager, appWidgetIds);
        SensorManager sensors = context.getSystemService(SensorManager.class);
        Sensor counter = sensors == null ? null : sensors.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
        if (counter == null) {
            show(update, NO_SENSOR);
            pending.finish();
            return;
        }

        new CounterRead(sensors, new Handler(Looper.getMainLooper())).start(counter, value -> {
            onCounterRead(update, value);
            pending.finish();
        });
    }

    private static void onCounterRead(Update update, Float counter) {
        if (counter == null) {
            show(update, NO_READING);
            return;
        }

        SharedPreferences prefs = update.context().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        DailySteps.Stored stored = new DailySteps.Stored(
            prefs.getString(KEY_DAY, null),
            prefs.getLong(KEY_BASELINE, 0),
            prefs.getLong(KEY_BOOT, 0)
        );
        long bootMillis = System.currentTimeMillis() - SystemClock.elapsedRealtime();
        DailySteps.Reading reading = DailySteps.compute(
            new DailySteps.Now(counter.longValue(), LocalDate.now().toString(), bootMillis),
            stored
        );
        prefs.edit()
            .putString(KEY_DAY, reading.day())
            .putLong(KEY_BASELINE, reading.baseline())
            .putLong(KEY_BOOT, reading.bootMillis())
            .apply();
        show(update, new Shown(
            WidgetValues.count(reading.steps()),
            true,
            WidgetValues.goalPercent(reading.steps(), WidgetValues.STEP_GOAL),
            0
        ));
    }

    private static void show(Update update, Shown shown) {
        Context context = update.context();
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_steps);
        new WidgetText.Value(R.id.steps_value, R.string.widget_steps_label, shown.text(), shown.known())
            .applyTo(context, views);
        WidgetText.setGauge(views, R.id.steps_gauge, shown.percent());
        WidgetText.setVisible(views, R.id.steps_goal, shown.known());
        if (shown.known())
            views.setTextViewText(R.id.steps_goal, context.getString(R.string.widget_steps_goal, WidgetValues.STEP_GOAL));
        boolean hinted = shown.hintRes() != 0;
        WidgetText.setVisible(views, R.id.steps_hint, hinted);
        if (hinted)
            views.setTextViewText(R.id.steps_hint, context.getString(shown.hintRes()));
        views.setContentDescription(R.id.widget_root, context.getString(R.string.widget_open_app_description));
        views.setOnClickPendingIntent(R.id.widget_root, WidgetLinks.openApp(context));
        update.manager().updateAppWidget(update.appWidgetIds(), views);
    }

    /** One reading of the step counter, or null when none arrives in time. */
    private static final class CounterRead implements SensorEventListener, Runnable {

        private final SensorManager sensors;
        private final Handler handler;
        private Consumer<Float> onValue;
        private boolean done;

        CounterRead(SensorManager sensors, Handler handler) {
            this.sensors = sensors;
            this.handler = handler;
        }

        void start(Sensor counter, Consumer<Float> onValue) {
            this.onValue = onValue;
            boolean registered;
            try {
                registered = sensors.registerListener(this, counter, SensorManager.SENSOR_DELAY_NORMAL, handler);
            }
            catch (SecurityException error) {
                Log.w(TAG, "Step counter needs the activity recognition permission", error);
                registered = false;
            }
            if (!registered) {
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
