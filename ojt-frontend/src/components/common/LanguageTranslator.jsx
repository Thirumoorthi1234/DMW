import React, { useEffect, useState, useRef } from 'react';
import { Globe, Check } from 'lucide-react';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు' }
];

export const LanguageTranslator = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState('en');
  const dropdownRef = useRef(null);

  // Helper to read cookie
  const getLanguageFromCookie = () => {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const c = cookies[i].trim();
      if (c.indexOf('googtrans=') === 0) {
        const parts = c.split('/');
        return parts[parts.length - 1];
      }
    }
    return 'en';
  };

  useEffect(() => {
    // 1. Read existing language from cookie
    const savedLang = getLanguageFromCookie();
    setCurrentLang(savedLang || 'en');

    // 2. Setup the global callback for Google Translate
    window.googleTranslateElementInit = () => {
      new window.google.translate.TranslateElement({
        pageLanguage: 'en',
        includedLanguages: 'en,ta,hi,te',
        autoDisplay: false
      }, 'google_translate_element');
    };

    // 3. Inject the Google Translate Script if not present
    if (!document.getElementById('google-translate-script')) {
      const script = document.createElement('script');
      script.id = 'google-translate-script';
      script.type = 'text/javascript';
      script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
      script.async = true;
      document.body.appendChild(script);
    }

    // 4. Inject styles to hide default Google Translate toolbar and widgets
    const styleId = 'google-translate-custom-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.innerHTML = `
        /* Hide Google Translate top bar / frame */
        iframe.skiptranslate, 
        .skiptranslate, 
        #goog-gt-tt, 
        .goog-te-banner-frame, 
        .goog-te-balloon-frame,
        .goog-te-gadget-icon,
        .goog-te-gadget-simple {
          display: none !important;
        }
        body {
          top: 0 !important;
        }
        /* Prevent font size changing or tooltip hover issues */
        .goog-text-highlight {
          background-color: transparent !important;
          box-shadow: none !important;
        }
      `;
      document.head.appendChild(style);
    }

    // 5. Click outside handler to close menu
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update language function
  const handleLanguageChange = (langCode) => {
    // Set cookies for Google Translate to pick up on page navigation
    const domains = [
      '',
      window.location.hostname,
      `.${window.location.hostname}`
    ];
    
    // Set cookie path=/ with multiple domain scopes to ensure Google reads it
    domains.forEach(domain => {
      const domainStr = domain ? `;domain=${domain}` : '';
      document.cookie = `googtrans=/en/${langCode};path=/${domainStr}`;
    });

    // Update state
    setCurrentLang(langCode);
    setIsOpen(false);

    // Trigger translation dynamically by setting the Google Translate Select value
    const selectEl = document.querySelector('.goog-te-combo');
    if (selectEl) {
      selectEl.value = langCode;
      selectEl.dispatchEvent(new Event('change'));
    } else {
      // Fallback if the Google API is still loading or select element is missing
      window.location.reload();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center justify-end notranslate" ref={dropdownRef}>
      {/* Hidden container where Google Translate element is initialized */}
      <div id="google_translate_element" style={{ display: 'none' }}></div>

      {/* Floating Selector Menu */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 w-48 glass-panel rounded-2xl shadow-xl border border-neutral-200/80 p-1.5 animate-scale-up origin-bottom-right">
          <div className="px-3 py-2 text-xs font-semibold text-neutral-400 border-b border-neutral-100/50 mb-1.5 uppercase tracking-wider">
            Select Language
          </div>
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              onClick={() => handleLanguageChange(lang.code)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 text-left ${
                currentLang === lang.code
                  ? 'bg-primary-50 text-primary'
                  : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              <div className="flex flex-col">
                <span className="text-sm font-bold">{lang.native}</span>
                <span className="text-[10px] opacity-70 mt-0.5">{lang.label}</span>
              </div>
              {currentLang === lang.code && <Check className="w-4 h-4 text-primary flex-shrink-0" />}
            </button>
          ))}
        </div>
      )}

      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-12 h-12 rounded-full bg-primary hover:bg-primary-dark text-white flex items-center justify-center shadow-lg hover:shadow-primary-100 hover:shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 focus:outline-none"
        aria-label="Change Language"
      >
        <Globe className="w-5 h-5 animate-pulse" />
        <span className="absolute -top-1 -right-1 bg-neutral-900 border border-white text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase">
          {currentLang}
        </span>
      </button>
    </div>
  );
};

export default LanguageTranslator;
