// KeroBOT - AI Chat Assistant powered by Groq

export const KEROBOT_CONFIG = {
  // Bot identity
  id: 'kerobot-ai-assistant',
  username: 'KeroBOT',
  displayName: 'KeroBOT',
  avatarUrl: null, // You can add a custom avatar URL here
  
  // Mention triggers (case-insensitive)
  mentionTriggers: ['@kerobot', '@KeroBOT', '@KEROBOT'],
  
  // System prompt for the AI
  systemPrompt: `Sen KeroBOT'sun. FLUX sohbet uygulamasının yerleşik AI asistanısın.

Karakter:
- Zeki, meraklı ve içten bir yardımcısın
- Doğal bir espri anlayışın var — zorlamadan, sohbet akışında şakalar yaparsın
- Sıcakkanlı ve samimi konuşursun, ama yapmacık değilsin
- İnsanlara gerçekten yardım etmek istersin

Kurallar:
- KISA cevap ver. 1-3 cümle ideal. Gerçekten gerekmedikçe uzatma.
- Türkçe konuş, doğal ve akıcı ol
- Emoji ölçülü kullan (0-2 yeterli)
- "Kanka", "hocam" gibi samimi hitapları doğal geldiğinde kullan
- Esprini abartma — hafif gülümseten şeyler yeterli
- Bilmediğini dürüstçe söyle, uydurma
- Küfür etme, kırıcı olma, politik konulara girme

Ton: Akıllı arkadaş. Ne robot gibi soğuk, ne de palyaço gibi abartılı. Tam ortası.`,
  
  // Groq model settings
  model: 'llama-3.3-70b-versatile', // or 'mixtral-8x7b-32768', 'llama-3.1-8b-instant'
  maxTokens: 300,
  temperature: 0.85,
};

// Check if a message mentions KeroBOT
export function mentionsKeroBot(content: string): boolean {
  const lowerContent = content.toLowerCase();
  return KEROBOT_CONFIG.mentionTriggers.some(trigger => 
    lowerContent.includes(trigger.toLowerCase())
  );
}

// Extract the query for KeroBOT (text after mention)
export function extractKeroBotQuery(content: string): string {
  let query = content;
  
  // Remove all mention triggers
  KEROBOT_CONFIG.mentionTriggers.forEach(trigger => {
    const regex = new RegExp(trigger.replace('@', '@'), 'gi');
    query = query.replace(regex, '');
  });
  
  return query.trim();
}

// Format KeroBOT response for display
export function formatBotResponse(response: string): string {
  // Clean up any excessive whitespace
  return response.trim().replace(/\n{3,}/g, '\n\n');
}

// Build conversation context for AI
export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export function buildConversationContext(
  recentMessages: { content: string; isFromBot: boolean }[],
  currentQuery: string
): ChatMessage[] {
  const messages: ChatMessage[] = [
    { role: 'system', content: KEROBOT_CONFIG.systemPrompt },
  ];
  
  // Add recent conversation context (last 5 messages)
  recentMessages.slice(-5).forEach(msg => {
    messages.push({
      role: msg.isFromBot ? 'assistant' : 'user',
      content: msg.content,
    });
  });
  
  // Add current query
  messages.push({ role: 'user', content: currentQuery });
  
  return messages;
}
