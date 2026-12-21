package it.alwe.sensorify.widget;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.SharedPreferences;
import android.hardware.Sensor;
import android.hardware.SensorManager;
import android.os.SystemClock;
import android.util.Log;
import android.widget.RemoteViews;
import it.alwe.sensorify.R;
import java.time.LocalDate;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Today's steps, with a ring that fills toward the daily goal. It reads the step counter once per update,
 * without keeping the sensor on, and shows a dash with the reason when there is no reading.
 */
public class StepsWidgetProvider extends AppWidgetProvider {

    private static final String TAG = "StepsWidget";
    private static final String PREFS = "widget_steps";
    private static final String KEY_DAY = "day";
    private static final String KEY_BASELINE = "baseline";
    private static final String KEY_BOOT = "boot";
    // Two updates can overlap on the worker threads; each reads, moves and writes the baseline as one step.
    private static final Object BASELINE_LOCK = new Object();
    // Readings arrive one at a time on the main thread, so this numbers them oldest first.
    private static final AtomicLong READ_ORDER = new AtomicLong();
    // The newest reading this process has stored; guarded by BASELINE_LOCK.
    private static CounterReading latest = new CounterReading(0, 0);

    /** A step counter value and the order it arrived in. */
    record CounterReading(long order, long value) {

        /** The newer of the two readings, so a reading that reaches the lock late cannot move the counter back. */
        CounterReading newest(CounterReading other) {
            return other.order() > order ? other : this;
        }
    }

    /** The newest reading after an update, and the steps it gives. */
    record Counted(CounterReading latest, DailySteps.Reading reading) {}

    /** What one update draws. {@code hintRes} says why the value is unknown, or is {@link WidgetText#NO_HINT}. */
    private record Shown(String text, boolean known, long percent, int hintRes) {}

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        // The read finishes after this method returns, so the receiver stays alive until the result is shown.
        // Its 5 second limit covers the 3 second sensor wait plus drawing.
        WidgetBroadcast.WidgetUpdate update = WidgetBroadcast.forWidgets(goAsync(), manager, appWidgetIds);
        // The sensor answers on the main thread; storage and drawing then run on a worker.
        CounterRead.Result result = new CounterRead.Result() {
            @Override
            public void onCounter(float value) {
                CounterReading arrived = new CounterReading(READ_ORDER.incrementAndGet(), (long) value);
                update.draw(() -> draw(context, counted(context, arrived)));
            }

            @Override
            public void onMissing(int hintRes) {
                update.draw(() -> draw(context, unknown(hintRes)));
            }
        };

        SensorManager sensors = context.getSystemService(SensorManager.class);
        Sensor counter = sensors == null ? null : sensors.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
        if (counter == null) {
            result.onMissing(R.string.widget_steps_hint_no_sensor);
            return;
        }
        CounterRead.of(sensors, counter).start(result);
    }

    /** Today's steps from the counter, after moving the stored baseline to today when needed. */
    private static Shown counted(Context context, CounterReading arrived) {
        DailySteps.Reading reading;
        synchronized (BASELINE_LOCK) {
            SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
            DailySteps.Stored stored = new DailySteps.Stored(
                prefs.getString(KEY_DAY, null),
                prefs.getLong(KEY_BASELINE, 0),
                prefs.getLong(KEY_BOOT, 0)
            );
            long bootMillis = System.currentTimeMillis() - SystemClock.elapsedRealtime();
            Counted next = count(latest, arrived, stored, LocalDate.now().toString(), bootMillis);
            latest = next.latest();
            reading = next.reading();
            // Written at once, on this worker: a process stopped right after must not lose the baseline and restart the count.
            boolean saved = prefs.edit()
                .putString(KEY_DAY, reading.day())
                .putLong(KEY_BASELINE, reading.baseline())
                .putLong(KEY_BOOT, reading.bootMillis())
                .commit();
            if (!saved)
                Log.w(TAG, "Step baseline could not be saved; the next update may count today again");
        }
        return new Shown(
            WidgetValues.count(reading.steps()),
            true,
            WidgetValues.goalPercent(reading.steps(), WidgetValues.STEP_GOAL),
            WidgetText.NO_HINT
        );
    }

    /**
     * The steps for the newest reading so far. An older reading that reaches the lock after a newer one keeps the newer
     * value: counting it would move the count back, or look like a counter reset after a reboot and restart the day.
     */
    static Counted count(CounterReading latest, CounterReading arrived, DailySteps.Stored stored, String day, long bootMillis) {
        CounterReading newest = latest.newest(arrived);
        return new Counted(newest, DailySteps.compute(new DailySteps.Now(newest.value(), day, bootMillis), stored));
    }

    private static Shown unknown(int hintRes) {
        return new Shown(WidgetValues.UNKNOWN, false, 0, hintRes);
    }

    private static RemoteViews draw(Context context, Shown shown) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_steps);
        String spoken = shown.known() ? context.getString(R.string.widget_steps_spoken, shown.text(), WidgetValues.STEP_GOAL) : null;
        WidgetText.Value value = new WidgetText.Value(R.string.widget_steps_label, shown.text(), spoken);
        new RadialGauge(R.id.steps_gauge, shown.percent()).applyTo(context, views, value);
        String hint = shown.hintRes() != WidgetText.NO_HINT ? context.getString(shown.hintRes()) : null;
        // The hint row keeps its place when empty, so the ring has one size with and without a hint.
        views.setTextViewText(R.id.steps_hint, hint != null ? hint : "");
        WidgetText.openAppOnTap(context, views, value.described(context), hint);
        return views;
    }
}
