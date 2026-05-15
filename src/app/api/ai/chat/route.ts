import { NextRequest, NextResponse } from 'next/server';
import { KEROBOT_CONFIG, ChatMessage } from '@/lib/kerobot';

// Groq API endpoint
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

interface GroqRequest {
  messages: ChatMessage[];
  groupId?: string;
  userId?: string;
}

interface GroqResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GROQ_API_KEY is not configured' },
        { status: 500 }
      );
    }

    const body: GroqRequest = await request.json();
    const { messages } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    // Call Groq API
    const groqResponse = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: KEROBOT_CONFIG.model,
        messages: messages,
        max_tokens: KEROBOT_CONFIG.maxTokens,
        temperature: KEROBOT_CONFIG.temperature,
      }),
    });

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();
      console.error('Groq API error:', errorText);
      return NextResponse.json(
        { error: 'AI service error', details: errorText },
        { status: groqResponse.status }
      );
    }

    const data: GroqResponse = await groqResponse.json();
    
    const aiMessage = data.choices[0]?.message?.content || 'Bir hata oluştu, tekrar dene.';

    return NextResponse.json({
      success: true,
      message: aiMessage,
      usage: data.usage,
    });

  } catch (error) {
    console.error('KeroBOT API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Health check
export async function GET() {
  const hasApiKey = !!process.env.GROQ_API_KEY;
  
  return NextResponse.json({
    service: 'KeroBOT',
    status: hasApiKey ? 'ready' : 'missing_api_key',
    model: KEROBOT_CONFIG.model,
  });
}
