package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import android.hardware.SensorEventListener;
import it.alwe.sensorify.R;
import java.util.ArrayList;
import java.util.List;
import org.junit.Test;

public class CounterReadTest {

    private final List<String> outcomes = new ArrayList<>();
    private boolean listening;
    private int stops;
    private Runnable timeout;
    private long timeoutMs;
    private boolean timeoutCancelled;

    private final CounterRead.Result result = new CounterRead.Result() {
        @Override
        public void onCounter(float value) {
            outcomes.add("counter " + value);
        }

        @Override
        public void onMissing(int hintRes) {
            outcomes.add("missing " + hintRes);
        }
    };

    private CounterRead read(boolean accepted) {
        CounterRead.Counter counter = new CounterRead.Counter() {
            @Override
            public int listen(SensorEventListener listener) {
                listening = accepted;
                return accepted ? WidgetText.NO_HINT : R.string.widget_steps_hint;
            }

            @Override
            public void stop(SensorEventListener listener) {
                listening = false;
                stops++;
            }
        };
        WidgetBroadcast.Scheduler scheduler = (task, delayMs) -> {
            timeout = task;
            timeoutMs = delayMs;
            return () -> timeoutCancelled = true;
        };
        return new CounterRead(counter, scheduler);
    }

    @Test
    public void deliversTheFirstValueOnceThenStopsListening() {
        CounterRead read = read(true);
        read.start(result);

        read.onValue(4200f);
        read.onValue(4300f);

        assertEquals(List.of("counter 4200.0"), outcomes);
        assertFalse(listening);
        assertTrue(timeoutCancelled);
    }

    @Test
    public void givesUpAfterThreeSecondsWithTheNoReadingHint() {
        CounterRead read = read(true);
        read.start(result);
        assertEquals(3000, timeoutMs);

        timeout.run();
        read.onValue(4200f);

        assertEquals(List.of("missing " + R.string.widget_steps_hint_timeout), outcomes);
        assertFalse(listening);
    }

    @Test
    public void showsThePermissionHintWhenAndroidRefusesTheSensor() {
        CounterRead read = read(false);
        read.start(result);

        assertEquals(List.of("missing " + R.string.widget_steps_hint), outcomes);
        assertNull(timeout);
    }

    @Test
    public void stopsListeningExactlyOnce() {
        CounterRead read = read(true);
        read.start(result);

        read.onValue(1f);
        timeout.run();

        assertEquals(1, stops);
    }

    @Test
    public void aRefusalOrAMissingPermissionAsksForActivityAccess() {
        List<RuntimeException> logged = new ArrayList<>();

        assertEquals(R.string.widget_steps_hint, CounterRead.listenOrHint(() -> false, logged::add));
        assertEquals(R.string.widget_steps_hint, CounterRead.listenOrHint(() -> { throw new SecurityException("no permission"); }, logged::add));
        assertEquals(WidgetText.NO_HINT, CounterRead.listenOrHint(() -> true, logged::add));
        assertEquals(1, logged.size());
    }

    @Test
    public void anUnexpectedFailureShowsTheGenericHintAndIsLogged() {
        List<RuntimeException> logged = new ArrayList<>();

        assertEquals(R.string.widget_steps_hint_timeout, CounterRead.listenOrHint(() -> { throw new IllegalStateException("no sensor service"); }, logged::add));
        assertEquals(1, logged.size());
    }
}
