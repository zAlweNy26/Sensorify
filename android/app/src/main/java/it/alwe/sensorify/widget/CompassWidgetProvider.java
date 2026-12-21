package it.alwe.sensorify.widget;

import it.alwe.sensorify.R;

public class CompassWidgetProvider extends ShortcutWidgetProvider {

    @Override
    protected String route() {
        return "sensor/absoluteOrientation";
    }

    @Override
    protected int iconRes() {
        return R.drawable.ic_widget_compass;
    }

    @Override
    protected int labelRes() {
        return R.string.widget_compass_label;
    }

    @Override
    protected int descriptionRes() {
        return R.string.widget_compass_description;
    }
}
