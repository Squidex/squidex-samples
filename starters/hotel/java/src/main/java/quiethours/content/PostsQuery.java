package quiethours.content;

public record PostsQuery(String category, String exclude, String search, int page, int take) {
    public static PostsQuery latest(int take) {
        return new PostsQuery(null, null, null, 1, take);
    }
}
