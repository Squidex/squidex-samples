package quiethours.content;

/** Either HTML or a hotel. */
public record TextPart(String html, Hotel hotel) {}
