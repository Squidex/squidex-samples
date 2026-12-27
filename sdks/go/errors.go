package squidex

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
)

// Error is returned when the API answers with an error. Use [errors.As] to get it.
type Error struct {
	StatusCode int

	// Message and Details are empty if the server does not return an error in the format of Squidex.
	Message string
	Details []string

	Body []byte
}

func (e *Error) Error() string {
	if e.Message == "" {
		return fmt.Sprintf("squidex: status %d", e.StatusCode)
	}

	return fmt.Sprintf("squidex: status %d: %s", e.StatusCode, strings.Join(append([]string{e.Message}, e.Details...), " "))
}

func newError(res *http.Response) error {
	body, err := io.ReadAll(res.Body)
	if err != nil {
		return err
	}

	result := &Error{StatusCode: res.StatusCode, Body: body}

	var content ErrorDto
	if json.Unmarshal(body, &content) == nil {
		result.Message = content.Message
		result.Details = content.Details
	}

	return result
}
