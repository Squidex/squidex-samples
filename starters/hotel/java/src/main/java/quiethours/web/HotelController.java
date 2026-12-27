package quiethours.web;

import jakarta.validation.Valid;
import java.util.HashMap;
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
import quiethours.content.Amenity;
import quiethours.content.BookingForm;
import quiethours.content.BookingService;
import quiethours.content.ContentService;
import quiethours.content.Hotel;
import quiethours.content.HotelDetails;
import quiethours.content.HotelService;
import quiethours.content.ReviewForm;
import quiethours.content.ReviewService;
import quiethours.content.RichText;

@Controller
@RequestMapping("/{locale:en|de}/hotels")
class HotelController {
    private static final Logger LOGGER = LoggerFactory.getLogger(HotelController.class);

    private static final List<Integer> PRICES = List.of(175, 200, 250);

    private final BookingService bookings;
    private final ContentService contents;
    private final HotelService hotels;
    private final PageFactory pages;
    private final ReviewService reviews;

    HotelController(
            BookingService bookings,
            ContentService contents,
            HotelService hotels,
            PageFactory pages,
            ReviewService reviews) {
        this.bookings = bookings;
        this.contents = contents;
        this.hotels = hotels;
        this.pages = pages;
        this.reviews = reviews;
    }

    @GetMapping
    ModelAndView showHotels(
            @RequestAttribute Site site,
            @RequestParam(defaultValue = "") String amenity,
            @RequestParam(defaultValue = "") String maxPrice) {
        List<Amenity> amenities = contents.getAmenities(site.view());

        // The address contains the slug, but hotels reference the ID. Unknown values are ignored.
        Amenity validAmenity = amenities.stream()
                .filter(x -> amenity.equals(x.slug()))
                .findFirst()
                .orElse(null);
        Integer validPrice = PRICES.stream()
                .filter(x -> x.toString().equals(maxPrice))
                .findFirst()
                .orElse(null);

        String amenityId = validAmenity == null ? null : validAmenity.id();

        Map<String, Object> model = new HashMap<>();
        model.put("amenities", amenities);
        model.put("amenity", validAmenity);
        model.put("hotels", contents.getHotels(site.view(), amenityId, validPrice));
        model.put("maxPrice", validPrice);
        model.put("prices", PRICES);

        return pages.create(
                site, "hotels", pages.getText(site, "hotels.title"), pages.getText(site, "hotels.intro"), null, model);
    }

    @GetMapping("/{slug}")
    ModelAndView showHotel(
            @RequestAttribute Site site,
            @PathVariable String slug,
            @RequestParam(defaultValue = "") String sent,
            @RequestParam(defaultValue = "") String reviewed) {
        return createPage(
                site, slug, BookingModel.empty(sent.equals("true")), ReviewModel.empty(reviewed.equals("true")));
    }

    @PostMapping("/{slug}")
    ModelAndView requestBooking(
            @RequestAttribute Site site, @PathVariable String slug, @Valid BookingForm form, BindingResult result) {
        if (form.hasInvalidPeriod()) {
            result.rejectValue("departure", "period");
        }

        if (result.hasErrors()) {
            return createPage(site, slug, BookingModel.invalid(result), ReviewModel.empty(false));
        }

        Hotel hotel = contents.getHotel(site.view(), slug);

        try {
            bookings.create(site.view(), hotel, null, form);
        } catch (RuntimeException ex) {
            LOGGER.error("Failed to create the booking request.", ex);
            return createPage(site, slug, BookingModel.failed(result), ReviewModel.empty(false));
        }

        // Redirect, so that the request is not sent again when the page is reloaded.
        return redirect(site, slug, "?sent=true#booking");
    }

    /** Both forms are sent to the address of the page. */
    @PostMapping(path = "/{slug}", params = "form=review")
    ModelAndView sendReview(
            @RequestAttribute Site site, @PathVariable String slug, @Valid ReviewForm form, BindingResult result) {
        if (result.hasErrors()) {
            return createPage(site, slug, BookingModel.empty(false), ReviewModel.invalid(form, result));
        }

        Hotel hotel = contents.getHotel(site.view(), slug);

        try {
            reviews.create(hotel, form);
        } catch (RuntimeException ex) {
            LOGGER.error("Failed to create the review.", ex);
            return createPage(site, slug, BookingModel.empty(false), ReviewModel.failed(form));
        }

        return redirect(site, slug, "?reviewed=true#reviews");
    }

    private ModelAndView createPage(Site site, String slug, BookingModel booking, ReviewModel review) {
        HotelDetails details = hotels.getHotel(site.view(), slug);
        Hotel hotel = details.hotel();

        Map<String, Object> model = Map.of(
                "booking", booking,
                "details", details,
                "hotel", hotel,
                "parts", RichText.getParts(site.view(), hotel.description(), List.of()),
                "review", review);

        return pages.create(site, "hotel", hotel.name(), hotel.summary(), hotel.photo(), model);
    }

    private static ModelAndView redirect(Site site, String slug, String suffix) {
        String url = "/%s/hotels/%s".formatted(site.locale(), UriUtils.encode(slug, "UTF-8"));

        return new ModelAndView("redirect:" + url + suffix);
    }
}
