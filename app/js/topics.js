// Speaking practice topics (English + Hindi) and simple speaking structures.
// Add your own topics at the end of TOPICS — they'll be picked up automatically.

export const CATS = {
  story: {
    name: 'Storytelling', hi: 'कहानी सुनाना',
    steps: ['Hook: start in the middle of the moment', 'Problem: what went wrong or was hard?', 'Turning point: what did you do?', 'Lesson: one line people remember'],
  },
  explain: {
    name: 'Explain simply', hi: 'आसान भाषा में समझाना',
    steps: ['Say it in one sentence first', 'Give one everyday example', 'Explain why it matters', 'End with the one-line summary again'],
  },
  opinion: {
    name: 'Give your opinion', hi: 'अपनी राय देना',
    steps: ['Point: say your opinion clearly', 'Reason: why do you think so?', 'Example: one real example', 'Point: repeat your opinion in new words'],
  },
  pitch: {
    name: 'Pitch & sell', hi: 'पिच और सेलिंग',
    steps: ['Problem: what pain does the customer have?', 'Solution: what you offer', 'Proof: a result, number or customer story', 'Call to action: what should they do now?'],
  },
  teach: {
    name: 'Teach a tip', hi: 'कुछ सिखाना',
    steps: ['Promise: "In 60 seconds you\'ll learn…"', 'Step 1, Step 2, Step 3', 'Common mistake to avoid', 'Quick recap'],
  },
  content: {
    name: 'Content hook', hi: 'कंटेंट हुक',
    steps: ['First 3 seconds: a bold line or question', 'Why should they keep watching?', 'Deliver the value fast', 'Ask them to comment, save or follow'],
  },
  self: {
    name: 'About you', hi: 'अपने बारे में',
    steps: ['Where you were', 'What changed', 'Where you are now', 'Where you are going'],
  },
};

