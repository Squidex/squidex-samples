package quiethours;

import com.squidex.api.SquidexClient;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@ConfigurationPropertiesScan
@EnableCaching
@EnableScheduling
public class Application {
    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }

    @Bean
    SquidexClient squidexClient(SquidexProperties properties) {
        return SquidexClient.builder()
                .appName(properties.appName())
                .clientId(properties.clientId())
                .clientSecret(properties.clientSecret())
                .url(properties.url())
                .build();
    }
}
