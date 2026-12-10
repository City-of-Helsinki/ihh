FROM helsinki.azurecr.io/ubi9/openshift-wordpress-base:6.9.12-php83

ARG MOUNT_SECRET="false"
ARG COMPOSER_AUTH="{}"

# Define theme versions
ARG WP_THEME_VERSION_IHH=""

# Define plugin versions
ARG WP_PLUGIN_VERSION_ADVANCED_CUSTOM_FIELDS_PRO=""
ARG WP_PLUGIN_VERSION_ACF_CONTENT_ANALYSIS_FOR_YOAST_SEO=""
ARG WP_PLUGIN_VERSION_CLASSIC_EDITOR=""
ARG WP_PLUGIN_VERSION_CLEAN_IMAGE_FILENAMES=""
ARG WP_PLUGIN_VERSION_EASY_FANCYBOX=""
ARG WP_PLUGIN_VERSION_IMSANITY=""
ARG WP_PLUGIN_VERSION_NATIVE_LAZYLOAD=""
ARG WP_PLUGIN_VERSION_POLYLANG=""
ARG WP_PLUGIN_VERSION_REDIRECTION=""
ARG WP_PLUGIN_VERSION_SIMPLE_PAGE_ORDERING=""
ARG WP_PLUGIN_VERSION_WORDFENCE=""
ARG WP_PLUGIN_VERSION_INSERT_HEADERS_AND_FOOTERS=""
ARG WP_PLUGIN_VERSION_DUPLICATE_POST=""
ARG WP_PLUGIN_VERSION_WORDPRESS_SEO=""
ARG WP_PLUGIN_VERSION_BEDROCK_AUTOLOADER=""
ARG WP_PLUGIN_VERSION_WP_SECURITY_AUDIT_LOG=""
ARG WP_PLUGIN_VERSION_WP_SENTRY_INTEGRATION=""

# build volume auth
RUN mkdir -p /opt/app-root/src/.config/composer && \
    if [ -n "$MOUNT_SECRET" ] && [ "${MOUNT_SECRET,,}" = "true" ]; then \
        cp /mnt/secrets/* /opt/app-root/src/.config/composer; \
    fi

# Install plugins via Composer
RUN composer config repositories.nuortenhelsinki vcs https://github.com/City-of-Helsinki/ihh && \
    composer require wphel/ihh:${WP_THEME_VERSION_IHH} && \
    composer config repositories.advanced-custom-fields-pro vcs https://github.com/City-of-Helsinki/wordpress-helfi-plugin-advanced-custom-fields-pro && \
    composer require acf/advanced-custom-fields-pro:${WP_PLUGIN_VERSION_ADVANCED_CUSTOM_FIELDS_PRO} && \
    composer config repositories.wpackagist composer https://wpackagist.org && \
    composer require wpackagist-plugin/acf-content-analysis-for-yoast-seo:${WP_PLUGIN_VERSION_ACF_CONTENT_ANALYSIS_FOR_YOAST_SEO} && \
    composer require wpackagist-plugin/classic-editor:${WP_PLUGIN_VERSION_CLASSIC_EDITOR} && \
    composer require wpackagist-plugin/clean-image-filenames:${WP_PLUGIN_VERSION_CLEAN_IMAGE_FILENAMES} && \
    composer require wpackagist-plugin/easy-fancybox:${WP_PLUGIN_VERSION_EASY_FANCYBOX} && \
    composer require wpackagist-plugin/imsanity:${WP_PLUGIN_VERSION_IMSANITY} && \
    composer require wpackagist-plugin/native-lazyload:${WP_PLUGIN_VERSION_NATIVE_LAZYLOAD} && \
    composer require wpackagist-plugin/polylang:${WP_PLUGIN_VERSION_POLYLANG} && \
    composer require wpackagist-plugin/redirection:${WP_PLUGIN_VERSION_REDIRECTION} && \
    composer require wpackagist-plugin/simple-page-ordering:${WP_PLUGIN_VERSION_SIMPLE_PAGE_ORDERING} && \
    composer require wpackagist-plugin/wordfence:${WP_PLUGIN_VERSION_WORDFENCE} && \
    composer require wpackagist-plugin/insert-headers-and-footers:${WP_PLUGIN_VERSION_INSERT_HEADERS_AND_FOOTERS} && \
    composer require wpackagist-plugin/duplicate-post:${WP_PLUGIN_VERSION_DUPLICATE_POST} && \
    composer require wpackagist-plugin/wordpress-seo:${WP_PLUGIN_VERSION_WORDPRESS_SEO} && \
    composer require roots/bedrock-autoloader:${WP_PLUGIN_VERSION_BEDROCK_AUTOLOADER} && \
    composer require wpackagist-plugin/wp-security-audit-log:${WP_PLUGIN_VERSION_WP_SECURITY_AUDIT_LOG} && \
    composer require wpackagist-plugin/wp-sentry-integration:${WP_PLUGIN_VERSION_WP_SENTRY_INTEGRATION} && \
    rm -f /opt/app-root/src/.config/composer/auth.json
