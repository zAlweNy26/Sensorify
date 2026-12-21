package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class WidgetValuesTest {

    @Test
    public void showsAPercentOrADashWhenUnknown() {
        assertEquals("84%", WidgetValues.percent(84));
        assertEquals("0%", WidgetValues.percent(0));
        assertEquals("--", WidgetValues.percent(-1));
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

    @Test
    public void showsStepsWithoutAThousandsSeparator() {
        assertEquals("12345", WidgetValues.count(12345));
        assertEquals("0", WidgetValues.count(0));
    }

    @Test
    public void fillsTheStepGaugeByShareOfTheGoalAndStopsAtFull() {
        assertEquals(0, WidgetValues.goalPercent(0, 10_000));
        assertEquals(25, WidgetValues.goalPercent(2_500, 10_000));
        assertEquals(100, WidgetValues.goalPercent(12_000, 10_000));
    }
}
