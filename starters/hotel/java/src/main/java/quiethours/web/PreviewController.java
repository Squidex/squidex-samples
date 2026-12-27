package quiethours.web;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.regex.Pattern;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import quiethours.WebsiteProperties;

@RestController
class PreviewController {
    // Only redirect to our own pages. Browsers treat "//host" and "/\host" as other websites.
    private static final Pattern LOCAL_PATH = Pattern.compile("/(?![/\\\\])\\P{Cntrl}*");

    private final ChangeService changes;
    private final Preview preview;
    private final WebsiteProperties website;

    PreviewController(ChangeService changes, Preview preview, WebsiteProperties website) {
        this.changes = changes;
        this.preview = preview;
        this.website = website;
    }

    /** Squidex opens this address when an editor clicks the preview button. */
    @GetMapping("/api/preview")
    void start(
            @RequestParam(defaultValue = "") String secret,
            @RequestParam(defaultValue = "/") String path,
            HttpServletResponse response)
            throws IOException {
        if (!Preview.isEqual(secret, website.previewSecret())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        redirect(response, path, preview.token(), Duration.ofSeconds(-1));
    }

    @GetMapping("/api/preview/exit")
    void exit(@RequestParam(defaultValue = "/") String path, HttpServletResponse response) throws IOException {
        redirect(response, path, "", Duration.ZERO);
    }

    /** Forwards changes from Squidex to the browser, so that the client secret stays on the server. */
    @GetMapping("/api/preview/live")
    SseEmitter live(@RequestAttribute Site site) {
        if (!site.isPreview()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        return changes.subscribe();
    }

    private void redirect(HttpServletResponse response, String path, String cookieValue, Duration cookieAge)
            throws IOException {
        ResponseCookie cookie = ResponseCookie.from(Preview.COOKIE, cookieValue)
                .httpOnly(true)
                .maxAge(cookieAge)
                .path("/")
                .sameSite("Lax")
                .secure(website.url().startsWith("https://"))
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        response.sendRedirect(LOCAL_PATH.matcher(path).matches() ? path : "/");
    }
}
