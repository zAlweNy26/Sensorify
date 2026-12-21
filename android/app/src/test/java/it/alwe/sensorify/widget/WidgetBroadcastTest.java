package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

import java.util.ArrayList;
import java.util.List;
import org.junit.Test;

public class WidgetBroadcastTest {

    private final List<Runnable> queued = new ArrayList<>();
    private final List<Throwable> errors = new ArrayList<>();
    private final List<String> shown = new ArrayList<>();
    private Runnable timeout;
    private boolean timeoutCancelled;
    private int finishes;
    private int draws;

    private WidgetBroadcast broadcast() {
        WidgetBroadcast.Threads threads = new WidgetBroadcast.Threads(
            queued::add,
            (task, delayMs) -> {
                timeout = task;
                return () -> timeoutCancelled = true;
            },
            errors::add
        );
        return new WidgetBroadcast(() -> finishes++, threads).armTimeout();
    }

    private String draw() {
        draws++;
        return "drawn";
    }

    private void runWorkers() {
        List<Runnable> work = new ArrayList<>(queued);
        queued.clear();
        work.forEach(Runnable::run);
    }

    @Test
    public void armsTheTimeoutBeforeAnyWorkRuns() {
        broadcast();
        assertNotNull(timeout);
    }

    @Test
    public void drawsOnAWorkerThenShowsTheResultAndEndsOnce() {
        WidgetBroadcast broadcast = broadcast();
        broadcast.run(this::draw, shown::add);
        assertEquals(0, draws);
        assertEquals(0, finishes);

        runWorkers();

        assertEquals(List.of("drawn"), shown);
        assertEquals(1, finishes);
        assertTrue(errors.isEmpty());
    }

    @Test
    public void endsOnceAndLogsWhenDrawingThrows() {
        WidgetBroadcast broadcast = broadcast();
        broadcast.<String>run(() -> { throw new IllegalStateException("no reading"); }, shown::add);

        runWorkers();

        assertEquals(1, finishes);
        assertEquals(1, errors.size());
        assertTrue(shown.isEmpty());
    }

    @Test
    public void endsOnceAndLogsWhenShowingThrows() {
        WidgetBroadcast broadcast = broadcast();
        broadcast.run(this::draw, drawn -> { throw new IllegalStateException("host gone"); });

        runWorkers();

        assertEquals(1, finishes);
        assertEquals(1, errors.size());
    }

    @Test
    public void endsOnceAndLogsWhenTheWorkerRunsOutOfMemory() {
        WidgetBroadcast broadcast = broadcast();
        broadcast.<String>run(() -> { throw new OutOfMemoryError("ring bitmap"); }, shown::add);

        runWorkers();

        assertEquals(1, finishes);
        assertEquals(1, errors.size());
        assertTrue(shown.isEmpty());
    }

    @Test
    public void aWorkerThatStartsAfterTheTimeoutDoesNotDraw() {
        WidgetBroadcast broadcast = broadcast();
        broadcast.run(this::draw, shown::add);
        timeout.run();
        assertEquals(1, finishes);

        runWorkers();

        assertEquals(1, finishes);
        assertEquals(0, draws);
        assertTrue(shown.isEmpty());
    }

    @Test
    public void aTimeoutWhileDrawingDropsTheLateResult() {
        WidgetBroadcast broadcast = broadcast();
        broadcast.run(() -> {
            timeout.run();
            return "late";
        }, shown::add);

        runWorkers();

        assertEquals(1, finishes);
        assertTrue(shown.isEmpty());
    }

    @Test
    public void fastWorkCancelsTheTimeout() {
        WidgetBroadcast broadcast = broadcast();
        broadcast.run(this::draw, shown::add);

        runWorkers();

        assertTrue(timeoutCancelled);
    }
}
