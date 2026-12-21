package it.alwe.sensorify.widget;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import it.alwe.sensorify.MainActivity;

/** Builds the taps of the widgets. Routes must match the allowed list in app/utils/widget-route.ts. */
final class WidgetLinks {

    private static final String SCHEME = "it.alwe.sensorify";

    private WidgetLinks() {}

    static PendingIntent openApp(Context context) {
        Intent intent = new Intent(context, MainActivity.class);
        return PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE);
    }

    static PendingIntent sensorPage(Context context, String route) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(SCHEME + "://" + route));
        intent.setClass(context, MainActivity.class);
        return PendingIntent.getActivity(context, route.hashCode(), intent, PendingIntent.FLAG_IMMUTABLE);
    }
}
