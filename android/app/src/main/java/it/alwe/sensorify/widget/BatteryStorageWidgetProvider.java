package it.alwe.sensorify.widget;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.os.BatteryManager;
import android.os.Environment;
import android.os.StatFs;
import android.widget.RemoteViews;
import it.alwe.sensorify.R;

/** Battery level and storage in use. Only system values are read, so it costs almost no battery. */
public class BatteryStorageWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_battery_storage);
        views.setTextViewText(R.id.battery_value, WidgetValues.percent(batteryPercent(context)));
        views.setTextViewText(R.id.storage_value, WidgetValues.percent(storageUsedPercent()));
        views.setOnClickPendingIntent(R.id.widget_root, WidgetLinks.openApp(context));
        manager.updateAppWidget(appWidgetIds, views);
    }

    private static long batteryPercent(Context context) {
        BatteryManager battery = context.getSystemService(BatteryManager.class);
        if (battery == null)
            return -1;
        int capacity = battery.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY);
        return capacity < 0 ? -1 : capacity;
    }

    private static long storageUsedPercent() {
        StatFs stat = new StatFs(Environment.getDataDirectory().getPath());
        return WidgetValues.usedPercent(stat.getTotalBytes(), stat.getAvailableBytes());
    }
}
