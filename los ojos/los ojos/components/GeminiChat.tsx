import React, { useState, useRef, useEffect } from 'react';
import { runQuery } from '../services/geminiService';
import { Order, StockEntry, CuttingReport, Producer } from '../types';
import { ArrowUturnLeftIcon, SparklesIcon, SendIcon, UserIcon, LoadingSpinnerIcon } from './icons/Icons';

interface GeminiChatProps {
  data: {
    orders: Order[];
    stockEntries: StockEntry[];
    cuttingReports: CuttingReport[];
    producers: Producer[];
  };
  onBack: () => void;
}

interface Message {
  role: 'user' | 'model';
  content: string;
}

const GeminiChat: React.FC<GeminiChatProps> = ({ data, onBack }) => {
  const [messages, setMessages] = useState<Message[]>([
      { role: 'model', content: 'Merhaba! Ben LOS OJOS AI Asistanı. Siparişler, stoklar ve üretim durumu hakkında sorularınızı yanıtlayabilirim. Örneğin, "Siyah renkli FRENCH TERRY modelinden kaç adet sipariş verildi?" diye sorabilirsiniz.' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, isLoading]);

  const handleSend = async () => {
    if (inputValue.trim() === '' || isLoading) return;

    const userMessage: Message = { role: 'user', content: inputValue };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await runQuery(inputValue, data);
      const modelMessage: Message = { role: 'model', content: response };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      console.error("Gemini API error:", error);
      const errorMessage: Message = { role: 'model', content: 'Üzgünüm, bir sorun oluştu. Lütfen daha sonra tekrar deneyin.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };
  
  // A simple markdown-to-HTML converter
  const renderMarkdown = (text: string) => {
    const html = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Bold
      .replace(/\n/g, '<br />'); // Newlines
    return <div dangerouslySetInnerHTML={{ __html: html }} />;
  };

  return (
    <section className="bg-surface p-4 sm:p-6 rounded-xl shadow-lg border border-border-color flex flex-col h-full max-h-[calc(100vh-4rem)]">
      <div className="flex items-center gap-4 mb-4 pb-4 border-b border-border-color flex-shrink-0">
        <button onClick={onBack} className="p-2 rounded-full text-text-secondary hover:bg-background hover:text-text-primary transition-colors">
          <ArrowUturnLeftIcon className="h-6 w-6" />
        </button>
        <h1 className="text-xl md:text-2xl font-bold text-text-primary flex items-center">
          <SparklesIcon className="w-7 h-7 mr-3 text-primary" />
          AI Asistanı
        </h1>
      </div>

      <div className="flex-1 overflow-y-auto space-y-6 pr-2">
        {messages.map((msg, index) => (
          <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'model' && (
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                <SparklesIcon className="w-5 h-5 text-primary" />
              </div>
            )}
            <div className={`max-w-xl p-3 rounded-xl ${msg.role === 'user' ? 'bg-primary text-white rounded-br-none' : 'bg-background text-text-primary rounded-bl-none'}`}>
              <div className="prose prose-sm prose-invert max-w-none">
                 {renderMarkdown(msg.content)}
              </div>
            </div>
             {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-border-color flex items-center justify-center flex-shrink-0">
                <UserIcon className="w-5 h-5 text-text-secondary" />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
            <div className="flex items-start gap-3">
                 <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                    <SparklesIcon className="w-5 h-5 text-primary" />
                </div>
                <div className="max-w-xl p-3 rounded-xl bg-background text-text-primary rounded-bl-none flex items-center">
                    <LoadingSpinnerIcon className="w-5 h-5 animate-spin text-primary"/>
                </div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="mt-auto pt-4 flex-shrink-0">
        <div className="flex items-center gap-3 bg-background p-2 rounded-lg border border-border-color focus-within:ring-2 focus-within:ring-primary">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="AI Asistanına bir soru sorun..."
            className="flex-1 bg-transparent focus:outline-none px-2"
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={isLoading || inputValue.trim() === ''}
            className="p-2 rounded-full bg-primary text-white transition-colors hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed"
            aria-label="Gönder"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default GeminiChat;