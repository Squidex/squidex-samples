#
# Stage 1, Build
#
FROM golang:1.26 AS builder

WORKDIR /src

# Copy the module files first to speed up the build
COPY go.mod go.sum ./

RUN go mod download

COPY . .

RUN CGO_ENABLED=0 go build -o /quiethours .

#
# Stage 2, Build runtime
#
FROM gcr.io/distroless/static-debian12:nonroot

COPY --from=builder /quiethours /quiethours

EXPOSE 3000

ENTRYPOINT ["/quiethours"]
