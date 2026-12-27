package quiethours.web;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Stream;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.ModelAndView;
import org.springframework.web.util.UriComponentsBuilder;
import quiethours.content.ContentService;
import quiethours.content.GraphQlService;
import quiethours.content.Post;
import quiethours.content.PostDetails;
import quiethours.content.Posts;
import quiethours.content.PostsQuery;

@Controller
@RequestMapping("/{locale:en|de}/journal")
class JournalController {
    private static final List<String> CATEGORIES = List.of("design", "food", "places");
    private static final int MAX_PAGE = 10_000;
    private static final int MAX_SEARCH_LENGTH = 100;
    private static final int POSTS_PER_PAGE = 4;

    private final ContentService contents;
    private final GraphQlService graphQl;
    private final PageFactory pages;

    JournalController(ContentService contents, GraphQlService graphQl, PageFactory pages) {
        this.contents = contents;
        this.graphQl = graphQl;
        this.pages = pages;
    }

    record CategoryLink(String url, String label, boolean isActive) {}

    @GetMapping
    ModelAndView showJournal(
            @RequestAttribute Site site,
            @RequestParam(defaultValue = "") String category,
            @RequestParam(defaultValue = "") String page,
            @RequestParam(defaultValue = "") String search) {
        // Ignore unknown values, because they come from the address.
        String validCategory = CATEGORIES.contains(category) ? category : null;
        int validPage = page.matches("[0-9]{1,6}") ? Math.clamp(Integer.parseInt(page), 1, MAX_PAGE) : 1;
        String validSearch = search.isBlank()
                ? null
                : search.strip().substring(0, Math.min(search.strip().length(), MAX_SEARCH_LENGTH));

        PostsQuery query = new PostsQuery(validCategory, null, validSearch, validPage, POSTS_PER_PAGE);
        Posts posts = contents.getPosts(site.view(), query);

        List<CategoryLink> links = Stream.concat(Stream.of((String) null), CATEGORIES.stream())
                .map(x -> new CategoryLink(
                        getUrl(site, x, validSearch, 1),
                        pages.getText(site, x == null ? "journal.all" : "categories." + x),
                        Objects.equals(x, validCategory)))
                .toList();

        boolean hasOlder = (long) validPage * POSTS_PER_PAGE < posts.total();

        Map<String, Object> model = new HashMap<>();
        model.put("category", validCategory);
        model.put("categoryLinks", links);
        model.put("newerUrl", validPage > 1 ? getUrl(site, validCategory, validSearch, validPage - 1) : null);
        model.put("olderUrl", hasOlder ? getUrl(site, validCategory, validSearch, validPage + 1) : null);
        model.put("posts", posts.items());
        model.put("search", validSearch);

        return pages.create(
                site,
                "journal",
                pages.getText(site, "journal.title"),
                pages.getText(site, "journal.intro"),
                null,
                model);
    }

    @GetMapping("/{slug}")
    ModelAndView showPost(@RequestAttribute Site site, @PathVariable String slug) {
        PostDetails details = graphQl.getPost(site.view(), slug);
        Post post = details.post();

        Map<String, Object> model = new HashMap<>();
        model.put("author", details.author());
        model.put("post", post);
        model.put("related", details.related());
        model.put("sections", details.sections());

        return pages.create(site, "post", post.title(), post.summary(), post.photo(), model);
    }

    private static String getUrl(Site site, String category, String search, int page) {
        UriComponentsBuilder builder = UriComponentsBuilder.fromPath("/" + site.locale() + "/journal");

        if (category != null) {
            builder.queryParam("category", category);
        }

        if (page > 1) {
            builder.queryParam("page", page);
        }

        if (search != null) {
            builder.queryParam("search", "{search}");
        }

        return search == null
                ? builder.toUriString()
                : builder.encode().buildAndExpand(search).toUriString();
    }
}
