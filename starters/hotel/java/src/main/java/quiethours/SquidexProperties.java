package quiethours;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("squidex")
public record SquidexProperties(String url, String appName, String clientId, String clientSecret) {}
