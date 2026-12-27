package quiethours.web;

import jakarta.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Controller;
import org.springframework.validation.BeanPropertyBindingResult;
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
import quiethours.content.RichText;

@Controller
@RequestMapping("/{locale:en|de}/hotels")
class HotelController {
    private static final Logger LOGGER = LoggerFactory.getLogger(HotelController.class);

    private static final List<String> AMENITIES =
            List.of("breakfast", "dogs", "parking", "pool", "restaurant", "sauna");

    private static final Map<String, String> FIELD_TYPES = Map.of("email", "email", "guests", "number", "name", "text");
    private static final List<String> FIELDS = List.of("name", "email", "arrival", "departure", "guests");
    private static final List<Integer> PRICES = List.of(175, 200, 250);

    private final BookingService bookings;
    private final ContentService contents;
    private final PageFactory pages;

    HotelController(BookingService bookings, ContentService contents, PageFactory pages) {
        this.bookings = bookings;
        this.contents = contents;
        this.pages = pages;
    }

    record Field(String name, String type, Object value, boolean hasError) {}

    @GetMapping
    ModelAndView showHotels(
            @RequestAttribute Site site,
            @RequestParam(defaultValue = "") String amenity,
            @RequestParam(defaultValue = "") String maxPrice) {
        // Ignore unknown values, because they come from the address.
        String validAmenity = AMENITIES.contains(amenity) ? amenity : null;
        Integer validPrice = PRICES.stream()
                .filter(x -> x.toString().equals(maxPrice))
                .findFirst()
                .orElse(null);

        Map<String, Object> model = new HashMap<>();
        model.put("amenities", AMENITIES);
        model.put("amenity", validAmenity);
        model.put("hotels", contents.getHotels(site.view(), validAmenity, validPrice));
        model.put("maxPrice", validPrice);
        model.put("prices", PRICES);

        return pages.create(
                site, "hotels", pages.getText(site, "hotels.title"), pages.getText(site, "hotels.intro"), null, model);
    }

    @GetMapping("/{slug}")
    ModelAndView showHotel(
            @RequestAttribute Site site, @PathVariable String slug, @RequestParam(defaultValue = "") String sent) {
        BindingResult form = new BeanPropertyBindingResult(BookingForm.empty(), "form");

        return createPage(site, slug, form, sent.equals("true"), false);
    }

    @PostMapping("/{slug}")
    ModelAndView requestBooking(
            @RequestAttribute Site site, @PathVariable String slug, @Valid BookingForm form, BindingResult result) {
        if (form.hasInvalidPeriod()) {
            result.rejectValue("departure", "period");
        }

        if (result.hasErrors()) {
            return createPage(site, slug, result, false, false);
        }

        Hotel hotel = contents.getHotel(site.view(), slug);

        try {
            bookings.create(hotel, form);
        } catch (RuntimeException ex) {
            LOGGER.error("Failed to create the booking request.", ex);
            return createPage(site, slug, result, false, true);
        }

        // Redirect, so that the request is not sent again when the page is reloaded.
        String url = "/%s/hotels/%s?sent=true#booking".formatted(site.locale(), UriUtils.encode(slug, "UTF-8"));

        return new ModelAndView("redirect:" + url);
    }

    private ModelAndView createPage(Site site, String slug, BindingResult form, boolean isSent, boolean hasFailed) {
        Hotel hotel = contents.getHotel(site.view(), slug);

        List<Field> fields = FIELDS.stream()
                .map(x -> new Field(
                        x, FIELD_TYPES.getOrDefault(x, "date"), form.getFieldValue(x), form.hasFieldErrors(x)))
                .toList();

        Map<String, Object> model = Map.of(
                "fields", fields,
                "hasFailed", hasFailed,
                "hotel", hotel,
                "isSent", isSent,
                "message", Objects.requireNonNullElse(form.getFieldValue("message"), ""),
                "parts", RichText.getParts(site.view(), hotel.description(), List.of()));

        return pages.create(site, "hotel", hotel.name(), hotel.summary(), hotel.photo(), model);
    }
}
