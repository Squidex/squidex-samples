package quiethours.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import quiethours.SquidexProperties;
import quiethours.WebsiteProperties;

/** Provides the site as attribute of the request. */
@Component
class SiteFilter extends OncePerRequestFilter {
    private final Preview preview;
    private final SquidexProperties squidex;
    private final WebsiteProperties website;

    SiteFilter(Preview preview, SquidexProperties squidex, WebsiteProperties website) {
        this.preview = preview;
        this.squidex = squidex;
        this.website = website;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String locale = Site.findLocale(request);
        String path = "";

        if (locale == null) {
            locale = "en";
        } else {
            path = request.getRequestURI().substring(locale.length() + 1).replaceAll("/+$", "");
        }

        boolean isPreview = preview.isActive(request);
        if (isPreview) {
            response.setHeader("Cache-Control", "no-store");
        }

        request.setAttribute("site", new Site(locale, path, isPreview, website, squidex));

        chain.doFilter(request, response);
    }
}
