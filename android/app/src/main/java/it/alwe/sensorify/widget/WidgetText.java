package it.alwe.sensorify.widget;

import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;
import it.alwe.sensorify.R;

/** One value on a widget: its text, what a screen reader says, its colour and its gauge. */
final class WidgetText {

    private WidgetText() {}

    /** A value to show; {@code known} is false when the device could not report it. */
    record Value(int viewId, int labelRes, String text, boolean known) {

        void applyTo(Context context, RemoteViews views) {
            String spoken = known
                ? text
                : context.getString(R.string.widget_value_unavailable);
            views.setTextViewText(viewId, text);
            views.setContentDescription(viewId, context.getString(R.string.widget_value_description, context.getString(labelRes), spoken));
            views.setTextColor(viewId, context.getColor(known ? R.color.widget_accent : R.color.widget_muted));
        }
    }

    /** Fills a gauge bar from 0 to 100; an unknown value (negative) leaves it empty. */
    static void setGauge(RemoteViews views, int barId, long percent) {
        views.setProgressBar(barId, 100, (int) Math.max(0, percent), false);
    }

    static void setVisible(RemoteViews views, int viewId, boolean visible) {
        views.setViewVisibility(viewId, visible ? View.VISIBLE : View.GONE);
    }
}
