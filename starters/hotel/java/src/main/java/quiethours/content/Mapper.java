package quiethours.content;

import com.google.gson.JsonObject;
import java.time.OffsetDateTime;
import java.util.List;

/** Creates the models from the data of REST and GraphQL. Only the assets have a different structure. */
final class Mapper {
    private Mapper() {}

    static Hotel toHotel(View view, String id, String editToken, JsonObject data, List<String> photos) {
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
                location.isEmpty()
                        ? null
                        : new Hotel.Location(Json.number(location, "latitude"), Json.number(location, "longitude")),
                Json.objects(data, "rooms", x -> toRoom(view, x)));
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

    private static Hotel.Room toRoom(View view, JsonObject source) {
        String nameDe = Json.text(source, "nameDe");
        String name = "de".equals(view.locale()) && nameDe != null ? nameDe : Json.text(source, "nameEn");

        return new Hotel.Room(
                name,
                Json.number(source, "size"),
                Json.number(source, "guests").intValue(),
                Json.number(source, "price"));
    }
}
