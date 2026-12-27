package quiethours.web;

import jakarta.servlet.http.HttpServletRequest;
import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.FormatStyle;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;
import java.util.stream.Stream;
import quiethours.SquidexProperties;
import quiethours.WebsiteProperties;
import quiethours.content.View;

/**
 * The settings of the current request for templates and queries.
 *
 * @param path The path without language, for example "/hotels".
 */
public record Site(
        String locale, String path, boolean isPreview, WebsiteProperties website, SquidexProperties squidex) {
    public static final List<String> LOCALES = List.of("en", "de");

    /** Returns null if the address has no language. */
    static String findLocale(HttpServletRequest request) {
        String path = request.getRequestURI();

        return LOCALES.stream()
                .filter(x -> path.equals("/" + x) || path.startsWith("/" + x + "/"))
                .findFirst()
                .orElse(null);
    }

    public List<String> locales() {
        return LOCALES;
    }

    public String otherLocale() {
        return "en".equals(locale) ? "de" : "en";
    }

    public String squidexUrl() {
        return squidex.url();
    }

    public View view() {
        return new View(locale, isPreview);
    }

    public String url(String path) {
        return url(path, locale);
    }

    public String url(String path, String locale) {
        return website.url() + "/" + locale + path;
    }

    public String imageUrl(String id, String query) {
        return "%s/api/assets/%s/%s?%s&auto=true".formatted(squidex.url(), squidex.appName(), id, query);
    }

    public String imageSet(String id) {
        return Stream.of(400, 800, 1600)
                .map(width -> imageUrl(id, "width=" + width + "&mode=Max") + " " + width + "w")
                .collect(Collectors.joining(", "));
    }

    public String formatDate(OffsetDateTime value) {
        return DateTimeFormatter.ofLocalizedDate(FormatStyle.LONG)
                .withLocale(Locale.of(locale))
                .format(value);
    }

    public String formatRating(double value) {
        return String.format(Locale.of(locale), "%.1f", value);
    }

    public String formatPrice(Number value) {
        String number = NumberFormat.getIntegerInstance(Locale.of(locale)).format(new BigDecimal(value.toString()));

        return "de".equals(locale) ? number + "\u00a0€" : "€" + number;
    }
}
