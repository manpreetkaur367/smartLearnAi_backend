require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGemini() {
  console.log('🔍 Testing Google Gemini API...\n');
  
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey || apiKey === 'YOUR_GEMINI_KEY_HERE') {
    console.log('❌ No Gemini API key found in .env file');
    console.log('\n📖 Follow instructions in GET_FREE_API_KEY.md to get your FREE key!');
    console.log('   Visit: https://makersuite.google.com/app/apikey');
    return;
  }
  
  console.log('✓ API Key found:', apiKey.substring(0, 10) + '...' + apiKey.substring(apiKey.length - 5));
  
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    console.log('Sending test request to Gemini...');
    const result = await model.generateContent('Say hello in one sentence');
    const response = await result.response;
    const text = response.text();
    
    console.log('\n✅ GEMINI API IS WORKING!');
    console.log('Response:', text);
    console.log('\n🎉 You can now use FREE AI-powered content generation!');
    
  } catch (err) {
    console.log('\n❌ GEMINI API IS NOT WORKING');
    console.log('Error:', err.message);
    
    if (err.message.includes('API_KEY_INVALID')) {
      console.log('\n⚠️  Invalid API key. Please check:');
      console.log('   1. Key copied correctly from Google AI Studio');
      console.log('   2. No extra spaces in .env file');
      console.log('   3. Key starts with "AIza"');
    }
  }
}

testGemini();
