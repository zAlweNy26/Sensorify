package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class DailyStepsTest {

    @Test
    public void startsAtZeroOnTheFirstReading() {
        DailySteps.Reading reading = DailySteps.compute(500, "2026-12-21", null, 0);

        assertEquals(0, reading.steps());
        assertEquals("2026-12-21", reading.day());
        assertEquals(500, reading.baseline());
    }

    @Test
    public void countsStepsSinceTheDayBaseline() {
        DailySteps.Reading reading = DailySteps.compute(1800, "2026-12-21", "2026-12-21", 1000);

        assertEquals(800, reading.steps());
        assertEquals(1000, reading.baseline());
    }

    @Test
    public void startsANewBaselineOnANewDay() {
        DailySteps.Reading reading = DailySteps.compute(1500, "2026-12-22", "2026-12-21", 1000);

        assertEquals(0, reading.steps());
        assertEquals("2026-12-22", reading.day());
        assertEquals(1500, reading.baseline());
    }

    @Test
    public void restartsWhenTheCounterWasReset_AfterAReboot() {
        DailySteps.Reading reading = DailySteps.compute(200, "2026-12-21", "2026-12-21", 1000);

        assertEquals(0, reading.steps());
        assertEquals(200, reading.baseline());
    }
}