export const TOPICS = [
  // storytelling
  { cat: 'story', en: 'Tell the story of a time you failed and what it taught you.', hi: 'उस समय की कहानी बताइए जब आप असफल हुए और उससे क्या सीखा।' },
  { cat: 'story', en: 'Describe the day you decided to take your fitness seriously.', hi: 'वह दिन बताइए जब आपने अपनी फिटनेस को गंभीरता से लेने का फैसला किया।' },
  { cat: 'story', en: 'Tell the story of your first customer or first sale.', hi: 'अपने पहले ग्राहक या पहली बिक्री की कहानी सुनाइए।' },
  { cat: 'story', en: 'Share a moment when someone\'s advice changed your life.', hi: 'वह पल बताइए जब किसी की सलाह ने आपकी ज़िंदगी बदल दी।' },
  { cat: 'story', en: 'Describe a difficult day and how you got through it.', hi: 'एक मुश्किल दिन के बारे में बताइए और आपने उसे कैसे पार किया।' },
  { cat: 'story', en: 'Tell a funny thing that happened to you recently.', hi: 'हाल ही में आपके साथ हुई कोई मज़ेदार घटना सुनाइए।' },
  // explain simply
  { cat: 'explain', en: 'Explain what your business does to a 10-year-old.', hi: 'एक 10 साल के बच्चे को समझाइए कि आपका बिज़नेस क्या करता है।' },
  { cat: 'explain', en: 'Explain how a SIP works and why it helps you grow money.', hi: 'समझाइए कि SIP कैसे काम करता है और पैसा बढ़ाने में कैसे मदद करता है।' },
  { cat: 'explain', en: 'Explain why sleep matters for a healthy body.', hi: 'समझाइए कि अच्छी सेहत के लिए नींद क्यों ज़रूरी है।' },
  { cat: 'explain', en: 'Explain the difference between being busy and being productive.', hi: 'व्यस्त रहने और प्रोडक्टिव रहने में क्या फ़र्क है, समझाइए।' },
  { cat: 'explain', en: 'Explain how social media can grow a small business.', hi: 'समझाइए कि सोशल मीडिया एक छोटे बिज़नेस को कैसे बढ़ा सकता है।' },
  { cat: 'explain', en: 'Explain what discipline means to you, with an example.', hi: 'एक उदाहरण के साथ समझाइए कि आपके लिए अनुशासन का क्या मतलब है।' },
  // opinion
  { cat: 'opinion', en: 'Is it better to start a business young or after getting experience? Take a side.', hi: 'बिज़नेस जल्दी शुरू करना बेहतर है या अनुभव के बाद? एक पक्ष चुनिए।' },
  { cat: 'opinion', en: 'Should people post content every day, or only when it\'s great?', hi: 'क्या रोज़ कंटेंट डालना चाहिए, या सिर्फ़ तब जब वह बहुत अच्छा हो?' },
  { cat: 'opinion', en: 'Is talent or hard work more important for success?', hi: 'सफलता के लिए टैलेंट ज़्यादा ज़रूरी है या मेहनत?' },
  { cat: 'opinion', en: 'Are phones making us smarter or more distracted?', hi: 'क्या फ़ोन हमें ज़्यादा समझदार बना रहे हैं या ज़्यादा भटका रहे हैं?' },
  { cat: 'opinion', en: 'Should you follow your passion or follow the money?', hi: 'अपने जुनून के पीछे जाना चाहिए या पैसे के पीछे?' },
  { cat: 'opinion', en: 'Is it okay to fail in public? Why or why not?', hi: 'क्या सबके सामने असफल होना ठीक है? क्यों या क्यों नहीं?' },
  // pitch
  { cat: 'pitch', en: 'Pitch your business in 60 seconds to a stranger in a lift.', hi: 'लिफ़्ट में मिले किसी अजनबी को 60 सेकंड में अपना बिज़नेस पिच कीजिए।' },
  { cat: 'pitch', en: 'Convince a customer why your product is worth the price.', hi: 'एक ग्राहक को समझाइए कि आपका प्रोडक्ट अपनी कीमत के लायक क्यों है।' },
  { cat: 'pitch', en: 'Sell a simple pen to me — make me want it.', hi: 'मुझे एक साधारण पेन बेचिए — ऐसा कि मैं उसे खरीदना चाहूँ।' },
  { cat: 'pitch', en: 'Pitch an idea for a new product or service you could launch.', hi: 'किसी नए प्रोडक्ट या सर्विस का आइडिया पिच कीजिए जो आप लॉन्च कर सकते हैं।' },
  { cat: 'pitch', en: 'Answer a customer who says "It\'s too expensive".', hi: 'उस ग्राहक को जवाब दीजिए जो कहता है "यह बहुत महंगा है"।' },
  // teach
  { cat: 'teach', en: 'Teach a beginner how to do their first push-up.', hi: 'एक शुरुआती को उसका पहला पुश-अप करना सिखाइए।' },
  { cat: 'teach', en: 'Teach 3 simple habits for better posture at work.', hi: 'काम के दौरान बेहतर पोस्चर के लिए 3 आसान आदतें सिखाइए।' },
  { cat: 'teach', en: 'Teach how to save money from a monthly salary.', hi: 'महीने की सैलरी से पैसे बचाना सिखाइए।' },
  { cat: 'teach', en: 'Teach how to plan a productive morning.', hi: 'एक प्रोडक्टिव सुबह की प्लानिंग कैसे करें, सिखाइए।' },
  { cat: 'teach', en: 'Teach one skill you are good at in 3 steps.', hi: 'जिस चीज़ में आप अच्छे हैं, उसे 3 स्टेप में सिखाइए।' },
  { cat: 'teach', en: 'Teach how to start running if you have never run before.', hi: 'जिसने कभी दौड़ नहीं लगाई, उसे दौड़ना शुरू करना सिखाइए।' },
  // content hooks
  { cat: 'content', en: 'Record an intro for a reel: "3 mistakes I made when I started my business".', hi: 'एक रील का इंट्रो रिकॉर्ड कीजिए: "बिज़नेस शुरू करते समय मैंने 3 गलतियाँ कीं"।' },
  { cat: 'content', en: 'Start a video with a question that makes people stop scrolling.', hi: 'वीडियो की शुरुआत ऐसे सवाल से कीजिए कि लोग स्क्रॉल करना रोक दें।' },
  { cat: 'content', en: 'Make a 30-second video: "What I wish I knew 5 years ago".', hi: '30 सेकंड का वीडियो बनाइए: "काश मुझे 5 साल पहले यह पता होता"।' },
  { cat: 'content', en: 'Share a behind-the-scenes look at a normal day in your work.', hi: 'अपने काम के एक आम दिन के पीछे की झलक दिखाइए।' },
  { cat: 'content', en: 'Give your audience one tip they can use today.', hi: 'अपनी ऑडियंस को एक टिप दीजिए जो वे आज ही इस्तेमाल कर सकें।' },
  { cat: 'content', en: 'React to a common myth in your industry and bust it.', hi: 'अपनी इंडस्ट्री के किसी आम मिथक पर बात कीजिए और उसे तोड़िए।' },
  { cat: 'content', en: 'Tell your audience why they should follow you, in 20 seconds.', hi: '20 सेकंड में बताइए कि लोगों को आपको क्यों फ़ॉलो करना चाहिए।' },
  // about you
  { cat: 'self', en: 'Introduce yourself as if you were on a podcast.', hi: 'ऐसे अपना परिचय दीजिए जैसे आप किसी पॉडकास्ट पर हों।' },
  { cat: 'self', en: 'Talk about your biggest goal for the next 6 months.', hi: 'अगले 6 महीनों के अपने सबसे बड़े लक्ष्य के बारे में बात कीजिए।' },
  { cat: 'self', en: 'What does a perfect day look like for you?', hi: 'आपके लिए एक परफ़ेक्ट दिन कैसा होता है?' },
  { cat: 'self', en: 'Talk about a habit you quit and how you did it.', hi: 'एक आदत के बारे में बताइए जो आपने छोड़ी और कैसे छोड़ी।' },
  { cat: 'self', en: 'Who inspires you the most, and why?', hi: 'आपको सबसे ज़्यादा कौन प्रेरित करता है, और क्यों?' },
  { cat: 'self', en: 'What are you most grateful for this year?', hi: 'इस साल आप किस चीज़ के लिए सबसे ज़्यादा आभारी हैं?' },
];

