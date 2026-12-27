package quiethours.web;

import java.util.Set;
import java.util.stream.Collectors;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import quiethours.content.ReviewForm;

/** The model for "templates/components/review-form.html". */
record ReviewModel(ReviewForm form, Set<String> errors, boolean isSent, boolean hasFailed) {
    static ReviewModel empty(boolean isSent) {
        return new ReviewModel(ReviewForm.empty(), Set.of(), isSent, false);
    }

    static ReviewModel invalid(ReviewForm form, BindingResult result) {
        Set<String> errors =
                result.getFieldErrors().stream().map(FieldError::getField).collect(Collectors.toSet());

        return new ReviewModel(form, errors, false, false);
    }

    static ReviewModel failed(ReviewForm form) {
        return new ReviewModel(form, Set.of(), false, true);
    }

    public boolean isOpen() {
        return isSent || hasFailed || !errors.isEmpty();
    }
}
