package quiethours.content;

import java.util.List;

/** The posts of a page and the total number of posts. */
public record Posts(List<Post> items, long total) {}
