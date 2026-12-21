package it.alwe.sensorify.widget;

import it.alwe.sensorify.R;

public class LevelWidgetProvider extends ShortcutWidgetProvider {

    @Override
    protected String route() {
        return "sensor/accelerometer";
    }

    @Override
    protected int iconRes() {
        return R.drawable.ic_widget_level;
    }

    @Override
    protected int labelRes() {
        return R.string.widget_level_label;
    }

    @Override
    protected int descriptionRes() {
        return R.string.widget_level_description;
    }
}
