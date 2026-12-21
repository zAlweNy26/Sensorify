package it.alwe.sensorify.widget;

import java.util.Locale;

/** Formats widget numbers. A negative value means the device did not report it. */
public final class WidgetValues {

    /** Two segments in DSEG7. A dash character would be drawn by a font that lacks it. */
    public static final String UNKNOWN = "--";

    /** The daily step goal the steps gauge fills toward. */
    public static final long STEP_GOAL = 10_000;

    private WidgetValues() {}

    public static String percent(long value) {
        return value < 0 ? UNKNOWN : String.format(Locale.ROOT, "%d%%", value);
    }

    /** Plain digits: DSEG7 draws a separator as a decimal point, so no grouping. */
    public static String count(long value) {
        return Long.toString(value);
    }

    /** The share of storage in use, or -1 when the total is unknown. */
    public static long usedPercent(long total, long available) {
        if (total <= 0)
            return -1;
        return (total - available) * 100 / total;
    }

    /** How far the steps are toward the goal, from 0 to 100. */
    public static long goalPercent(long steps, long goal) {
        return Math.min(100, Math.max(0, steps * 100 / goal));
    }
}
