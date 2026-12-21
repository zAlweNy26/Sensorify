package it.alwe.sensorify.widget;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.widget.RemoteViews;
import it.alwe.sensorify.R;

/** A tap target that opens one sensor page. It reads nothing, so it costs no battery. */
public abstract class ShortcutWidgetProvider extends AppWidgetProvider {

    /** The sensor route, such as {@link WidgetLinks#LEVEL}. */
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
        WidgetText.openPageOnTap(context, views, route(), descriptionRes());
        manager.updateAppWidget(appWidgetIds, views);
    }
}
