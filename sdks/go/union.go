package squidex

import (
	"encoding/json"
	"fmt"
)

// UnknownValue is used for types that are not known by this version of the SDK. It is sent to the server without changes.
type UnknownValue struct {
	// The name of the type.
	Type string

	// The original JSON object.
	JSON json.RawMessage
}

func (u *UnknownValue) MarshalJSON() ([]byte, error) {
	return u.JSON, nil
}

func (u *UnknownValue) UnmarshalJSON(data []byte) error {
	u.JSON = append(u.JSON[:0], data...)
	return nil
}

func marshalUnion(property, name string, value any) ([]byte, error) {
	data, err := json.Marshal(value)
	if err != nil {
		return nil, err
	}

	fields := map[string]json.RawMessage{}
	if err := json.Unmarshal(data, &fields); err != nil {
		return nil, err
	}

	if fields == nil {
		return nil, fmt.Errorf("squidex: %T is nil", value)
	}

	if fields[property], err = json.Marshal(name); err != nil {
		return nil, err
	}

	return json.Marshal(fields)
}

func unmarshalUnion[T any](property string, data []byte, create func(name string) T) (T, error) {
	var empty T

	fields := map[string]json.RawMessage{}
	if err := json.Unmarshal(data, &fields); err != nil || fields == nil {
		return empty, err
	}

	var name string
	if raw, ok := fields[property]; ok {
		if err := json.Unmarshal(raw, &name); err != nil {
			return empty, err
		}
	}

	value := create(name)
	return value, json.Unmarshal(data, value)
}
