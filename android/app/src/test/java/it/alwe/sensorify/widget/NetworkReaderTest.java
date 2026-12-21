package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;

import it.alwe.sensorify.R;
import java.util.ArrayList;
import java.util.List;
import org.junit.Test;

public class NetworkReaderTest {

    private static NetworkReader.Reading reading(NetworkReader.Kind kind, long kbps, int level, int hintRes) {
        return new NetworkReader.Reading(kind, kbps, level, hintRes);
    }

    @Test
    public void wifiShowsTheLinkSpeedAndTheRssiLevel() {
        assertEquals(
            reading(NetworkReader.Kind.WIFI, 433_000, NetworkValues.wifiLevel(-60), WidgetText.NO_HINT),
            NetworkReader.wifi(433, -60)
        );
    }

    @Test
    public void wifiWithoutDetailsShowsDashes() {
        assertEquals(
            reading(NetworkReader.Kind.WIFI, 0, NetworkValues.UNKNOWN_LEVEL, WidgetText.NO_HINT),
            NetworkReader.wifi(-1, NetworkValues.INVALID_RSSI)
        );
    }

    @Test
    public void mobileShowsTheEstimateAndTheReportedLevel() {
        assertEquals(
            reading(NetworkReader.Kind.MOBILE, 25_000, 3, WidgetText.NO_HINT),
            NetworkReader.mobile(25_000, 3)
        );
        assertEquals(NetworkValues.UNKNOWN_LEVEL, NetworkReader.mobile(25_000, 9).level());
    }

    @Test
    public void mobileBeforeAndroidNineKeepsTheSpeedAndExplainsTheMissingSignal() {
        assertEquals(
            reading(NetworkReader.Kind.MOBILE, 5_000, NetworkValues.UNKNOWN_LEVEL, R.string.widget_network_hint_old_android),
            NetworkReader.oldMobile(5_000)
        );
    }

    @Test
    public void otherNetworksShowTheEstimateWithAnEmptyRing() {
        assertEquals(
            reading(NetworkReader.Kind.OTHER, 8_000, NetworkValues.UNKNOWN_LEVEL, WidgetText.NO_HINT),
            NetworkReader.other(8_000)
        );
    }

    @Test
    public void noConnectionSaysNotConnected() {
        assertEquals(
            reading(NetworkReader.Kind.NONE, 0, NetworkValues.UNKNOWN_LEVEL, R.string.widget_network_hint_offline),
            NetworkReader.offline()
        );
    }

    @Test
    public void aRefusedReadIsLoggedAndSaysDetailsNotAvailable() {
        List<RuntimeException> logged = new ArrayList<>();

        NetworkReader.Reading refused = NetworkReader.guarded(() -> { throw new SecurityException("denied"); }, logged::add);

        assertEquals(
            reading(NetworkReader.Kind.NONE, 0, NetworkValues.UNKNOWN_LEVEL, R.string.widget_network_hint_unavailable),
            refused
        );
        assertEquals(1, logged.size());
    }

    @Test
    public void anAllowedReadPassesThrough() {
        List<RuntimeException> logged = new ArrayList<>();

        assertEquals(NetworkReader.other(1), NetworkReader.guarded(() -> NetworkReader.other(1), logged::add));
        assertEquals(0, logged.size());
    }

    @Test
    public void anyFailedReadSaysDetailsNotAvailable() {
        List<RuntimeException> logged = new ArrayList<>();

        NetworkReader.Reading failed = NetworkReader.guarded(() -> { throw new IllegalStateException("service gone"); }, logged::add);

        assertEquals(R.string.widget_network_hint_unavailable, failed.hintRes());
        assertEquals(1, logged.size());
    }

    @Test
    public void picksTheTransportWithWifiBeforeMobileData() {
        assertEquals(NetworkReader.Transport.NONE, NetworkReader.transport(false, true, true));
        assertEquals(NetworkReader.Transport.WIFI, NetworkReader.transport(true, true, true));
        assertEquals(NetworkReader.Transport.WIFI, NetworkReader.transport(true, true, false));
        assertEquals(NetworkReader.Transport.CELLULAR, NetworkReader.transport(true, false, true));
        assertEquals(NetworkReader.Transport.OTHER, NetworkReader.transport(true, false, false));
    }

    @Test
    public void mobileDataBeforeAndroidNineNeverAsksForTheSignal() {
        List<RuntimeException> logged = new ArrayList<>();

        NetworkReader.Reading old = NetworkReader.cellular(5_000, 27, () -> { throw new AssertionError("asked"); }, logged::add);

        assertEquals(NetworkReader.oldMobile(5_000), old);
        assertEquals(0, logged.size());
    }

    @Test
    public void mobileDataFromAndroidNineShowsTheReportedSignal() {
        List<RuntimeException> logged = new ArrayList<>();

        assertEquals(NetworkReader.mobile(25_000, 3), NetworkReader.cellular(25_000, 28, () -> 3, logged::add));
        assertEquals(0, logged.size());
    }

    @Test
    public void aRefusedSignalKeepsTheSpeedAndShowsADashForTheSignal() {
        List<RuntimeException> logged = new ArrayList<>();

        NetworkReader.Reading reading = NetworkReader.cellular(25_000, 28, () -> { throw new SecurityException("phone state"); }, logged::add);

        assertEquals(reading(NetworkReader.Kind.MOBILE, 25_000, NetworkValues.UNKNOWN_LEVEL, WidgetText.NO_HINT), reading);
        assertEquals(1, logged.size());
    }
}
