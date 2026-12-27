package quiethours.web;

import com.google.gson.JsonParser;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import org.springframework.cache.CacheManager;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.web.server.ResponseStatusException;
import quiethours.WebsiteProperties;
import quiethours.content.ContentService;
import quiethours.content.Hotel;
import quiethours.content.Post;
import quiethours.content.PostsQuery;
import quiethours.content.View;

@Controller
class EndpointController {
    // Pages and posts contain other contents, therefore a change is relevant for several caches.
    private static final Map<String, List<String>> CACHES_BY_SCHEMA = Map.of(
            "amenities", List.of("amenities"),
            "authors", List.of("post-details"),
            "destinations", List.of("destination-details", "destinations"),
            "hotels", List.of("destination-details", "hotels", "pages", "post-details"),
            "offers", List.of("offers", "pages"),
            "pages", List.of("menu", "pages"),
            "posts", List.of("destination-details", "pages", "post-details", "posts"),
            "reviews", List.of("reviews"),
            "rooms", List.of("rooms"),
            "settings", List.of("settings"));

    private final CacheManager caches;
    private final ContentService contents;
    private final PageFactory pages;
    private final WebsiteProperties website;

    EndpointController(CacheManager caches, ContentService contents, PageFactory pages, WebsiteProperties website) {
        this.caches = caches;
        this.contents = contents;
        this.pages = pages;
        this.website = website;
    }

    /** Called by the rule "Update website" in Squidex when a content has been changed. */
    @PostMapping("/api/revalidate")
    @ResponseBody
    Map<String, String> revalidate(
            @RequestBody byte[] body, @RequestHeader(name = "X-Signature", defaultValue = "") String signature)
            throws NoSuchAlgorithmException {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        digest.update(body);
        digest.update(website.revalidateSecret().getBytes(StandardCharsets.UTF_8));

        if (!Preview.isEqual(signature, Base64.getEncoder().encodeToString(digest.digest()))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        String schema = JsonParser.parseString(new String(body, StandardCharsets.UTF_8))
                .getAsJsonObject()
                .get("schema")
                .getAsString();

        CACHES_BY_SCHEMA
                .getOrDefault(schema, List.of())
                .forEach(x -> caches.getCache(x).clear());

        return Map.of("revalidated", schema);
    }

    @GetMapping("/editor/squidex.js")
    String redirectToEditorSdk(@RequestAttribute Site site) {
        return "redirect:" + site.squidexUrl() + "/scripts/editor-sdk.js";
    }

    @GetMapping(path = "/{locale:en|de}/journal/rss.xml", produces = "application/rss+xml;charset=UTF-8")
    @ResponseBody
    String showFeed(@RequestAttribute Site site) {
        List<Post> posts = contents.getPosts(site.view(), PostsQuery.latest(20)).items();

        return XmlWriter.write(xml -> xml.element(
                "rss",
                Map.of("version", "2.0"),
                () -> xml.element("channel", () -> {
                    xml.text("title", "Quiet Hours – " + pages.getText(site, "journal.title"));
                    xml.text("link", site.url("/journal"));
                    xml.text("description", pages.getText(site, "journal.intro"));
                    xml.text("language", site.locale());

                    for (Post post : posts) {
                        String url = site.url("/journal/" + post.slug());

                        xml.element("item", () -> {
                            xml.text("title", post.title());
                            xml.text("link", url);
                            xml.text("guid", url);
                            xml.text("pubDate", DateTimeFormatter.RFC_1123_DATE_TIME.format(post.published()));
                            xml.text("description", post.summary());
                        });
                    }
                })));
    }

    @GetMapping(path = "/sitemap.xml", produces = "application/xml;charset=UTF-8")
    @ResponseBody
    String showSitemap(@RequestAttribute Site site) {
        View view = site.view();

        // The slugs are the same for all languages.
        List<String> paths = new ArrayList<>(List.of("/destinations", "/hotels", "/journal"));
        contents.getPages(view).forEach(x -> paths.add(x.slug().equals("home") ? "" : "/" + x.slug()));
        contents.getDestinations(view).forEach(x -> paths.add("/destinations/" + x.slug()));

        for (Hotel hotel : contents.getHotels(view, null, null)) {
            paths.add("/hotels/" + hotel.slug());
            contents.getRooms(view, hotel.id())
                    .forEach(x -> paths.add("/hotels/" + hotel.slug() + "/rooms/" + x.slug()));
        }

        contents.getPosts(view, PostsQuery.latest(200)).items().forEach(x -> paths.add("/journal/" + x.slug()));

        Map<String, String> attributes = Map.of("xmlns", "http://www.sitemaps.org/schemas/sitemap/0.9");

        return XmlWriter.write(xml -> xml.element("urlset", attributes, () -> {
            for (String path : paths) {
                for (String locale : Site.LOCALES) {
                    xml.element("url", () -> xml.text("loc", site.url(path, locale)));
                }
            }
        }));
    }
}
