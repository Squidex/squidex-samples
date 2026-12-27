package quiethours.content;

import java.util.List;

public record PostDetails(Post post, String author, List<Section> sections, List<Post> related) {}
