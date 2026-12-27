package quiethours.content;

import com.google.gson.JsonObject;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Component;

/** Converts the components of pages and posts. */
@Component
class SectionFactory {
    private static final int DEFAULT_POSTS_COUNT = 3;

    private final ContentService contents;

    SectionFactory(ContentService contents) {
        this.contents = contents;
    }

    /** The result is empty, when the schema has a new component that the website does not support yet. */
    Optional<Section> create(View view, JsonObject source) {
        String title = Json.text(source, "title");

        Section section = switch (Json.text(source, "__typename")) {
            case "GalleryComponent" ->
                new Section.Gallery("gallery", Mapper.toIds(source, "images"), Json.text(source, "caption"));
            case "HeroComponent" ->
                new Section.Hero(
                        "hero",
                        title,
                        Json.text(source, "intro"),
                        Json.first(Mapper.toIds(source, "image")),
                        Json.text(source, "linkText"),
                        view.localLink(Json.text(source, "linkUrl")));
            case "HotelListComponent" -> new Section.HotelList("hotel-list", title, Mapper.toHotels(source, "hotels"));
            case "LatestPostsComponent" -> new Section.LatestPosts("latest-posts", title, getLatestPosts(view, source));
            case "OfferListComponent" -> new Section.OfferList("offer-list", title, getOffers(view));
            case "PhotoNotesComponent" -> createPhotoNotes(view, title, Json.object(source, "photo"));
            case "QuoteComponent" ->
                new Section.Quote("quote", Json.text(source, "quote"), Json.text(source, "source"));
            case "TextComponent" -> createText(view, Json.object(source, "content"));
            default -> null;
        };

        return Optional.ofNullable(section);
    }

    private Section createText(View view, JsonObject source) {
        List<Hotel> hotels = Mapper.toHotels(source, "contents");

        return new Section.Text("text", RichText.getParts(view, Json.text(source, "text"), hotels));
    }

    /** The structure of the photo is defined by "static/editor/photo-notes.html". */
    private Section createPhotoNotes(View view, String title, JsonObject photo) {
        String image = Json.text(photo, "image");
        String anchor = "note-" + (image == null ? "" : image.substring(0, Math.min(8, image.length())));

        // References in JSON fields are not resolved by Squidex. Hotels that are not published have no link.
        List<String> ids = Json.objects(photo, "notes", x -> x).stream()
                .map(SectionFactory::getHotelId)
                .filter(Objects::nonNull)
                .distinct()
                .toList();

        Map<String, Hotel> hotels =
                contents.getHotelsById(view, ids).stream().collect(Collectors.toMap(Hotel::id, Function.identity()));

        List<Section.Note> notes = Json.objects(
                photo,
                "notes",
                x -> new Section.Note(
                        Json.number(x, "x"),
                        Json.number(x, "y"),
                        Json.text(x, "title"),
                        Json.text(x, "text"),
                        hotels.get(getHotelId(x))));

        return new Section.PhotoNotes("photo-notes", title, image, anchor, notes);
    }

    private List<Post> getLatestPosts(View view, JsonObject source) {
        int count = Json.number(source, "count").intValue();

        return contents.getPosts(view, PostsQuery.latest(count > 0 ? count : DEFAULT_POSTS_COUNT))
                .items();
    }

    private List<Offer> getOffers(View view) {
        List<Offer> offers = contents.getOffers(view, null);
        List<String> ids =
                offers.stream().flatMap(x -> x.hotelIds().stream()).distinct().toList();

        List<Hotel> hotels = contents.getHotelsById(view, ids);

        return offers.stream().map(x -> x.withHotels(hotels)).toList();
    }

    private static String getHotelId(JsonObject note) {
        return Json.text(Json.object(note, "hotel"), "id");
    }
}
