package quiethours.content;

import java.util.List;
import org.springframework.stereotype.Service;

/** Loads everything that belongs to a hotel or room. */
@Service
public class HotelService {
    private final ContentService contents;

    public HotelService(ContentService contents) {
        this.contents = contents;
    }

    public HotelDetails getHotel(View view, String slug) {
        Hotel hotel = contents.getHotel(view, slug);

        List<Amenity> amenities = contents.getAmenities(view).stream()
                .filter(x -> hotel.amenityIds().contains(x.id()))
                .toList();

        Destination destination = contents.getDestinations(view).stream()
                .filter(x -> x.id().equals(hotel.destinationId()))
                .findFirst()
                .orElse(null);

        List<Review> reviews = contents.getReviews(view, hotel.id());

        return new HotelDetails(
                hotel,
                amenities,
                destination,
                contents.getOffers(view, hotel.id()),
                Rating.of(reviews),
                reviews,
                contents.getRooms(view, hotel.id()));
    }

    public RoomDetails getRoom(View view, String hotelSlug, String roomSlug) {
        Hotel hotel = contents.getHotel(view, hotelSlug);

        // Search only in the rooms of this hotel, because the address could contain the room of another hotel.
        List<Room> rooms = contents.getRooms(view, hotel.id());
        Room room = rooms.stream()
                .filter(x -> roomSlug.equals(x.slug()))
                .findFirst()
                .orElseThrow(NotFoundException::new);

        return new RoomDetails(
                hotel, room, rooms.stream().filter(x -> x != room).toList());
    }
}
