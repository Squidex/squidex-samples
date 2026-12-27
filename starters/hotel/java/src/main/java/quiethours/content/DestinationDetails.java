package quiethours.content;

import java.util.List;

/**
 * A destination with the levels above and below it.
 *
 * @param path From the continent down to the parent of this destination.
 * @param hotels Also contains the hotels of the lower levels.
 * @param posts Also contains the posts of the lower levels.
 */
public record DestinationDetails(
        String editToken,
        String name,
        String summary,
        String photo,
        List<Link> path,
        List<Link> children,
        List<Hotel> hotels,
        List<Post> posts) {

    public record Link(String name, String slug) {}
}
