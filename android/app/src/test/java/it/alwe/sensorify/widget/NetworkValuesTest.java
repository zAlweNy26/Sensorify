package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class NetworkValuesTest {

    @Test
    public void mapsWifiSignalToFiveLevelsLikeTheAndroidDefault() {
        assertEquals(0, NetworkValues.wifiLevel(-100));
        assertEquals(0, NetworkValues.wifiLevel(-95));
        assertEquals(1, NetworkValues.wifiLevel(-88));
        assertEquals(2, NetworkValues.wifiLevel(-75));
        assertEquals(3, NetworkValues.wifiLevel(-60));
        assertEquals(4, NetworkValues.wifiLevel(-55));
        assertEquals(4, NetworkValues.wifiLevel(-30));
    }

    @Test
    public void treatsAMissingWifiSignalAsUnknown() {
        assertEquals(NetworkValues.UNKNOWN_LEVEL, NetworkValues.wifiLevel(NetworkValues.INVALID_RSSI));
        assertEquals(NetworkValues.UNKNOWN_LEVEL, NetworkValues.wifiLevel(0));
    }

    @Test
    public void keepsMobileLevelsFromZeroToFourAndElseUnknown() {
        assertEquals(0, NetworkValues.cellLevel(0));
        assertEquals(4, NetworkValues.cellLevel(4));
        assertEquals(NetworkValues.UNKNOWN_LEVEL, NetworkValues.cellLevel(5));
        assertEquals(NetworkValues.UNKNOWN_LEVEL, NetworkValues.cellLevel(-1));
    }

    @Test
    public void fillsTheRingByLevel() {
        assertEquals(0, NetworkValues.levelPercent(0));
        assertEquals(75, NetworkValues.levelPercent(3));
        assertEquals(100, NetworkValues.levelPercent(4));
        assertEquals(WidgetValues.UNKNOWN_PERCENT, NetworkValues.levelPercent(NetworkValues.UNKNOWN_LEVEL));
    }

    @Test
    public void showsOneDecimalBelowTenMbpsAndWholeNumbersAbove() {
        assertEquals("0.5", NetworkValues.formatMbps(500));
        assertEquals("4.5", NetworkValues.formatMbps(4_520));
        assertEquals("10", NetworkValues.formatMbps(10_000));
        assertEquals("433", NetworkValues.formatMbps(433_000));
        assertEquals("1201", NetworkValues.formatMbps(1_200_600));
    }

    @Test
    public void showsADashWhenTheSpeedIsUnknown() {
        assertEquals("--", NetworkValues.formatMbps(0));
        assertEquals("--", NetworkValues.formatMbps(-1));
    }
}
