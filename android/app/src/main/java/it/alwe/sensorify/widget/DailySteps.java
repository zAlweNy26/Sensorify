package it.alwe.sensorify.widget;

/**
 * The step counter counts from the last reboot. The widget keeps the counter value of the first
 * reading each day, so the steps of today are the difference from it.
 */
public final class DailySteps {

    private DailySteps() {}

    /** The steps shown, and the values to store for the next reading. */
    public record Reading(long steps, String day, long baseline) {}

    /**
     * A new day, a missing baseline or a counter below the baseline (after a reboot) starts again
     * from this reading, so the steps show zero rather than a wrong number.
     */
    public static Reading compute(long counter, String today, String storedDay, long storedBaseline) {
        boolean restart = !today.equals(storedDay) || counter < storedBaseline;
        if (restart)
            return new Reading(0, today, counter);
        return new Reading(counter - storedBaseline, today, storedBaseline);
    }
}
