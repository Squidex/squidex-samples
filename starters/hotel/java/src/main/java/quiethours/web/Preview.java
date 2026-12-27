package quiethours.web;

import jakarta.servlet.http.HttpServletRequest;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.stereotype.Component;
import org.springframework.web.util.WebUtils;
import quiethours.WebsiteProperties;

@Component
class Preview {
    static final String COOKIE = "preview";

    private final String token;

    Preview(WebsiteProperties website) throws GeneralSecurityException {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(website.previewSecret().getBytes(StandardCharsets.UTF_8), "HmacSHA256"));

        token = HexFormat.of().formatHex(mac.doFinal(COOKIE.getBytes(StandardCharsets.UTF_8)));
    }

    /** Nobody can create the value of the cookie without the secret. */
    String token() {
        return token;
    }

    boolean isActive(HttpServletRequest request) {
        var cookie = WebUtils.getCookie(request, COOKIE);

        return cookie != null && isEqual(cookie.getValue(), token);
    }

    static boolean isEqual(String actual, String expected) {
        return MessageDigest.isEqual(
                actual.getBytes(StandardCharsets.UTF_8), expected.getBytes(StandardCharsets.UTF_8));
    }
}
