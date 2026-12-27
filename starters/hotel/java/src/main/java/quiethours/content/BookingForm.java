package quiethours.content;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.format.annotation.DateTimeFormat.ISO;

/** People do not see the field "website", so only bots fill it. */
public record BookingForm(
        @NotBlank @Size(max = 100) String name,
        @NotNull @Email(regexp = ".+@.+\\..+") String email,

        @NotNull @FutureOrPresent @DateTimeFormat(iso = ISO.DATE)
        LocalDate arrival,

        @NotNull @DateTimeFormat(iso = ISO.DATE) LocalDate departure,
        @NotNull @Min(1) @Max(8) Integer guests,
        String message,
        String website) {

    public static BookingForm empty() {
        return new BookingForm(null, null, null, null, 2, null, null);
    }

    public boolean hasInvalidPeriod() {
        return arrival != null && departure != null && !departure.isAfter(arrival);
    }
}
