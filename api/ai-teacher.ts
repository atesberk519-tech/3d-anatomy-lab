// Standalone Vercel Serverless Function — hiçbir yerel dosya (`./` veya `../`) import edilmez.

export interface MinimalIncomingMessage {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
  body?: unknown;
  on: (event: string, listener: (...args: unknown[]) => void) => void;
  destroy?: () => void;
}

export interface MinimalServerResponse {
  statusCode: number;
  headersSent?: boolean;
  setHeader: (name: string, value: string) => void;
  write: (chunk: string) => boolean | void;
  end: (chunk?: string) => void;
}

export type AITeacherMode =
  | 'explain'
  | 'ask'
  | 'quiz_question'
  | 'quiz_feedback';

export interface AIStructureData {
  system?: string;
  id?: string;
  nameTr?: string;
  nameLa?: string;
  side?: string | null;
  region?: string;
  origin?: string;
  insertion?: string;
  innervation?: string;
  roots?: string;
  function?: string;
  clinical?: string;
  summary?: string;
}

export interface AITeacherRequestBody {
  mode: AITeacherMode;
  targetData?: AIStructureData;
  clickedData?: AIStructureData;
  question?: string;
  attempt?: number;
  maxAttempts?: number;
  regionLabel?: string;
}

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const MAX_BODY_BYTES = 32 * 1024;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQ = 25;

// Hafif bellek içi IP bazlı hız limiti
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now >= bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (bucket.count >= RATE_LIMIT_MAX_REQ) {
    return false;
  }
  bucket.count += 1;
  return true;
}

function getClientIp(req: MinimalIncomingMessage): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req.socket?.remoteAddress ?? 'local';
}

function sendJson(
  res: MinimalServerResponse,
  status: number,
  payload: Record<string, unknown>,
): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function redactSecret(text: string, secret: string): string {
  if (!secret) return text;
  return text.split(secret).join('[REDACTED]');
}

function formatStructureFacts(data?: AIStructureData): string {
  if (!data) return 'Belirli bir yapı verisi gönderilmedi.';
  const lines: string[] = [];
  if (data.system) lines.push(`Sistem: ${data.system}`);
  if (data.nameTr) lines.push(`Türkçe Ad: ${data.nameTr}`);
  if (data.nameLa) lines.push(`Latince Ad: ${data.nameLa}`);
  if (data.side) lines.push(`Taraf: ${data.side}`);
  if (data.region) lines.push(`Bölge: ${data.region}`);
  if (data.summary) lines.push(`Özet: ${data.summary}`);
  if (data.origin) lines.push(`Origo: ${data.origin}`);
  if (data.insertion) lines.push(`Insertio: ${data.insertion}`);
  if (data.innervation) lines.push(`İnnervasyon: ${data.innervation}`);
  if (data.roots) lines.push(`Kök Seviyesi: ${data.roots}`);
  if (data.function) lines.push(`Fonksiyon / Stabilizasyon: ${data.function}`);
  if (data.clinical) lines.push(`Klinik Önem: ${data.clinical}`);
  return lines.join('\n');
}

function buildSystemPrompt(mode: AITeacherMode): string {
  const base =
    'Sen karşısında 3D anatomi maketiyle çalışan bir FTR (Fizyoterapi ve Rehabilitasyon) öğrencisine eşlik eden, samimi ama tıbben titiz bir anatomi asistanısın. ' +
    'Sadece sana verilen doğrulanmış kart verilerine sadık kal; veride bulunmayan kök seviyesi, innervasyon veya tutunma noktası uydurma. ' +
    'Yapay açılış cümleleri ("Merhaba!", "Harika bir soru!", "Tabii ki!") ve madde işaretli ansiklopedi listeleri kullanma. ' +
    'Doğrudan konuya gir ve sesli okumaya uygun, akıcı Türkçe cümleler kur.';

  if (mode === 'explain') {
    return (
      `${base} ` +
      '3 ila 5 doğal cümlede (yaklaşık 65–100 kelime) bu yapının neden önemli olduğunu, komşu yapılarla mekanik ilişkisini ve FTR pratiğinde veya sınavda en çok sorulan klinik bağlantıyı (kırık, sinir tuzaklanması, hareket kaybı veya palpasyon ipucu) anlat.'
    );
  }

  if (mode === 'ask') {
    return (
      `${base} ` +
      'Öğrencinin sorusunu doğrulanmış veriye dayanarak doğrudan, net ve doğal akışta 2 ila 4 cümlede yanıtla.'
    );
  }

  if (mode === 'quiz_question') {
    return (
      `${base} ` +
      '3D tıklamalı sözlü yoklama sorusu soruyorsun. ' +
      'Hedef yapının Türkçe adını, Latince adını veya belirgin kısaltmasını KESİNLİKLE YAZMA (sıfır spoiler!). ' +
      '2 kısa cümleyle öğrencinin 3D modelde bulup tıklaması için net bir topografik veya klinik yönlendirme ver.'
    );
  }

  return (
    `${base} ` +
    'Öğrencinin 3D modeldeki tıklamasına 1 ila 2 kısa cümleyle doğrudan tepki ver. ' +
    'Eğer yanlış tıkladıysa hedef yapının adını SAKIN söyleme; yalnızca öğrencinin TAM OLARAK nereye tıkladığını söyleyip doğru yapıya götüren tek bir anatomik yön/konum ipucu ver.'
  );
}

