import { SchemaDto } from "../src";
import { getClient, guid } from "./_utils";

const { client } = getClient();

let createdSchema: SchemaDto;

beforeAll(async () => {
    createdSchema = await client.schemas.postSchema({
        name: `schema-${guid()}`,
        fields: [
            {
                name: "field1",
                properties: {
                    fieldType: "String",
                },
            },
        ],
        isPublished: true,
    });
});

describe("Contents", () => {
    it("should create and fetch content", async () => {
        const value = guid();

        const createdContent = await client.contents.postContent(
            createdSchema.name,
            {
                field1: {
                    iv: value,
                },
            },
            {
                publish: true,
            },
        );

        const content = await client.contents.getContent(createdSchema.name, createdContent.id);
        expect(content.data).toEqual({ field1: { iv: value } });
        expect(content.lastModified).toBeDefined();
        expect(content.lastModifiedBy).toBeDefined();
        expect(content.status).toEqual("Published");
    });

    it("should not return unpublished content when unpublished is false", async () => {
        const createdContent = await client.contents.postContent(createdSchema.name, { field1: { iv: guid() } });

        const contents = await client.contents.getContents(createdSchema.name, {
            ids: createdContent.id,
            unpublished: false,
        });

        expect(contents.items).toEqual([]);
    });

    it("should create and fetch unpublished content", async () => {
        const value = guid();

        const createdContent = await client.contents.postContent(createdSchema.name, {
            field1: {
                iv: value,
            },
        });

        const content = await client.contents.getContent(createdSchema.name, createdContent.id, { unpublished: true });
        expect(content.data).toEqual({ field1: { iv: value } });
        expect(content.lastModified).toBeDefined();
        expect(content.lastModifiedBy).toBeDefined();
        expect(content.status).toEqual("Draft");
    });

    it("should query with graphql", async () => {
        // The language already exists, if the tests have been executed before.
        await client.apps.postLanguage({ language: "de" }).catch(() => {});

        const number = Date.now();

        await client.schemas.postSchema({
            name: `graphql${number}`,
            fields: [{ name: "title", partitioning: "language", properties: { fieldType: "String" } }],
            isPublished: true,
        });

        const data = { title: { en: "Hello", de: "Hallo" } };
        const createdContent = await client.contents.postContent(`graphql${number}`, data);

        const body = {
            query: `query($id: String!) { item: findGraphql${number}Content(id: $id) { flatData { title } } }`,
            variables: { id: createdContent.id },
        };

        const published = await client.contents.postGraphQL({ body });
        expect(published.data.item).toBeNull();

        const draft = await client.contents.postGraphQL({ body, languages: "de", unpublished: true });
        expect(draft.data.item.flatData.title).toEqual("Hallo");
    });
});
