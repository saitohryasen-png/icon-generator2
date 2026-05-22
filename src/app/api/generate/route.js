import Anthropic from '@anthropic-ai/sdk';

export async function POST(request) {
  try {
    // API キーチェック
    if (!process.env.ANTHROPIC_API_KEY) {
      console.error('ANTHROPIC_API_KEY is not set');
      return Response.json(
        { error: 'ANTHROPIC_API_KEY is not set' },
        { status: 500 }
      );
    }

    const client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    const { prompt, style, color, size } = await request.json();

    // パラメータ検証
    if (!prompt || !style || !color || !size) {
      return Response.json(
        { error: 'Missing required parameters' },
        { status: 400 }
      );
    }

    const msg = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 1024,
      system: `You are an SVG icon designer. Output ONLY valid SVG code, no explanation.
The SVG must have viewBox="0 0 ${size} ${size}".
Style: ${style}, Color: ${color}.`,
      messages: [{ role: 'user', content: `Create a ${style} SVG icon of: ${prompt}` }],
    });

    let svg = msg.content[0].text.replace(/```svg|```xml|```/g, '').trim();

    if (!svg.startsWith('<svg')) {
      const match = svg.match(/<svg[\s\S]*<\/svg>/);
      if (!match) {
        return Response.json(
          { error: 'Failed to generate valid SVG' },
          { status: 400 }
        );
      }
      svg = match[0];
    }

    return Response.json({ svg });
  } catch (error) {
    console.error('API Error:', error);
    return Response.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}