package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class WidgetValuesTest {

    @Test
    public void showsAPercentOrADashWhenUnknown() {
        assertEquals("84%", WidgetValues.percent(84));
        assertEquals("0%", WidgetValues.percent(0));
        assertEquals("—", WidgetValues.percent(-1));
    }

    @Test
    public void countsTheUsedShareOfStorage() {
        assertEquals(75, WidgetValues.usedPercent(1000, 250));
        assertEquals(0, WidgetValues.usedPercent(1000, 1000));
    }

    @Test
    public void givesAUnknownValueWhenTheTotalIsMissing() {
        assertEquals(-1, WidgetValues.usedPercent(0, 0));
    }
}
