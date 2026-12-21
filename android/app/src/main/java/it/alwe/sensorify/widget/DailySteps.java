package it.alwe.sensorify.widget;

/**
 * The step counter counts from the last reboot. The widget keeps the counter value of the first
 * reading each day, so the steps of today are the difference from it.
 */
public final class DailySteps {

    /** Boot estimates this close are the same boot. Reading the wall clock and the uptime twice leaves this much jitter. */
    private static final long BOOT_TOLERANCE_MS = 5_000;

    private DailySteps() {}

    /** The counter, the day and the estimated boot time (wall clock minus time since boot) of one reading. */
    public record Now(long counter, String day, long bootMillis) {}

    /** What the widget stored after the previous reading. */
    public record Stored(String day, long baseline, long bootMillis) {}

    /** The steps shown, and the values to store for the next reading. */
    public record Reading(long steps, String day, long baseline, long bootMillis) {}

    /**
     * A new day, a reboot, or a counter below the stored baseline starts again from this reading,
     * so the steps show zero rather than a wrong number.
     */
    public static Reading compute(Now now, Stored stored) {
        boolean rebooted = Math.abs(now.bootMillis() - stored.bootMillis()) > BOOT_TOLERANCE_MS;
        boolean restart = !now.day().equals(stored.day()) || now.counter() < stored.baseline() || rebooted;
        if (restart)
            return new Reading(0, now.day(), now.counter(), now.bootMillis());
        return new Reading(now.counter() - stored.baseline(), now.day(), stored.baseline(), now.bootMillis());
    }
}
