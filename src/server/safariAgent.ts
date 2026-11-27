import {
  GoogleGenAI,
  ThinkingLevel,
  Type,
  type Content,
  type FunctionDeclaration,
} from '@google/genai';
import {
  buildSafariAgentSystemInstruction,
  executeAgentToolCall,
} from './safariAgentTools.ts';
import type {
  AgentChatMessage,
  AgentChatResponseBody,
  AgentClientContext,
  AgentUiAction,
  AgentWorkforceExecutionRecord,
} from './safariAgentTypes.ts';

const AGENT_MODEL = 'gemini-4-hydrogen';

const SAFARI_AGENT_TOOLS: FunctionDeclaration[] = [
  {
    name: 'search_safari_packages',
    description:
      'Search Cradle and Trails Tours safari and coastal departures by category, duration limit, or destination keyword.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        category: {
          type: Type.STRING,
          description:
            'Filter by exact category: All, Bush & Safari, Coast & Beach, or Combo & Seasonal.',
        },
        maxDays: {
          type: Type.NUMBER,
          description: 'Optional maximum trip duration in days.',
        },
        query: {
          type: Type.STRING,
          description:
            'Optional keyword such as Serengeti, Maasai Mara, Diani, Amboseli, Tsavo, Christmas, New Year.',
        },
        currency: {
          type: Type.STRING,
          description: 'Target display currency: USD, EUR, KES, or TZS.',
        },
      },
    },
  },
  {
    name: 'calculate_trip_quote',
    description:
      'Calculate an itemized safari quote including group size, Shared Twin vs Private rooming upgrade, CRADLE10 promo code, optional add-ons, estimated total, and 30% booking deposit.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        packageId: {
          type: Type.STRING,
          description:
            'Package ID: serengeti-tanzania, kenya-tanzania-combo, coastal-explorer, bush-safari, bush-beach-combo, christmas-package, or new-year-package.',
        },
        travelers: {
          type: Type.INTEGER,
          description: 'Number of travelers (1 to 20).',
        },
        roomPreference: {
          type: Type.STRING,
          description: 'Either "shared" or "private".',
        },
        promoCode: {
          type: Type.STRING,
          description: 'Optional promo code such as CRADLE10.',
        },
        addOnIds: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            'Optional add-on IDs such as kenya-balloon-mara, kenya-maasai-village, tz-balloon-serengeti, znz-safari-blue.',
        },
        currency: {
          type: Type.STRING,
          description: 'Display currency: USD, EUR, KES, or TZS.',
        },
      },
      required: ['packageId', 'travelers'],
    },
  },
  {
    name: 'get_cross_border_circuits',
    description:
      'Retrieve multi-country East Africa circuits (Kenya + Tanzania, Uganda/Rwanda mountain gorillas), Mid-Range vs Luxury tier rates, Isebania/Namanga 4x4 handover protocols, East African Tourist Visa vs Tanzania e-Visa guidance, and optional add-on catalog.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        focus: {
          type: Type.STRING,
          description:
            'Filter focus: "all", "kenya-tanzania", or "primate-extension".',
        },
        currency: {
          type: Type.STRING,
          description: 'Display currency: USD, EUR, KES, or TZS.',
        },
      },
    },
  },
  {
    name: 'check_departure_and_requirements',
    description:
      'Check if a departure date (YYYY-MM-DD) is open or booked and fetch East Africa entry visas, Yellow Fever, and 15 kg luggage rules.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        travelDate: {
          type: Type.STRING,
          description: 'Target departure date in YYYY-MM-DD format.',
        },
        scope: {
          type: Type.STRING,
          description: '"all", "kenya", or "cross-border".',
        },
      },
    },
  },
  {
    name: 'create_lead_followup_plan',
    description:
      'Create a structured lead follow-up plan, 30% deposit vs 70% balance reminder, passport & arrival collection checklist, WhatsApp follow-up draft, and CRM record for pending travelers.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        guestName: {
          type: Type.STRING,
          description: 'Lead or traveler name.',
        },
        contact: {
          type: Type.STRING,
          description: 'Phone or WhatsApp number.',
        },
        email: {
          type: Type.STRING,
          description: 'Traveler email address.',
        },
        packageId: {
          type: Type.STRING,
          description: 'TOUR_PACKAGES ID.',
        },
        travelers: {
          type: Type.INTEGER,
          description: 'Group size.',
        },
        roomPreference: {
          type: Type.STRING,
          description: '"shared" or "private".',
        },
        travelDate: {
          type: Type.STRING,
          description: 'Departure date YYYY-MM-DD.',
        },
        stage: {
          type: Type.STRING,
          description: '"new_lead", "quote_sent", or "deposit_pending".',
        },
        arrivalDetails: {
          type: Type.STRING,
          description: 'Flight arrival, SGR train, or hotel pickup note.',
        },
        applyPromo: {
          type: Type.BOOLEAN,
          description: 'Whether to apply CRADLE10 promo code.',
        },
        currency: {
          type: Type.STRING,
          description: 'USD, EUR, KES, or TZS.',
        },
      },
      required: ['packageId'],
    },
  },
  {
    name: 'dispatch_operations_brief',
    description:
      'Generate an operations & 4x4 driver dispatch brief with pickup time, pickup location (JKIA, Moi Airport, SGR Miritini, Diani, Isebania/Namanga), Kenyan driver-guide assignment, and downloadable Calendar (.ics) + WhatsApp briefing.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        packageId: {
          type: Type.STRING,
          description: 'TOUR_PACKAGES ID.',
        },
        travelDate: {
          type: Type.STRING,
          description: 'Departure date YYYY-MM-DD.',
        },
        travelers: {
          type: Type.INTEGER,
          description: 'Number of travelers.',
        },
        pickupLocation: {
          type: Type.STRING,
          description: 'Airport, SGR station, or coastal resort pickup point.',
        },
        pickupTime: {
          type: Type.STRING,
          description: '24-hour pickup time HH:MM in East Africa Time.',
        },
        driverName: {
          type: Type.STRING,
          description: 'Assigned Kenyan driver-guide name if provided.',
        },
        guestName: {
          type: Type.STRING,
          description: 'Lead guest or family name.',
        },
      },
      required: ['packageId', 'travelDate'],
    },
  },
  {
    name: 'draft_marketing_campaign',
    description:
      'Draft seasonal marketing content for Google Business Profile, Instagram (@cradleandtrailstours), WhatsApp broadcast, or blog outline using real live rates and CRADLE10 promo.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        channel: {
          type: Type.STRING,
          description:
            '"google_business", "instagram", "blog_outline", or "whatsapp_broadcast".',
        },
        packageId: {
          type: Type.STRING,
          description: 'Featured TOUR_PACKAGES ID.',
        },
        seasonalAngle: {
          type: Type.STRING,
          description:
            'Campaign theme such as Great Migration Peak, Diani Festive Sun, or Easter Family Safari.',
        },
        includePromoCode: {
          type: Type.BOOLEAN,
          description: 'Whether to highlight CRADLE10 promo code.',
        },
        currency: {
          type: Type.STRING,
          description: 'USD, EUR, KES, or TZS.',
        },
      },
      required: ['channel', 'packageId'],
    },
  },
  {
    name: 'log_crm_sheet_record',
    description:
      'Log a structured lead or booking record compatible with Cradle and Trails Google Sheets Apps Script schema and CRM CSV export.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        guestName: { type: Type.STRING },
        contact: { type: Type.STRING },
        email: { type: Type.STRING },
        packageId: { type: Type.STRING },
        travelDate: { type: Type.STRING },
        travelers: { type: Type.INTEGER },
        roomPreference: { type: Type.STRING },
        notes: { type: Type.STRING },
        currency: { type: Type.STRING },
      },
      required: ['packageId'],
    },
  },
  {
    name: 'recommend_ui_actions',
    description:
      'Attach 1-click website action buttons (Pre-fill Booking Form, Open PDF Brochure, Open Checkout, or Save Package) to your response for a recommended itinerary.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        packageId: {
          type: Type.STRING,
          description: 'Recommended TOUR_PACKAGES ID.',
        },
        travelers: {
          type: Type.INTEGER,
          description: 'Recommended traveler count.',
        },
        roomPreference: {
          type: Type.STRING,
          description: '"shared" or "private".',
        },
        travelDate: {
          type: Type.STRING,
          description: 'Suggested date YYYY-MM-DD.',
        },
        circuitId: {
          type: Type.STRING,
          description:
            'Optional multi-country circuit ID if recommending a cross-border brochure.',
        },
        budgetTier: {
          type: Type.STRING,
          description: '"mid-range" or "luxury" when circuitId is provided.',
        },
        actionTypes: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description:
            'List of UI actions: prefill_booking, open_brochure, open_checkout, save_package.',
        },
      },
      required: ['packageId', 'actionTypes'],
    },
  },
];

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export class AgentHttpError extends Error {
  status: number;
  code:
    | 'INVALID_REQUEST'
    | 'MISSING_API_KEY'
    | 'PERMISSION_DENIED'
    | 'QUOTA_EXCEEDED'
    | 'UPSTREAM_ERROR';

  constructor(
    status: number,
    code:
      | 'INVALID_REQUEST'
      | 'MISSING_API_KEY'
      | 'PERMISSION_DENIED'
      | 'QUOTA_EXCEEDED'
      | 'UPSTREAM_ERROR',
    message: string
  ) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const FALLBACK_MODELS = ['gemini-3.1-flash-lite', 'gemini-3.8-flash'] as const;

function isTransientHighDemandError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  const upper = msg.toUpperCase();
  return (
    upper.includes('503') ||
    upper.includes('UNAVAILABLE') ||
    upper.includes('HIGH DEMAND') ||
    upper.includes('OVERLOADED')
  );
}

