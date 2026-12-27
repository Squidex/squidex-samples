package quiethours.content;

import java.math.BigDecimal;
import java.util.List;

public record Room(
        String id,
        String editToken,
        String hotelId,
        String name,
        String slug,
        String description,
        List<String> photos,
        BigDecimal size,
        int guests,
        BigDecimal price) {

    public String photo() {
        return Json.first(photos);
    }

    public List<String> otherPhotos() {
        return photos.stream().skip(1).toList();
    }
}
