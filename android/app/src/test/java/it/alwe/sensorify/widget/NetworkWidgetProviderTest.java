package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;

import android.appwidget.AppWidgetManager;
import it.alwe.sensorify.R;
import java.util.ArrayList;
import java.util.List;
import org.junit.Test;

public class NetworkWidgetProviderTest {

    @Test
    public void picksTheBarsImageThatLightsOneBarPerLevel() {
        assertEquals(R.drawable.widget_signal_0, NetworkWidgetProvider.barsDrawable(0));
        assertEquals(R.drawable.widget_signal_1, NetworkWidgetProvider.barsDrawable(1));
        assertEquals(R.drawable.widget_signal_2, NetworkWidgetProvider.barsDrawable(2));
        assertEquals(R.drawable.widget_signal_3, NetworkWidgetProvider.barsDrawable(3));
        assertEquals(R.drawable.widget_signal_4, NetworkWidgetProvider.barsDrawable(4));
    }

    @Test
    public void lightsNoBarsWhenTheLevelIsUnknownAndAllBarsAboveTheTop() {
        assertEquals(R.drawable.widget_signal_0, NetworkWidgetProvider.barsDrawable(NetworkValues.UNKNOWN_LEVEL));
        assertEquals(R.drawable.widget_signal_4, NetworkWidgetProvider.barsDrawable(5));
    }

    @Test
    public void theNetworkChangeBroadcastOnlyRedrawsSoItCannotRegisterTheWatchAgain() {
        List<String> ran = new ArrayList<>();

        NetworkWidgetProvider.receive(NetworkWatch.ACTION_CHANGED, () -> ran.add("redraw"), () -> ran.add("standard"));

        assertEquals(List.of("redraw"), ran);
    }

    // The standard handling calls onUpdate for an update, and onUpdate registers the watch.
    @Test
    public void everyOtherBroadcastGetsTheStandardHandling() {
        List<String> ran = new ArrayList<>();

        NetworkWidgetProvider.receive(AppWidgetManager.ACTION_APPWIDGET_UPDATE, () -> ran.add("redraw"), () -> ran.add("standard"));
        NetworkWidgetProvider.receive(null, () -> ran.add("redraw"), () -> ran.add("standard"));

        assertEquals(List.of("standard", "standard"), ran);
    }
}
