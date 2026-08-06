import React, { createContext, useContext, useState, useEffect } from "react";
import { useTranslation } from "react-i18next";

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const { t: translate, i18n } = useTranslation();
  const [locale, setLocale] = useState("en");

  useEffect(() => {
    const cached = localStorage.getItem("nexus_locale") || i18n.language || "en";
    i18n.changeLanguage(cached);
    setLocale(cached);
    
    // Support RTL layout automatically for Arabic and Urdu
    if (cached === "ar" || cached === "ur") {
      document.documentElement.dir = "rtl";
    } else {
      document.documentElement.dir = "ltr";
    }
  }, [i18n.language]);

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
    setLocale(lang);
    localStorage.setItem("nexus_locale", lang);
    
    // Support RTL layout automatically for Arabic and Urdu
    if (lang === "ar" || lang === "ur") {
      document.documentElement.dir = "rtl";
    } else {
      document.documentElement.dir = "ltr";
    }
  };

  const t = (key) => {
    return translate(key);
  };

  // Locale-specific Date Formatter helper
  const formatDate = (dateString, options = {}) => {
    const date = new Date(dateString);
    try {
      return date.toLocaleDateString(locale, options);
    } catch (e) {
      return date.toLocaleDateString("en-US", options);
    }
  };

  // Locale-specific Time Formatter helper
  const formatTime = (dateString, options = { hour: "2-digit", minute: "2-digit" }) => {
    const date = new Date(dateString);
    try {
      return date.toLocaleTimeString(locale, options);
    } catch (e) {
      return date.toLocaleTimeString("en-US", options);
    }
  };

  // Locale-specific Number Formatter helper
  const formatNumber = (num) => {
    try {
      return new Intl.NumberFormat(locale).format(num);
    } catch (e) {
      return new Intl.NumberFormat("en-US").format(num);
    }
  };

  return (
    <LanguageContext.Provider value={{ locale, changeLanguage, t, formatDate, formatTime, formatNumber }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
