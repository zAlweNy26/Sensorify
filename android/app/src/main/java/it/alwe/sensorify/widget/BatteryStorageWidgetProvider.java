package it.alwe.sensorify.widget;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.os.BatteryManager;
import android.os.Environment;
import android.os.StatFs;
import android.widget.RemoteViews;
import it.alwe.sensorify.R;

/** Battery level and storage in use, each with a gauge. Only system values are read, so it costs almost no battery. */
public class BatteryStorageWidgetProvider extends AppWidgetProvider {

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        long battery = batteryPercent(context);
        long storage = storageUsedPercent();
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_battery_storage);
        new WidgetText.Value(R.id.battery_value, R.string.widget_battery_label, WidgetValues.percent(battery), battery >= 0)
            .applyTo(context, views);
        WidgetText.setGauge(views, R.id.battery_gauge, battery);
        new WidgetText.Value(R.id.storage_value, R.string.widget_storage_label, WidgetValues.percent(storage), storage >= 0)
            .applyTo(context, views);
        WidgetText.setGauge(views, R.id.storage_gauge, storage);
        views.setContentDescription(R.id.widget_root, context.getString(R.string.widget_open_app_description));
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
