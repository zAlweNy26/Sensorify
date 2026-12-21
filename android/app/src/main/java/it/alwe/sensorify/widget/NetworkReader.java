package it.alwe.sensorify.widget;

import android.content.Context;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.net.wifi.WifiInfo;
import android.net.wifi.WifiManager;
import android.os.Build;
import android.telephony.SignalStrength;
import android.telephony.SubscriptionManager;
import android.telephony.TelephonyManager;
import android.util.Log;
import it.alwe.sensorify.R;
import java.util.function.Consumer;
import java.util.function.IntSupplier;
import java.util.function.Supplier;

/** Reads the active connection once per widget update. Nothing keeps listening afterwards. */
final class NetworkReader {

    private static final String TAG = "NetworkWidget";

    /** The kind of connection: the label on top, and the name a screen reader gives its speed, kind included. */
    enum Kind {
        NONE(R.string.widget_network_label, R.string.widget_network_estimate),
        WIFI(R.string.widget_network_wifi, R.string.widget_network_wifi_speed),
        MOBILE(R.string.widget_network_mobile, R.string.widget_network_mobile_speed),
        OTHER(R.string.widget_network_label, R.string.widget_network_estimate);

        final int labelRes;
        final int speedRes;

        Kind(int labelRes, int speedRes) {
            this.labelRes = labelRes;
            this.speedRes = speedRes;
        }
    }

    /**
     * One reading. {@code kbps} is 0 or less and {@code level} is {@link NetworkValues#UNKNOWN_LEVEL} when
     * unknown; {@code hintRes} says why, or is {@link WidgetText#NO_HINT}.
     */
    record Reading(Kind kind, long kbps, int level, int hintRes) {}

    private NetworkReader() {}

    /** The connection a reading is about. Wi-Fi comes first, as Android routes over it when both are up. */
    enum Transport { NONE, WIFI, CELLULAR, OTHER }

    static Reading read(Context context) {
        return guarded(() -> readActive(context), error -> Log.w(TAG, "Network state is not readable", error));
    }

    /** The reading, or "No details." when Android refuses or fails the read. */
    static Reading guarded(Supplier<Reading> read, Consumer<RuntimeException> log) {
        try {
            return read.get();
        }
        catch (RuntimeException error) {
            log.accept(error);
            return unknown(R.string.widget_network_hint_unavailable);
        }
    }

    static Transport transport(boolean connected, boolean wifi, boolean cellular) {
        if (!connected)
            return Transport.NONE;
        if (wifi)
            return Transport.WIFI;
        return cellular ? Transport.CELLULAR : Transport.OTHER;
    }

    private static Reading readActive(Context context) {
        ConnectivityManager connectivity = context.getSystemService(ConnectivityManager.class);
        Network active = connectivity == null ? null : connectivity.getActiveNetwork();
        NetworkCapabilities caps = active == null ? null : connectivity.getNetworkCapabilities(active);
        Transport transport = caps == null
            ? Transport.NONE
            : transport(true, caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI), caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR));
        return switch (transport) {
            case NONE -> offline();
            case WIFI -> wifi(wifiInfo(context, caps));
            case CELLULAR -> cellular(caps.getLinkDownstreamBandwidthKbps(), Build.VERSION.SDK_INT, () -> mobileLevel(context),
                error -> Log.w(TAG, "Mobile signal is not readable", error));
            case OTHER -> other(caps.getLinkDownstreamBandwidthKbps());
        };
    }

    private static Reading wifi(WifiInfo info) {
        return info == null ? wifi(0, NetworkValues.INVALID_RSSI) : wifi(info.getLinkSpeed(), info.getRssi());
    }

    /**
     * Mobile data. Before Android 9 there is no API for the signal. A failed signal read only blanks the signal:
     * the speed comes from the capabilities, which were already read.
     */
    static Reading cellular(long kbps, int sdk, IntSupplier level, Consumer<RuntimeException> log) {
        if (sdk < Build.VERSION_CODES.P)
            return oldMobile(kbps);
        try {
            return mobile(kbps, level.getAsInt());
        }
        catch (RuntimeException error) {
            log.accept(error);
            return mobile(kbps, NetworkValues.UNKNOWN_LEVEL);
        }
    }

    static Reading offline() {
        return unknown(R.string.widget_network_hint_offline);
    }

    /** Wi-Fi from the link speed in Mbps and the RSSI in dBm; either may be missing. */
    static Reading wifi(int linkMbps, int rssi) {
        long kbps = linkMbps > 0 ? linkMbps * NetworkValues.KBPS_PER_MBPS : 0;
        return new Reading(Kind.WIFI, kbps, NetworkValues.wifiLevel(rssi), WidgetText.NO_HINT);
    }

    /** Mobile data from Android 9: the estimated speed and the level Android reports. */
    static Reading mobile(long kbps, int level) {
        return new Reading(Kind.MOBILE, kbps, NetworkValues.cellLevel(level), WidgetText.NO_HINT);
    }

    /** Mobile data before Android 9, which has no API for the signal: the speed stays, the signal says why it is missing. */
    static Reading oldMobile(long kbps) {
        return new Reading(Kind.MOBILE, kbps, NetworkValues.UNKNOWN_LEVEL, R.string.widget_network_hint_old_android);
    }

    /** VPN, Ethernet and the rest: the estimated speed and an empty ring. */
    static Reading other(long kbps) {
        return new Reading(Kind.OTHER, kbps, NetworkValues.UNKNOWN_LEVEL, WidgetText.NO_HINT);
    }

    private static Reading unknown(int hintRes) {
        return new Reading(Kind.NONE, 0, NetworkValues.UNKNOWN_LEVEL, hintRes);
    }

    // Android 12 moved WifiInfo onto the capabilities, but behind a VPN it is missing there, so fall back.
    @SuppressWarnings("deprecation")
    private static WifiInfo wifiInfo(Context context, NetworkCapabilities caps) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && caps.getTransportInfo() instanceof WifiInfo info)
            return info;
        WifiManager wifi = context.getApplicationContext().getSystemService(WifiManager.class);
        return wifi == null ? null : wifi.getConnectionInfo();
    }

    /** The raw level Android reports for the data SIM, or {@link NetworkValues#UNKNOWN_LEVEL}; it throws when Android refuses. */
    private static int mobileLevel(Context context) {
        TelephonyManager telephony = context.getSystemService(TelephonyManager.class);
        if (telephony == null || Build.VERSION.SDK_INT < Build.VERSION_CODES.P)
            return NetworkValues.UNKNOWN_LEVEL;
        int dataSim = SubscriptionManager.getDefaultDataSubscriptionId();
        if (dataSim != SubscriptionManager.INVALID_SUBSCRIPTION_ID)
            telephony = telephony.createForSubscriptionId(dataSim);
        SignalStrength signal = telephony.getSignalStrength();
        return signal == null ? NetworkValues.UNKNOWN_LEVEL : signal.getLevel();
    }
}
