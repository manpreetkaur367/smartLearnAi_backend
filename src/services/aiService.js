const OpenAI = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Groq = require('groq-sdk');

function fallbackGenerator(cleanedTranscript) {
  // Enhanced deterministic fallback when OpenAI is unavailable
  const sentences = cleanedTranscript.split(/[.!?]\s+/).filter(s => s.trim().length > 10);
  
  // Generate concise summary (around 200-300 words)
  let summary = '';
  let wordCount = 0;
  const targetWords = 200;
  const maxWords = 300;
  
  for (let i = 0; i < sentences.length && wordCount < maxWords; i++) {
    const sentence = sentences[i].trim();
    if (!sentence) continue;
    
    const sentenceWords = sentence.split(/\s+/).length;
    
    // Add sentence if it fits within target
    if (wordCount + sentenceWords <= maxWords) {
      summary += (summary ? ' ' : '') + sentence;
      // Add period if not already there
      if (!summary.endsWith('.') && !summary.endsWith('!') && !summary.endsWith('?')) {
        summary += '.';
      }
      wordCount += sentenceWords;
      
      // Stop if we've reached a good length
      if (wordCount >= targetWords) {
        break;
      }
    } else {
      break;
    }
  }
  
  // Ensure summary is not empty
  if (!summary && sentences.length > 0) {
    summary = sentences.slice(0, Math.min(3, sentences.length)).join('. ') + '.';
  }
  
  // Extract key points from evenly distributed sentences
  const keyPoints = [];
  const pointCount = Math.min(10, sentences.length);
  const step = Math.floor(sentences.length / pointCount) || 1;
  
  for (let i = 0; i < pointCount && i * step < sentences.length; i++) {
    const sentence = sentences[i * step];
    if (sentence) {
      // Clean and limit length
      let point = sentence.trim();
      if (point.length > 150) {
        point = point.slice(0, 147) + '...';
      }
      keyPoints.push(point);
    }
  }
  
  // Ensure we have at least 6 key points
  while (keyPoints.length < 6 && keyPoints.length < sentences.length) {
    const sentence = sentences[keyPoints.length];
    if (sentence) {
      keyPoints.push(sentence.slice(0, 150));
    } else {
      break;
    }
  }

  // Create 10 DIVERSE multiple-choice questions based on different parts of content
  const quiz = [];
  
  // Divide transcript into 10 sections for diverse questions
  const sectionSize = Math.ceil(sentences.length / 10);
  
  // Question templates that work without needing specific topics
  const questionTemplates = [
    {
      q: 'What is a key concept discussed in this content?',
      choices: ['The main principles and their applications', 'Only historical background information', 'Theoretical frameworks without examples', 'Unrelated supplementary topics'],
      correct: 0
    },
    {
      q: 'According to the material, what is emphasized?',
      choices: ['Minor details without importance', 'The fundamental concepts and their significance', 'Contradictory viewpoints only', 'Purely speculative ideas'],
      correct: 1
    },
    {
      q: 'How are the main ideas presented?',
      choices: ['With brief mentions only', 'Through skeptical analysis', 'With clear explanations and examples', 'As optional knowledge'],
      correct: 2
    },
    {
      q: 'What can you learn from this content?',
      choices: ['Practical applications and core principles', 'Only criticisms and limitations', 'Exclusively historical context', 'Theoretical possibilities without substance'],
      correct: 0
    },
    {
      q: 'The content focuses on:',
      choices: ['Irrelevant background information', 'Contradictory arguments', 'Outdated perspectives', 'Essential concepts and their importance'],
      correct: 3
    },
    {
      q: 'Why are these concepts discussed?',
      choices: ['To provide fundamental understanding', 'To present opposing views without resolution', 'To fill content requirements', 'To create confusion'],
      correct: 0
    },
    {
      q: 'What is the main purpose of this material?',
      choices: ['To list limitations and problems', 'To explain important principles and applications', 'To debate theoretical possibilities', 'To provide historical trivia'],
      correct: 1
    },
    {
      q: 'Which best describes the content approach?',
      choices: ['Brief overview without depth', 'Critical analysis without solutions', 'Comprehensive explanation of key topics', 'Abstract theory without practice'],
      correct: 2
    },
    {
      q: 'What role do the main topics play?',
      choices: ['They form the foundation of understanding', 'They serve as minor examples', 'They represent outdated methods', 'They illustrate common mistakes'],
      correct: 0
    },
    {
      q: 'Based on this material, the subject matter is:',
      choices: ['Poorly explained and confusing', 'Contradictory and inconsistent', 'Important and clearly presented', 'Mentioned without sufficient detail'],
      correct: 2
    }
  ];
  
  for (let i = 0; i < 10; i++) {
    const template = questionTemplates[i];
    
    quiz.push({
      question: template.q,
      choices: template.choices,
      answerIndex: template.correct
    });
  }

  return { 
    summary, 
    keyPoints, 
    quiz,
    _fallback: true,
    _note: 'Content generated using fallback mode due to OpenAI API unavailability'
  };
}