// Warm-ups: say each one 3 times, slowly first, then faster.
export const WARMUPS = [
  { en: 'Red lorry, yellow lorry.', hi: 'कच्चा पापड़, पक्का पापड़।' },
  { en: 'She sells seashells by the seashore.', hi: 'चंदू के चाचा ने चंदू की चाची को चाँदनी चौक में चाँदी के चम्मच से चटनी चटाई।' },
  { en: 'Unique New York, you know you need unique New York.', hi: 'पीतल के पतीले में पपीता पीला-पीला।' },
  { en: 'Peter Piper picked a peck of pickled peppers.', hi: 'समझ समझ के समझ को समझो, समझ समझना भी एक समझ है।' },
  { en: 'How can a clam cram in a clean cream can?', hi: 'खड़क सिंह के खड़कने से खड़कती हैं खिड़कियाँ।' },
];

export const TIPS = [
  'Pause instead of saying "umm". Silence sounds confident.',
  'Slow down. Speaking 20% slower sounds 50% clearer.',
  'Smile while you speak — people can hear it.',
  'Stand up and breathe from your stomach before you start.',
  'Use short sentences. One idea per sentence.',
  'Listen to your recording and count your filler words. Beat it next time.',
  'End strong: your last line is what people remember.',
  'Look at the camera lens like it\'s a friend\'s eyes.',
];

const hash = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export const pickOfDay = (list, date, salt = '') => list[hash(date + salt) % list.length];
