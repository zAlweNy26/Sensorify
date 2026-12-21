package it.alwe.sensorify.widget;

/**
 * Where a value sits in a ring gauge, in parts of the ring's size, so the digits grow with the ring on a larger widget.
 * The value is drawn into the ring's bitmap instead of a TextView: a launcher inflates a widget with a restricted context,
 * and TextView ignores a bundled font there (TextView loads fontFamily only when the context is not restricted), so DSEG7
 * showed only where the app itself inflated the layout, as in the Android Studio preview.
 */
final class GaugeText {

    // At a widget's minimum size the ring is 66dp: a box of 42 x 17dp in its middle, with digits up to 15dp tall
    // (smaller by owner request, 2026-12-21; 42dp keeps five digits at 9dp or more in the smallest ring).
    private static final float RING_AT_MIN = 66f;
    static final float BOX_WIDTH = 42f / RING_AT_MIN;
    static final float BOX_HEIGHT = 17f / RING_AT_MIN;
    static final float MAX_SIZE = 15f / RING_AT_MIN;

    private GaugeText() {}

    /**
     * The text size for a value in a ring {@code ring} wide: the largest that fits the box, up to MAX_SIZE.
     * {@code widthPerSize} and {@code heightPerSize} are the value's width and height at text size 1.
     */
    static float fitSize(float ring, float widthPerSize, float heightPerSize) {
        float byWidth = BOX_WIDTH * ring / widthPerSize;
        float byHeight = BOX_HEIGHT * ring / heightPerSize;
        return Math.min(MAX_SIZE * ring, Math.min(byWidth, byHeight));
    }

    /** A value split for drawing: DSEG7 has no percent sign, so the sign is drawn apart in the system font. */
    record Parts(String digits, String sign) {

        static Parts of(String text) {
            return text.endsWith("%") ? new Parts(text.substring(0, text.length() - 1), "%") : new Parts(text, "");
        }
    }
}
