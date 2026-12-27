package quiethours;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("website")
public record WebsiteProperties(String url, String previewSecret, String revalidateSecret) {}
