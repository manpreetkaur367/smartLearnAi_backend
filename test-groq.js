require('dotenv').config();
const Groq = require('groq-sdk');

async function testGroq() {
  console.log('🔍 Testing Groq API...\n');
  
  const apiKey = process.env.GROQ_API_KEY;
  
  if (!apiKey) {
    console.log('❌ No Groq API key found in .env file');
    console.log('\n📖 Get your FREE Groq API key at: https://console.groq.com/');
    return;
  }
  
  console.log('✓ API Key found:', apiKey.substring(0, 10) + '...' + apiKey.substring(apiKey.length - 5));
  
  try {
    const groq = new Groq({ apiKey });
    
    console.log('Sending test request to Groq...');
    const completion = await groq.chat.completions.create({
      messages: [{ role: 'user', content: 'Say hello in one sentence' }],
      model: 'llama-3.3-70b-versatile',
      max_tokens: 20
    });
    
    const text = completion.choices[0].message.content;
    
    console.log('\n✅ GROQ API IS WORKING!');
    console.log('Response:', text);
    console.log('Model:', completion.model);
    console.log('\n🎉 You can now use FREE & FAST AI-powered content generation!');
    
  } catch (err) {
    console.log('\n❌ GROQ API IS NOT WORKING');
    console.log('Error:', err.message);
    
    if (err.message.includes('Invalid API Key')) {
      console.log('\n⚠️  Invalid API key. Please check:');
      console.log('   1. Key copied correctly from Groq Console');
      console.log('   2. No extra spaces in .env file');
      console.log('   3. Key starts with "gsk_"');
    }
  }
}

testGroq();
