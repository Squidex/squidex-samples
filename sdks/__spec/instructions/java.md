### Install the SDK

The SDK is available on [Maven Central](https://central.sonatype.com/artifact/io.squidex/squidex). Use the latest version from there.

#### Gradle

```
dependencies {
    implementation 'io.squidex:squidex:2.0.1'
}
```

#### Maven

```xml
<dependency>
    <groupId>io.squidex</groupId>
    <artifactId>squidex</artifactId>
    <version>2.0.1</version>
</dependency>
```

### Create a client

```java
import com.squidex.api.SquidexClient;

SquidexClient client = SquidexClient.builder()
    .appName("<APP_NAME>")
    .clientId("<CLIENT_ID>")
    .clientSecret("<CLIENT_SECRET>")
    .url("<URL>")
    .build();
```

The URL is optional if you are using Squidex Cloud.
