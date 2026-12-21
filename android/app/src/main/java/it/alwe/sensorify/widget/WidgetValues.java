package it.alwe.sensorify.widget;

import java.text.NumberFormat;
import java.util.Locale;

/** Formats widget numbers. A negative value means the device did not report it. */
public final class WidgetValues {

    public static final String UNKNOWN = "—";

    private WidgetValues() {}

    public static String percent(long value) {
        return value < 0 ? UNKNOWN : String.format(Locale.ROOT, "%d%%", value);
    }

    public static String count(long value) {
        return NumberFormat.getIntegerInstance(Locale.getDefault()).format(value);
    }

    /** The share of storage in use, or -1 when the total is unknown. */
    public static long usedPercent(long total, long available) {
        if (total <= 0)
            return -1;
        return (total - available) * 100 / total;
    }
}