async function generateWithGroq(cleanedTranscript) {
  try {
    const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

    const prompt = `You are an educational content generator. Given the following transcript, produce a JSON object with:
- "summary": A concise summary (200-300 words maximum)
- "keyPoints": An array of 6-10 key bullet points
- "quiz": An array of exactly 10 multiple-choice questions, each with:
  - "question": The question text
  - "choices": Array of 4 answer choices
  - "answerIndex": The index (0-3) of the correct answer

IMPORTANT RULES:
1. Summary must be 200-300 words maximum
2. Create 10 DIFFERENT quiz questions covering separate concepts
3. Each question must have 4 substantive, plausible answer choices
4. Use varied question types (What is, Why does, How can, etc.)
5. Avoid meta-choices like "not mentioned" or "all of the above"
6. Make distractors realistic and based on the topic

Output ONLY valid JSON, no markdown formatting.

Transcript:
${cleanedTranscript}`;

    const completion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.3,
      max_tokens: 2000,
    });

    let text = completion.choices[0].message.content;
    
    // Remove markdown code blocks if present
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    const obj = JSON.parse(text);
    
    // Validate structure
    if (!obj.summary || !Array.isArray(obj.keyPoints) || !Array.isArray(obj.quiz)) {
      throw new Error('Invalid AI output structure');
    }
    
    console.log('✅ Groq AI generated content successfully');
    return obj;
    
  } catch (error) {
    console.error('⚠️  Groq AI error - falling back to deterministic generator');
    console.error('   Error:', error.message);
    return fallbackGenerator(cleanedTranscript);
  }
}

async function generateWithGemini(cleanedTranscript) {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });

    const prompt = `You are an educational content generator. Given the following transcript, produce a JSON object with:
- "summary": A concise summary (200-300 words maximum)
- "keyPoints": An array of 6-10 key bullet points
- "quiz": An array of exactly 10 multiple-choice questions, each with:
  - "question": The question text
  - "choices": Array of 4 answer choices
  - "answerIndex": The index (0-3) of the correct answer

IMPORTANT RULES:
1. Summary must be 200-300 words maximum
2. Create 10 DIFFERENT quiz questions covering separate concepts
3. Each question must have 4 substantive, plausible answer choices
4. Use varied question types (What is, Why does, How can, etc.)
5. Avoid meta-choices like "not mentioned" or "all of the above"
6. Make distractors realistic and based on the topic

Output ONLY valid JSON, no markdown formatting.

Transcript:
${cleanedTranscript}`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Remove markdown code blocks if present
    text = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    
    const obj = JSON.parse(text);
    
    // Validate structure
    if (!obj.summary || !Array.isArray(obj.keyPoints) || !Array.isArray(obj.quiz)) {
      throw new Error('Invalid AI output structure');
    }
    
    console.log('✅ Gemini generated content successfully');
    return obj;
    
  } catch (error) {
    console.error('⚠️  Gemini AI error - falling back to deterministic generator');
    console.error('   Error:', error.message);
    return fallbackGenerator(cleanedTranscript);
  }
}

