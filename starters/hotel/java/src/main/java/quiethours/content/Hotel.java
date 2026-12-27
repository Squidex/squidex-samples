package quiethours.content;

import java.math.BigDecimal;
import java.util.List;

public record Hotel(
        String id,
        String editToken,
        String name,
        String slug,
        String place,
        String summary,
        String description,
        BigDecimal priceFrom,
        List<String> photos,
        List<String> amenities,
        Location location,
        List<Room> rooms) {

    public String photo() {
        return Json.first(photos);
    }

    public List<String> otherPhotos() {
        return photos.stream().skip(1).toList();
    }

    public record Location(BigDecimal latitude, BigDecimal longitude) {}

    public record Room(String name, BigDecimal size, Integer guests, BigDecimal price) {}
}
