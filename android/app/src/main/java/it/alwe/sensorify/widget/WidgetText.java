package it.alwe.sensorify.widget;

import android.content.Context;
import it.alwe.sensorify.R;

/** Screen reader text for a widget value, such as "Battery: 84%" or "Battery: not available". */
final class WidgetText {

    private WidgetText() {}

    static String value(Context context, int labelRes, String value) {
        String shown = WidgetValues.UNKNOWN.equals(value)
            ? context.getString(R.string.widget_value_unavailable)
            : value;
        return context.getString(R.string.widget_value_description, context.getString(labelRes), shown);
    }
}
