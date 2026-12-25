import { config } from 'dotenv';
import { generateText } from 'ai';

config({ path: '.env.local' });

async function main() {
  if (!process.env.AI_GATEWAY_API_KEY?.trim()) {
    console.error(
      'AI_GATEWAY_API_KEY is not set. Please add your Vercel AI Gateway API key to .env.local and run this script again.'
    );
    process.exitCode = 1;
    return;
  }

  const { text } = await generateText({
    model: 'google/gemini-2.5-flash-lite',
    prompt: 'Invent a brand-new holiday and describe its name, date, origin story, and key traditions.',
  });

  console.log(text);
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : 'Unexpected error while calling AI Gateway.';
  console.error('Generation failed:', message);
  process.exitCode = 1;
});
