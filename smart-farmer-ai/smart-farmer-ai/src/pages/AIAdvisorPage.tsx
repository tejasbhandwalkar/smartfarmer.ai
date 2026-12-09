import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Bot,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Copy,
  Check,
  Camera,
  ImagePlus,
  Trash2,
  X,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  PhoneCall,
  Globe,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { MandiService } from '../services/mandisetu';
import { speakText, stopSpeech } from '../services/aiAdvisor';
import { AIChatMessage, Language } from '../types';
import { compressImageFile, EncodedImage } from '../utils/imageHelpers';
import { pickLang } from '../utils/i18nHelpers';
import { FormattedText } from '../components/FormattedText';

export const AIAdvisorPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { updateLanguage } = useAuth();
  const currentLang = (i18n.language as Language) || 'mr';

  const getWelcomeMessage = (lang: Language): AIChatMessage => ({
    id: 'welcome-init',
    sender: 'ai',
    text:
      lang === 'mr'
        ? `🌾 **रामराम! मी SMART FARMER AI ASSISTANT आहे.**\n\nतुम्ही मला मराठी, हिंदी किंवा इंग्रजीतून:\n- **कॅमेरा / फोटो** अपलोड करून पिकावरील रोग व कीड तपासू शकता\n- **माईक दाबून बोलून** (Voice) प्रश्न विचारू शकता\n- **तुमच्या शेताचा आजचा खर्च, ऊस काढणी, सिंचन व मंडी बाजारभाव** याबद्दल थेट विचारू शकता.`
        : lang === 'hi'
        ? `🌾 **नमस्ते! मैं SMART FARMER AI ASSISTANT हूँ।**\n\nआप मुझसे मराठी, हिंदी या अंग्रेजी में:\n- **फोटो / कैमरा** द्वारा फसल के रोग और कीट की जांच कर सकते हैं\n- **माइक दबाकर बोलकर** प्रश्न पूछ सकते हैं\n- **अपने खेत का आज का खर्च, गन्ना कटाई, सिंचाई और मंडी भाव** पूछ सकते हैं।`
        : `🌾 **Welcome to SMART FARMER AI ASSISTANT.**\n\nYou can ask in Marathi, Hindi, or English via:\n- **Camera / Multi-Photo Input** for crop health observations\n- **Voice Input** using the prominent microphone button\n- **Text Chat** connected to your saved farm, crop, expense & market data.`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });

  const [messages, setMessages] = useState<AIChatMessage[]>(() => {
    const saved = MandiService.getAIChatHistory();
    return saved.length > 0 ? saved : [getWelcomeMessage(currentLang)];
  });

  const [inputText, setInputText] = useState('');
  const [selectedImages, setSelectedImages] = useState<EncodedImage[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    if (messages.length > 0) {
      MandiService.saveAIChatHistory(messages);
    }
  }, [messages, isThinking]);

  const handleImageFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const processed: EncodedImage[] = [];
    for (const file of Array.from(files).slice(0, 4)) {
      try {
        processed.push(await compressImageFile(file));
      } catch (err) {
        console.warn('Could not process image:', err);
      }
    }
    setSelectedImages(prev => [...prev, ...processed].slice(0, 4));
  };

  const handleSend = async (queryOverride?: string) => {
    const text = (queryOverride ?? inputText).trim();
    if ((!text && selectedImages.length === 0) || isThinking) return;

    const imagesToSend = [...selectedImages];
    const userMsg: AIChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text:
        text ||
        pickLang(currentLang, {
          mr: 'कृपया या पिकाच्या फोटोचे निरीक्षण करून सल्ला द्या.',
          hi: 'कृपया इस फसल की फोटो देखकर सलाह दें।',
          en: 'Please inspect these crop image(s) and advise.',
        }),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      images: imagesToSend.map(i => i.dataUrl),
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setSelectedImages([]);
    setIsThinking(true);

    try {
      const farmContext = await MandiService.buildFarmContextSnapshot();
      const mode = imagesToSend.length > 0 ? 'vision' : 'chat';

      const result = await MandiService.callGeminiEndpoint({
        mode,
        query: userMsg.text,
        lang: currentLang,
        images: imagesToSend.map(i => ({ mimeType: i.mimeType, data: i.base64 })),
        farmContext,
      });

      const responseText =
        result.vision?.observations ||
        result.text ||
        pickLang(currentLang, {
          mr: 'उत्तर मिळवताना अडचण आली.',
          hi: 'उत्तर प्राप्त करने में त्रुटि हुई।',
          en: 'Unable to get response.',
        });

      const aiMsg: AIChatMessage = {
        id: `a-${Date.now()}`,
        sender: 'ai',
        text: responseText,
        vision: result.vision,
        sourceLabel: result.source,
        isLiveGemini: result.configured,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages(prev => [...prev, aiMsg]);

      if (autoSpeak) {
        speakText(responseText, currentLang);
        setSpeakingId(aiMsg.id);
      }
    } catch (err) {
      console.error('AI error:', err);
      setMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'ai',
          text: pickLang(currentLang, {
            mr: 'सर्व्हरशी संपर्क होऊ शकला नाही. कृपया इंटरनेट तपासा किंवा पुन्हा प्रयत्न करा.',
            hi: 'सर्वर से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।',
            en: 'Could not reach AI endpoint. Please try again.',
          }),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleToggleVoice = () => {
    setVoiceError('');
    const SpeechRecognition =
      (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError(
        pickLang(currentLang, {
          mr: 'तुमच्या ब्राउझरमध्ये व्हॉइस इनपुट उपलब्ध नाही. कृपया खाली प्रश्न टाइप करा.',
          hi: 'आपके ब्राउज़र में वॉयस इनपुट समर्थित नहीं है। कृपया नीचे टाइप करें।',
          en: 'Speech recognition is not supported in this browser. Please type your question below.',
        })
      );
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const Rec = SpeechRecognition as new () => {
        lang: string;
        interimResults: boolean;
        maxAlternatives: number;
        onstart: () => void;
        onresult: (e: { results: { [k: number]: { [k: number]: { transcript: string } } } }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      const recognition = new Rec();
      recognition.lang = currentLang === 'mr' ? 'mr-IN' : currentLang === 'hi' ? 'hi-IN' : 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = event => {
        const transcript = event.results[0]?.[0]?.transcript;
        setIsListening(false);
        if (transcript) {
          setInputText(transcript);
          handleSend(transcript);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        setVoiceError(
          pickLang(currentLang, {
            mr: 'आवाज ऐकू आला नाही किंवा माइक परवानगी नाकारली गेली.',
            hi: 'आवाज सुनाई नहीं दी या माइक की अनुमति नहीं मिली।',
            en: 'Could not capture voice or microphone permission denied.',
          })
        );
      };
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleClearChat = () => {
    if (
      window.confirm(
        pickLang(currentLang, {
          mr: 'संपूर्ण संभाषण इतिहास पुसायचा का?',
          hi: 'क्या आप चैट इतिहास साफ़ करना चाहते हैं?',
          en: 'Clear the entire conversation history?',
        })
      )
    ) {
      stopSpeech();
      MandiService.clearAIChatHistory();
      setMessages([getWelcomeMessage(currentLang)]);
    }
  };

  const handleSpeak = (msgId: string, text: string) => {
    if (speakingId === msgId) {
      stopSpeech();
      setSpeakingId(null);
    } else {
      stopSpeech();
      speakText(text, currentLang);
      setSpeakingId(msgId);
    }
  };

  const handleCopy = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const suggestedPrompts =
    currentLang === 'mr'
      ? [
          'माझ्या कांद्याच्या पिकाला काय समस्या आहे?',
          'आज कांद्याचा बाजारभाव किती आहे?',
          'माझा ऊस कधी कापायला योग्य होईल?',
          'माझ्या शेताचा आजचा खर्च किती झाला?',
        ]
      : currentLang === 'hi'
      ? [
          'मेरी प्याज की फसल में क्या समस्या हो सकती है?',
          'आज प्याज का मंडी भाव क्या है?',
          'मेरा गन्ना कटाई के लिए कब तैयार होगा?',
          'मेरे खेत का आज का खर्च कितना हुआ?',
        ]
      : [
          'What problem could affect my onion crop?',
          'What is today’s onion mandi price?',
          'When will my sugarcane be ready to harvest?',
          'How much were my farm expenses today?',
        ];

  return (
    <div className="space-y-4 pb-20 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-green-800 to-emerald-950 rounded-3xl p-5 text-white shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-2xl border border-white/20 shrink-0">
              <Bot className="w-7 h-7 text-emerald-200" />
            </div>
            <div>
              <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                <h2 className="text-lg sm:text-xl font-black tracking-tight">
                  SMART FARMER AI ASSISTANT
                </h2>
                <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-400 text-emerald-950 uppercase">
                  Vision + Voice + Farm Data
                </span>
              </div>
              <p className="text-xs text-emerald-200 mt-0.5">{t('ai.tagline')}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Inline Language Switcher */}
            <div className="flex items-center space-x-1 bg-white/10 rounded-xl px-2 py-1 border border-white/20">
              <Globe className="w-3.5 h-3.5 text-emerald-200" />
              {(['mr', 'hi', 'en'] as Language[]).map(l => (
                <button
                  key={l}
                  onClick={() => updateLanguage(l)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition-colors ${
                    currentLang === l ? 'bg-white text-emerald-900' : 'text-emerald-100 hover:bg-white/10'
                  }`}
                >
                  {l === 'mr' ? 'मराठी' : l === 'hi' ? 'हिंदी' : 'EN'}
                </button>
              ))}
            </div>

            <button
              onClick={() => setAutoSpeak(!autoSpeak)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                autoSpeak
                  ? 'bg-emerald-400 text-emerald-950 border-emerald-300'
                  : 'bg-white/10 text-white border-white/20'
              }`}
              title="Toggle Auto Voice Output"
            >
              {autoSpeak ? '🔊 Voice On' : '🔇 Voice Off'}
            </button>

            <button
              onClick={handleClearChat}
              className="p-2 rounded-xl bg-white/10 hover:bg-rose-600/80 border border-white/20 transition-colors"
              title={pickLang(currentLang, { mr: 'चॅट साफ करा', hi: 'चैट साफ़ करें', en: 'Clear chat' })}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Prominent Voice + Camera + Suggested Questions Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-600">
            {pickLang(currentLang, {
              mr: 'जलद प्रश्न किंवा आवाज / कॅमेरा वापरा:',
              hi: 'त्वरित प्रश्न या माइक / कैमरा का उपयोग करें:',
              en: 'Suggested Questions or Voice / Camera Input:',
            })}
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={handleToggleVoice}
              className={`inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition-all shadow-sm ${
                isListening
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>
                {isListening
                  ? t('ai.voice_listening')
                  : pickLang(currentLang, {
                      mr: 'माईकवर बोला (मराठी/हिंदी/EN)',
                      hi: 'बोलकर पूछें (हिंदी/मराठी/EN)',
                      en: 'Speak Question',
                    })}
              </span>
            </button>

            <button
              onClick={() => cameraInputRef.current?.click()}
              className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300"
            >
              <Camera className="w-4 h-4 text-amber-700" />
              <span>{pickLang(currentLang, { mr: 'कॅमेरा', hi: 'कैमरा', en: 'Camera' })}</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300"
            >
              <ImagePlus className="w-4 h-4" />
              <span>{pickLang(currentLang, { mr: 'फोटो अपलोड', hi: 'फोटो चुनें', en: 'Gallery' })}</span>
            </button>
          </div>
        </div>

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={e => handleImageFiles(e.target.files)}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={e => handleImageFiles(e.target.files)}
        />

        {voiceError && (
          <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
            {voiceError}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {suggestedPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p)}
              className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-semibold transition-colors text-left"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Chat History Window */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col min-h-[420px] max-h-[62vh]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[90%] sm:max-w-[80%] rounded-2xl p-4 space-y-2.5 ${
                  msg.sender === 'user'
                    ? 'bg-emerald-700 text-white rounded-br-sm'
                    : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-bl-sm'
                }`}
              >
                {/* Uploaded Images Preview */}
                {msg.images && msg.images.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {msg.images.map((src, i) => (
                      <img
                        key={i}
                        src={src}
                        alt={`Crop ${i + 1}`}
                        className="w-24 h-24 object-cover rounded-xl border border-white/30"
                      />
                    ))}
                  </div>
                )}

                {/* Structured Vision Diagnosis Card */}
                {msg.vision ? (
                  <div className="space-y-3 text-xs sm:text-sm">
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <span className="font-black text-emerald-900 flex items-center space-x-1">
                        <Sparkles className="w-4 h-4 text-emerald-600" />
                        <span>
                          {pickLang(currentLang, {
                            mr: 'पीक फोटो निरीक्षण अहवाल',
                            hi: 'फसल फोटो निरीक्षण रिपोर्ट',
                            en: 'Crop Image Inspection Card',
                          })}
                        </span>
                      </span>
                      {msg.sourceLabel && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            msg.isLiveGemini
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {msg.sourceLabel}
                        </span>
                      )}
                    </div>

                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <p className="font-bold text-slate-900 mb-1">
                        1. {pickLang(currentLang, { mr: 'निरीक्षण', hi: 'अवलोकन', en: 'Observations' })}
                      </p>
                      <p className="text-slate-700">{msg.vision.observations}</p>
                    </div>

                    {msg.vision.possibleCauses?.length > 0 && (
                      <div className="bg-white p-3 rounded-xl border border-slate-200">
                        <p className="font-bold text-slate-900 mb-1">
                          2. {pickLang(currentLang, { mr: 'संभाव्य कारणे', hi: 'संभावित कारण', en: 'Possible Causes' })}
                        </p>
                        <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                          {msg.vision.possibleCauses.map((c, idx) => (
                            <li key={idx}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="bg-amber-50 p-3 rounded-xl border border-amber-200">
                      <p className="font-bold text-amber-950 mb-0.5">
                        3. {pickLang(currentLang, { mr: 'खात्री / अनिश्चितता', hi: 'विश्वास / अनिश्चितता', en: 'Confidence & Uncertainty' })}
                      </p>
                      <p className="text-amber-900 text-xs">{msg.vision.confidence}</p>
                    </div>

                    {msg.vision.nextSteps?.length > 0 && (
                      <div className="bg-white p-3 rounded-xl border border-slate-200">
                        <p className="font-bold text-slate-900 mb-1">
                          4. {pickLang(currentLang, { mr: 'पुढील पावले', hi: 'अगले कदम', en: 'Suggested Next Steps' })}
                        </p>
                        <ul className="list-disc pl-4 space-y-0.5 text-slate-700">
                          {msg.vision.nextSteps.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {msg.vision.preventiveMeasures?.length > 0 && (
                      <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-200">
                        <p className="font-bold text-emerald-950 mb-1 flex items-center space-x-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                          <span>
                            5. {pickLang(currentLang, { mr: 'प्रतिबंधात्मक उपाय', hi: 'रोकथाम के उपाय', en: 'Preventive Measures' })}
                          </span>
                        </p>
                        <ul className="list-disc pl-4 space-y-0.5 text-emerald-900 text-xs">
                          {msg.vision.preventiveMeasures.map((p, idx) => (
                            <li key={idx}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="bg-rose-50 p-3 rounded-xl border border-rose-200 flex items-start space-x-2">
                      <PhoneCall className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-rose-950 text-xs">
                          6. {pickLang(currentLang, { mr: 'कृषी तज्ज्ञ सल्ला केव्हा घ्यावा', hi: 'कृषि विशेषज्ञ की सलाह कब लें', en: 'When Expert Advice Is Needed' })}
                        </p>
                        <p className="text-rose-900 text-xs mt-0.5">{msg.vision.expertAdviceNeeded}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <FormattedText
                    text={msg.text}
                    className="text-xs sm:text-sm"
                  />
                )}

                {/* Footer metadata & actions */}
                <div className="flex items-center justify-between pt-1 border-t border-black/10 text-[10px] opacity-80">
                  <div className="flex items-center space-x-2">
                    <span>{msg.timestamp}</span>
                    {msg.sender === 'ai' && msg.sourceLabel && !msg.vision && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 font-semibold">
                        {msg.sourceLabel}
                      </span>
                    )}
                  </div>

                  {msg.sender === 'ai' && (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleSpeak(msg.id, msg.text)}
                        className="hover:text-emerald-700 flex items-center space-x-1 font-bold"
                      >
                        {speakingId === msg.id ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        <span>{t('ai.speak_answer')}</span>
                      </button>
                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="hover:text-emerald-700 flex items-center space-x-1 font-bold"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isThinking && (
            <div className="flex justify-start">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 text-xs font-bold text-emerald-800 flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                <span>{t('ai.thinking')}</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Image Preview Strip */}
        {selectedImages.length > 0 && (
          <div className="px-4 py-2 border-t border-slate-100 bg-slate-50 flex items-center gap-2 overflow-x-auto">
            {selectedImages.map((img, idx) => (
              <div key={idx} className="relative shrink-0">
                <img
                  src={img.dataUrl}
                  alt={img.name}
                  className="w-16 h-16 object-cover rounded-xl border border-emerald-300"
                />
                <button
                  onClick={() => setSelectedImages(prev => prev.filter((_, i) => i !== idx))}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white flex items-center justify-center shadow"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input Form */}
        <form
          onSubmit={e => {
            e.preventDefault();
            handleSend();
          }}
          className="p-3 sm:p-4 border-t border-slate-200 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder={t('ai.input_placeholder')}
            className="flex-1 px-4 py-3 rounded-2xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
          />
          <button
            type="submit"
            disabled={isThinking || (!inputText.trim() && selectedImages.length === 0)}
            className="px-4 py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white font-bold flex items-center space-x-1.5 shadow-md"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{t('ai.send')}</span>
          </button>
        </form>
      </div>

      {/* Disclaimer */}
      <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start space-x-2">
        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <span>{t('ai.disclaimer')}</span>
      </div>
    </div>
  );
};
