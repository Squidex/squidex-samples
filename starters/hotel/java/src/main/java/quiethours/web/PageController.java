package quiethours.web;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Map;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.servlet.ModelAndView;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import quiethours.content.GraphQlService;
import quiethours.content.NotFoundException;
import quiethours.content.Page;

@Controller
@ControllerAdvice
class PageController {
    private final GraphQlService graphQl;
    private final PageFactory pages;

    PageController(GraphQlService graphQl, PageFactory pages) {
        this.graphQl = graphQl;
        this.pages = pages;
    }

    @GetMapping({"/{locale:en|de}", "/{locale:en|de}/"})
    ModelAndView showHome(@RequestAttribute Site site) {
        return createPage(site, "home");
    }

    @GetMapping("/{locale:en|de}/{slug}")
    ModelAndView showPage(@RequestAttribute Site site, @PathVariable String slug) {
        // The start page has its own address.
        return slug.equals("home") ? new ModelAndView("redirect:/" + site.locale()) : createPage(site, slug);
    }

    @ExceptionHandler(NotFoundException.class)
    ModelAndView showNotFound(@RequestAttribute Site site) {
        return pages.createNotFound(site);
    }

    /** Adds the language of the browser to addresses without language. */
    @ExceptionHandler(NoResourceFoundException.class)
    ModelAndView redirectToLocale(@RequestAttribute Site site, HttpServletRequest request, HttpServletResponse response)
            throws IOException {
        String path = request.getRequestURI();

        if (Site.findLocale(request) != null || path.startsWith("/api/") || path.contains(".")) {
            return pages.createNotFound(site);
        }

        String locale = request.getLocale().getLanguage().equals("de") ? "de" : "en";
        String query = request.getQueryString() == null ? "" : "?" + request.getQueryString();

        response.sendRedirect("/" + locale + (path.equals("/") ? "" : path) + query);
        return null;
    }

    private ModelAndView createPage(Site site, String slug) {
        Page page = graphQl.getPage(site.view(), slug);

        return pages.create(site, "content", page.title(), page.description(), null, Map.of("page", page));
    }
}
