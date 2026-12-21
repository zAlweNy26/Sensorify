package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class WidgetValuesTest {

    @Test
    public void showsAPercentOrADashWhenUnknown() {
        assertEquals("84%", WidgetValues.formatPercent(84));
        assertEquals("0%", WidgetValues.formatPercent(0));
        assertEquals("--", WidgetValues.formatPercent(WidgetValues.UNKNOWN_PERCENT));
    }

    @Test
    public void countsTheUsedShareOfStorageOrMemory() {
        assertEquals(75, WidgetValues.usedPercent(1000, 250));
        assertEquals(0, WidgetValues.usedPercent(1000, 1000));
    }

    @Test
    public void keepsTheUsedShareBetweenEmptyAndFull() {
        assertEquals(0, WidgetValues.usedPercent(1000, 1200));
        assertEquals(100, WidgetValues.usedPercent(1000, -200));
    }

    @Test
    public void givesAUnknownValueWhenTheTotalIsMissing() {
        assertEquals(WidgetValues.UNKNOWN_PERCENT, WidgetValues.usedPercent(0, 0));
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

    @Test
    public void sweepsThreeQuartersOfACircleWhenFull() {
        assertEquals(270f, WidgetValues.sweepDegrees(100), 0.001f);
        assertEquals(135f, WidgetValues.sweepDegrees(50), 0.001f);
        assertEquals(0f, WidgetValues.sweepDegrees(0), 0.001f);
    }

    @Test
    public void keepsTheSweepInsideTheRing() {
        assertEquals(270f, WidgetValues.sweepDegrees(150), 0.001f);
        assertEquals(0f, WidgetValues.sweepDegrees(WidgetValues.UNKNOWN_PERCENT), 0.001f);
    }
}
