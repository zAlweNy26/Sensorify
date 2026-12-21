package it.alwe.sensorify.widget;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import javax.xml.parsers.DocumentBuilderFactory;
import org.junit.Test;
import org.w3c.dom.Element;
import org.w3c.dom.NodeList;

// Gradle runs these tests from android/app, so the manifest, the strings and the web route file are read from there.
public class WidgetLinksTest {

    private static final List<String> ROUTES = List.of(WidgetLinks.CONNECTION, WidgetLinks.SYSTEM, WidgetLinks.LEVEL, WidgetLinks.COMPASS);

    @Test
    public void buildsTheFourLinksWithTheAppScheme() {
        assertEquals("it.alwe.sensorify://connection", WidgetLinks.url(WidgetLinks.CONNECTION));
        assertEquals("it.alwe.sensorify://system", WidgetLinks.url(WidgetLinks.SYSTEM));
        assertEquals("it.alwe.sensorify://sensor/accelerometer", WidgetLinks.url(WidgetLinks.LEVEL));
        assertEquals("it.alwe.sensorify://sensor/absoluteOrientation", WidgetLinks.url(WidgetLinks.COMPASS));
    }

    @Test
    public void theWebAppAcceptsEveryWidgetLinkInWidgetRoute() throws Exception {
        String accepted = found("../../app/utils/widget-route.ts", "const WIDGET_LINK = /(.+)/\\n");

        for (String route : ROUTES)
            assertTrue(route, Pattern.compile(accepted).matcher(WidgetLinks.url(route)).matches());
    }

    @Test
    public void theManifestOpensTheAppForEveryWidgetLink() throws Exception {
        String scheme = found("src/main/res/values/strings.xml", "<string name=\"custom_url_scheme\">([^<]+)</string>");
        List<String> declared = declaredLinks();

        for (String route : ROUTES) {
            String host = route.split("/", 2)[0];
            assertTrue(route, WidgetLinks.url(route).startsWith(scheme + "://"));
            assertTrue(route, declared.contains(route) || declared.contains(host + "*"));
        }
    }

    /** The first group of {@code regex} in the file at {@code path}. */
    private static String found(String path, String regex) throws Exception {
        Matcher match = Pattern.compile(regex).matcher(Files.readString(Path.of(path)));
        assertTrue(regex + " not found in " + path, match.find());
        return match.group(1);
    }

    /** Host and path of each app-scheme data tag in the manifest, with "*" for a host that takes any path. */
    private static List<String> declaredLinks() throws Exception {
        NodeList data = DocumentBuilderFactory.newInstance().newDocumentBuilder()
            .parse(Path.of("src/main/AndroidManifest.xml").toFile())
            .getElementsByTagName("data");
        List<String> links = new ArrayList<>();
        for (int i = 0; i < data.getLength(); i++) {
            Element tag = (Element) data.item(i);
            if (!"@string/custom_url_scheme".equals(tag.getAttribute("android:scheme")))
                continue;
            String path = tag.getAttribute("android:path");
            links.add(tag.getAttribute("android:host") + (path.isEmpty() ? "*" : path));
        }
        return links;
    }
}
