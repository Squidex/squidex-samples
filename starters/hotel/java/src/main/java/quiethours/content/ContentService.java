package quiethours.content;

import com.google.gson.JsonObject;
import com.squidex.api.SquidexClient;
import com.squidex.api.types.ContentDto;
import com.squidex.api.types.ContentsDto;
import com.squidex.api.types.QueryDto;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

/** Drafts must never be stored in the cache or replaced by cached contents. */
@Service
public class ContentService {
    private final SquidexClient client;

    public ContentService(SquidexClient client) {
        this.client = client;
    }

    @Cacheable(cacheNames = "hotels", condition = "!#view.isPreview")
    public List<Hotel> getHotels(View view, String amenity, Integer maxPrice) {
        List<Object> filters = new ArrayList<>();

        if (amenity != null) {
            filters.add(filter("data.amenities.iv", "eq", amenity));
        }

        if (maxPrice != null) {
            filters.add(filter("data.priceFrom.iv", "le", maxPrice));
        }

        return queryHotels(
                view,
                new QueryDto().q(Map.of("filter", Map.of("and", filters), "sort", sort("data.name.iv", "ascending"))));
    }

    @Cacheable(cacheNames = "hotels", condition = "!#view.isPreview")
    public List<Hotel> getHotelsById(View view, List<String> ids) {
        return ids.isEmpty() ? List.of() : queryHotels(view, new QueryDto().ids(ids));
    }

    @Cacheable(cacheNames = "hotels", condition = "!#view.isPreview")
    public Hotel getHotel(View view, String slug) {
        List<Hotel> hotels =
                queryHotels(view, new QueryDto().q(Map.of("filter", filter("data.slug.iv", "eq", slug), "take", 1)));

        if (hotels.isEmpty()) {
            throw new NotFoundException();
        }

        return hotels.getFirst();
    }

    @Cacheable(cacheNames = "posts", condition = "!#view.isPreview")
    public Posts getPosts(View view, PostsQuery options) {
        List<Object> filters = new ArrayList<>();

        if (options.category() != null) {
            filters.add(filter("data.category.iv", "eq", options.category()));
        }

        if (options.exclude() != null) {
            filters.add(filter("id", "ne", options.exclude()));
        }

        Map<String, Object> query = new HashMap<>();
        query.put("filter", Map.of("and", filters));
        query.put("sort", sort("data.published.iv", "descending"));
        query.put("skip", (options.page() - 1) * options.take());
        query.put("take", options.take());

        if (options.search() != null) {
            query.put("fullText", options.search());
        }

        ContentsDto contents = query(view, "posts", new QueryDto().q(query));

        List<Post> posts =
                contents.getItems().stream().map(x -> toPost(view, x)).toList();

        return new Posts(posts, contents.getTotal());
    }

    @Cacheable(cacheNames = "menu", key = "#view", condition = "!#view.isPreview")
    public List<MenuItem> getMenu(View view) {
        return queryPages(view, Map.of("filter", filter("data.showInMenu.iv", "eq", true)));
    }

    public List<MenuItem> getPages(View view) {
        return queryPages(view, Map.of("sort", sort("data.slug.iv", "ascending")));
    }

    private List<Hotel> queryHotels(View view, QueryDto query) {
        return query(view, "hotels", query).getItems().stream()
                .map(x -> toHotel(view, x))
                .toList();
    }

    private List<MenuItem> queryPages(View view, Object query) {
        return query(view, "pages", new QueryDto().q(query)).getItems().stream()
                .map(x -> Json.toObject(x.getData()))
                .map(x -> new MenuItem(Json.text(x, "title"), Json.text(x, "slug")))
                .toList();
    }

    private ContentsDto query(View view, String schema, QueryDto query) {
        return client.contents()
                .getContentsPost(schema, query)
                // Returns "title": "..." in the requested language, instead of "title": { "en": "..." }.
                .flatten(true)
                .languages(view.locale())
                // Squidex also returns drafts when the value is false.
                .unpublished(view.isPreview() ? true : null)
                .execute();
    }

    private static Hotel toHotel(View view, ContentDto source) {
        JsonObject data = Json.toObject(source.getData());

        return Mapper.toHotel(view, source.getId(), getEditToken(view, source), data, Json.texts(data, "photos"));
    }

    private static Post toPost(View view, ContentDto source) {
        JsonObject data = Json.toObject(source.getData());

        return Mapper.toPost(
                source.getId(), getEditToken(view, source), Json.text(data, "slug"), data, Json.texts(data, "cover"));
    }

    private static String getEditToken(View view, ContentDto source) {
        return view.isPreview() ? source.getEditToken() : null;
    }

    private static Map<String, Object> filter(String path, String op, Object value) {
        return Map.of("path", path, "op", op, "value", value);
    }

    private static List<Object> sort(String path, String order) {
        return List.of(Map.of("path", path, "order", order));
    }
}
