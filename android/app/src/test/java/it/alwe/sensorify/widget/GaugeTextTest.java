package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class GaugeTextTest {

    private static final float RING_AT_MIN = 66f;

    @Test
    public void growsAShortValueToTheLargestSize() {
        // "433" is 2.448 em wide in DSEG7: it would fit at 17.2dp, so the 15dp cap holds.
        assertEquals(15f, GaugeText.fitSize(RING_AT_MIN, 2.448f, 1f), 0.01f);
    }

    @Test
    public void shrinksAWideValueToTheBoxWidth() {
        // "6240" is 3.264 em wide: 42dp / 3.264.
        assertEquals(12.87f, GaugeText.fitSize(RING_AT_MIN, 3.264f, 1f), 0.01f);
    }

    @Test
    public void shrinksATallValueToTheBoxHeight() {
        assertEquals(13.6f, GaugeText.fitSize(RING_AT_MIN, 1f, 1.25f), 0.01f);
    }

    @Test
    public void growsWithTheRingSoALargerWidgetShowsLargerDigits() {
        assertEquals(30f, GaugeText.fitSize(2 * RING_AT_MIN, 2.448f, 1f), 0.01f);
        assertEquals(25.74f, GaugeText.fitSize(2 * RING_AT_MIN, 3.264f, 1f), 0.01f);
    }

    @Test
    public void drawsThePercentSignApartBecauseDseg7HasNone() {
        assertEquals(new GaugeText.Parts("62", "%"), GaugeText.Parts.of("62%"));
        assertEquals(new GaugeText.Parts("100", "%"), GaugeText.Parts.of(WidgetValues.formatPercent(100)));
    }

    @Test
    public void keepsDigitsAndTheDashWhole() {
        assertEquals(new GaugeText.Parts("6240", ""), GaugeText.Parts.of("6240"));
        assertEquals(new GaugeText.Parts("--", ""), GaugeText.Parts.of(WidgetValues.UNKNOWN));
    }
}
