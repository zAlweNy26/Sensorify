package it.alwe.sensorify.widget;

import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Handler;
import android.util.Log;
import it.alwe.sensorify.R;
import java.util.function.BooleanSupplier;
import java.util.function.Consumer;

/**
 * One reading of the step counter. Exactly one outcome is delivered, once: a value, or the reason for none.
 * Everything runs on the main thread: the sensor answers there and the timeout fires there.
 */
final class CounterRead implements SensorEventListener {

    private static final String TAG = "StepsWidget";
    // The broadcast's 5 second limit covers this wait plus drawing.
    static final long READ_TIMEOUT_MS = 3000;

    /** Receives the reading, or the hint that says why there is none. */
    interface Result {
        void onCounter(float value);

        void onMissing(int hintRes);
    }

    /** Starts and stops listening to the step counter; {@code listen} returns {@link WidgetText#NO_HINT}, or the hint that says why not. */
    interface Counter {
        int listen(SensorEventListener listener);

        void stop(SensorEventListener listener);
    }

    private final Counter counter;
    private final WidgetBroadcast.Scheduler scheduler;
    private Result result;
    private boolean done;
    private Runnable cancelTimeout = () -> {};

    CounterRead(Counter counter, WidgetBroadcast.Scheduler scheduler) {
        this.counter = counter;
        this.scheduler = scheduler;
    }

    /** A read of {@code sensor} that answers on the main thread. */
    static CounterRead of(SensorManager sensors, Sensor sensor) {
        Handler main = WidgetBroadcast.mainHandler();
        Counter counter = new Counter() {
            @Override
            public int listen(SensorEventListener listener) {
                return listenOrHint(
                    () -> sensors.registerListener(listener, sensor, SensorManager.SENSOR_DELAY_NORMAL, main),
                    error -> Log.w(TAG, "Step counter is not readable", error)
                );
            }

            @Override
            public void stop(SensorEventListener listener) {
                sensors.unregisterListener(listener);
            }
        };
        return new CounterRead(counter, WidgetBroadcast.onMainThread());
    }

    /**
     * Registers and returns {@link WidgetText#NO_HINT}, or the hint to show instead of crashing: a refusal or a missing
     * permission asks for activity access, and any other failure is logged and shows the generic no-reading hint.
     */
    static int listenOrHint(BooleanSupplier register, Consumer<RuntimeException> log) {
        try {
            return register.getAsBoolean() ? WidgetText.NO_HINT : R.string.widget_steps_hint;
        }
        catch (SecurityException error) {
            log.accept(error);
            return R.string.widget_steps_hint;
        }
        catch (RuntimeException error) {
            log.accept(error);
            return R.string.widget_steps_hint_timeout;
        }
    }

    void start(Result result) {
        this.result = result;
        int hintRes = counter.listen(this);
        if (hintRes != WidgetText.NO_HINT) {
            deliver(() -> result.onMissing(hintRes));
            return;
        }
        cancelTimeout = scheduler.schedule(this::timedOut, READ_TIMEOUT_MS);
    }

    void onValue(float value) {
        deliver(() -> result.onCounter(value));
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        onValue(event.values[0]);
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {}

    private void timedOut() {
        deliver(() -> result.onMissing(R.string.widget_steps_hint_timeout));
    }

    private void deliver(Runnable outcome) {
        if (done)
            return;
        done = true;
        counter.stop(this);
        cancelTimeout.run();
        outcome.run();
    }
}