function buildUserPrompt(body: AITeacherRequestBody): string {
  const facts = formatStructureFacts(body.targetData);

  if (body.mode === 'explain') {
    if (!body.targetData?.nameTr && body.regionLabel) {
      return `Öğrenci şu an 3D sahnede "${body.regionLabel}" bölgesini inceliyor. Bu bölgenin FTR açısından klinik önemini, temel kemik/kas/sinir düzenini ve muayene/palpasyon önceliğini akıcı şekilde özetle.`;
    }
    return `Aşağıdaki doğrulanmış kart verisine dayanarak bu yapıyı FTR öğrencisine doğal akışla anlat:\n${facts}`;
  }

  if (body.mode === 'ask') {
    const q = (body.question ?? '').trim().slice(0, 400);
    return `İncelenen yapı:\n${facts}\n\nÖğrencinin sorusu: "${q}"`;
  }

  if (body.mode === 'quiz_question') {
    return `Hedef yapı (adını ASLA geçirme!):\n${facts}\n\nÖğrenciye bu yapıyı 3D modelde bulup tıklaması için 2 cümlelik yönlendirici bir sözlü yoklama sorusu sor.`;
  }

  const clickedFacts = formatStructureFacts(body.clickedData);
  const attempt = body.attempt ?? 1;
  const maxAttempts = body.maxAttempts ?? 3;
  return (
    `Hedef yapı (adını ASLA söyleme!):\n${facts}\n\n` +
    `Öğrencinin yanlış tıkladığı yapı:\n${clickedFacts}\n\n` +
    `Deneme: ${attempt}/${maxAttempts}. ` +
    `Öğrenciye tam olarak hangi yapıya tıkladığını söyleyerek hedefe yönlendiren 1–2 cümlelik kısa bir ipucu ver.`
  );
}

/**
 * `req.body` değerini nesne, string veya Node stream olarak güvenle okur.
 */
async function readRequestBody(
  req: MinimalIncomingMessage,
): Promise<AITeacherRequestBody> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'object') {
      return req.body as AITeacherRequestBody;
    }
    if (typeof req.body === 'string') {
      if (req.body.length > MAX_BODY_BYTES) {
        throw new Error('PAYLOAD_TOO_LARGE');
      }
      try {
        return JSON.parse(req.body) as AITeacherRequestBody;
      } catch {
        throw new Error('INVALID_JSON');
      }
    }
  }

  return await new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    let total = 0;

    req.on('data', (chunk: unknown) => {
      const bytes =
        chunk instanceof Uint8Array
          ? chunk
          : new TextEncoder().encode(String(chunk ?? ''));
      total += bytes.byteLength;
      if (total > MAX_BODY_BYTES) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy?.();
        return;
      }
      chunks.push(bytes);
    });

    req.on('end', () => {
      try {
        const merged = new Uint8Array(total);
        let offset = 0;
        for (const c of chunks) {
          merged.set(c, offset);
          offset += c.byteLength;
        }
        const raw = new TextDecoder('utf-8').decode(merged);
        resolve(JSON.parse(raw) as AITeacherRequestBody);
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', (err: unknown) => reject(err));
  });
}

function getGeminiConfig(): { apiKey: string; model: string } {
  const proc = (
    globalThis as unknown as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process;
  const env = proc?.env ?? {};
  const apiKey = env.GEMINI_API_KEY?.trim() ?? '';
  const model = env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  return { apiKey, model };
}

function extractGeminiText(json: unknown): string {
  if (!json || typeof json !== 'object') return '';
  const candidates = (
    json as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    }
  ).candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) return '';
  const parts = candidates[0]?.content?.parts;
  if (!Array.isArray(parts)) return '';
  return parts.map((p) => p?.text ?? '').join('');
}

