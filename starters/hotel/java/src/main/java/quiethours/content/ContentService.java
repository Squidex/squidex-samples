package quiethours.content;

import com.google.gson.JsonObject;
import com.squidex.api.SquidexClient;
import com.squidex.api.types.ContentDto;
import com.squidex.api.types.ContentsDto;
import com.squidex.api.types.QueryDto;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.BiFunction;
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
    public List<Hotel> getHotels(View view, String amenityId, Integer maxPrice) {
        List<Object> filters = new ArrayList<>();

        if (amenityId != null) {
            filters.add(filter("data.amenities.iv", "eq", amenityId));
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

    @Cacheable(cacheNames = "amenities", condition = "!#view.isPreview")
    public List<Amenity> getAmenities(View view) {
        return queryAll(
                view,
                "amenities",
                Map.of("sort", sort("data.slug.iv", "ascending")),
                (source, data) -> new Amenity(source.getId(), Json.text(data, "name"), Json.text(data, "slug")));
    }

    @Cacheable(cacheNames = "destinations", condition = "!#view.isPreview")
    public List<Destination> getDestinations(View view) {
        return queryAll(
                view,
                "destinations",
                Map.of("sort", sort("data.slug.iv", "ascending")),
                (source, data) -> new Destination(
                        source.getId(),
                        getEditToken(view, source),
                        Json.text(data, "name"),
                        Json.text(data, "slug"),
                        Json.text(data, "summary"),
                        Json.first(Json.texts(data, "parent"))));
    }

    /** Returns only the offers that are valid today, for all hotels if the ID is null. */
    @Cacheable(cacheNames = "offers", condition = "!#view.isPreview")
    public List<Offer> getOffers(View view, String hotelId) {
        String today = LocalDate.now(ZoneOffset.UTC) + "T00:00:00Z";

        List<Object> filters = new ArrayList<>();
        filters.add(filter("data.validFrom.iv", "le", today));
        filters.add(Map.of(
                "or",
                List.of(Map.of("path", "data.validTo.iv", "op", "empty"), filter("data.validTo.iv", "ge", today))));

        if (hotelId != null) {
            filters.add(filter("data.hotels.iv", "eq", hotelId));
        }

        Object query = Map.of("filter", Map.of("and", filters), "sort", sort("data.discount.iv", "descending"));

        return queryAll(view, "offers", query, (source, data) -> Mapper.toOffer(getEditToken(view, source), data));
    }

    /** Visitors create reviews as drafts, so only the published ones are returned. */
    @Cacheable(cacheNames = "reviews", condition = "!#view.isPreview")
    public List<Review> getReviews(View view, String hotelId) {
        Object query = Map.of("filter", filter("data.hotel.iv", "eq", hotelId), "sort", sort("created", "descending"));

        return queryAll(
                view,
                "reviews",
                query,
                (source, data) -> new Review(
                        getEditToken(view, source),
                        Json.text(data, "name"),
                        Json.number(data, "rating").intValue(),
                        Json.text(data, "text")));
    }

    /** Returns the rooms of all hotels if the ID is null. */
    @Cacheable(cacheNames = "rooms", condition = "!#view.isPreview")
    public List<Room> getRooms(View view, String hotelId) {
        List<Object> filters = hotelId == null ? List.of() : List.of(filter("data.hotel.iv", "eq", hotelId));
        Object query = Map.of("filter", Map.of("and", filters), "sort", sort("data.price.iv", "ascending"));

        return queryAll(
                view,
                "rooms",
                query,
                (source, data) -> Mapper.toRoom(source.getId(), getEditToken(view, source), data));
    }

    /** The schema is a singleton, so there is always exactly one content. */
    @Cacheable(cacheNames = "settings", condition = "!#view.isPreview")
    public Settings getSettings(View view) {
        return queryAll(view, "settings", Map.of("take", 1), (source, data) -> Mapper.toSettings(data))
                .getFirst();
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
        return queryAll(
                view,
                "pages",
                query,
                (source, data) -> new MenuItem(Json.text(data, "title"), Json.text(data, "slug")));
    }

    private <T> List<T> queryAll(
            View view, String schema, Object query, BiFunction<ContentDto, JsonObject, T> convert) {
        return query(view, schema, new QueryDto().q(query)).getItems().stream()
                .map(x -> convert.apply(x, Json.toObject(x.getData())))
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

        return Mapper.toHotel(source.getId(), getEditToken(view, source), data, Json.texts(data, "photos"));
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
