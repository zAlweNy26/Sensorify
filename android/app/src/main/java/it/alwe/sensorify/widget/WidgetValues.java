package it.alwe.sensorify.widget;

import java.util.Locale;

/** Formats widget numbers. A negative value means the device did not report it. */
public final class WidgetValues {

    /** Two segments in DSEG7. A dash character would be drawn by a font that lacks it. */
    public static final String UNKNOWN = "--";

    /** The value of a percentage the device did not report. */
    public static final long UNKNOWN_PERCENT = -1;

    /** The daily step goal the steps gauge fills toward. */
    public static final long STEP_GOAL = 10_000;

    /** The ring is open at the bottom, so a full gauge covers three quarters of a circle. */
    public static final float ARC_DEGREES = 270f;

    private WidgetValues() {}

    /**
     * DSEG7 covers only digits, '-', '.' and ':', so it has no percent sign. No span is needed: from Android 8, a font
     * set by fontFamily falls back to the system font for a missing glyph, so the sign is drawn in the system sans serif.
     */
    public static String formatPercent(long value) {
        return value < 0 ? UNKNOWN : String.format(Locale.ROOT, "%d%%", value);
    }

    /** Plain digits: DSEG7 draws a separator as a decimal point, so no grouping. */
    public static String count(long value) {
        return Long.toString(value);
    }

    /** The share in use of storage or memory, or {@link #UNKNOWN_PERCENT} when the total is unknown. */
    public static long usedPercent(long total, long available) {
        if (total <= 0)
            return UNKNOWN_PERCENT;
        return clampPercent((total - available) * 100 / total);
    }

    /** How far the steps are toward the goal, from 0 to 100. */
    public static long goalPercent(long steps, long goal) {
        return clampPercent(steps * 100 / goal);
    }

    /** Keeps a gauge value inside the ring, from empty to full. */
    private static long clampPercent(long percent) {
        return Math.min(100, Math.max(0, percent));
    }

    /** How many degrees of the ring to fill; an unknown value leaves it empty. */
    public static float sweepDegrees(long percent) {
        return clampPercent(percent) * ARC_DEGREES / 100f;
    }
}
