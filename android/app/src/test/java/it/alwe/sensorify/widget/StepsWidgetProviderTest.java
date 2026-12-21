package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class StepsWidgetProviderTest {

    private static final String TODAY = "2026-12-21";
    private static final long BOOT = 1_000_000;
    private static final DailySteps.Stored MORNING = new DailySteps.Stored(TODAY, 4000, BOOT);

    private static DailySteps.Stored saved(StepsWidgetProvider.Counted counted) {
        DailySteps.Reading reading = counted.reading();
        return new DailySteps.Stored(reading.day(), reading.baseline(), reading.bootMillis());
    }

    @Test
    public void aNewerReadingMovesTheCountForward() {
        StepsWidgetProvider.CounterReading none = new StepsWidgetProvider.CounterReading(0, 0);
        StepsWidgetProvider.Counted first = StepsWidgetProvider.count(none, new StepsWidgetProvider.CounterReading(1, 4950), MORNING, TODAY, BOOT);
        StepsWidgetProvider.Counted second = StepsWidgetProvider.count(first.latest(), new StepsWidgetProvider.CounterReading(2, 5000), saved(first), TODAY, BOOT);

        assertEquals(950, first.reading().steps());
        assertEquals(1000, second.reading().steps());
    }

    @Test
    public void anOlderReadingThatReachesTheLockAfterANewerOneDoesNotMoveTheCountBack() {
        StepsWidgetProvider.CounterReading none = new StepsWidgetProvider.CounterReading(0, 0);
        StepsWidgetProvider.Counted newer = StepsWidgetProvider.count(none, new StepsWidgetProvider.CounterReading(2, 5000), MORNING, TODAY, BOOT);
        StepsWidgetProvider.Counted late = StepsWidgetProvider.count(newer.latest(), new StepsWidgetProvider.CounterReading(1, 4950), saved(newer), TODAY, BOOT);

        assertEquals(1000, late.reading().steps());
        assertEquals(newer.latest(), late.latest());
    }

    @Test
    public void anOlderReadingThatArrivesLateCannotRestartTheFirstCountOfTheDay() {
        StepsWidgetProvider.CounterReading none = new StepsWidgetProvider.CounterReading(0, 0);
        DailySteps.Stored yesterday = new DailySteps.Stored("2026-12-20", 3000, BOOT);
        StepsWidgetProvider.Counted newer = StepsWidgetProvider.count(none, new StepsWidgetProvider.CounterReading(2, 5000), yesterday, TODAY, BOOT);
        StepsWidgetProvider.Counted late = StepsWidgetProvider.count(newer.latest(), new StepsWidgetProvider.CounterReading(1, 4950), saved(newer), TODAY, BOOT);

        assertEquals(5000, late.reading().baseline());
        assertEquals(0, late.reading().steps());
    }
}
