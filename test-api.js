require('dotenv').config();
const OpenAI = require('openai');

async function testAPI() {
  console.log('🔍 Testing OpenAI API...\n');
  
  const apiKey = process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    console.log('❌ No API key found in .env file');
    return;
  }
  
  console.log('✓ API Key found:', apiKey.substring(0, 20) + '...' + apiKey.substring(apiKey.length - 10));
  console.log('✓ Length:', apiKey.length, 'characters\n');
  
  const client = new OpenAI({ apiKey });
  
  try {
    console.log('Sending test request to OpenAI...');
    const response = await client.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: 'Say hello in one word' }],
      max_tokens: 10
    });
    
    console.log('\n✅ API IS WORKING!');
    console.log('Response:', response.choices[0].message.content);
    console.log('Model used:', response.model);
    
  } catch (err) {
    console.log('\n❌ API IS NOT WORKING');
    console.log('Error:', err.message);
    console.log('Status Code:', err.status);
    
    if (err.status === 429) {
      console.log('\n⚠️  QUOTA EXCEEDED: You need to add credits to your OpenAI account');
      console.log('Visit: https://platform.openai.com/settings/organization/billing');
    } else if (err.status === 401) {
      console.log('\n⚠️  INVALID API KEY: The key is incorrect or expired');
    }
  }
}

testAPI();
