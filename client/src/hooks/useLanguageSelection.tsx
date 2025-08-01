import { useState, useEffect } from 'react';

export interface Language {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', flag: '🇵🇹' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵' },
  { code: 'ko', name: 'Korean', nativeName: '한국어', flag: '🇰🇷' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱' },
  { code: 'sv', name: 'Swedish', nativeName: 'Svenska', flag: '🇸🇪' },
  { code: 'da', name: 'Danish', nativeName: 'Dansk', flag: '🇩🇰' },
  { code: 'no', name: 'Norwegian', nativeName: 'Norsk', flag: '🇳🇴' },
  { code: 'fi', name: 'Finnish', nativeName: 'Suomi', flag: '🇫🇮' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski', flag: '🇵🇱' },
  { code: 'tr', name: 'Turkish', nativeName: 'Türkçe', flag: '🇹🇷' },
  { code: 'th', name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'id', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩' },
  { code: 'ms', name: 'Malay', nativeName: 'Bahasa Melayu', flag: '🇲🇾' },
  { code: 'tl', name: 'Filipino', nativeName: 'Filipino', flag: '🇵🇭' }
];

export function useLanguageSelection() {
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(SUPPORTED_LANGUAGES[0]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Load saved language preference
    const savedLanguage = localStorage.getItem('agrointel-language');
    if (savedLanguage) {
      const language = SUPPORTED_LANGUAGES.find(lang => lang.code === savedLanguage);
      if (language) {
        setSelectedLanguage(language);
      }
    } else {
      // Auto-detect browser language
      const browserLanguage = navigator.language.split('-')[0];
      const detectedLanguage = SUPPORTED_LANGUAGES.find(lang => lang.code === browserLanguage);
      if (detectedLanguage) {
        setSelectedLanguage(detectedLanguage);
      }
    }
  }, []);

  const changeLanguage = async (languageCode: string) => {
    setIsLoading(true);
    
    const language = SUPPORTED_LANGUAGES.find(lang => lang.code === languageCode);
    if (!language) return;

    try {
      // Save to localStorage
      localStorage.setItem('agrointel-language', languageCode);
      
      // Update state
      setSelectedLanguage(language);
      
      // Update user preferences if available
      const userPrefs = localStorage.getItem('agrointel-user-preferences');
      if (userPrefs) {
        const prefs = JSON.parse(userPrefs);
        prefs.language = languageCode;
        localStorage.setItem('agrointel-user-preferences', JSON.stringify(prefs));
      }

      // Update AI memory language preference
      const userId = JSON.parse(localStorage.getItem('agrointel-current-user') || '{}').id;
      if (userId) {
        const aiProfile = localStorage.getItem(`agrointel-ai-profile-${userId}`);
        if (aiProfile) {
          const profile = JSON.parse(aiProfile);
          profile.preferredLanguage = languageCode;
          localStorage.setItem(`agrointel-ai-profile-${userId}`, JSON.stringify(profile));
        }
      }

    } catch (error) {
      console.error('Failed to change language:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTranslation = (key: string, fallback: string = key): string => {
    // Simple translation system - in a real app, this would use a translation library
    const translations: Record<string, Record<string, string>> = {
      en: {
        'welcome': 'Welcome to AgroIntel',
        'sign_up': 'Sign Up',
        'login': 'Login',
        'continue': 'Continue',
        'back': 'Back',
        'next': 'Next',
        'save': 'Save',
        'cancel': 'Cancel',
        'settings': 'Settings',
        'profile': 'Profile',
        'notifications': 'Notifications',
        'language': 'Language',
        'theme': 'Theme',
        'help': 'Help',
        'feedback': 'Feedback',
        'logout': 'Logout',
        'crop_advisor': 'Crop Advisor',
        'pest_detection': 'Pest Detection',
        'expense_tracker': 'Expense Tracker',
        'marketplace': 'Marketplace',
        'financial_advisor': 'Financial Advisor',
        'weather_analysis': 'Weather Analysis'
      },
      es: {
        'welcome': 'Bienvenido a AgroIntel',
        'sign_up': 'Registrarse',
        'login': 'Iniciar Sesión',
        'continue': 'Continuar',
        'back': 'Atrás',
        'next': 'Siguiente',
        'save': 'Guardar',
        'cancel': 'Cancelar',
        'settings': 'Configuración',
        'profile': 'Perfil',
        'notifications': 'Notificaciones',
        'language': 'Idioma',
        'theme': 'Tema',
        'help': 'Ayuda',
        'feedback': 'Comentarios',
        'logout': 'Cerrar Sesión',
        'crop_advisor': 'Asesor de Cultivos',
        'pest_detection': 'Detección de Plagas',
        'expense_tracker': 'Rastreador de Gastos',
        'marketplace': 'Mercado',
        'financial_advisor': 'Asesor Financiero',
        'weather_analysis': 'Análisis del Clima'
      },
      fr: {
        'welcome': 'Bienvenue sur AgroIntel',
        'sign_up': 'S\'inscrire',
        'login': 'Se Connecter',
        'continue': 'Continuer',
        'back': 'Retour',
        'next': 'Suivant',
        'save': 'Sauvegarder',
        'cancel': 'Annuler',
        'settings': 'Paramètres',
        'profile': 'Profil',
        'notifications': 'Notifications',
        'language': 'Langue',
        'theme': 'Thème',
        'help': 'Aide',
        'feedback': 'Commentaires',
        'logout': 'Déconnexion',
        'crop_advisor': 'Conseiller Agricole',
        'pest_detection': 'Détection de Parasites',
        'expense_tracker': 'Suivi des Dépenses',
        'marketplace': 'Marché',
        'financial_advisor': 'Conseiller Financier',
        'weather_analysis': 'Analyse Météo'
      },
      zh: {
        'welcome': '欢迎使用AgroIntel',
        'sign_up': '注册',
        'login': '登录',
        'continue': '继续',
        'back': '返回',
        'next': '下一步',
        'save': '保存',
        'cancel': '取消',
        'settings': '设置',
        'profile': '档案',
        'notifications': '通知',
        'language': '语言',
        'theme': '主题',
        'help': '帮助',
        'feedback': '反馈',
        'logout': '退出登录',
        'crop_advisor': '作物顾问',
        'pest_detection': '害虫检测',
        'expense_tracker': '费用跟踪',
        'marketplace': '市场',
        'financial_advisor': '财务顾问',
        'weather_analysis': '天气分析'
      }
    };

    const currentTranslations = translations[selectedLanguage.code] || translations['en'];
    return currentTranslations[key] || fallback;
  };

  const getAILanguagePrompt = (basePrompt: string): string => {
    if (selectedLanguage.code === 'en') return basePrompt;

    const languageInstruction = `Please respond in ${selectedLanguage.name} (${selectedLanguage.nativeName}). `;
    return languageInstruction + basePrompt;
  };

  const formatCurrency = (amount: number): string => {
    const locale = selectedLanguage.code === 'en' ? 'en-US' : 
                  selectedLanguage.code === 'es' ? 'es-ES' :
                  selectedLanguage.code === 'fr' ? 'fr-FR' :
                  selectedLanguage.code === 'de' ? 'de-DE' :
                  selectedLanguage.code === 'zh' ? 'zh-CN' :
                  selectedLanguage.code === 'ja' ? 'ja-JP' :
                  'en-US';

    const currency = selectedLanguage.code === 'zh' ? 'CNY' :
                    selectedLanguage.code === 'ja' ? 'JPY' :
                    selectedLanguage.code === 'en' ? 'USD' :
                    'EUR';

    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const formatDate = (date: Date): string => {
    const locale = selectedLanguage.code === 'en' ? 'en-US' : 
                  selectedLanguage.code === 'es' ? 'es-ES' :
                  selectedLanguage.code === 'fr' ? 'fr-FR' :
                  selectedLanguage.code === 'de' ? 'de-DE' :
                  selectedLanguage.code === 'zh' ? 'zh-CN' :
                  selectedLanguage.code === 'ja' ? 'ja-JP' :
                  'en-US';

    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  };

  return {
    selectedLanguage,
    supportedLanguages: SUPPORTED_LANGUAGES,
    isLoading,
    changeLanguage,
    getTranslation,
    getAILanguagePrompt,
    formatCurrency,
    formatDate
  };
}