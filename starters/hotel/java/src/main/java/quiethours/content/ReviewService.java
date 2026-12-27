package quiethours.content;

import com.squidex.api.SquidexClient;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class ReviewService {
    private final SquidexClient client;

    public ReviewService(SquidexClient client) {
        this.client = client;
    }

    /** The review is a draft until an editor publishes it. */
    public void create(Hotel hotel, ReviewForm form) {
        // Pretend that everything is fine, so that bots do not try again.
        if (form.website() != null && !form.website().isEmpty()) {
            return;
        }

        client.contents()
                .postContent(
                        "reviews",
                        Map.of(
                                "name", Map.of("iv", form.name()),
                                "hotel", Map.of("iv", List.of(hotel.id())),
                                "rating", Map.of("iv", Integer.parseInt(form.rating())),
                                "text", Map.of("iv", form.text())))
                .execute();
    }
}
