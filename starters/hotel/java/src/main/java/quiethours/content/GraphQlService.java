package quiethours.content;

import com.google.gson.JsonObject;
import com.squidex.api.SquidexClient;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

/** GraphQL returns a page, post or destination with all references in one request. */
@Service
public class GraphQlService {
    private final SquidexClient client;
    private final ContentService contents;
    private final SectionFactory sections;
    private final String destinationQuery;
    private final String pageQuery;
    private final String postQuery;

    public GraphQlService(
            SquidexClient client,
            ContentService contents,
            SectionFactory sections,
            @Value("classpath:graphql/destination.graphql") Resource destinationQuery,
            @Value("classpath:graphql/page.graphql") Resource pageQuery,
            @Value("classpath:graphql/post.graphql") Resource postQuery)
            throws IOException {
        this.client = client;
        this.contents = contents;
        this.sections = sections;
        this.destinationQuery = destinationQuery.getContentAsString(StandardCharsets.UTF_8);
        this.pageQuery = pageQuery.getContentAsString(StandardCharsets.UTF_8);
        this.postQuery = postQuery.getContentAsString(StandardCharsets.UTF_8);
    }

    @Cacheable(cacheNames = "pages", condition = "!#view.isPreview")
    public Page getPage(View view, String slug) {
        JsonObject source = query(view, pageQuery, slug);
        JsonObject data = Json.object(source, "flatData");

        return new Page(
                Json.text(source, "editToken"),
                Json.text(data, "title"),
                Json.text(data, "description"),
                Json.objects(data, "sections", x -> x).stream()
                        .flatMap(x -> sections.create(view, x).stream())
                        .toList());
    }

    @Cacheable(cacheNames = "post-details", condition = "!#view.isPreview")
    public PostDetails getPost(View view, String slug) {
        JsonObject source = query(view, postQuery, slug);
        JsonObject data = Json.object(source, "flatData");

        Post post = Mapper.toPost(
                Json.text(source, "id"), Json.text(source, "editToken"), slug, data, Mapper.toIds(data, "cover"));

        List<String> authors = Json.objects(data, "author", GraphQlService::getAuthor);
        List<Section> body = Json.objects(data, "body", x -> x).stream()
                .flatMap(x -> sections.create(view, x).stream())
                .toList();

        PostsQuery related = new PostsQuery(post.category(), post.id(), null, 1, 2);

        return new PostDetails(
                post,
                Json.first(authors),
                body,
                contents.getPosts(view, related).items());
    }

    @Cacheable(cacheNames = "destination-details", condition = "!#view.isPreview")
    public DestinationDetails getDestination(View view, String slug) {
        JsonObject source = query(view, destinationQuery, slug);
        JsonObject data = Json.object(source, "flatData");

        // The hotels and posts of the lower levels also belong to a destination.
        List<JsonObject> levels = getLevels(source).toList();

        return new DestinationDetails(
                Json.text(source, "editToken"),
                Json.text(data, "name"),
                Json.text(data, "summary"),
                Json.first(Mapper.toIds(data, "photo")),
                getParents(data).toList().reversed(),
                getChildren(source).stream()
                        .map(x -> toLink(Json.object(x, "flatData")))
                        .toList(),
                levels.stream()
                        .flatMap(x -> Mapper.toHotels(x, "referencingHotelsContents").stream())
                        .toList(),
                levels.stream()
                        .flatMap(x -> Mapper.toPosts(x, "referencingPostsContents").stream())
                        .sorted(Comparator.comparing(Post::published).reversed())
                        .toList());
    }

    private JsonObject query(View view, String query, String slug) {
        Map<String, Object> variables = Map.of(
                // Double the quotes, because the slug comes from the address.
                "filter", "data/slug/iv eq '" + slug.replace("'", "''") + "'", "preview", view.isPreview());

        Object response = client.contents()
                .postGraphQL()
                .body(Map.of("query", query, "variables", variables))
                .languages(view.locale())
                .unpublished(view.isPreview() ? true : null)
                .execute();

        JsonObject result = Json.toObject(response);

        // GraphQL returns errors with the status code 200.
        if (result.has("errors")) {
            throw new IllegalStateException("The GraphQL query failed: " + result.get("errors"));
        }

        JsonObject item = Json.first(Json.objects(Json.object(result, "data"), "items", x -> x));
        if (item == null) {
            throw new NotFoundException();
        }

        return item;
    }

    private static Stream<JsonObject> getLevels(JsonObject source) {
        return Stream.concat(Stream.of(source), getChildren(source).stream().flatMap(GraphQlService::getLevels));
    }

    private static List<JsonObject> getChildren(JsonObject source) {
        return Json.objects(source, "referencingDestinationsContents", x -> x);
    }

    private static Stream<DestinationDetails.Link> getParents(JsonObject data) {
        return Json.objects(data, "parent", x -> Json.object(x, "flatData")).stream()
                .flatMap(x -> Stream.concat(Stream.of(toLink(x)), getParents(x)));
    }

    private static DestinationDetails.Link toLink(JsonObject data) {
        return new DestinationDetails.Link(Json.text(data, "name"), Json.text(data, "slug"));
    }

    private static String getAuthor(JsonObject source) {
        JsonObject data = Json.object(source, "flatData");

        return Stream.of(Json.text(data, "name"), Json.text(data, "role"))
                .filter(Objects::nonNull)
                .collect(Collectors.joining(", "));
    }
}
