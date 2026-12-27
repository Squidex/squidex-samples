package quiethours.content;

import java.util.List;

public record Page(String editToken, String title, String description, List<Section> sections) {}
