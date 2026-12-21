package it.alwe.sensorify.widget;

import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.net.NetworkRequest;
import android.os.Build;
import android.util.Log;
import java.util.List;

/**
 * Wakes the network widget when a connection comes into use, so it does not wait for the 30 minute refresh.
 * Android keeps the watch and sends the widget a broadcast for each change: nothing of the app runs between changes,
 * no listener is kept in memory, and it needs only the network state permission the app already has.
 * Android sends these only when a network starts to match, so losing every connection still waits for the next refresh.
 */
final class NetworkWatch {

    private static final String TAG = "NetworkWidget";

    /** The broadcast the widget gets when a watched connection comes into use. */
    static final String ACTION_CHANGED = "it.alwe.sensorify.widget.NETWORK_CHANGED";

    /**
     * One watch: a transport, whether it must be the network in use, and its own request code, because Android replaces
     * a watch registered again with an equal intent.
     */
    record Watch(int transport, boolean inUseOnly, int requestCode) {}

    private NetworkWatch() {}

    /**
     * Wi-Fi when it connects. Mobile data from Android 9 when it becomes the network in use: it often stays connected in
     * the background while Wi-Fi is on, so turning Wi-Fi off brings no new connection, only the switch to the foreground.
     */
    static List<Watch> watches(int sdk) {
        return List.of(
            new Watch(NetworkCapabilities.TRANSPORT_WIFI, false, 1),
            new Watch(NetworkCapabilities.TRANSPORT_CELLULAR, sdk >= Build.VERSION_CODES.P, 2)
        );
    }

    /** Registers the watches. Safe to call on every update: an equal intent replaces the earlier watch. */
    static void start(Context context) {
        ConnectivityManager connectivity = context.getSystemService(ConnectivityManager.class);
        if (connectivity == null)
            return;
        for (Watch watch : watches(Build.VERSION.SDK_INT)) {
            try {
                connectivity.registerNetworkCallback(request(watch), intent(context, watch));
            }
            catch (RuntimeException error) {
                Log.w(TAG, "Network changes cannot be watched; the widget keeps its 30 minute refresh", error);
            }
        }
    }

    /** Removes the watches once the last network widget is gone. */
    static void stop(Context context) {
        ConnectivityManager connectivity = context.getSystemService(ConnectivityManager.class);
        if (connectivity == null)
            return;
        for (Watch watch : watches(Build.VERSION.SDK_INT)) {
            // No intent means this watch was never registered, so there is nothing to remove.
            PendingIntent registered = PendingIntent.getBroadcast(context, watch.requestCode(), changed(context), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_NO_CREATE);
            if (registered == null)
                continue;
            try {
                connectivity.unregisterNetworkCallback(registered);
            }
            catch (RuntimeException error) {
                Log.w(TAG, "Network watch could not be removed", error);
            }
            registered.cancel();
        }
    }

    private static NetworkRequest request(Watch watch) {
        NetworkRequest.Builder builder = new NetworkRequest.Builder().addTransportType(watch.transport());
        if (watch.inUseOnly() && Build.VERSION.SDK_INT >= Build.VERSION_CODES.P)
            builder.addCapability(NetworkCapabilities.NET_CAPABILITY_FOREGROUND);
        return builder.build();
    }

    // Immutable: the widget reads the connection itself, so it needs none of the extras Android would add.
    private static PendingIntent intent(Context context, Watch watch) {
        return PendingIntent.getBroadcast(context, watch.requestCode(), changed(context), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }

    private static Intent changed(Context context) {
        return new Intent(ACTION_CHANGED).setClass(context, NetworkWidgetProvider.class);
    }
}
