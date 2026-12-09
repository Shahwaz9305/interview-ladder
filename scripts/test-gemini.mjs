console.log('Key loaded:', process.env.GEMINI_API_KEY ? `yes, ${process.env.GEMINI_API_KEY.length} characters` : 'NO');
console.log('Model:', process.env.GEMINI_MODEL);

try {
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100', {
    headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY },
  });
  console.log('Status:', res.status);
  const data = await res.json();
  if (!res.ok) {
    console.log(data);
  } else {
    console.log(data.models.map(m => m.name).filter(n => n.includes('flash')).join('\n'));
  }
} catch (error) {
  console.log('Request failed:', error.message);
  console.log('Cause:', error.cause);
}