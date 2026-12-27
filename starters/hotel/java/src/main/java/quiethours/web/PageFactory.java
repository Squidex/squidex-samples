package quiethours.web;

import java.util.Locale;
import java.util.Map;
import org.springframework.context.MessageSource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.ModelAndView;
import quiethours.content.ContentService;

/** Creates the model for "templates/layout.html", which shows a template from "templates/pages". */
@Component
class PageFactory {
    private final ContentService contents;
    private final MessageSource texts;

    PageFactory(ContentService contents, MessageSource texts) {
        this.contents = contents;
        this.texts = texts;
    }

    ModelAndView create(Site site, String view, String title, String description, String image, Map<String, ?> model) {
        return new ModelAndView("layout")
                .addObject("description", description)
                .addObject("image", image)
                .addObject("menu", contents.getMenu(site.view()))
                .addObject("settings", contents.getSettings(site.view()))
                .addObject("site", site)
                .addObject("title", title)
                .addObject("view", view)
                .addAllObjects(model);
    }

    ModelAndView createNotFound(Site site) {
        ModelAndView result =
                create(site, "not-found", getText(site, "notFound.title"), null, null, Map.of("isNotFound", true));

        result.setStatus(HttpStatus.NOT_FOUND);
        return result;
    }

    String getText(Site site, String key) {
        return texts.getMessage(key, null, Locale.of(site.locale()));
    }
}
