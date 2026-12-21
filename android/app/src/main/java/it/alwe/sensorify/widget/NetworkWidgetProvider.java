package it.alwe.sensorify.widget;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;
import it.alwe.sensorify.R;

/**
 * Link speed in the middle of a ring that shows the signal, with signal bars beside the connection label,
 * for Wi-Fi or mobile data. It reads the connection once per update and shows a dash, with the reason when there is one, for
 * anything unknown.
 */
public class NetworkWidgetProvider extends AppWidgetProvider {

    // One image per number of lit bars, chosen here: RemoteViews cannot be trusted to set a drawable's level.
    private static final int[] BARS = {
        R.drawable.widget_signal_0,
        R.drawable.widget_signal_1,
        R.drawable.widget_signal_2,
        R.drawable.widget_signal_3,
        R.drawable.widget_signal_4,
    };

    /** The views one update fills, and the context their text comes from. */
    private record Tile(Context context, RemoteViews views) {}

    @Override
    public void onReceive(Context context, Intent intent) {
        receive(intent.getAction(), () -> redrawAll(context), () -> super.onReceive(context, intent));
    }

    /**
     * The broadcast of a network change only redraws: registering a watch makes Android send that broadcast at once for a
     * connection already in use, so registering from it would loop. Every other broadcast gets the standard handling,
     * where an update calls {@link #onUpdate}, which registers the watch.
     */
    static void receive(String action, Runnable redrawOnly, Runnable standard) {
        if (NetworkWatch.ACTION_CHANGED.equals(action))
            redrawOnly.run();
        else
            standard.run();
    }

    // A watched connection came into use: one redraw now instead of at the next 30 minute refresh.
    private void redrawAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        int[] appWidgetIds = manager.getAppWidgetIds(new ComponentName(context, NetworkWidgetProvider.class));
        if (appWidgetIds.length > 0)
            redraw(context, manager, appWidgetIds);
    }

    @Override
    public void onDisabled(Context context) {
        NetworkWatch.stop(context);
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        // Registered again on every update, so the watch comes back after a reboot or an app update.
        NetworkWatch.start(context);
        redraw(context, manager, appWidgetIds);
    }

    // The connection reads are system calls and the ring is a bitmap, so neither runs on the main thread.
    private void redraw(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        WidgetBroadcast.forWidgets(goAsync(), manager, appWidgetIds).draw(() -> draw(context));
    }

    private static RemoteViews draw(Context context) {
        NetworkReader.Reading reading = NetworkReader.read(context);
        Tile tile = new Tile(context, new RemoteViews(context.getPackageName(), R.layout.widget_network));
        tile.views().setTextViewText(R.id.network_kind, context.getString(reading.kind().labelRes));
        String speed = showSpeed(tile, reading);
        String signal = showSignalOrHint(tile, reading);
        String hint = reading.hintRes() == WidgetText.NO_HINT ? null : context.getString(reading.hintRes());
        WidgetText.openPageOnTap(context, tile.views(), WidgetLinks.CONNECTION, R.string.widget_network_open_description, speed, signal, hint);
        return tile.views();
    }

    /** Shows the speed inside the ring of the signal level and returns what a screen reader says for the speed. */
    private static String showSpeed(Tile tile, NetworkReader.Reading reading) {
        String mbps = NetworkValues.formatMbps(reading.kbps());
        Context context = tile.context();
        String spoken = reading.kbps() > 0
            ? context.getString(R.string.widget_network_speed_spoken, mbps, context.getString(R.string.widget_network_unit))
            : null;
        WidgetText.Value value = new WidgetText.Value(reading.kind().speedRes, mbps, spoken);
        new RadialGauge(R.id.network_gauge, NetworkValues.levelPercent(reading.level())).applyTo(context, tile.views(), value);
        return value.described(context);
    }

    /** Shows the signal, or the hint in its place, and returns what a screen reader says for the signal. */
    private static String showSignalOrHint(Tile tile, NetworkReader.Reading reading) {
        Context context = tile.context();
        RemoteViews views = tile.views();
        boolean hinted = reading.hintRes() != WidgetText.NO_HINT;
        boolean known = reading.level() != NetworkValues.UNKNOWN_LEVEL;
        // An unknown signal shows "--" in place of the bars. A hint sits below the ring's open bottom, where the unit was.
        new WidgetText.Visibility(R.id.network_bars, known).applyTo(views);
        new WidgetText.Visibility(R.id.network_signal_unknown, !known).applyTo(views);
        new WidgetText.Visibility(R.id.network_kind, !hinted).applyTo(views);
        new WidgetText.Visibility(R.id.network_unit, !hinted).applyTo(views);
        // The hint row keeps its place when empty, so the ring has one size with and without a hint.
        views.setTextViewText(R.id.network_hint, hinted ? context.getString(reading.hintRes()) : "");
        if (!known)
            return context.getString(R.string.widget_network_signal, context.getString(R.string.widget_value_unavailable));
        String level = context.getResources().getStringArray(R.array.widget_signal_levels)[reading.level()];
        String signal = context.getString(R.string.widget_network_signal, level);
        views.setImageViewResource(R.id.network_bars, barsDrawable(reading.level()));
        return signal;
    }

    /** The bars image for a signal level from 0 to 4; none lit when the level is unknown. */
    static int barsDrawable(int level) {
        return BARS[Math.min(BARS.length - 1, Math.max(0, level))];
    }
}
