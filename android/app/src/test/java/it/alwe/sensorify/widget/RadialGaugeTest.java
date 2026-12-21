package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class RadialGaugeTest {

    @Test
    public void drawsNinetySixDpPerDensityStepAtOneAndTwoTimes() {
        assertEquals(96, RadialGauge.sizePx(1f));
        assertEquals(192, RadialGauge.sizePx(2f));
    }

    @Test
    public void capsTheBitmapOnDenseScreensSoTwoGaugesStayWellUnderTheBinderLimit() {
        assertEquals(RadialGauge.MAX_SIZE_PX, RadialGauge.sizePx(3f));
        assertEquals(RadialGauge.MAX_SIZE_PX, RadialGauge.sizePx(4f));
    }
}
