package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;

import it.alwe.sensorify.R;
import org.junit.Test;

public class WidgetTextTest {

    @Test
    public void readsTheValuesAndTheHintBeforeWhatATapOpens() {
        assertEquals(
            "Steps today: 4200 of 10,000. Opens Sensorify.",
            WidgetText.sentences("Steps today: 4200 of 10,000", "Opens Sensorify.")
        );
    }

    @Test
    public void keepsTheEndOfASentenceThatHasOne() {
        assertEquals(
            "Android 9+ only. Not connected. Opens Connection in Sensorify.",
            WidgetText.sentences("Android 9+ only.", "Not connected", "Opens Connection in Sensorify.")
        );
    }

    @Test
    public void showsAKnownValueInTheAccentAndAnUnknownOneMuted() {
        assertEquals(R.color.widget_accent, new WidgetText.Value(R.string.widget_steps_label, "4200", "4200 of 10,000").colorRes());
        assertEquals(R.color.widget_muted, new WidgetText.Value(R.string.widget_steps_label, WidgetValues.UNKNOWN, null).colorRes());
    }

    @Test
    public void skipsMissingAndEmptyParts() {
        assertEquals("Opens Sensorify.", WidgetText.sentences(null, " ", "Opens Sensorify."));
    }
}
