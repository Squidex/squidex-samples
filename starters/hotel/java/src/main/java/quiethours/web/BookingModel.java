package quiethours.web;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import org.springframework.validation.BeanPropertyBindingResult;
import org.springframework.validation.BindingResult;
import quiethours.content.BookingForm;

/** The model for "templates/components/booking-form.html". */
record BookingModel(List<Field> fields, Object message, boolean isSent, boolean hasFailed) {
    private static final Map<String, String> FIELD_TYPES = Map.of("email", "email", "guests", "number", "name", "text");
    private static final List<String> FIELDS = List.of("name", "email", "arrival", "departure", "guests");

    record Field(String name, String type, Object value, boolean hasError) {}

    static BookingModel empty(boolean isSent) {
        return create(new BeanPropertyBindingResult(BookingForm.empty(), "form"), isSent, false);
    }

    static BookingModel invalid(BindingResult form) {
        return create(form, false, false);
    }

    static BookingModel failed(BindingResult form) {
        return create(form, false, true);
    }

    private static BookingModel create(BindingResult form, boolean isSent, boolean hasFailed) {
        List<Field> fields = FIELDS.stream()
                .map(x -> new Field(
                        x, FIELD_TYPES.getOrDefault(x, "date"), form.getFieldValue(x), form.hasFieldErrors(x)))
                .toList();

        return new BookingModel(
                fields, Objects.requireNonNullElse(form.getFieldValue("message"), ""), isSent, hasFailed);
    }
}
