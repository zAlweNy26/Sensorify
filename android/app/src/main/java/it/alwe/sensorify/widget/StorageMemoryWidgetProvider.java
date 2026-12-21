package it.alwe.sensorify.widget;

import android.app.ActivityManager;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.os.Environment;
import android.os.StatFs;
import android.util.Log;
import android.widget.RemoteViews;
import it.alwe.sensorify.R;

/** Storage and RAM in use, each with a ring. Only system counters are read, so it costs almost no battery. */
public class StorageMemoryWidgetProvider extends AppWidgetProvider {

    private static final String TAG = "StorageMemoryWidget";

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        // The reads are system calls and the rings are bitmaps, so neither runs on the main thread.
        WidgetBroadcast.forWidgets(goAsync(), manager, appWidgetIds).draw(() -> draw(context));
    }

    /** One percent, shown in and as a ring; the text is formatted once for the screen and the screen reader. */
    private record PercentRing(int labelRes, int gaugeId, long percent) {
        /** Fills the ring and returns what a screen reader says for it. */
        String applyTo(Context context, RemoteViews views) {
            String text = WidgetValues.formatPercent(percent);
            String spoken = percent == WidgetValues.UNKNOWN_PERCENT ? null : text;
            WidgetText.Value value = new WidgetText.Value(labelRes, text, spoken);
            new RadialGauge(gaugeId, percent).applyTo(context, views, value);
            return value.described(context);
        }
    }

    private static RemoteViews draw(Context context) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_storage_memory);
        String storage = new PercentRing(R.string.widget_storage_used, R.id.storage_gauge, storageUsedPercent()).applyTo(context, views);
        String memory = new PercentRing(R.string.widget_memory_used, R.id.memory_gauge, memoryUsedPercent(context)).applyTo(context, views);
        WidgetText.openPageOnTap(context, views, WidgetLinks.SYSTEM, R.string.widget_storage_open_description, storage, memory);
        return views;
    }

    /** Storage in use, or unknown when the data partition cannot be read, so only that ring shows a dash. */
    private static long storageUsedPercent() {
        try {
            StatFs stat = new StatFs(Environment.getDataDirectory().getPath());
            return WidgetValues.usedPercent(stat.getTotalBytes(), stat.getAvailableBytes());
        }
        catch (IllegalArgumentException error) {
            Log.w(TAG, "Storage is not readable", error);
            return WidgetValues.UNKNOWN_PERCENT;
        }
    }

    private static long memoryUsedPercent(Context context) {
        ActivityManager activity = context.getSystemService(ActivityManager.class);
        if (activity == null)
            return WidgetValues.UNKNOWN_PERCENT;
        ActivityManager.MemoryInfo info = new ActivityManager.MemoryInfo();
        activity.getMemoryInfo(info);
        return WidgetValues.usedPercent(info.totalMem, info.availMem);
    }
}
