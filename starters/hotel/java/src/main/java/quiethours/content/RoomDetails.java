package quiethours.content;

import java.util.List;

public record RoomDetails(Hotel hotel, Room room, List<Room> others) {}
