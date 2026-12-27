package quiethours.content;

/** Defines which version of the contents is loaded. Also used as key for the cache. */
public record View(String locale, boolean isPreview) {
    /** Changes local links like "/hotels" to "/en/hotels". */
    public String localLink(String url) {
        return url != null && url.startsWith("/") ? "/" + locale + url : url;
    }
}
