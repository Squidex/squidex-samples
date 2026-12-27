package quiethours.content;

import java.util.List;

/** The content of the hotel page. */
public record HotelDetails(
        Hotel hotel,
        List<Amenity> amenities,
        Destination destination,
        List<Offer> offers,
        Rating rating,
        List<Review> reviews,
        List<Room> rooms) {}
