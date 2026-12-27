package profile;

import com.google.gson.Gson;
import com.google.gson.GsonBuilder;
import com.google.gson.TypeAdapter;
import com.google.gson.stream.JsonReader;
import com.google.gson.stream.JsonToken;
import com.google.gson.stream.JsonWriter;
import com.squidex.api.SquidexClient;
import com.squidex.api.types.QueryDto;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import profile.Profile.Basics;
import profile.Profile.Education;
import profile.Profile.Experience;
import profile.Profile.Project;
import profile.Profile.Publication;
import profile.Profile.Skill;
import profile.Profile.TimelineItem;

@Service
public class ProfileService {
    private static final Gson GSON = new GsonBuilder()
            .registerTypeAdapter(String.class, new EmptyTextAdapter())
            .create();

    private final SquidexClient client;

    public ProfileService(SquidexClient client) {
        this.client = client;
    }

    public Profile getProfile() {
        List<Experience> experience = query("experience", Experience.class, sort("data.from.iv", "descending"));
        List<Education> education = query("education", Education.class, sort("data.from.iv", "descending"));

        return new Profile(
                query("basics", Basics.class, List.of()).stream().findFirst().orElseThrow(),
                query("projects", Project.class, sort("data.year.iv", "descending")),
                experience.stream()
                        .map(x -> new TimelineItem(x.position(), x.company(), x.logo(), x.from(), x.to()))
                        .toList(),
                query("skills", Skill.class, sort("data.name.iv", "ascending")),
                education.stream()
                        .map(x -> new TimelineItem(x.degree(), x.school(), x.logo(), x.from(), x.to()))
                        .toList(),
                query("publications", Publication.class, List.of()));
    }

    private <T> List<T> query(String schema, Class<T> type, List<?> sort) {
        // Flatten returns "name": "..." instead of "name": { "iv": "..." }.
        var contents = client.contents()
                .getContentsPost(schema, new QueryDto().q(Map.of("sort", sort)))
                .flatten(true)
                .execute();

        return contents.getItems().stream()
                .map(x -> GSON.fromJson(GSON.toJsonTree(x.getData()), type))
                .toList();
    }

    private static List<?> sort(String path, String order) {
        return List.of(Map.of("path", path, "order", order));
    }

    /** The templates only check whether a value is null. */
    private static class EmptyTextAdapter extends TypeAdapter<String> {
        @Override
        public String read(JsonReader reader) throws IOException {
            if (reader.peek() == JsonToken.NULL) {
                reader.nextNull();
                return null;
            }

            String value = reader.nextString();
            return value.isBlank() ? null : value;
        }

        @Override
        public void write(JsonWriter writer, String value) throws IOException {
            writer.value(value);
        }
    }
}
