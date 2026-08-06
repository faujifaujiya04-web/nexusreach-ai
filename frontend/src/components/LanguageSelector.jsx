import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Globe, Check, ChevronDown } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

// Supported languages list with native names, English labels, and flags/codes
export const SUPPORTED_LANGUAGES = [
  { code: "en", label: "English", nativeName: "English", flag: "🇺🇸" },
  { code: "ta", label: "Tamil", nativeName: "தமிழ்", flag: "🇮🇳" },
  { code: "hi", label: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳" },
  { code: "ar", label: "Arabic", nativeName: "العربية", flag: "🇸🇦", rtl: true },
  { code: "fr", label: "French", nativeName: "Français", flag: "🇫🇷" },
  { code: "de", label: "German", nativeName: "Deutsch", flag: "🇩🇪" },
  { code: "es", label: "Spanish", nativeName: "Español", flag: "🇪🇸" },
  { code: "pt", label: "Portuguese", nativeName: "Português", flag: "🇧🇷" },
  { code: "ja", label: "Japanese", nativeName: "日本語", flag: "🇯🇵" },
  { code: "ko", label: "Korean", nativeName: "한국어", flag: "🇰🇷" },
  { code: "zh", label: "Chinese", nativeName: "中文", flag: "🇨🇳" },
  // Extended supported languages
  { code: "ml", label: "Malayalam", nativeName: "മലയാളം", flag: "🇮🇳" },
  { code: "te", label: "Telugu", nativeName: "తెలుగు", flag: "🇮🇳" },
  { code: "kn", label: "Kannada", nativeName: "ಕನ್ನಡ", flag: "🇮🇳" },
  { code: "ur", label: "Urdu", nativeName: "اردو", flag: "🇵🇰", rtl: true },
  { code: "it", label: "Italian", nativeName: "Italiano", flag: "🇮🇹" },
  { code: "ru", label: "Russian", nativeName: "Русский", flag: "🇷🇺" }
];

export default function LanguageSelector({ className = "", align = "right" }) {
  const { locale, changeLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef(null);
  const listRef = useRef(null);

  // Find currently selected language object
  const currentLang = SUPPORTED_LANGUAGES.find((lang) => lang.code === locale) || SUPPORTED_LANGUAGES[0];

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  // Keyboard navigation support
  const handleKeyDown = (e) => {
    if (!isOpen) {
      if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
        e.preventDefault();
        setIsOpen(true);
        setFocusedIndex(0);
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      setIsOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % SUPPORTED_LANGUAGES.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((prev) => (prev - 1 + SUPPORTED_LANGUAGES.length) % SUPPORTED_LANGUAGES.length);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (focusedIndex >= 0 && focusedIndex < SUPPORTED_LANGUAGES.length) {
        handleSelectLanguage(SUPPORTED_LANGUAGES[focusedIndex].code);
      }
    }
  };

  const handleSelectLanguage = (code) => {
    changeLanguage(code);
    setIsOpen(false);
  };

  // Scroll focused option into view when using keyboard navigation
  useEffect(() => {
    if (isOpen && focusedIndex >= 0 && listRef.current) {
      const children = listRef.current.children;
      if (children[focusedIndex]) {
        children[focusedIndex].scrollIntoView({ block: "nearest" });
      }
    }
  }, [focusedIndex, isOpen]);

  return (
    <div className={`relative inline-block text-left ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label="Select Application Language"
        className="h-9 px-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center space-x-2 text-xs font-semibold text-gray-200 hover:text-white hover:bg-white/10 hover:border-purple-500/50 transition-all duration-200 active:scale-95 cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500/50 shadow-sm"
      >
        <Globe size={15} className="text-purple-400 shrink-0" />
        <span className="uppercase font-bold tracking-wider">{currentLang.code}</span>
        <span className="hidden sm:inline-block text-gray-400 font-normal text-[11px]">
          ({currentLang.nativeName})
        </span>
        <ChevronDown
          size={13}
          className={`text-gray-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={`absolute ${align === "right" ? "right-0" : "left-0"} mt-2 w-56 glass-card rounded-2xl border border-white/15 shadow-2xl p-2 z-[100] bg-[#0c0721]/95 backdrop-blur-xl`}
          >
            <div className="px-3 py-2 border-b border-white/10 mb-1 flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Select Language
              </span>
              <span className="text-[10px] text-purple-400 font-medium">
                {SUPPORTED_LANGUAGES.length} Languages
              </span>
            </div>

            <ul
              ref={listRef}
              role="listbox"
              aria-label="Supported Languages"
              tabIndex={-1}
              className="max-h-64 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-purple-900/50 pr-0.5"
            >
              {SUPPORTED_LANGUAGES.map((lang, index) => {
                const isSelected = locale === lang.code;
                const isFocused = focusedIndex === index;

                return (
                  <li key={lang.code} role="presentation">
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelectLanguage(lang.code)}
                      onMouseEnter={() => setFocusedIndex(index)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold shadow-md shadow-purple-600/30"
                          : isFocused
                          ? "bg-white/10 text-white font-medium"
                          : "text-gray-300 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 truncate">
                        <span className="text-sm shrink-0">{lang.flag}</span>
                        <div className="flex flex-col truncate">
                          <span className="font-semibold text-xs leading-tight truncate">
                            {lang.nativeName}
                          </span>
                          <span
                            className={`text-[10px] ${
                              isSelected ? "text-purple-200" : "text-gray-400"
                            }`}
                          >
                            {lang.label}
                          </span>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="h-5 w-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                          <Check size={12} className="text-white" />
                        </div>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
