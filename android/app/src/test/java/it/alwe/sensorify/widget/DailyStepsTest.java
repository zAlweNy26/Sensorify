package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class DailyStepsTest {

    private static final long BOOT = 1_000_000_000L;
    private static final String DAY = "2026-12-21";

    @Test
    public void startsAtZeroOnTheFirstReading() {
        DailySteps.Reading reading = DailySteps.compute(
            new DailySteps.Now(500, DAY, BOOT),
            new DailySteps.Stored(null, 0, 0)
        );

        assertEquals(0, reading.steps());
        assertEquals(DAY, reading.day());
        assertEquals(500, reading.baseline());
    }

    @Test
    public void countsStepsSinceTheDayBaseline() {
        DailySteps.Reading reading = DailySteps.compute(
            new DailySteps.Now(1800, DAY, BOOT),
            new DailySteps.Stored(DAY, 1000, BOOT)
        );

        assertEquals(800, reading.steps());
        assertEquals(1000, reading.baseline());
    }

    @Test
    public void startsANewBaselineOnANewDay() {
        DailySteps.Reading reading = DailySteps.compute(
            new DailySteps.Now(1500, "2026-12-22", BOOT),
            new DailySteps.Stored(DAY, 1000, BOOT)
        );

        assertEquals(0, reading.steps());
        assertEquals("2026-12-22", reading.day());
        assertEquals(1500, reading.baseline());
    }

    @Test
    public void restartsWhenTheCounterIsBelowTheBaseline() {
        DailySteps.Reading reading = DailySteps.compute(
            new DailySteps.Now(200, DAY, BOOT),
            new DailySteps.Stored(DAY, 1000, BOOT)
        );

        assertEquals(0, reading.steps());
        assertEquals(200, reading.baseline());
    }

    @Test
    public void restartsAfterARebootEvenWhenTheCounterPassedTheBaseline() {
        long afterReboot = BOOT + 3_600_000L;

        DailySteps.Reading reading = DailySteps.compute(
            new DailySteps.Now(1500, DAY, afterReboot),
            new DailySteps.Stored(DAY, 1000, BOOT)
        );

        assertEquals(0, reading.steps());
        assertEquals(1500, reading.baseline());
    }

    @Test
    public void keepsTheCountAcrossASmallClockAdjustment() {
        DailySteps.Reading reading = DailySteps.compute(
            new DailySteps.Now(1800, DAY, BOOT + 2_000L),
            new DailySteps.Stored(DAY, 1000, BOOT)
        );

        assertEquals(800, reading.steps());
    }

    @Test
    public void keepsTheCountAtTheBootToleranceLimit() {
        DailySteps.Reading reading = DailySteps.compute(
            new DailySteps.Now(1800, DAY, BOOT + 5_000L),
            new DailySteps.Stored(DAY, 1000, BOOT)
        );

        assertEquals(800, reading.steps());
    }

    @Test
    public void restartsJustPastTheBootToleranceLimit() {
        DailySteps.Reading reading = DailySteps.compute(
            new DailySteps.Now(1800, DAY, BOOT + 5_001L),
            new DailySteps.Stored(DAY, 1000, BOOT)
        );

        assertEquals(0, reading.steps());
        assertEquals(1800, reading.baseline());
    }
}
