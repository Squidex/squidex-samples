package quiethours.content;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.nodes.Node;
import org.jsoup.nodes.TextNode;
import org.jsoup.safety.Safelist;

public final class RichText {
    // Editors insert contents as links: "https://.../api/content/{app}/{schema}/{id}" or the short form "content:{id}".
    private static final Pattern CONTENT_LINK =
            Pattern.compile("(?:^contents?:|/api/content/[^/]+/[^/]+/)([\\w-]+)/?$");

    // Relative links are only accepted together with an address, but the address is not added to the links.
    private static final String BASE_URL = "https://localhost";

    private static final Document.OutputSettings OUTPUT = new Document.OutputSettings().prettyPrint(false);

    private static final Safelist SAFELIST =
            Safelist.relaxed().addTags("del", "figcaption", "figure", "hr", "s").preserveRelativeLinks(true);

    private RichText() {}

    /** Splits a text into HTML and hotels, because a hotel that is alone in a paragraph is shown as card. */
    public static List<TextPart> getParts(View view, String text, List<Hotel> hotels) {
        Element body = Jsoup.parseBodyFragment(text == null ? "" : text)
                .outputSettings(OUTPUT)
                .body();
        Map<Node, Hotel> links = replaceLinks(view, body, hotels);

        List<TextPart> parts = new ArrayList<>();
        StringBuilder html = new StringBuilder();

        for (Node node : body.childNodes()) {
            Hotel hotel = findSingleHotel(node, links);

            if (hotel == null) {
                html.append(node.outerHtml());
            } else {
                addHtml(parts, html);
                parts.add(new TextPart(null, hotel));
            }
        }

        addHtml(parts, html);

        return parts;
    }

    private static void addHtml(List<TextPart> parts, StringBuilder html) {
        String clean = Jsoup.clean(html.toString(), BASE_URL, SAFELIST, OUTPUT);

        if (!clean.isBlank()) {
            parts.add(new TextPart(clean, null));
        }

        html.setLength(0);
    }

    /** Changes the links to the pages of the hotels and returns the hotel for each link. */
    private static Map<Node, Hotel> replaceLinks(View view, Element body, List<Hotel> hotels) {
        Map<Node, Hotel> result = new HashMap<>();

        for (Element link : body.select("a[href]")) {
            Matcher match = CONTENT_LINK.matcher(link.attr("href"));
            if (!match.find()) {
                continue;
            }

            String id = match.group(1);
            Hotel hotel =
                    hotels.stream().filter(x -> x.id().equals(id)).findFirst().orElse(null);

            if (hotel == null) {
                // Keep only the text if the hotel is not published.
                link.unwrap();
            } else {
                link.attr("href", view.localLink("/hotels/" + hotel.slug()));
                result.put(link, hotel);
            }
        }

        return result;
    }

    private static Hotel findSingleHotel(Node node, Map<Node, Hotel> links) {
        if (!node.nameIs("p")) {
            return null;
        }

        List<Node> children = node.childNodes().stream()
                .filter(x -> !(x instanceof TextNode text && text.isBlank()))
                .toList();

        return children.size() == 1 ? links.get(children.getFirst()) : null;
    }
}
