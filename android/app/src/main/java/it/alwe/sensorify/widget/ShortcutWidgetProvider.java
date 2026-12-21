package it.alwe.sensorify.widget;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.widget.RemoteViews;
import it.alwe.sensorify.R;

/** A tap target that opens one sensor page. It reads nothing, so it costs no battery. */
public abstract class ShortcutWidgetProvider extends AppWidgetProvider {

    /** The sensor route, such as "sensor/accelerometer". */
    protected abstract String route();

    protected abstract int iconRes();

    protected abstract int labelRes();

    /** What a screen reader says for the whole tile, such as "Opens the level in Sensorify.". */
    protected abstract int descriptionRes();

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.widget_shortcut);
        views.setImageViewResource(R.id.shortcut_icon, iconRes());
        views.setTextViewText(R.id.shortcut_label, context.getString(labelRes()));
        views.setContentDescription(R.id.widget_root, context.getString(descriptionRes()));
        views.setOnClickPendingIntent(R.id.widget_root, WidgetLinks.sensorPage(context, route()));
        manager.updateAppWidget(appWidgetIds, views);
    }
}
