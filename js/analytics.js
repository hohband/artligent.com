/* Artligent Website Analytics (GA4 + Advanced Consent Mode v2 + Minimal Consent Banner)
 * Note: Only the artligent.com website uses GA4 analytics (cookieless pings by default,
 * cookies only after the visitor clicks Accept).
 * All Artligent iOS and macOS apps remain 100% offline with no tracking or ads.
 */
(function () {
    'use strict';

    var GA_MEASUREMENT_ID = 'G-8ZZ5ELKXYT';
    var CONSENT_KEY = 'artligent_consent';
    var IS_CONFIGURED = /^G-[A-Z0-9]{6,}$/.test(GA_MEASUREMENT_ID);

    var lang = (document.documentElement.getAttribute('lang') || 'en').toLowerCase();
    var isZh = lang.indexOf('zh') === 0;

    window.dataLayer = window.dataLayer || [];
    function gtag() {
        window.dataLayer.push(arguments);
    }
    window.gtag = window.gtag || gtag;

    var savedConsent = null;
    try {
        savedConsent = localStorage.getItem(CONSENT_KEY);
    } catch (e) {}

    // Default Consent Mode v2 state before loading GA4
    gtag('consent', 'default', {
        analytics_storage: savedConsent === 'granted' ? 'granted' : 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        wait_for_update: 500
    });

    function loadGA() {
        if (!IS_CONFIGURED || document.getElementById('artligent-ga4-script')) return;
        var s = document.createElement('script');
        s.id = 'artligent-ga4-script';
        s.async = true;
        s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_MEASUREMENT_ID);
        document.head.appendChild(s);

        gtag('js', new Date());
        gtag('config', GA_MEASUREMENT_ID, {
            anonymize_ip: true,
            allow_google_signals: false,
            allow_ad_personalization_signals: false
        });
    }

    // Advanced Consent Mode v2: load gtag.js immediately so cookieless pings work
    // while analytics_storage remains 'denied' until the visitor clicks Accept.
    loadGA();

    function trackEvent(name, params) {
        if (!IS_CONFIGURED || savedConsent === 'denied') return;
        try {
            gtag('event', name, params || {});
        } catch (e) {}
    }

    function setConsent(value) {
        savedConsent = value;
        try {
            localStorage.setItem(CONSENT_KEY, value);
        } catch (e) {}
        gtag('consent', 'update', {
            analytics_storage: value === 'granted' ? 'granted' : 'denied'
        });
        if (value === 'granted') {
            loadGA();
            trackEvent('consent_granted', { page_path: location.pathname });
        }
        var banner = document.getElementById('artligent-consent-banner');
        if (banner && banner.parentNode) {
            banner.parentNode.removeChild(banner);
        }
    }

    function renderBanner() {
        if (savedConsent === 'granted' || savedConsent === 'denied') return;
        if (document.getElementById('artligent-consent-banner')) return;

        var isDark = document.body.classList.contains('product') ||
            /framesharp|hueecho\.html|hueecho-cn\.html/i.test(location.pathname);

        var style = document.createElement('style');
        style.textContent = [
            '#artligent-consent-banner{position:fixed;left:16px;right:16px;bottom:16px;max-width:680px;margin:0 auto;z-index:9999;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 16px;padding:14px 18px;border-radius:14px;font:14px/1.45 -apple-system,BlinkMacSystemFont,"Inter","Segoe UI",sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.22);border:1px solid ' + (isDark ? 'rgba(255,255,255,.14)' : 'rgba(15,23,42,.12)') + ';background:' + (isDark ? 'rgba(20,20,24,.96)' : 'rgba(255,255,255,.97)') + ';color:' + (isDark ? '#f2f2f7' : '#1f2937') + ';backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);}',
            '#artligent-consent-banner p{margin:0;flex:1 1 280px;color:' + (isDark ? '#d4d4d8' : '#4b5563') + ';}',
            '#artligent-consent-banner a{color:' + (isDark ? '#a5b4fc' : '#4f46e5') + ';text-decoration:underline;}',
            '#artligent-consent-banner .cb-actions{display:flex;gap:8px;flex-shrink:0;}',
            '#artligent-consent-banner button{cursor:pointer;border-radius:9px;padding:8px 14px;font:600 13px/1 -apple-system,BlinkMacSystemFont,"Inter",sans-serif;border:1px solid transparent;transition:opacity .15s;}',
            '#artligent-consent-banner button:hover{opacity:.88;}',
            '#artligent-consent-banner .cb-decline{background:transparent;border-color:' + (isDark ? 'rgba(255,255,255,.22)' : 'rgba(15,23,42,.18)') + ';color:' + (isDark ? '#e4e4e7' : '#374151') + ';}',
            '#artligent-consent-banner .cb-accept{background:' + (isDark ? '#6366f1' : '#4f46e5') + ';color:#fff;}'
        ].join('');
        document.head.appendChild(style);

        var privacyHref = isZh ? '/privacy-cn.html#website-analytics' : '/privacy.html#website-analytics';
        var banner = document.createElement('div');
        banner.id = 'artligent-consent-banner';
        banner.setAttribute('role', 'dialog');
        banner.setAttribute('aria-label', isZh ? '网站统计偏好' : 'Website analytics preference');
        banner.innerHTML = isZh
            ? '<p>本官网使用匿名访问统计以改进体验（所有 App 仍保持纯本地零追踪）。<a href="' + privacyHref + '">了解更多</a></p>' +
              '<div class="cb-actions"><button type="button" class="cb-decline">拒绝</button><button type="button" class="cb-accept">同意</button></div>'
            : '<p>This website uses privacy-friendly analytics to improve the site. Our apps remain 100% offline with no tracking. <a href="' + privacyHref + '">Learn more</a></p>' +
              '<div class="cb-actions"><button type="button" class="cb-decline">Decline</button><button type="button" class="cb-accept">Accept</button></div>';

        banner.querySelector('.cb-accept').addEventListener('click', function () {
            setConsent('granted');
        });
        banner.querySelector('.cb-decline').addEventListener('click', function () {
            setConsent('denied');
        });
        document.body.appendChild(banner);
    }

    function bindEvents() {
        document.addEventListener('click', function (e) {
            var a = e.target.closest ? e.target.closest('a') : null;
            if (!a) return;
            var href = a.getAttribute('href') || '';
            if (/apps\.apple\.com/i.test(href)) {
                trackEvent('app_store_click', {
                    link_url: href,
                    page_path: location.pathname,
                    language: isZh ? 'zh-Hans' : 'en'
                });
            } else if (a.hasAttribute('data-waitlist')) {
                trackEvent('waitlist_click', {
                    product: a.getAttribute('data-waitlist'),
                    page_path: location.pathname,
                    language: isZh ? 'zh-Hans' : 'en'
                });
            } else if (/^mailto:/i.test(href)) {
                trackEvent('support_contact', {
                    page_path: location.pathname
                });
            } else if (a.classList.contains('language') || (a.closest && a.closest('.lang-switcher'))) {
                trackEvent('language_switch', {
                    target_href: href,
                    page_path: location.pathname
                });
            }
        });

        // HueEcho look selector buttons
        document.querySelectorAll('.styles button').forEach(function (btn) {
            btn.addEventListener('click', function () {
                trackEvent('demo_interact', {
                    product: 'hueecho',
                    action: 'select_look',
                    label: (btn.textContent || '').trim()
                });
            });
        });

        // FrameSharp / HueEcho comparison slider (fire once per page view)
        var sliderFired = false;
        var slider = document.querySelector('input[type="range"]');
        if (slider) {
            slider.addEventListener('change', function () {
                if (sliderFired) return;
                sliderFired = true;
                trackEvent('demo_interact', {
                    product: /framesharp/i.test(location.pathname) ? 'framesharp' : 'hueecho',
                    action: 'compare_slider'
                });
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            renderBanner();
            bindEvents();
        });
    } else {
        renderBanner();
        bindEvents();
    }
})();
