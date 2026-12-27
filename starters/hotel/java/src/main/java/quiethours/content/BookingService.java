package quiethours.content;

import com.squidex.api.SquidexClient;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import org.springframework.stereotype.Service;

@Service
public class BookingService {
    private static final int MAX_MESSAGE_LENGTH = 2000;

    private final SquidexClient client;

    public BookingService(SquidexClient client) {
        this.client = client;
    }

    public void create(Hotel hotel, BookingForm form) {
        // Pretend that everything is fine, so that bots do not try again.
        if (form.website() != null && !form.website().isEmpty()) {
            return;
        }

        String message = Objects.requireNonNullElse(form.message(), "");

        client.contents()
                .postContent(
                        "booking-requests",
                        Map.of(
                                "name", Map.of("iv", form.name().strip()),
                                "email", Map.of("iv", form.email()),
                                "hotel", Map.of("iv", List.of(hotel.id())),
                                "arrival", Map.of("iv", form.arrival() + "T00:00:00Z"),
                                "departure", Map.of("iv", form.departure() + "T00:00:00Z"),
                                "guests", Map.of("iv", form.guests()),
                                "message",
                                        Map.of(
                                                "iv",
                                                message.substring(0, Math.min(message.length(), MAX_MESSAGE_LENGTH)))))
                .execute();
    }
}
