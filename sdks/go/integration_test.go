package squidex

import (
	"bytes"
	"cmp"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"reflect"
	"strconv"
	"strings"
	"testing"
	"time"
)

const retryDelay = 100 * time.Millisecond

type localized[T any] map[string]T

type post struct {
	Title localized[string]   `json:"title"`
	Stars localized[int64]    `json:"stars,omitempty"`
	Tags  localized[[]string] `json:"tags,omitempty"`
}

func TestShouldCreateAndFetchSchemaWithAllFields(t *testing.T) {
	client := createClient(t)

	fields := []UpsertSchemaFieldDto{
		createField("title", &StringFieldPropertiesDto{IsRequired: Ptr(true), Editor: Ptr(StringFieldEditorTextArea)}),
		createField("price", &NumberFieldPropertiesDto{MinValue: Ptr(1.0), MaxValue: Ptr(9.5)}),
		createField("active", &BooleanFieldPropertiesDto{DefaultValue: Ptr(false), DefaultValues: map[string]*bool{"en": nil}}),
		createField("related", &ReferencesFieldPropertiesDto{SchemaIds: []string{}}),
		createField("items", &ArrayFieldPropertiesDto{MaxItems: Ptr[int32](3)}),
		createField("images", &AssetsFieldPropertiesDto{MinItems: Ptr[int32](1)}),
		createField("hero", &ComponentFieldPropertiesDto{}),
		createField("sections", &ComponentsFieldPropertiesDto{MaxItems: Ptr[int32](5)}),
		createField("date", &DateTimeFieldPropertiesDto{MinValue: Ptr(time.Date(2026, 1, 2, 3, 4, 5, 0, time.UTC))}),
		createField("location", &GeolocationFieldPropertiesDto{}),
		createField("json", &JsonFieldPropertiesDto{}),
		createField("text", &RichTextFieldPropertiesDto{}),
		createField("tags", &TagsFieldPropertiesDto{AllowedValues: []string{"a", "b"}}),
		createField("line", &UIFieldPropertiesDto{}),
		createField("user", &UserInfoFieldPropertiesDto{}),
	}
	fields[4].Nested = []UpsertSchemaNestedFieldDto{{Name: "nested", Properties: FieldPropertiesDto{&StringFieldPropertiesDto{}}}}

	created := must(client.Schemas.PostSchema(t.Context(), CreateSchemaDto{Name: uniqueName("schema"), IsPublished: Ptr(true), Fields: fields}))(t)
	schema := must(client.Schemas.GetSchema(t.Context(), created.Id))(t)

	assertEqual(t, schema.Name, created.Name)
	assertEqual(t, len(schema.Fields), len(fields))
	for i, field := range schema.Fields {
		assertEqual(t, field.Name, fields[i].Name)
		assertEqual(t, reflect.TypeOf(field.Properties.Value), reflect.TypeOf(fields[i].Properties.Value))
	}

	assertEqual(t, schema.Fields[0].Properties.Value.(*StringFieldPropertiesDto).Editor, Ptr(StringFieldEditorTextArea))
	assertEqual(t, schema.Fields[1].Properties.Value.(*NumberFieldPropertiesDto).MaxValue, Ptr(9.5))
	assertEqual(t, schema.Fields[2].Properties.Value.(*BooleanFieldPropertiesDto).DefaultValue, Ptr(false))
	assertEqual(t, schema.Fields[2].Properties.Value.(*BooleanFieldPropertiesDto).DefaultValues, map[string]*bool{"en": nil})
	assertEqual(t, schema.Fields[8].Properties.Value.(*DateTimeFieldPropertiesDto).MinValue.UTC(), time.Date(2026, 1, 2, 3, 4, 5, 0, time.UTC))
	assertEqual(t, schema.Fields[4].Nested[0].Properties.Value.(*StringFieldPropertiesDto).IsRequired, Ptr(false))
}

func TestShouldUpdateFieldWithReadProperties(t *testing.T) {
	client := createClient(t)

	schema := createSchema(t, client, createField("title", &StringFieldPropertiesDto{Hints: Ptr("Hint"), MaxLength: Ptr[int32](10)}))

	field := schema.Fields[0]
	field.Properties.Value.(*StringFieldPropertiesDto).MaxLength = Ptr[int32](20)

	updated := must(client.Schemas.PutField(t.Context(), schema.Name, field.FieldId, UpdateFieldDto{Properties: field.Properties}))(t)

	properties := updated.Fields[0].Properties.Value.(*StringFieldPropertiesDto)
	assertEqual(t, *properties.MaxLength, 20)
	assertEqual(t, *properties.Hints, "Hint")
}

