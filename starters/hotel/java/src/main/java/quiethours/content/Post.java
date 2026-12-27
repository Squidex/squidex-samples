package quiethours.content;

import java.time.OffsetDateTime;

public record Post(
        String id,
        String editToken,
        String title,
        String slug,
        String summary,
        String category,
        OffsetDateTime published,
        String photo) {}
