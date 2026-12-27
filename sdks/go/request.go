package squidex

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"io"
	"mime/multipart"
	"net/http"
	"net/textproto"
	"net/url"
	"reflect"
	"strconv"
	"strings"
	"time"
)

// File is an uploaded file.
type File struct {
	Name        string
	ContentType string
	Content     io.Reader
}

type formField struct {
	name  string
	value any
}

type request struct {
	method string
	path   string
	query  url.Values
	header http.Header
	form   []formField
	body   any
}

func newRequest(method, path string) *request {
	return &request{method: method, path: path, query: url.Values{}, header: http.Header{}}
}

func (r *request) setPath(name string, value any) {
	r.path = strings.ReplaceAll(r.path, "{"+name+"}", url.PathEscape(format(value)[0]))
}

func (r *request) addQuery(name string, value any) {
	for _, x := range format(value) {
		r.query.Add(name, x)
	}
}

func (r *request) setHeader(name string, value any) {
	if values := format(value); len(values) > 0 {
		r.header.Set(name, strings.Join(values, ","))
	}
}

func (r *request) addForm(name string, value any) {
	r.form = append(r.form, formField{name, value})
}

func (r *request) canRepeat() bool {
	// The content of a file can only be read once.
	return len(r.form) == 0
}

func (r *request) build(ctx context.Context, baseURL, appName string) (*http.Request, error) {
	address := baseURL + strings.ReplaceAll(r.path, "$app$", url.PathEscape(appName))
	if len(r.query) > 0 {
		address += "?" + r.query.Encode()
	}

	body, contentType, err := r.buildBody()
	if err != nil {
		return nil, err
	}

	req, err := http.NewRequestWithContext(ctx, r.method, address, body)
	if err != nil {
		return nil, err
	}

	req.Header = r.header.Clone()
	if contentType != "" {
		req.Header.Set("Content-Type", contentType)
	}

	return req, nil
}

func (r *request) buildBody() (io.Reader, string, error) {
	if len(r.form) > 0 {
		return buildForm(r.form)
	}

	if r.body == nil {
		return nil, "", nil
	}

	data, err := json.Marshal(r.body)
	return bytes.NewReader(data), "application/json", err
}

func buildForm(fields []formField) (io.Reader, string, error) {
	buffer := &bytes.Buffer{}
	writer := multipart.NewWriter(buffer)

	for _, field := range fields {
		file, isFile := field.value.(File)
		if pointer, ok := field.value.(*File); ok {
			if pointer == nil {
				continue
			}

			file, isFile = *pointer, true
		}

		if isFile {
			if err := writeFile(writer, field.name, file); err != nil {
				return nil, "", err
			}
			continue
		}

		for _, value := range format(field.value) {
			if err := writer.WriteField(field.name, value); err != nil {
				return nil, "", err
			}
		}
	}

	return buffer, writer.FormDataContentType(), writer.Close()
}

func writeFile(writer *multipart.Writer, name string, file File) error {
	contentType := file.ContentType
	if contentType == "" {
		contentType = "application/octet-stream"
	}

	part, err := writer.CreatePart(textproto.MIMEHeader{
		"Content-Disposition": {multipart.FileContentDisposition(name, file.Name)},
		"Content-Type":        {contentType},
	})
	if err != nil {
		return err
	}

	_, err = io.Copy(part, file.Content)
	return err
}

func format(value any) []string {
	v := reflect.ValueOf(value)

	if v.Kind() == reflect.Pointer {
		if v.IsNil() {
			return nil
		}

		return format(v.Elem().Interface())
	}

	if date, ok := value.(time.Time); ok {
		return []string{date.Format(time.RFC3339Nano)}
	}

	if v.Kind() == reflect.Slice {
		result := []string{}
		for i := range v.Len() {
			result = append(result, format(v.Index(i).Interface())...)
		}

		return result
	}

	if v.CanFloat() {
		return []string{strconv.FormatFloat(v.Float(), 'f', -1, v.Type().Bits())}
	}

	return []string{fmt.Sprint(value)}
}
