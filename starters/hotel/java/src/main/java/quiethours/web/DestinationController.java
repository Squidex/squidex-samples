package quiethours.web;

import java.util.List;
import java.util.Map;
import java.util.stream.Stream;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.servlet.ModelAndView;
import quiethours.content.ContentService;
import quiethours.content.DestinationDetails;
import quiethours.content.DestinationNode;
import quiethours.content.GraphQlService;

@Controller
@RequestMapping("/{locale:en|de}/destinations")
class DestinationController {
    private final ContentService contents;
    private final GraphQlService graphQl;
    private final PageFactory pages;

    DestinationController(ContentService contents, GraphQlService graphQl, PageFactory pages) {
        this.contents = contents;
        this.graphQl = graphQl;
        this.pages = pages;
    }

    @GetMapping
    ModelAndView showDestinations(@RequestAttribute Site site) {
        List<DestinationNode> tree = DestinationNode.createTree(contents.getDestinations(site.view()));

        return pages.create(
                site,
                "destinations",
                pages.getText(site, "destinations.title"),
                pages.getText(site, "destinations.intro"),
                null,
                Map.of("tree", tree));
    }

    @GetMapping("/{slug}")
    ModelAndView showDestination(@RequestAttribute Site site, @PathVariable String slug) {
        DestinationDetails destination = graphQl.getDestination(site.view(), slug);

        String url = "/" + site.locale() + "/destinations";

        List<Breadcrumb> links = Stream.concat(
                        Stream.of(new Breadcrumb(pages.getText(site, "destinations.title"), url)),
                        destination.path().stream().map(x -> new Breadcrumb(x.name(), url + "/" + x.slug())))
                .toList();

        return pages.create(
                site,
                "destination",
                destination.name(),
                destination.summary(),
                destination.photo(),
                Map.of("destination", destination, "links", links));
    }
}
