package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;

import android.net.NetworkCapabilities;
import java.util.List;
import org.junit.Test;

public class NetworkWatchTest {

    @Test
    public void wakesTheWidgetWhenWifiConnectsOrMobileDataBecomesTheNetworkInUse() {
        assertEquals(
            List.of(
                new NetworkWatch.Watch(NetworkCapabilities.TRANSPORT_WIFI, false, 1),
                new NetworkWatch.Watch(NetworkCapabilities.TRANSPORT_CELLULAR, true, 2)
            ),
            NetworkWatch.watches(28)
        );
    }

    @Test
    public void beforeAndroidNineWakesWhenMobileDataConnects() {
        assertEquals(
            List.of(
                new NetworkWatch.Watch(NetworkCapabilities.TRANSPORT_WIFI, false, 1),
                new NetworkWatch.Watch(NetworkCapabilities.TRANSPORT_CELLULAR, false, 2)
            ),
            NetworkWatch.watches(27)
        );
    }
}
