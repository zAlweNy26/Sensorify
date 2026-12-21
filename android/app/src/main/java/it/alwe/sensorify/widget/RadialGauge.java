package it.alwe.sensorify.widget;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.widget.RemoteViews;
import it.alwe.sensorify.R;

/**
 * A ring gauge open at the bottom, filled from 0 to 100, with its value in the middle; an unknown percent (negative)
 * leaves the ring empty. Ring and value are one bitmap drawn here, in the app: RemoteViews cannot change how much of a
 * drawable is shown, and the launcher would draw a value TextView in the system font (see {@link GaugeText}).
 * The ring pictures in drawable-xxhdpi (widget_gauge_unknown, preview_gauge_*) are drawn with the same geometry.
 */
record RadialGauge(int imageId, long percent) {

    private static final float SIZE_DP = 96f;
    // One update carries every bitmap through a Binder buffer of about 1 MB shared by the process.
    // Uncapped, a 96dp ring at xxxhdpi is 384 px (590 KB); capped, two rings stay near 512 KB.
    static final int MAX_SIZE_PX = 256;
    private static final float STROKE_RATIO = 0.1f;
    // 135 degrees is the lower left; the ring runs clockwise over the top to the lower right.
    private static final float START_DEGREES = 135f;
    // Text is measured at this size and scaled, which is steadier than measuring at size 1.
    private static final float MEASURE_SIZE = 100f;

    /** Draws the ring with {@code value} in its middle, in the same bitmap, so no extra memory goes to the value. */
    void applyTo(Context context, RemoteViews views, WidgetText.Value value) {
        views.setImageViewBitmap(imageId, draw(context, value));
    }

    static int sizePx(float density) {
        return Math.min(MAX_SIZE_PX, Math.round(SIZE_DP * density));
    }

    private Bitmap draw(Context context, WidgetText.Value value) {
        int size = sizePx(context.getResources().getDisplayMetrics().density);
        Bitmap bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);
        float stroke = size * STROKE_RATIO;
        RectF ring = new RectF(stroke / 2, stroke / 2, size - stroke / 2, size - stroke / 2);
        Paint paint = strokePaint(stroke);
        paint.setColor(context.getColor(R.color.widget_track));
        canvas.drawArc(ring, START_DEGREES, WidgetValues.ARC_DEGREES, false, paint);
        float sweep = WidgetValues.sweepDegrees(percent);
        if (sweep > 0) {
            paint.setColor(context.getColor(R.color.widget_accent));
            canvas.drawArc(ring, START_DEGREES, sweep, false, paint);
        }
        drawValue(context, canvas, size, value);
        return bitmap;
    }

    /** The value centred in the ring: digits in DSEG7, a percent sign in the system font on the same baseline. */
    private static void drawValue(Context context, Canvas canvas, int size, WidgetText.Value value) {
        GaugeText.Parts parts = GaugeText.Parts.of(value.text());
        int color = context.getColor(value.colorRes());
        Paint digits = textPaint(context.getResources().getFont(R.font.dseg7_classic_bold), color);
        Paint sign = textPaint(Typeface.DEFAULT, color);
        Paint.FontMetrics metrics = digits.getFontMetrics();
        float width = (digits.measureText(parts.digits()) + sign.measureText(parts.sign())) / MEASURE_SIZE;
        float height = (metrics.descent - metrics.ascent) / MEASURE_SIZE;
        float textSize = GaugeText.fitSize(size, width, height);
        digits.setTextSize(textSize);
        sign.setTextSize(textSize);
        metrics = digits.getFontMetrics();
        float left = (size - width * textSize) / 2;
        float baseline = size / 2f - (metrics.ascent + metrics.descent) / 2;
        canvas.drawText(parts.digits(), left, baseline, digits);
        canvas.drawText(parts.sign(), left + digits.measureText(parts.digits()), baseline, sign);
    }

    private static Paint textPaint(Typeface typeface, int color) {
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        paint.setTypeface(typeface);
        paint.setColor(color);
        paint.setTextSize(MEASURE_SIZE);
        return paint;
    }

    private static Paint strokePaint(float stroke) {
        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        paint.setStyle(Paint.Style.STROKE);
        paint.setStrokeCap(Paint.Cap.ROUND);
        paint.setStrokeWidth(stroke);
        return paint;
    }
}
