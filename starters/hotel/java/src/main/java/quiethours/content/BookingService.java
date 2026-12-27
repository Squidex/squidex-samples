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

    /** The room is null, when the request is for any room of the hotel. */
    public void create(View view, Hotel hotel, Room room, BookingForm form) {
        // Pretend that everything is fine, so that bots do not try again.
        if (form.website() != null && !form.website().isEmpty()) {
            return;
        }

        List<String> rooms = room == null ? List.of() : List.of(room.id());
        String message = Objects.requireNonNullElse(form.message(), "");

        client.contents()
                .postContent(
                        "booking-requests",
                        Map.of(
                                "name", Map.of("iv", form.name().strip()),
                                "email", Map.of("iv", form.email()),
                                "hotel", Map.of("iv", List.of(hotel.id())),
                                "room", Map.of("iv", rooms),
                                "arrival", Map.of("iv", form.arrival() + "T00:00:00Z"),
                                "departure", Map.of("iv", form.departure() + "T00:00:00Z"),
                                "guests", Map.of("iv", form.guests()),
                                // The rule in Squidex answers in this language.
                                "language", Map.of("iv", view.locale()),
                                "message",
                                        Map.of(
                                                "iv",
                                                message.substring(0, Math.min(message.length(), MAX_MESSAGE_LENGTH)))))
                .execute();
    }
}
