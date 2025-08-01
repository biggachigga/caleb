import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Send, Bot, User, Sprout, ArrowLeft } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useGeolocation } from "@/hooks/useGeolocation";
import { 
  getUnitSystemFromLocation, 
  getUnitSystemFromLocale, 
  formatWithUnits,
  type UnitSystem
} from "@/lib/units";
import { useLocation } from "wouter";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import PremiumLockModal from "@/components/premium-lock-modal";
import { useAIMemory } from "@/hooks/useAIMemory";
import { useLanguageSelection } from "@/hooks/useLanguageSelection";
import { useMicroInteractions } from "@/hooks/useMicroInteractions";

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface CropChatRequest {
  messages: ChatMessage[];
  userId: string;
  userType: 'commercial' | 'home';
  farmType?: string;
}

export default function CropAdvisor() {
  const { isPremiumUser } = useUserPreferences();
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const isUserPremium = isPremiumUser();
  const userMode = localStorage.getItem('sproutos_mode') as 'commercial' | 'home' || 'home';
  const [, setLocation] = useLocation();
  const { location, getLocationString } = useGeolocation();
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('metric');
  
  // New hooks for AI memory and language support
  const { 
    saveConversation, 
    getPersonalizedPrompt, 
    getConversationHistory,
    extractTopics 
  } = useAIMemory();
  const { getAILanguagePrompt, getTranslation } = useLanguageSelection();
  const { chatOpenAnimation, buttonClickAnimation } = useMicroInteractions();
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: userMode === 'commercial' 
        ? `**Quick Answer:** Hey there! I'm your friendly farming assistant.

**Here's What I Can Help With:**
1. Choose the best crops for your operation
2. Fix soil and pest problems  
3. Plan planting and harvest timing
4. Troubleshoot any growing issues

**Why I'm Here:** I talk like a real farmer, not a textbook. I'll give you straight advice that actually works.

**Watch Out For:** ${!isUserPremium ? 'Free users get 3 messages to try me out. Premium gets unlimited chat!' : ''}

**Bottom Line:** What's your biggest farming challenge right now? Let's solve it together!`
        : `**Quick Answer:** Hi! I'm your friendly garden helper, and I'm excited to help you grow amazing things!

**Easy Steps I Can Help With:**
1. Pick perfect plants for your space
2. Fix any growing problems
3. Plan when to plant and harvest
4. Make your garden super successful

**Why It Works:** I explain everything in simple terms, like a neighbor chatting over the fence.

**Heads Up:** ${!isUserPremium ? 'Free users get 3 messages to try me out. Premium gets unlimited chat with faster responses!' : ''}

**You've Got This:** What would you love to grow, or what's giving you trouble? I'm here to help!`,
      timestamp: new Date()
    }
  ]);
  
  const [inputMessage, setInputMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  // Set unit system based on location
  useEffect(() => {
    if (location) {
      const locationStr = getLocationString();
      if (locationStr) {
        const detectedUnits = getUnitSystemFromLocation(locationStr);
        setUnitSystem(detectedUnits);
      }
    } else {
      // Fallback to browser locale
      const browserUnits = getUnitSystemFromLocale();
      setUnitSystem(browserUnits);
    }
  }, [location, getLocationString]);

  const chatMutation = useMutation({
    mutationFn: async (data: CropChatRequest) => {
      const response = await apiRequest("POST", "/api/chat/crop-advice", data);
      if (!response.ok) throw new Error('Failed to get response');
      return response.json();
    },
    onSuccess: (data) => {
      const assistantMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    },
    onError: (error) => {
      console.error('Chat error:', error);
      setIsTyping(false);
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'assistant', 
        content: "I'm sorry, I'm having trouble connecting right now. Here are some general tips:\n\n• For pest problems, try neem oil or beneficial insects\n• Water deeply but less frequently for stronger roots\n• Rotate crops annually to prevent soil depletion\n• Plant companion crops to naturally deter pests\n• Monitor plants daily for early problem detection",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      
      toast({
        title: "Connection Issue",
        description: "Using basic advice mode. Try again in a moment.",
        variant: "destructive"
      });
    }
  });

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    // Check if free user has exceeded message limit
    const userMessages = messages.filter(m => m.role === 'user').length;
    if (!isUserPremium && userMessages >= 3) {
      setShowPremiumModal(true);
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setIsTyping(true);

    // Send to AI
    chatMutation.mutate({
      messages: [...messages, userMessage],
      userId: 'demo-user',
      userType: userMode,
      farmType: localStorage.getItem('sproutos_farm_type') || 'general'
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-amber-50">
      <div className="container mx-auto px-4 py-6 pb-20">
        <div className="max-w-4xl mx-auto">
          <Card className="h-[calc(100vh-180px)] flex flex-col border-2 border-green-200 shadow-xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-green-700 to-green-800 text-white">
              <CardTitle className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setLocation('/')}
                  className="text-white hover:bg-white/20 p-2"
                >
                  <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="bg-white/20 p-2 rounded-lg">
                  <Sprout className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">SproutOS AI Expert</h2>
                  <p className="text-green-100 text-sm">
                    {userMode === 'commercial' ? 'Commercial Farming Assistant' : 'Home Garden Advisor'}
                  </p>
                </div>
              </CardTitle>
            </CardHeader>
            
            <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
              {/* Chat Messages */}
              <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
                <div className="space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex gap-3 ${
                        message.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      {message.role === 'assistant' && (
                        <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center flex-shrink-0">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                      )}
                      
                      <div
                        className={`max-w-[75%] rounded-lg px-4 py-2 break-words overflow-hidden ${
                          message.role === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        <div className="text-sm break-words">
                          {message.role === 'assistant' ? (
                            <div className="space-y-3">
                              {message.content.split('\n\n').map((paragraph, idx) => {
                                if (paragraph.trim() === '') return null;
                                
                                // Handle emoji headers (🌱 **Title**: content)
                                if (paragraph.match(/^[🌱⏰🌿💡⚠️💰🏡💧📅].+\*\*.+\*\*/)) {
                                  const parts = paragraph.split('**: ');
                                  const header = parts[0] + '**';
                                  const content = parts.slice(1).join('**: ');
                                  
                                  return (
                                    <div key={idx} className="border-l-4 border-green-400 pl-3 py-2 bg-green-50/80 rounded-r">
                                      <div className="font-semibold text-green-800 mb-1 break-words">{header}</div>
                                      <div className="text-gray-700 leading-relaxed break-words">{content}</div>
                                    </div>
                                  );
                                }
                                
                                // Regular paragraphs
                                return (
                                  <div key={idx} className="text-gray-700 leading-relaxed break-words">
                                    {paragraph}
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="whitespace-pre-wrap break-words">{message.content}</div>
                          )}
                        </div>
                        <div
                          className={`text-xs mt-1 ${
                            message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                          }`}
                        >
                          {message.timestamp.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </div>
                      </div>
                      
                      {message.role === 'user' && (
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-white" />
                        </div>
                      )}
                    </div>
                  ))}
                  
                  {/* Typing Indicator */}
                  {isTyping && (
                    <div className="flex gap-3 justify-start">
                      <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center flex-shrink-0">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                      <div className="bg-gray-100 rounded-lg px-4 py-2">
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-green-600" />
                          <span className="text-sm text-gray-600">Your friendly farming expert is thinking...</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>
              
              {/* Message Input */}
              <div className="border-t p-4 bg-white">
                <div className="flex gap-2">
                  <Textarea
                    placeholder={`Ask me anything about ${userMode === 'commercial' ? 'farming' : 'gardening'}... (Press Enter to send, Shift+Enter for new line)`}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="min-h-[60px] max-h-[120px] resize-none overflow-y-auto"
                    disabled={isTyping}
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim() || isTyping}
                    className="bg-green-600 hover:bg-green-700 flex-shrink-0"
                    size="lg"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
                
                <div className="mt-2 text-xs text-gray-500">
                  💡 Try asking: "What should I plant this season?", "How do I treat aphids?", or "When should I harvest tomatoes?"
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <PremiumLockModal 
        isOpen={showPremiumModal}
        onClose={() => setShowPremiumModal(false)}
        featureName="Unlimited AI Chat"
      />
    </div>
  );
}