function isModelNotFoundError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  const upper = msg.toUpperCase();
  return upper.includes('404') || upper.includes('NOT_FOUND') || upper.includes('NO LONGER AVAILABLE');
}

function formatCleanUpstreamError(rawMsg: string): string {
  const trimmed = rawMsg.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as { error?: { message?: string; status?: string } };
      if (parsed.error?.status === 'UNAVAILABLE') {
        return 'Our AI workforce is temporarily busy due to high demand. Please retry in a few seconds or message Cradle and Trails Tours on WhatsApp.';
      }
      if (parsed.error?.message) {
        return parsed.error.message;
      }
    } catch {
      // Fall back to string check below
    }
  }
  const upper = trimmed.toUpperCase();
  if (upper.includes('503') || upper.includes('UNAVAILABLE') || upper.includes('HIGH DEMAND')) {
    return 'Our AI workforce is temporarily busy due to high demand. Please retry in a few seconds or message Cradle and Trails Tours on WhatsApp.';
  }
  return trimmed;
}

async function generateWithResilience(
  ai: GoogleGenAI,
  contents: Content[],
  systemInstruction: string
) {
  const tryModel = (model: string, useThinkingLow: boolean) =>
    ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction,
        ...(useThinkingLow ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
        tools: [{ functionDeclarations: SAFARI_AGENT_TOOLS }],
      },
    });

  const attempts: Array<{ model: string; useThinkingLow: boolean; delayMs: number }> = [
    { model: AGENT_MODEL, useThinkingLow: true, delayMs: 0 },
    { model: AGENT_MODEL, useThinkingLow: true, delayMs: 700 },
    ...FALLBACK_MODELS.map((model) => ({ model, useThinkingLow: false, delayMs: 300 })),
  ];

  let lastErr: unknown;
  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, attempt.delayMs));
    }
    try {
      return await tryModel(attempt.model, attempt.useThinkingLow);
    } catch (err) {
      lastErr = err;
      if (!isTransientHighDemandError(err) && !isModelNotFoundError(err)) {
        throw err;
      }
    }
  }
  throw lastErr;
}

