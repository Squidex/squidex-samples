package profile;

import java.util.List;
import org.springframework.stereotype.Component;

/** Creates the addresses for "templates/components/photo.html". */
@Component
public class Photos {
    private final SquidexProperties squidex;

    public Photos(SquidexProperties squidex) {
        this.squidex = squidex;
    }

    public String url(List<String> ids, String mode, int width, int height) {
        // The field is null when no image has been selected.
        if (ids == null || ids.isEmpty()) {
            return "/images/placeholder.jpg";
        }

        return "%s/api/assets/%s/%s?width=%d&height=%d&mode=%s&auto=true"
                .formatted(squidex.url(), squidex.appName(), ids.getFirst(), width, height, mode);
    }

    public String sourceSet(List<String> ids, String mode, int width, int height) {
        return url(ids, mode, width, height) + ", " + url(ids, mode, width * 2, height * 2) + " 2x";
    }
}
