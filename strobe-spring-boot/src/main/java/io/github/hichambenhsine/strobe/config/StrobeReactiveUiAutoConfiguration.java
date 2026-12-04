package io.github.hichambenhsine.strobe.config;

import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnClass;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.autoconfigure.condition.ConditionalOnWebApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.MediaType;
import org.springframework.web.reactive.config.ResourceHandlerRegistry;
import org.springframework.web.reactive.config.WebFluxConfigurer;
import org.springframework.web.reactive.function.server.RequestPredicates;
import org.springframework.web.reactive.function.server.RouterFunction;
import org.springframework.web.reactive.function.server.RouterFunctions;
import org.springframework.web.reactive.function.server.ServerResponse;

/**
 * Reactive auto-configuration serving the embedded Angular console under Spring WebFlux / Netty runtimes.
 */
@AutoConfiguration
@ConditionalOnProperty(prefix = "strobe", name = "enabled", havingValue = "true", matchIfMissing = true)
@ConditionalOnWebApplication(type = ConditionalOnWebApplication.Type.REACTIVE)
@ConditionalOnClass(name = "org.springframework.web.reactive.config.WebFluxConfigurer")
public class StrobeReactiveUiAutoConfiguration implements WebFluxConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/strobe/**")
                .addResourceLocations("classpath:/static/strobe/");
    }

    @Bean
    @ConditionalOnMissingBean(name = "strobeWebFluxUiRouter")
    public RouterFunction<ServerResponse> strobeWebFluxUiRouter() {
        ClassPathResource indexResource = new ClassPathResource("static/strobe/index.html");
        return RouterFunctions.route(
                RequestPredicates.GET("/strobe")
                        .or(RequestPredicates.GET("/strobe/")),
                request -> ServerResponse.ok()
                        .contentType(MediaType.TEXT_HTML)
                        .bodyValue(indexResource)
        );
    }
}