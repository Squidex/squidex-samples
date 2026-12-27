package quiethours.content;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Pattern.Flag;
import jakarta.validation.constraints.Size;

/** People do not see the field "website", so only bots fill it. */
public record ReviewForm(
        @NotBlank @Size(max = 100) String name,
        @NotNull @Pattern(regexp = "[1-5]") String rating,

        // The same rule for links is part of the script in Squidex.
        @NotNull
        @Size(min = 10, max = 1000)
        @Pattern(
                regexp = "(?!.*(https?:|www\\.)).*",
                flags = {Flag.CASE_INSENSITIVE, Flag.DOTALL})
        String text,

        String website) {

    public ReviewForm {
        name = name == null ? null : name.strip();
        text = text == null ? null : text.strip();
    }

    public static ReviewForm empty() {
        return new ReviewForm(null, null, null, null);
    }
}