async function generateLearningPackage(cleanedTranscript) {
  if (!cleanedTranscript) throw new Error('Empty transcript');

  // Check if we should use Groq (FREE & FAST!)
  if (process.env.USE_GROQ === 'true' && process.env.GROQ_API_KEY) {
    console.log('🚀 Using Groq AI (FREE & FAST)');
    return generateWithGroq(cleanedTranscript);
  }

  // Check if we should use Gemini (FREE!)
  if (process.env.USE_GEMINI === 'true' && process.env.GEMINI_API_KEY) {
    console.log('🤖 Using Google Gemini AI (FREE)');
    return generateWithGemini(cleanedTranscript);
  }

  // Try OpenAI if available
  if (!process.env.OPENAI_API_KEY) {
    // In production require the key; for local dev return a deterministic fallback
    if (process.env.NODE_ENV === 'production') {
      throw new Error('OPENAI_API_KEY missing');
    }
    console.log('⚠️  No OPENAI_API_KEY - using fallback generator');
    return fallbackGenerator(cleanedTranscript);
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const prompt = `You are an educational content generator. Given the transcript delimited by <<<TRANSCRIPT>>> and <<<END>>>, produce a JSON object with keys: summary (concise, 200-300 words maximum), keyPoints (an array of 6-10 exam-oriented bullet points), quiz (an array of exactly 10 multiple-choice questions). 

CRITICAL for SUMMARY:
- Keep summary between 200-300 words MAXIMUM
- Be concise and focus on key concepts only
- Use clear, direct language
- Cover main ideas without excessive detail

IMPORTANT for QUIZ questions:
- Create 10 COMPLETELY DIFFERENT questions covering separate concepts from the transcript
- Each question MUST test a UNIQUE aspect or section of the content
- Use VARIED question types: 
  * "What is..." (definition/identification)
  * "Why does..." (cause/reasoning)
  * "How can..." (application/process)
  * "Which statement..." (comparison/evaluation)
  * "According to..." (comprehension/recall)
  * "What can be inferred..." (inference/analysis)
  * "The main purpose..." (purpose/intent)
  * "Which best describes..." (description/characterization)
  * "What relationship..." (connection/relation)
  * "What conclusion..." (synthesis/evaluation)
- NO repetitive question stems - every question should feel unique
- Distribute questions across the ENTIRE transcript (beginning, middle, end)
- Avoid asking about the same topic multiple times

CRITICAL for ANSWER CHOICES:
- Each question must have exactly 4 SUBSTANTIVE, CONTENT-BASED answer choices
- ALL choices should be plausible statements based on the topic (NOT "not mentioned", "requires clarification", etc.)
- Include 1 correct answer and 3 realistic distractors
- Distractors should be:
  * Based on actual concepts from the transcript or closely related ideas
  * Similar in structure and length to the correct answer
  * Plausible enough that someone unfamiliar with the content might select them
  * Common misconceptions or partially correct information
- Avoid meta-choices like "all of the above", "none of the above", "both A and B"
- Each choice should stand alone as a complete statement

EXAMPLE of EXCELLENT quiz question:
Question: "What is the primary function of mitochondria in cellular metabolism?"
Choices: 
  - "Generate ATP through oxidative phosphorylation" (CORRECT)
  - "Synthesize proteins using ribosomal RNA" (plausible distractor)
  - "Store genetic material in double helix form" (plausible distractor)
  - "Filter waste products from the cytoplasm" (plausible distractor)

AVOID these types of choices:
❌ "Not mentioned in the content"
❌ "Needs further context to answer"
❌ "The text does not provide enough information"
❌ "All of the above"
❌ "Both A and C are correct"

Output only valid JSON with this structure:
{
  "summary": "string (200-300 words max)",
  "keyPoints": ["string", ...],
  "quiz": [{"question": "string", "choices": ["substantive answer A", "substantive answer B", "substantive answer C", "substantive answer D"], "answerIndex": 0-3}, ...]
}

<<<TRANSCRIPT>>>
${cleanedTranscript}
<<<END>>>`;

  try {
    const resp = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2000,
      temperature: 0.3
    });

    // Some SDKs return slightly different shapes
    const text = resp.choices?.[0]?.message?.content || resp.choices?.[0]?.text;
    try {
      const obj = JSON.parse(text);
      // basic validation
      if (!obj.summary || !Array.isArray(obj.keyPoints) || !Array.isArray(obj.quiz)) {
        throw new Error('Invalid AI output structure');
      }
      return obj;
    } catch (e) {
      throw new Error('Failed to parse AI response: ' + e.message + '\n' + (text || ''));
    }
  } catch (error) {
    // Handle OpenAI API errors (quota exceeded, rate limits, etc.)
    const errorMessage = error.message || '';
    const statusCode = error.status || error.response?.status;
    
    if (statusCode === 429 || errorMessage.includes('quota') || errorMessage.includes('exceeded')) {
      console.error('⚠️  OpenAI quota exceeded - falling back to deterministic generator');
      console.error('   Error:', errorMessage);
      console.error('   Please check your billing at: https://platform.openai.com/settings/organization/billing');
      return fallbackGenerator(cleanedTranscript);
    }
    
    if (statusCode === 401 || errorMessage.includes('Incorrect API key')) {
      console.error('⚠️  OpenAI API key invalid - falling back to deterministic generator');
      return fallbackGenerator(cleanedTranscript);
    }
    
    if (statusCode === 503 || errorMessage.includes('overloaded')) {
      console.error('⚠️  OpenAI service temporarily unavailable - falling back to deterministic generator');
      return fallbackGenerator(cleanedTranscript);
    }
    
    // For other errors, log and fall back as well
    console.error('⚠️  OpenAI API error - falling back to deterministic generator');
    console.error('   Error:', errorMessage);
    return fallbackGenerator(cleanedTranscript);
  }
}

module.exports = { generateLearningPackage };