func TestShouldCreateAndFetchRule(t *testing.T) {
	client := createClient(t)

	schema := createSchema(t, client)
	flow := FlowDefinitionDto{
		InitialStepId: "11111111-1111-1111-1111-111111111111",
		Steps: map[string]FlowStepDefinitionDto{
			"11111111-1111-1111-1111-111111111111": {
				Step:       FlowStepDto{&DelayFlowStepDto{DelayInSec: 5}},
				NextStepId: Ptr("22222222-2222-2222-2222-222222222222"),
			},
			"22222222-2222-2222-2222-222222222222": {
				Step: FlowStepDto{&WebhookFlowStepDto{Url: "https://squidex.io", Method: WebhookMethodPOST, Payload: Ptr("payload")}},
			},
		},
	}
	trigger := RuleTriggerDto{&ContentChangedRuleTriggerDto{Schemas: []SchemaCondition{{SchemaId: schema.Id, Condition: Ptr("true")}}}}

	created := must(client.Rules.PostRule(t.Context(), CreateRuleDto{Name: Ptr("Webhook"), Trigger: trigger, Flow: flow}))(t)
	rules := must(client.Rules.GetRules(t.Context()))(t)

	for _, rule := range rules.Items {
		if rule.Id != created.Id {
			continue
		}

		assertEqual(t, rule.Trigger, trigger)
		assertEqual(t, rule.Flow.InitialStepId, flow.InitialStepId)
		assertEqual(t, rule.Flow.Steps[flow.InitialStepId].Step, flow.Steps[flow.InitialStepId].Step)
		step := rule.Flow.Steps["22222222-2222-2222-2222-222222222222"].Step.Value.(*WebhookFlowStepDto)
		assertEqual(t, step.Url, "https://squidex.io")
		assertEqual(t, step.Method, WebhookMethodPOST)
		return
	}

	t.Fatal("The rule has not been found.")
}

func TestShouldUseTypedContents(t *testing.T) {
	client := createClient(t)

	schema := createSchema(t, client,
		createField("title", &StringFieldPropertiesDto{}),
		createField("stars", &NumberFieldPropertiesDto{}),
		createField("tags", &TagsFieldPropertiesDto{}))

	posts := ContentsOf[post](client, schema.Name)
	data := post{
		Title: localized[string]{"iv": "Hello Go"},
		Stars: localized[int64]{"iv": 9007199254740991},
		Tags:  localized[[]string]{"iv": {"a", "b"}},
	}

	created := must(posts.Create(t.Context(), data, &ContentsPostContentOptions{Publish: Ptr(true)}))(t)
	assertEqual(t, created.Status, "Published")
	assertEqual(t, created.Data, data)

	data.Title["iv"] = "Updated"
	must(posts.Update(t.Context(), created.Id, data, nil))(t)
	assertEqual(t, must(posts.Get(t.Context(), created.Id, nil))(t).Data, data)

	query := map[string]any{"filter": map[string]any{"path": "data.title.iv", "op": "eq", "value": "Updated"}}
	result := must(posts.Query(t.Context(), QueryDto{Q: query}, nil))(t)
	assertEqual(t, result.Total, 1)
	assertEqual(t, result.Items[0].Data, data)

	if err := client.Contents.DeleteContent(t.Context(), schema.Name, created.Id, nil); err != nil {
		t.Fatal(err)
	}
	_, err := posts.Get(t.Context(), created.Id, nil)
	assertStatus(t, err, http.StatusNotFound)
}

func TestShouldQueryWithGraphQL(t *testing.T) {
	client := createClient(t)

	// The language already exists, if the tests have been executed before.
	client.Apps.PostLanguage(t.Context(), AddLanguageDto{Language: "de"})

	name := fmt.Sprintf("graphql%d", time.Now().UnixNano())
	field := UpsertSchemaFieldDto{Name: "title", Partitioning: Ptr("language"), Properties: FieldPropertiesDto{&StringFieldPropertiesDto{}}}
	must(client.Schemas.PostSchema(t.Context(), CreateSchemaDto{Name: name, IsPublished: Ptr(true), Fields: []UpsertSchemaFieldDto{field}}))(t)

	data := post{Title: localized[string]{"en": "Hello", "de": "Hallo"}}
	created := must(ContentsOf[post](client, name).Create(t.Context(), data, nil))(t)

	type result struct {
		Item *struct {
			FlatData struct {
				Title string `json:"title"`
			} `json:"flatData"`
		} `json:"item"`
	}

	query := fmt.Sprintf("query($id: String!) { item: findGraphql%sContent(id: $id) { flatData { title } } }", strings.TrimPrefix(name, "graphql"))
	variables := map[string]any{"id": created.Id}

	published := must(GraphQL[result](t.Context(), client, query, variables, nil))(t)
	assertEqual(t, published.Item == nil, true)

	options := &ContentsPostGraphQLOptions{Languages: Ptr("de"), Unpublished: Ptr(true)}
	draft := must(GraphQL[result](t.Context(), client, query, variables, options))(t)
	assertEqual(t, draft.Item.FlatData.Title, "Hallo")

	_, err := GraphQL[result](t.Context(), client, "{ unknown }", nil, nil)
	var graphError *GraphQLError
	if !errors.As(err, &graphError) {
		t.Fatalf("got error %v", err)
	}
}