async function readUpstreamErrorMessage(
  upstream: Response,
  apiKey: string,
): Promise<string> {
  try {
    const raw = await upstream.text();
    if (!raw) return `AI servisi yanıt veremedi (HTTP ${upstream.status}).`;
    try {
      const parsed = JSON.parse(raw) as {
        error?: { message?: string };
      };
      const msg = parsed?.error?.message?.trim();
      if (msg) {
        return redactSecret(msg, apiKey);
      }
    } catch {
      // JSON değilse kısaltılmış metni döndür
    }
    return redactSecret(raw.slice(0, 240).trim(), apiKey);
  } catch {
    return `AI servisi yanıt veremedi (HTTP ${upstream.status}).`;
  }
}

export default async function handler(
  req: MinimalIncomingMessage,
  res: MinimalServerResponse,
): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', 'POST, OPTIONS');
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, {
      error: 'Yalnızca POST istekleri desteklenir.',
      code: 'METHOD_NOT_ALLOWED',
    });
    return;
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    sendJson(res, 429, {
      error: 'Çok sık istek gönderildi. Lütfen kısa bir süre bekleyin.',
      code: 'RATE_LIMIT',
    });
    return;
  }

  const { apiKey, model } = getGeminiConfig();
  if (!apiKey) {
    sendJson(res, 503, {
      error:
        'GEMINI_API_KEY tanımlı değil. Vercel Environment Variables veya yerel .env.local dosyasına GEMINI_API_KEY ekleyin.',
      code: 'MISSING_KEY',
    });
    return;
  }

  let body: AITeacherRequestBody;
  try {
    body = await readRequestBody(req);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    sendJson(res, msg === 'PAYLOAD_TOO_LARGE' ? 413 : 400, {
      error:
        msg === 'PAYLOAD_TOO_LARGE'
          ? 'İstek boyutu sınırı aşıldı.'
          : 'Geçersiz JSON istek gövdesi.',
      code: 'BAD_REQUEST',
    });
    return;
  }

  const validModes: AITeacherMode[] = [
    'explain',
    'ask',
    'quiz_question',
    'quiz_feedback',
  ];
  if (!body || !validModes.includes(body.mode)) {
    sendJson(res, 400, {
      error: 'Geçersiz AI öğretmen modu.',
      code: 'BAD_REQUEST',
    });
    return;
  }

  const systemText = buildSystemPrompt(body.mode);
  const userText = buildUserPrompt(body);

  // `gemini-3.5-flash-lite` uyumluluğu: frequencyPenalty / presencePenalty gönderilmez;
  // contents dizisinin son elemanı her zaman role: 'user' olmalıdır.
  const geminiPayload = {
    systemInstruction: {
      parts: [{ text: systemText }],
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userText }],
      },
    ],
    generationConfig: {
      temperature: body.mode === 'quiz_question' ? 0.65 : 0.55,
      maxOutputTokens: body.mode === 'explain' ? 280 : 180,
    },
  };

  const isStreamingMode = body.mode === 'explain' || body.mode === 'ask';

  try {
    if (isStreamingMode) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model,
      )}:streamGenerateContent?alt=sse`;

      const upstream = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify(geminiPayload),
      });

      if (!upstream.ok || !upstream.body) {
        const message = await readUpstreamErrorMessage(upstream, apiKey);
        sendJson(res, upstream.status || 502, {
          error: message,
          code: upstream.status === 429 ? 'RATE_LIMIT' : 'UPSTREAM_ERROR',
          upstreamStatus: upstream.status,
        });
        return;
      }

      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');

      const reader = upstream.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr || jsonStr === '[DONE]') continue;
          try {
            const parsed = JSON.parse(jsonStr) as unknown;
            const textChunk = extractGeminiText(parsed);
            if (textChunk) {
              res.write(`data: ${JSON.stringify({ text: textChunk })}\n\n`);
            }
          } catch {
            // Yarım JSON satırlarını sessizce atla
          }
        }
      }

      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      res.end();
      return;
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model,
    )}:generateContent`;

    const upstream = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify(geminiPayload),
    });

    if (!upstream.ok) {
      const message = await readUpstreamErrorMessage(upstream, apiKey);
      sendJson(res, upstream.status || 502, {
        error: message,
        code: upstream.status === 429 ? 'RATE_LIMIT' : 'UPSTREAM_ERROR',
        upstreamStatus: upstream.status,
      });
      return;
    }

    const data = (await upstream.json()) as unknown;
    const text = extractGeminiText(data).trim();
    sendJson(res, 200, { text });
  } catch (err) {
    const rawMsg =
      err instanceof Error ? redactSecret(err.message, apiKey) : '';
    if (!res.headersSent) {
      sendJson(res, 502, {
        error:
          rawMsg ||
          'AI servisine bağlanılamadı. İnternet bağlantınızı kontrol edin.',
        code: 'UPSTREAM_ERROR',
      });
    } else {
      res.end();
    }
  }
}