export async function runSafariAgentChat(params: {
  messages: AgentChatMessage[];
  context: AgentClientContext;
}): Promise<AgentChatResponseBody> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AgentHttpError(
      503,
      'MISSING_API_KEY',
      'Gemini AI service requires GEMINI_API_KEY to be configured in Settings > Secrets.'
    );
  }

  const ai = createGeminiClient(apiKey);
  const systemInstruction = buildSafariAgentSystemInstruction(params.context);
  const collectedActions: AgentUiAction[] = [];
  const collectedExecutions: AgentWorkforceExecutionRecord[] = [];

  const contents: Content[] = params.messages.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.text }],
  }));

  try {
    let response = await generateWithResilience(ai, contents, systemInstruction);

    // Execute up to 4 multi-step tool turns if Gemini requests function calls
    for (let step = 0; step < 4; step += 1) {
      const functionCalls = response.functionCalls;
      if (!functionCalls || functionCalls.length === 0) {
        break;
      }

      const modelContent = response.candidates?.[0]?.content;
      if (modelContent) {
        contents.push(modelContent);
      }

      const functionResponseParts = functionCalls.map((fc) => {
        const resultObj = executeAgentToolCall(
          fc.name ?? '',
          (fc.args ?? {}) as Record<string, unknown>,
          params.context,
          collectedActions,
          collectedExecutions
        );
        return {
          functionResponse: {
            id: fc.id,
            name: fc.name ?? '',
            response: resultObj,
          },
        };
      });

      contents.push({
        role: 'user',
        parts: functionResponseParts,
      });

      response = await generateWithResilience(ai, contents, systemInstruction);
    }

    const replyText = response.text?.trim();
    if (!replyText) {
      throw new AgentHttpError(
        502,
        'UPSTREAM_ERROR',
        'The Safari AI Workforce returned an empty response. Please try phrasing your safari request again.'
      );
    }

    return {
      reply: replyText,
      actions: collectedActions,
      executions: collectedExecutions,
    };
  } catch (err) {
    if (err instanceof AgentHttpError) {
      throw err;
    }

    const rawMsg =
      err instanceof Error ? err.message : 'Unable to reach Gemini AI service.';
    const upper = rawMsg.toUpperCase();

    if (
      upper.includes('PERMISSION_DENIED') ||
      upper.includes('API_KEY_INVALID') ||
      upper.includes('API KEY')
    ) {
      throw new AgentHttpError(
        403,
        'PERMISSION_DENIED',
        'Please verify your GEMINI_API_KEY in the Settings > Secrets panel.'
      );
    }

    if (upper.includes('RESOURCE_EXHAUSTED') || upper.includes('429')) {
      throw new AgentHttpError(
        429,
        'QUOTA_EXCEEDED',
        'AI request quota reached momentarily. Please wait a moment and try again.'
      );
    }

    if (isTransientHighDemandError(err)) {
      throw new AgentHttpError(
        503,
        'UPSTREAM_ERROR',
        formatCleanUpstreamError(rawMsg)
      );
    }

    throw new AgentHttpError(502, 'UPSTREAM_ERROR', formatCleanUpstreamError(rawMsg));
  }
}
