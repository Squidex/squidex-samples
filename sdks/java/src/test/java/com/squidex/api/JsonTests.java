package com.squidex.api;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import com.squidex.api.core.JSON;
import com.squidex.api.types.AppLanguagesDto;
import com.squidex.api.types.FieldPropertiesDto;
import com.squidex.api.types.LanguageDto;
import com.squidex.api.types.StringFieldPropertiesDto;

import org.junit.jupiter.api.Test;

public class JsonTests {
    @Test
    public void should_ignore_unknown_fields() {
        String json = "{'iso2Code':'en','englishName':'English','nativeName':'English','unknown':{'nested':1}}";

        LanguageDto language = deserialize(json, LanguageDto.class);

        assertEquals("en", language.getIso2Code());
        assertEquals("English", language.getEnglishName());
    }

    @Test
    public void should_ignore_unknown_fields_of_nested_objects() {
        String item = "{'_links':{},'iso2Code':'en','englishName':'English','fallback':[],'isMaster':true,'isOptional':false,'unknown':1}";
        String json = String.format("{'_links':{'self':{'href':'/','method':'GET','unknown':1}},'items':[%s],'unknown':1}", item);

        AppLanguagesDto languages = deserialize(json, AppLanguagesDto.class);

        assertEquals("en", languages.getItems().get(0).getIso2Code());
        assertEquals("/", languages.getLinks().get("self").getHref());
    }

    @Test
    public void should_ignore_unknown_fields_of_derived_types() {
        String json = "{'fieldType':'String','label':'My Field','unknown':1}";

        FieldPropertiesDto properties = deserialize(json, FieldPropertiesDto.class);

        assertEquals(StringFieldPropertiesDto.class, properties.getClass());
        assertEquals("My Field", properties.getLabel());
    }

    @Test
    public void should_throw_exception_if_required_field_is_missing() {
        String json = "{'iso2Code':'en','unknown':1}";

        assertThrows(IllegalArgumentException.class, () -> deserialize(json, LanguageDto.class));
    }

    private static <T> T deserialize(String json, Class<T> type) {
        new JSON();

        return JSON.getGson().fromJson(json.replace('\'', '"'), type);
    }
}
