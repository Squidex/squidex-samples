package quiethours.content;

import com.google.gson.JsonObject;
import java.time.OffsetDateTime;
import java.util.List;

/** Creates the models from the data of REST and GraphQL. Only the assets have a different structure. */
final class Mapper {
    private Mapper() {}

    static Hotel toHotel(String id, String editToken, JsonObject data, List<String> photos) {
        JsonObject location = Json.object(data, "location");

        return new Hotel(
                id,
                editToken,
                Json.text(data, "name"),
                Json.text(data, "slug"),
                Json.text(data, "place"),
                Json.text(data, "summary"),
                Json.text(data, "description"),
                Json.number(data, "priceFrom"),
                photos,
                Json.texts(data, "amenities"),
                Json.first(Json.texts(data, "destination")),
                location.isEmpty()
                        ? null
                        : new Hotel.Location(Json.number(location, "latitude"), Json.number(location, "longitude")));
    }

    /** Converts the hotels from GraphQL. */
    static List<Hotel> toHotels(JsonObject source, String name) {
        return Json.objects(source, name, x -> {
            JsonObject data = Json.object(x, "flatData");

            return toHotel(Json.text(x, "id"), Json.text(x, "editToken"), data, toIds(data, "photos"));
        });
    }

    /** Converts the posts from GraphQL. */
    static List<Post> toPosts(JsonObject source, String name) {
        return Json.objects(source, name, x -> {
            JsonObject data = Json.object(x, "flatData");
            String slug = Json.text(data, "slug");

            return toPost(Json.text(x, "id"), Json.text(x, "editToken"), slug, data, toIds(data, "cover"));
        });
    }

    static List<String> toIds(JsonObject source, String name) {
        return Json.objects(source, name, x -> Json.text(x, "id"));
    }

    static Offer toOffer(String editToken, JsonObject data) {
        String validTo = Json.text(data, "validTo");

        return new Offer(
                editToken,
                Json.text(data, "title"),
                Json.text(data, "text"),
                Json.number(data, "discount"),
                validTo == null ? null : OffsetDateTime.parse(validTo),
                Json.texts(data, "hotels"),
                List.of());
    }

    static Room toRoom(String id, String editToken, JsonObject data) {
        return new Room(
                id,
                editToken,
                Json.first(Json.texts(data, "hotel")),
                Json.text(data, "name"),
                Json.text(data, "slug"),
                Json.text(data, "description"),
                Json.texts(data, "photos"),
                Json.number(data, "size"),
                Json.number(data, "guests").intValue(),
                Json.number(data, "price"));
    }

    static Settings toSettings(JsonObject data) {
        return new Settings(
                Json.text(data, "name"),
                Json.first(Json.texts(data, "logo")),
                Json.text(data, "footer"),
                Json.text(data, "email"),
                Json.text(data, "phone"),
                Json.text(data, "address"),
                Json.objects(data, "links", x -> new Settings.Link(Json.text(x, "label"), Json.text(x, "url"))));
    }

    static Post toPost(String id, String editToken, String slug, JsonObject data, List<String> cover) {
        String published = Json.text(data, "published");

        return new Post(
                id,
                editToken,
                Json.text(data, "title"),
                slug,
                Json.text(data, "summary"),
                Json.text(data, "category"),
                published == null ? OffsetDateTime.now() : OffsetDateTime.parse(published),
                Json.first(cover));
    }
}
