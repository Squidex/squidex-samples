package profile;

import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.stream.Stream;

/** Fields are null when they are empty in Squidex. */
public record Profile(
        Basics basics,
        List<Project> projects,
        List<TimelineItem> experience,
        List<Skill> skills,
        List<TimelineItem> education,
        List<Publication> publications) {

    public record Basics(
            String firstName,
            String lastName,
            String profession,
            String summary,
            List<String> image,
            String githubLink,
            String blogLink,
            String twitterLink,
            String linkedInLink,
            String emailAddress,
            String legalTerms) {

        public String emailUrl() {
            return emailAddress == null ? null : "mailto:" + emailAddress;
        }

        public List<Link> links() {
            return Stream.of(
                            new Link("Github", githubLink, "social-github"),
                            new Link("Twitter", twitterLink, "social-twitter"),
                            new Link("LinkedIn", linkedInLink, "social-linkedin"),
                            new Link("Blog", blogLink, "social-blog"))
                    .filter(x -> x.url() != null)
                    .toList();
        }
    }

    public record Link(String name, String url, String icon) {}

    public record Project(String name, String description, List<String> image, String label, String link) {}

    public record Experience(String position, String company, List<String> logo, String from, String to) {}

    public record Education(String degree, String school, List<String> logo, String from, String to) {}

    public record Skill(String name, String experience) {}

    public record Publication(String name, String description, List<String> cover, String link) {}

    public record TimelineItem(String title, String text, List<String> logo, String from, String to) {
        private static final DateTimeFormatter FORMAT = DateTimeFormatter.ofPattern("MMM yyyy", Locale.ENGLISH);

        public String period() {
            return format(from) + " - " + (to == null ? "Now" : format(to));
        }

        private static String format(String value) {
            return FORMAT.format(OffsetDateTime.parse(value));
        }
    }
}
