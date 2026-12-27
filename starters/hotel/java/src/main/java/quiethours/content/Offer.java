package quiethours.content;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

/** The hotels are only used in the list for all hotels. */
public record Offer(
        String editToken,
        String title,
        String text,
        BigDecimal discount,
        OffsetDateTime validTo,
        List<String> hotelIds,
        List<Hotel> hotels) {

    public Offer withHotels(List<Hotel> source) {
        List<Hotel> result =
                source.stream().filter(x -> hotelIds.contains(x.id())).toList();

        return new Offer(editToken, title, text, discount, validTo, hotelIds, result);
    }
}
