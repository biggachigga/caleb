import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useLanguageSelection, type Language } from '@/hooks/useLanguageSelection';
import { useMicroInteractions } from '@/hooks/useMicroInteractions';
import { Globe, Search, Check } from 'lucide-react';

interface LanguageSelectorProps {
  onLanguageSelect?: (language: Language) => void;
  showTitle?: boolean;
  compact?: boolean;
}

export function LanguageSelector({ 
  onLanguageSelect, 
  showTitle = true, 
  compact = false 
}: LanguageSelectorProps) {
  const { 
    selectedLanguage, 
    supportedLanguages, 
    changeLanguage, 
    isLoading 
  } = useLanguageSelection();
  
  const { triggerInteraction, buttonClickAnimation } = useMicroInteractions();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLanguages = supportedLanguages.filter(lang =>
    lang.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    lang.nativeName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLanguageSelect = async (language: Language) => {
    const buttonId = `lang-btn-${language.code}`;
    buttonClickAnimation(buttonId);
    
    await changeLanguage(language.code);
    onLanguageSelect?.(language);
    
    triggerInteraction(buttonId, 'bounce', 400);
  };

  if (compact) {
    return (
      <div className="flex flex-wrap gap-2">
        {filteredLanguages.slice(0, 6).map((language) => (
          <Button
            key={language.code}
            id={`lang-btn-${language.code}`}
            variant={selectedLanguage.code === language.code ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleLanguageSelect(language)}
            disabled={isLoading}
            className="flex items-center gap-2 min-w-0"
          >
            <span className="text-lg">{language.flag}</span>
            <span className="truncate">{language.name}</span>
            {selectedLanguage.code === language.code && (
              <Check className="w-3 h-3" />
            )}
          </Button>
        ))}
      </div>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      {showTitle && (
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <Globe className="w-5 h-5 text-green-600" />
            Select Language
          </CardTitle>
          <p className="text-sm text-gray-600">
            Choose your preferred language for AgroIntel
          </p>
        </CardHeader>
      )}
      
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search languages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Language List */}
        <ScrollArea className="h-80">
          <div className="space-y-2">
            {filteredLanguages.map((language) => (
              <Button
                key={language.code}
                id={`lang-btn-${language.code}`}
                variant={selectedLanguage.code === language.code ? 'default' : 'ghost'}
                className="w-full justify-start h-auto p-3 card-animate"
                onClick={() => handleLanguageSelect(language)}
                disabled={isLoading}
              >
                <div className="flex items-center gap-3 w-full">
                  <span className="text-2xl">{language.flag}</span>
                  <div className="flex-1 text-left">
                    <div className="font-medium">{language.name}</div>
                    <div className="text-sm text-gray-500">{language.nativeName}</div>
                  </div>
                  {selectedLanguage.code === language.code && (
                    <Badge variant="secondary" className="ml-auto">
                      <Check className="w-3 h-3 mr-1" />
                      Selected
                    </Badge>
                  )}
                </div>
              </Button>
            ))}
          </div>
        </ScrollArea>

        {/* Current Selection */}
        <div className="pt-4 border-t">
          <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <span className="text-xl">{selectedLanguage.flag}</span>
            <div className="flex-1">
              <div className="font-medium text-green-800 dark:text-green-200">
                Current: {selectedLanguage.name}
              </div>
              <div className="text-sm text-green-600 dark:text-green-300">
                {selectedLanguage.nativeName}
              </div>
            </div>
            <Globe className="w-5 h-5 text-green-600" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}