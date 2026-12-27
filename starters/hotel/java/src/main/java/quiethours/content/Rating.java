package quiethours.content;

import java.util.List;

/** The average of all published reviews. */
public record Rating(double average, int count) {
    /** Returns null if there is no review. */
    static Rating of(List<Review> reviews) {
        return reviews.isEmpty()
                ? null
                : new Rating(reviews.stream().mapToInt(Review::rating).average().orElse(0), reviews.size());
    }

    public long stars() {
        return Math.round(average);
    }
}
