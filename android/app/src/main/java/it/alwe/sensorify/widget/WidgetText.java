package it.alwe.sensorify.widget;

import android.content.Context;
import android.view.View;
import android.widget.RemoteViews;
import it.alwe.sensorify.R;
import java.util.Arrays;
import java.util.StringJoiner;

/** Shared widget pieces: a value with its screen-reader text, a visibility toggle and the tap that opens the app. */
final class WidgetText {

    /** The hint of a reading that needs none. */
    static final int NO_HINT = 0;

    private WidgetText() {}

    /**
     * A value to show, drawn inside its ring by {@link RadialGauge}. {@code spoken} is what a screen reader says after the
     * label, or null when the device could not report the value. The drawing has no description of its own: the screen
     * reader speaks the tile description, which carries described().
     */
    record Value(int labelRes, String text, String spoken) {

        /** The accent for a value the device reported, muted for an unknown one. */
        int colorRes() {
            return spoken != null ? R.color.widget_accent : R.color.widget_muted;
        }

        /** The label and the value as a screen reader says them, such as "Steps today: 4200 of 10,000". */
        String described(Context context) {
            String said = spoken != null ? spoken : context.getString(R.string.widget_value_unavailable);
            return context.getString(R.string.widget_value_description, context.getString(labelRes), said);
        }
    }

    /** Shows or hides one view. */
    record Visibility(int viewId, boolean visible) {

        void applyTo(RemoteViews views) {
            views.setViewVisibility(viewId, visible ? View.VISIBLE : View.GONE);
        }
    }

    /**
     * A tap anywhere on the tile opens the app where it was. A screen reader stops at the tappable tile and reads only
     * its description, so {@code said} carries the values and the hint, which it reads before what the tap opens.
     */
    static void openAppOnTap(Context context, RemoteViews views, String... said) {
        describeTile(views, said, context.getString(R.string.widget_open_app_description));
        views.setOnClickPendingIntent(R.id.widget_root, WidgetLinks.openApp(context));
    }

    /** A tap anywhere on the tile opens the app on {@code route}; {@code descriptionRes} says which page, after {@code said}. */
    static void openPageOnTap(Context context, RemoteViews views, String route, int descriptionRes, String... said) {
        describeTile(views, said, context.getString(descriptionRes));
        views.setOnClickPendingIntent(R.id.widget_root, WidgetLinks.page(context, route));
    }

    private static void describeTile(RemoteViews views, String[] said, String opens) {
        String[] parts = Arrays.copyOf(said, said.length + 1);
        parts[said.length] = opens;
        views.setContentDescription(R.id.widget_root, sentences(parts));
    }

    /**
     * Joins the parts into sentences, adding the full stop a part lacks and skipping empty ones.
     * Every widget language (en, it, de, es, fr) ends a sentence with a full stop.
     */
    static String sentences(String... parts) {
        StringJoiner joined = new StringJoiner(" ");
        for (String part : parts) {
            String text = part == null ? "" : part.trim();
            if (text.isEmpty())
                continue;
            boolean ended = text.endsWith(".") || text.endsWith("!") || text.endsWith("?");
            joined.add(ended ? text : text + ".");
        }
        return joined.toString();
    }
}