func TestShouldFlattenData(t *testing.T) {
	client := createClient(t)

	schema := createSchema(t, client, createField("title", &StringFieldPropertiesDto{}))
	data := post{Title: localized[string]{"iv": "Hello"}}
	created := must(ContentsOf[post](client, schema.Name).Create(t.Context(), data, &ContentsPostContentOptions{Publish: Ptr(true)}))(t)

	type flatPost struct {
		Title string `json:"title"`
	}

	content := must(ContentsOf[flatPost](client, schema.Name).Get(t.Context(), created.Id, &ContentsGetContentOptions{Flatten: Ptr(true)}))(t)
	assertEqual(t, content.Data.Title, "Hello")
}

func TestShouldUploadAndDownloadAsset(t *testing.T) {
	client := createClient(t)

	content := []byte(uniqueName("Hello Go"))
	file := &File{Name: "hello wörld.txt", ContentType: "text/plain", Content: bytes.NewReader(content)}

	asset := must(client.Assets.PostAsset(t.Context(), &AssetsPostAssetOptions{File: file}))(t)
	assertEqual(t, asset.FileName, "hello wörld.txt")
	assertEqual(t, asset.MimeType, "text/plain")

	body := must(client.Assets.GetAssetContentBySlug(t.Context(), asset.Id, nil))(t)
	defer body.Close()
	assertEqual(t, must(io.ReadAll(body))(t), content)
}

func TestShouldReturnErrors(t *testing.T) {
	client := createClient(t)

	_, err := client.Schemas.GetSchema(t.Context(), "not-found")
	assertStatus(t, err, http.StatusNotFound)

	_, err = client.Schemas.PostSchema(t.Context(), CreateSchemaDto{Name: "Not valid"})
	if result := assertStatus(t, err, http.StatusBadRequest); len(result.Details) == 0 {
		t.Fatalf("unexpected error %v", err)
	}
}

func createClient(t *testing.T) *Client {
	t.Helper()

	url := os.Getenv("CONFIG__SERVER__URL")
	if url == "" {
		t.Skip("CONFIG__SERVER__URL is not set.")
	}

	client := must(NewClient(Options{
		AppName:      cmp.Or(os.Getenv("CONFIG__APP__NAME"), "integration-tests"),
		ClientID:     cmp.Or(os.Getenv("CONFIG__CLIENT__ID"), "root"),
		ClientSecret: cmp.Or(os.Getenv("CONFIG__CLIENT__SECRET"), "xeLd6jFxqbXJrfmNLlO2j1apagGGGSyZJhFnIuHp4I0="),
		URL:          url,
	}))(t)

	waitForServer(t, client)

	// The app already exists, if the tests have been executed before.
	if _, err := client.Apps.PostApp(t.Context(), CreateAppDto{Name: client.options.AppName}); err != nil {
		must(client.Apps.GetApp(t.Context()))(t)
	}

	return client
}

func waitForServer(t *testing.T, client *Client) {
	t.Helper()

	seconds, _ := strconv.Atoi(os.Getenv("CONFIG__WAIT"))
	expires := time.Now().Add(time.Duration(seconds) * time.Second)

	for {
		err := client.Ping.GetPing(t.Context())
		if err == nil {
			return
		}

		if time.Now().After(expires) {
			t.Fatalf("Cannot connect to %s: %v", client.options.URL, err)
		}

		time.Sleep(retryDelay)
	}
}

func createSchema(t *testing.T, client *Client, fields ...UpsertSchemaFieldDto) *SchemaDto {
	t.Helper()

	return must(client.Schemas.PostSchema(t.Context(), CreateSchemaDto{Name: uniqueName("schema"), IsPublished: Ptr(true), Fields: fields}))(t)
}

func createField(name string, properties FieldPropertiesDtoValue) UpsertSchemaFieldDto {
	return UpsertSchemaFieldDto{Name: name, Properties: FieldPropertiesDto{properties}}
}

func uniqueName(prefix string) string {
	return fmt.Sprintf("%s-%d", strings.ToLower(prefix), time.Now().UnixNano())
}

func assertStatus(t *testing.T, err error, status int) *Error {
	t.Helper()

	var result *Error
	if !errors.As(err, &result) || result.StatusCode != status {
		t.Fatalf("got error %v, expected status %d", err, status)
	}

	return result
}

func must[T any](value T, err error) func(t *testing.T) T {
	return func(t *testing.T) T {
		t.Helper()

		if err != nil {
			t.Fatal(err)
		}

		return value
	}
}
