package com.squidex.api;

import com.squidex.api.core.ApiException;
import com.squidex.api.types.*;

import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.Collections;
import java.util.Map;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

@SuppressWarnings({"unchecked", "ConstantConditions"})
public class ContentsTests extends TestBase {
    private static final SquidexClient client = Utils.getClient().client();
    private static SchemaDto schema;

    @BeforeAll
    public static void setup() {
        CreateSchemaDto request = new CreateSchemaDto()
            .name(String.format("schema-%s", UUID.randomUUID()))
            .fields(Collections.singletonList(
                new UpsertSchemaFieldDto()
                    .name("field1")
                    .properties(new StringFieldPropertiesDto())))
            .isPublished(true);

        schema = client.schemas().postSchema(request).execute();
    }

    @Test
    public void should_create_and_fetch_content() {
        UUID id = UUID.randomUUID();

        // STEP 1: Create content
        Map<String, Map<String, Object>> dataItem = Map.of(
            "field1", Map.of(
                "iv", (Object) id.toString()
            )
        );

        ContentDto createdContent = client.contents().postContent(schema.getName(), dataItem).publish(true).execute();

        // STEP 2: Get content
        ContentDto contentItem = client.contents().getContent(schema.getName(), createdContent.getId()).execute();
        Map<String, Map<String, Object>> contentData = (Map<String, Map<String, Object>>) contentItem.getData();

        assertEquals(id.toString(), contentData.get("field1").get("iv"));
        assertNotNull(contentItem.getLastModified());
        assertNotNull(contentItem.getLastModifiedBy());
        assertEquals("Published", contentItem.getStatus());
    }

    @Test
    public void should_not_return_unpublished_content_when_unpublished_is_false() {
        Map<String, Map<String, Object>> dataItem = Map.of("field1", Map.of("iv", "Draft"));

        ContentDto createdContent = client.contents().postContent(schema.getName(), dataItem).execute();

        ContentsDto contents = client.contents().getContents(schema.getName()).ids(createdContent.getId()).unpublished(false).execute();

        assertEquals(0, contents.getItems().size());
    }

    @Test
    public void Should_create_and_fetch_unpublished_content() {
        UUID id = UUID.randomUUID();

        // STEP 1: Create content
        Map<String, Map<String, Object>> dataItem = Map.of(
            "field1", Map.of(
                "iv", (Object) id.toString()
            )
        );

        ContentDto createdContent = client.contents().postContent(schema.getName(), dataItem).execute();

        // STEP 2: Get content
        ContentDto contentItem = client.contents().getContent(schema.getName(), createdContent.getId()).unpublished(true).execute();
        Map<String, Map<String, Object>> contentData = (Map<String, Map<String, Object>>) contentItem.getData();

        assertEquals(id.toString(), contentData.get("field1").get("iv"));
        assertNotNull(contentItem.getLastModified());
        assertNotNull(contentItem.getLastModifiedBy());
        assertEquals("Draft", contentItem.getStatus());
    }

    @Test
    public void should_query_with_graphql() {
        createLanguage("de");

        String id = String.valueOf(System.nanoTime());

        CreateSchemaDto request = new CreateSchemaDto()
            .name("graphql" + id)
            .fields(Collections.singletonList(
                new UpsertSchemaFieldDto()
                    .name("title")
                    .partitioning("language")
                    .properties(new StringFieldPropertiesDto())))
            .isPublished(true);

        client.schemas().postSchema(request).execute();

        Map<String, Map<String, Object>> dataItem = Map.of("title", Map.of("en", "Hello", "de", "Hallo"));
        ContentDto createdContent = client.contents().postContent(request.getName(), dataItem).execute();

        Map<String, Object> query = Map.of(
            "query", "query($id: String!) { item: findGraphql" + id + "Content(id: $id) { flatData { title } } }",
            "variables", Map.of("id", createdContent.getId())
        );

        Object published = client.contents().postGraphQL().body(query).execute();
        assertEquals(Collections.singletonMap("data", Collections.singletonMap("item", null)), withoutExtensions(published));

        Object draft = client.contents().postGraphQL().body(query).languages("de").unpublished(true).execute();
        assertEquals(Map.of("data", Map.of("item", Map.of("flatData", Map.of("title", "Hallo")))), withoutExtensions(draft));
    }

    private static Map<String, Object> withoutExtensions(Object result) {
        return Collections.singletonMap("data", ((Map<String, Object>) result).get("data"));
    }

    private static void createLanguage(String language) {
        try {
            client.apps().postLanguage(new AddLanguageDto().language(language)).execute();
        } catch (ApiException e) {
            // The language already exists, if the tests have been executed before.
        }
    }
}
