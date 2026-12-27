package quiethours.content;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonNull;
import com.google.gson.JsonObject;
import java.math.BigDecimal;
import java.util.List;
import java.util.function.Function;

/** Reads the data of contents. Fields are null or missing when they are empty, for example in drafts. */
final class Json {
    private static final Gson GSON = new Gson();

    private Json() {}

    static JsonObject toObject(Object source) {
        return GSON.toJsonTree(source).getAsJsonObject();
    }

    static JsonObject object(JsonObject source, String name) {
        return get(source, name) instanceof JsonObject object ? object : new JsonObject();
    }

    static String text(JsonObject source, String name) {
        JsonElement value = get(source, name);

        return value.isJsonNull() || value.getAsString().isBlank() ? null : value.getAsString();
    }

    static BigDecimal number(JsonObject source, String name) {
        JsonElement value = get(source, name);

        // Remove zeros like in "41.0", because all numbers are decimals after the SDK has read them.
        return value.isJsonNull()
                ? BigDecimal.ZERO
                : new BigDecimal(value.getAsBigDecimal().stripTrailingZeros().toPlainString());
    }

    static <T> List<T> list(JsonObject source, String name, Function<JsonElement, T> convert) {
        JsonElement value = get(source, name);

        return value instanceof JsonArray array
                ? array.asList().stream().map(convert).toList()
                : List.of();
    }

    static <T> List<T> objects(JsonObject source, String name, Function<JsonObject, T> convert) {
        return list(source, name, x -> convert.apply(x.getAsJsonObject()));
    }

    static List<String> texts(JsonObject source, String name) {
        return list(source, name, JsonElement::getAsString);
    }

    static <T> T first(List<T> values) {
        return values.isEmpty() ? null : values.getFirst();
    }

    private static JsonElement get(JsonObject source, String name) {
        return source.has(name) ? source.get(name) : JsonNull.INSTANCE;
    }
}
