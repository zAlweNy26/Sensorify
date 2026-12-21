package it.alwe.sensorify.widget;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import it.alwe.sensorify.MainActivity;

/** Builds the taps of the widgets. Routes must match the allowed list in app/utils/widget-route.ts and the manifest. */
final class WidgetLinks {

    private static final String SCHEME = "it.alwe.sensorify";

    /** The connection page, opened by the network widget. */
    static final String CONNECTION = "connection";

    /** The system page, opened by the storage and RAM widget. */
    static final String SYSTEM = "system";

    /** The level page, opened by the level shortcut. */
    static final String LEVEL = "sensor/accelerometer";

    /** The compass page, opened by the compass shortcut. */
    static final String COMPASS = "sensor/absoluteOrientation";

    private WidgetLinks() {}

    static String url(String route) {
        return SCHEME + "://" + route;
    }

    static PendingIntent openApp(Context context) {
        Intent intent = new Intent(context, MainActivity.class);
        return PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE);
    }

    /** Opens the app on {@code route}, such as {@link #LEVEL} or {@link #CONNECTION}. */
    static PendingIntent page(Context context, String route) {
        Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url(route)));
        intent.setClass(context, MainActivity.class);
        return PendingIntent.getActivity(context, route.hashCode(), intent, PendingIntent.FLAG_IMMUTABLE);
    }
}
