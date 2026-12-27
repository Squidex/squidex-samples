package squidex

import (
	"encoding/json"
	"os"
	"reflect"
	"testing"
)

func TestShouldAddDiscriminator(t *testing.T) {
	field := UpsertSchemaFieldDto{
		Name:       "title",
		Properties: FieldPropertiesDto{&StringFieldPropertiesDto{IsRequired: Ptr(false), MaxLength: Ptr[int32](10)}},
	}

	assertJSON(t, field, `{"name": "title", "properties": {"fieldType": "String", "isRequired": false, "maxLength": 10}}`)
}

func TestShouldCreateTypeFromDiscriminator(t *testing.T) {
	field := parse[UpsertSchemaFieldDto](t, `{"name": "title", "properties": {"maxLength": 10, "fieldType": "String"}}`)

	assertEqual(t, field.Properties.Value, FieldPropertiesDtoValue(&StringFieldPropertiesDto{MaxLength: Ptr[int32](10)}))
}

func TestShouldKeepUnknownTypes(t *testing.T) {
	source := `{"fieldType": "Custom", "isRequired": true, "custom": {"key": 12345678901234567890}}`
	properties := parse[FieldPropertiesDto](t, source)

	unknown, ok := properties.Value.(*UnknownValue)
	if !ok || unknown.Type != "Custom" {
		t.Fatalf("unexpected value %#v", properties.Value)
	}
	assertJSON(t, properties, source)
}

func TestShouldHandleNull(t *testing.T) {
	rule := parse[UpdateRuleDto](t, `{"trigger": null, "action": null}`)

	if rule.Trigger != nil || rule.Action != nil {
		t.Fatalf("unexpected rule %#v", rule)
	}
	assertJSON(t, rule, `{}`)
	assertJSON(t, FieldPropertiesDto{}, `null`)
}

func TestShouldKeepNullInDefaultValues(t *testing.T) {
	source := `{"fieldType": "Boolean", "defaultValues": {"de": null, "en": false}}`

	assertJSON(t, parse[FieldPropertiesDto](t, source), source)
}

// Every type of the specification needs to survive the conversion.
func TestShouldSupportAllTypes(t *testing.T) {
	unions := map[string]func() any{
		"EnrichedEventDto":   func() any { return &EnrichedEventDto{} },
		"FieldPropertiesDto": func() any { return &FieldPropertiesDto{} },
		"FlowStepDto":        func() any { return &FlowStepDto{} },
		"RuleActionDto":      func() any { return &RuleActionDto{} },
		"RuleTriggerDto":     func() any { return &RuleTriggerDto{} },
	}

	data, err := os.ReadFile("../__generator/openapi.json")
	if err != nil {
		t.Skip("The specification is not available.")
	}

	spec := parse[struct {
		Components struct {
			Schemas map[string]struct {
				Discriminator *struct {
					PropertyName string            `json:"propertyName"`
					Mapping      map[string]string `json:"mapping"`
				} `json:"discriminator"`
			} `json:"schemas"`
		} `json:"components"`
	}](t, string(data))

	for schemaName, schema := range spec.Components.Schemas {
		if schema.Discriminator == nil {
			continue
		}

		for name, reference := range schema.Discriminator.Mapping {
			t.Run(schemaName+"/"+name, func(t *testing.T) {
				union := unions[schemaName]()

				source, _ := json.Marshal(map[string]string{schema.Discriminator.PropertyName: name})
				if err := json.Unmarshal(source, union); err != nil {
					t.Fatal(err)
				}

				actual := reflect.ValueOf(union).Elem().Field(0).Elem().Type().Elem().Name()
				assertEqual(t, "#/components/schemas/"+actual, reference)

				result, err := json.Marshal(union)
				if err != nil {
					t.Fatal(err)
				}
				assertEqual(t, parse[map[string]any](t, string(result))[schema.Discriminator.PropertyName], any(name))
			})
		}
	}
}

func parse[T any](t *testing.T, source string) T {
	t.Helper()

	var result T
	if err := json.Unmarshal([]byte(source), &result); err != nil {
		t.Fatal(err)
	}

	return result
}

func assertJSON(t *testing.T, value any, expected string) {
	t.Helper()

	data, err := json.Marshal(value)
	if err != nil {
		t.Fatal(err)
	}

	assertEqual(t, parse[any](t, string(data)), parse[any](t, expected))
}

func assertEqual[T any](t *testing.T, actual, expected T) {
	t.Helper()

	if !reflect.DeepEqual(actual, expected) {
		t.Fatalf("got %+v, expected %+v", actual, expected)
	}
}
