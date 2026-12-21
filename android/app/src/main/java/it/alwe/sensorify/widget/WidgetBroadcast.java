package it.alwe.sensorify.widget;

import android.appwidget.AppWidgetManager;
import android.content.BroadcastReceiver;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.widget.RemoteViews;
import java.util.concurrent.Executor;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.function.Consumer;
import java.util.function.Supplier;

/**
 * Keeps a widget update broadcast alive while its drawing runs on a worker, and ends it exactly once:
 * when the result is shown, when the work fails, or at the timeout. A result that arrives after the timeout is dropped.
 */
final class WidgetBroadcast {

    private static final String TAG = "WidgetBroadcast";
    // Android reports a receiver as not responding after 10 seconds; a hung read must not get there.
    private static final long TIMEOUT_MS = 5000;
    // Two threads bound the cost. A hung read still ends its broadcast at the timeout, so a queued update cannot hang the host.
    private static final ExecutorService WORKERS = Executors.newFixedThreadPool(2);

    /** Delays a task and returns what cancels it. */
    interface Scheduler {
        Runnable schedule(Runnable task, long delayMs);
    }

    /** Where the work runs, how the timeout is timed, and where a failure is logged. */
    record Threads(Executor workers, Scheduler scheduler, Consumer<Throwable> errors) {}

    /** Draws one widget update on a worker and shows it on every widget the broadcast is for. */
    interface WidgetUpdate {
        void draw(Supplier<RemoteViews> views);
    }

    private final Runnable ending;
    private final Threads threads;
    private final AtomicBoolean finished = new AtomicBoolean();
    // Set on the main thread by armTimeout, run on a worker by complete.
    private volatile Runnable cancelTimeout = () -> {};

    WidgetBroadcast(Runnable ending, Threads threads) {
        this.ending = ending;
        this.threads = threads;
    }

    /** Keeps the receiver's broadcast alive from now until the drawn views are shown on {@code appWidgetIds}, or until the timeout. */
    static WidgetUpdate forWidgets(BroadcastReceiver.PendingResult pending, AppWidgetManager manager, int[] appWidgetIds) {
        WidgetBroadcast broadcast = keepAlive(pending);
        return views -> broadcast.run(views, drawn -> manager.updateAppWidget(appWidgetIds, drawn));
    }

    private static WidgetBroadcast keepAlive(BroadcastReceiver.PendingResult pending) {
        Threads threads = new Threads(WORKERS, onMainThread(), error -> Log.e(TAG, "Widget update failed", error));
        return new WidgetBroadcast(pending::finish, threads).armTimeout();
    }

    // Created on first use, so unit tests that never touch the main thread do not need Android to load this class.
    private static final class Main {
        static final Handler HANDLER = new Handler(Looper.getMainLooper());
    }

    /** The one main-thread handler the widget timeouts and sensor reads share. */
    static Handler mainHandler() {
        return Main.HANDLER;
    }

    /** Times tasks on the main thread. */
    static Scheduler onMainThread() {
        Handler main = mainHandler();
        return (task, delayMs) -> {
            main.postDelayed(task, delayMs);
            return () -> main.removeCallbacks(task);
        };
    }

    WidgetBroadcast armTimeout() {
        cancelTimeout = threads.scheduler().schedule(this::finish, TIMEOUT_MS);
        return this;
    }

    /** Draws on a worker, then shows the result unless the broadcast has already ended. */
    <T> void run(Supplier<T> draw, Consumer<T> show) {
        threads.workers().execute(() -> complete(draw, show));
    }

    private <T> void complete(Supplier<T> draw, Consumer<T> show) {
        try {
            if (finished.get())
                return;
            T drawn = draw.get();
            // Claiming the end before showing means a timeout that fires meanwhile cannot end the broadcast under it.
            if (!finished.compareAndSet(false, true))
                return;
            try {
                show.accept(drawn);
            }
            finally {
                ending.run();
            }
        }
        // An Error such as running out of memory for a ring is logged too, so it cannot escape the worker and skip the end.
        catch (RuntimeException | Error error) {
            threads.errors().accept(error);
        }
        finally {
            finish();
            cancelTimeout.run();
        }
    }

    private void finish() {
        if (finished.compareAndSet(false, true))
            ending.run();
    }
}
