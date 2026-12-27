package quiethours.content;

import java.math.BigDecimal;
import java.util.List;

/** A component of a page or post. The type is the name of the template in "templates/sections". */
public sealed interface Section {
    String type();

    record Gallery(String type, List<String> images, String caption) implements Section {}

    record Hero(String type, String title, String text, String image, String linkText, String linkUrl)
            implements Section {}

    record HotelList(String type, String title, List<Hotel> hotels) implements Section {}

    record LatestPosts(String type, String title, List<Post> posts) implements Section {}

    record OfferList(String type, String title, List<Offer> offers) implements Section {}

    record PhotoNotes(String type, String title, String image, String anchor, List<Note> notes) implements Section {}

    record Quote(String type, String text, String source) implements Section {}

    record Text(String type, List<TextPart> parts) implements Section {}

    record Note(BigDecimal x, BigDecimal y, String title, String text, Hotel hotel) {}
}
