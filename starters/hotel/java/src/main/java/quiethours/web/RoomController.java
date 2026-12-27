package quiethours.web;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Controller;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.servlet.ModelAndView;
import org.springframework.web.util.UriUtils;
import quiethours.content.BookingForm;
import quiethours.content.BookingService;
import quiethours.content.ContentService;
import quiethours.content.Hotel;
import quiethours.content.HotelService;
import quiethours.content.NotFoundException;
import quiethours.content.RichText;
import quiethours.content.Room;
import quiethours.content.RoomDetails;

@Controller
@RequestMapping("/{locale:en|de}/hotels/{slug}/rooms/{roomSlug}")
class RoomController {
    private static final Logger LOGGER = LoggerFactory.getLogger(RoomController.class);

    private final BookingService bookings;
    private final ContentService contents;
    private final HotelService hotels;
    private final PageFactory pages;

    RoomController(BookingService bookings, ContentService contents, HotelService hotels, PageFactory pages) {
        this.bookings = bookings;
        this.contents = contents;
        this.hotels = hotels;
        this.pages = pages;
    }

    @GetMapping
    ModelAndView showRoom(
            @RequestAttribute Site site,
            @PathVariable String slug,
            @PathVariable String roomSlug,
            @RequestParam(defaultValue = "") String sent) {
        try {
            return createPage(site, slug, roomSlug, BookingModel.empty(sent.equals("true")));
        } catch (NotFoundException ex) {
            // The preview button in Squidex only knows the ID of the hotel.
            Hotel hotel = contents.getHotelsById(site.view(), List.of(slug)).stream()
                    .findFirst()
                    .orElseThrow(() -> ex);

            return redirect(site, hotel.slug(), roomSlug, "");
        }
    }

    @PostMapping
    ModelAndView requestBooking(
            @RequestAttribute Site site,
            @PathVariable String slug,
            @PathVariable String roomSlug,
            @Valid BookingForm form,
            BindingResult result) {
        if (form.hasInvalidPeriod()) {
            result.rejectValue("departure", "period");
        }

        if (result.hasErrors()) {
            return createPage(site, slug, roomSlug, BookingModel.invalid(result));
        }

        RoomDetails details = hotels.getRoom(site.view(), slug, roomSlug);

        try {
            bookings.create(site.view(), details.hotel(), details.room(), form);
        } catch (RuntimeException ex) {
            LOGGER.error("Failed to create the booking request.", ex);
            return createPage(site, slug, roomSlug, BookingModel.failed(result));
        }

        // Redirect, so that the request is not sent again when the page is reloaded.
        return redirect(site, slug, roomSlug, "?sent=true#booking");
    }

    private ModelAndView createPage(Site site, String slug, String roomSlug, BookingModel booking) {
        RoomDetails details = hotels.getRoom(site.view(), slug, roomSlug);
        Hotel hotel = details.hotel();
        Room room = details.room();

        String url = "/" + site.locale() + "/hotels";

        Map<String, Object> model = Map.of(
                "booking",
                booking,
                "hotel",
                hotel,
                "links",
                List.of(
                        new Breadcrumb(pages.getText(site, "hotels.title"), url),
                        new Breadcrumb(hotel.name(), url + "/" + hotel.slug())),
                "others",
                details.others(),
                "parts",
                RichText.getParts(site.view(), room.description(), List.of()),
                "room",
                room);

        return pages.create(site, "room", room.name() + ", " + hotel.name(), hotel.summary(), room.photo(), model);
    }

    private static ModelAndView redirect(Site site, String slug, String roomSlug, String suffix) {
        String url = "/%s/hotels/%s/rooms/%s"
                .formatted(site.locale(), UriUtils.encode(slug, "UTF-8"), UriUtils.encode(roomSlug, "UTF-8"));

        return new ModelAndView("redirect:" + url + suffix);
    }
}
