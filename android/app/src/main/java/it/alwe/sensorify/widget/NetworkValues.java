package it.alwe.sensorify.widget;

import java.util.Locale;

/** Turns raw Wi-Fi and mobile readings into what the network widget shows. */
public final class NetworkValues {

    /** A signal level the device did not report. */
    public static final int UNKNOWN_LEVEL = -1;

    /** Levels run from 0 (none) to 4 (great), like the status bar bars. */
    public static final int MAX_LEVEL = 4;

    /** What WifiInfo reports when there is no signal reading. */
    public static final int INVALID_RSSI = -127;

    // The thresholds Android itself uses to turn RSSI into bars when a device does not tune them.
    private static final int MIN_RSSI = -100;
    private static final int MAX_RSSI = -55;

    /** Android reports speeds in kbps; the widget shows Mbps. */
    static final long KBPS_PER_MBPS = 1000;
    private static final long ONE_DECIMAL_BELOW_KBPS = 10_000;

    private NetworkValues() {}

    /** Wi-Fi bars from RSSI in dBm, or {@link #UNKNOWN_LEVEL}. A real RSSI is always negative. */
    public static int wifiLevel(int rssi) {
        if (rssi <= INVALID_RSSI || rssi >= 0)
            return UNKNOWN_LEVEL;
        if (rssi <= MIN_RSSI)
            return 0;
        if (rssi >= MAX_RSSI)
            return MAX_LEVEL;
        return (rssi - MIN_RSSI) * MAX_LEVEL / (MAX_RSSI - MIN_RSSI);
    }

    /** Mobile bars as Android reports them, or {@link #UNKNOWN_LEVEL} when out of range. */
    public static int cellLevel(int level) {
        return level < 0 || level > MAX_LEVEL ? UNKNOWN_LEVEL : level;
    }

    /** How full the signal ring is, or {@link WidgetValues#UNKNOWN_PERCENT}. */
    public static long levelPercent(int level) {
        return level < 0 ? WidgetValues.UNKNOWN_PERCENT : level * 100L / MAX_LEVEL;
    }

    /** Mbps from kbps; one decimal below 10 Mbps so slow links do not read as 0. */
    public static String formatMbps(long kbps) {
        if (kbps <= 0)
            return WidgetValues.UNKNOWN;
        if (kbps < ONE_DECIMAL_BELOW_KBPS)
            return String.format(Locale.ROOT, "%.1f", kbps / (double) KBPS_PER_MBPS);
        return Long.toString(Math.round(kbps / (double) KBPS_PER_MBPS));
    }
}
