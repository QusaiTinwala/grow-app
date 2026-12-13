// The quote bank. One quote per line; put the author after " — " if there is one.
// GENERAL lines can show any time; MORNING lines only in the morning; NIGHT lines only from 5 pm.
// Add as many lines as you like: new lines are shown before any old one repeats.
const lines = s => s.split('\n').map(x => x.trim()).filter(Boolean);

export const GENERAL = lines(`
Discipline is doing it when you don't feel like doing it.
Motivation is temporary. Discipline is permanent.
Nobody is coming to save you. Get up.
You do not rise to the level of your goals. You fall to the level of your systems. — James Clear
Lock in. The version of you that you want is on the other side of boring work.
Do what you said you would do, long after the mood you said it in has left you.
Comfort is the enemy of progress.
The pain of discipline weighs ounces. The pain of regret weighs tons.
Stop waiting for Monday. Start now.
If it's important, you'll find a way. If not, you'll find an excuse.
Your excuses are lying to you.
Hard work beats talent when talent doesn't work hard. — Tim Notke
Be so consistent they think it's easy for you.
Don't count the days. Make the days count. — Muhammad Ali
A year from now you'll wish you had started today.
Silence the noise. Do the work.
Be obsessed or be average.
Dreams don't work unless you do.
Your only competition is who you were yesterday.
Work in silence. Let results make the noise.
You will never always be motivated. You have to learn to be disciplined.
Focus on the process. The results will follow.
Make your future self proud.
It's not about having time. It's about making time.
Fall in love with the process and the results will come.
The grind you avoid today is the regret you carry tomorrow.
You can't cheat the grind. It knows exactly how much you've put in.
Average is a choice. So is excellence.
Don't stop when you're tired. Stop when you're done.
Discipline is self-respect in action.
Every time you keep a promise to yourself, your confidence grows.
Champions keep playing until they get it right. — Billie Jean King
The best time to plant a tree was 20 years ago. The second best time is now. — Chinese proverb
What you do every day matters more than what you do once in a while.
Your habits decide your future.
We are what we repeatedly do. Excellence, then, is not an act, but a habit. — Will Durant
Small daily improvements are the key to staggering long-term results.
Don't wish for it. Work for it.
Earn your rest.
Get comfortable being uncomfortable.
The struggle you're in today is developing the strength you need tomorrow.
Pressure makes diamonds.
Success is rented, and the rent is due every day.
Your phone can wait. Your dreams can't.
Delete the distractions. Protect your focus.
One hour of deep work beats eight hours of busy work.
The world rewards those who finish.
Talk less. Do more.
Don't announce it. Become it.
Stay patient and trust your journey.
Results take time. Quitting resets the clock.
Don't break the chain.
If you're tired of starting over, stop giving up.
Some days you won't feel like it. Do it anyway.
You didn't come this far to only come this far.
Strong mind. Strong body. Strong life.
Respect yourself enough to walk away from what no longer serves you.
Be stubborn about your goals and flexible about your methods.
Great things never come from comfort zones.
Doubt kills more dreams than failure ever will.
You get what you work for, not what you wish for.
Push yourself, because no one else is going to do it for you.
It always seems impossible until it's done. — Nelson Mandela
The difference between ordinary and extraordinary is that little extra.
Don't let a bad day make you feel like you have a bad life.
Fear is a reaction. Courage is a decision.
Action cures fear.
Clarity comes from action, not thought.
Done is better than perfect.
Perfection is the enemy of progress.
Consistency is more important than intensity.
Starve your distractions. Feed your focus.
The secret of getting ahead is getting started.
Energy flows where attention goes.
Every no gets you closer to a yes.
Rejection is redirection.
The only bad workout is the one that didn't happen.
Sweat now, shine later.
Your body can stand almost anything. It's your mind you have to convince.
Strength doesn't come from what you can do. It comes from overcoming the things you once thought you couldn't.
Take care of your body. It's the only place you have to live. — Jim Rohn
Fitness is not about being better than someone else. It's about being better than you used to be.
A one-hour workout is 4% of your day. No excuses.
Eat clean, train hard, sleep well.
You don't have to be extreme. Just consistent.
Run when you can, walk if you have to, crawl if you must; just never give up. — Dean Karnazes
Posture is confidence you can see. Stand tall.
Sit less. Move more. Stand tall.
Swim, run, lift, breathe. Repeat.
Don't save what is left after spending; spend what is left after saving. — Warren Buffett
Rich is what you earn. Wealth is what you keep.
Every rupee is a soldier. Send it to work.
An investment in knowledge pays the best interest. — Benjamin Franklin
Small SIPs today, big freedom tomorrow.
Compounding rewards the patient.
Spend less than you earn. Invest the difference. Repeat for life.
Buy assets, not attention.
Money follows value. Create more value.
Track every rupee and every rupee will respect you.
Financial freedom is built one boring month at a time.
Don't work for money. Make money work for you.
Your income can grow only as far as you do.
Delay gratification today, enjoy freedom tomorrow.
Live below your means, not below your dreams.
Post the video. Perfect is the enemy of published.
Your first 100 posts are practice. Keep going.
Speak with clarity, and people will follow.
Confidence is a skill. Practise it daily.
The way you speak shapes how the world sees you.
Talk to one person, not a crowd.
People don't buy products. They buy stories.
Build in public. Learn in public.
Your business grows when you do.
Consistency in content beats going viral once.
The camera doesn't care how you feel. Press record anyway.
Every great speaker was once nervous too.
Clarity of thought leads to clarity of speech.
Make it simple. Make it clear. Make it yours.
Customers remember how you made them feel.
Solve one problem really well.
Your brand is what people say about you when you're not in the room.
Ideas are cheap. Execution is everything.
Start before you're ready. Improve as you go.
We suffer more often in imagination than in reality. — Seneca
Luck is what happens when preparation meets opportunity. — Seneca
You have power over your mind, not outside events. Realize this, and you will find strength. — Marcus Aurelius
Waste no more time arguing what a good man should be. Be one. — Marcus Aurelius
The impediment to action advances action. What stands in the way becomes the way. — Marcus Aurelius
It's not what happens to you, but how you react to it that matters. — Epictetus
No man is free who is not master of himself. — Epictetus
First say to yourself what you would be; and then do what you have to do. — Epictetus
Conquer yourself and you can conquer anything.
It does not matter how slowly you go as long as you do not stop. — Confucius
Arise, awake, and stop not till the goal is reached. — Swami Vivekananda
Take up one idea. Make that one idea your life. — Swami Vivekananda
Strength is life, weakness is death. — Swami Vivekananda
Dream is not that which you see while sleeping; it is something that does not let you sleep. — A. P. J. Abdul Kalam
If you want to shine like a sun, first burn like a sun. — A. P. J. Abdul Kalam
Don't take rest after your first victory, because if you fail in the second, more lips are waiting to say that your first victory was just luck. — A. P. J. Abdul Kalam
You have the right to work, but never to the fruit of work. — Bhagavad Gita
Man is made by his belief. As he believes, so he is. — Bhagavad Gita
The mind is everything. What you think, you become.
He who has a why to live can bear almost any how. — Friedrich Nietzsche
Well done is better than well said. — Benjamin Franklin
Lost time is never found again. — Benjamin Franklin
Energy and persistence conquer all things. — Benjamin Franklin
Whether you think you can, or you think you can't, you're right. — Henry Ford
Knowing is not enough; we must apply. Willing is not enough; we must do.
The successful warrior is the average man, with laser-like focus. — Bruce Lee
I fear not the man who has practiced 10,000 kicks once, but I fear the man who has practiced one kick 10,000 times. — Bruce Lee
Be water, my friend. — Bruce Lee
Do not pray for an easy life. Pray for the strength to endure a difficult one. — Bruce Lee
I hated every minute of training, but I said, don't quit. Suffer now and live the rest of your life as a champion. — Muhammad Ali
Everybody has a plan until they get punched in the mouth. — Mike Tyson
Discipline is doing what you hate to do, but doing it like you love it. — Mike Tyson
The more you sweat in practice, the less you bleed in battle.
Genius is one percent inspiration and ninety-nine percent perspiration. — Thomas Edison
Our greatest weakness lies in giving up. The most certain way to succeed is always to try just one more time. — Thomas Edison
Success is not final, failure is not fatal: it is the courage to continue that counts.
If you're going through hell, keep going.
The secret of your future is hidden in your daily routine.
Discipline equals freedom. — Jocko Willink
Nothing will work unless you do. — Maya Angelou
Believe you can and you're halfway there. — Theodore Roosevelt
Do what you can, with what you have, where you are. — Theodore Roosevelt
It is not the mountain we conquer, but ourselves. — Edmund Hillary
The way to get started is to quit talking and begin doing. — Walt Disney
I am not a product of my circumstances. I am a product of my decisions. — Stephen Covey
You miss 100% of the shots you don't take. — Wayne Gretzky
Opportunities don't happen. You create them.
Courage is not the absence of fear, but the triumph over it.
He who is not courageous enough to take risks will accomplish nothing in life. — Muhammad Ali
Life begins at the end of your comfort zone.
The journey of a thousand miles begins with one step. — Lao Tzu
When I let go of what I am, I become what I might be. — Lao Tzu
Nature does not hurry, yet everything is accomplished. — Lao Tzu
Knowing others is intelligence; knowing yourself is true wisdom. — Lao Tzu
Fall seven times, stand up eight. — Japanese proverb
A smooth sea never made a skilled sailor. — English proverb
The best view comes after the hardest climb.
Lock in. Nobody cares about your excuses.
Six months of focus can change your whole life.
Disappear for six months. Come back unrecognisable.
Be the person your younger self needed.
You're not tired. You're uninspired. Find your why.
Your circle should want to see you win.
Cut off what's holding you back.
Protect your peace. Guard your time.
Stay away from people who make you feel average.
You become who you spend your time with.
Choose your hard: discipline or regret.
The man you want to become is watching what you do today.
Most people quit right before it gets good.
No one sees the 5 a.m. grind. Everyone sees the result.
They laughed at the start. They'll clap at the end.
Your silence is your strength. Your work is your voice.
Prove them wrong quietly.
Don't tell people your plans. Show them your results.
Be humble. Be hungry. Be the hardest worker in the room.
Be addicted to bettering yourself.
Self-control is strength. Calmness is mastery.
Control your mind, or it will control you.
Master your mornings, master your life.
Dopamine is cheap. Discipline is priceless.
Scrolling won't build your dream.
Trade the scroll for a goal.
Every minute watching other people's reels is a minute not building your own.
Your attention is your most valuable asset. Spend it wisely.
Boredom is the price of greatness. Pay it.
Do the boring work. That's where the magic is.
You owe it to yourself to become everything you've ever dreamed of.
Don't decrease the goal. Increase the effort.
Wake up. Work hard. Repeat.
If you want something you've never had, do something you've never done.
Discomfort is the currency of growth.
Stay hungry. Stay humble.
Act like the person you want to become.
Be the energy you want to attract.
Train your mind to see the good in every situation.
Work until your idols become your rivals.
Good things come to those who work, not those who wait.
Stop being afraid of what could go wrong and think of what could go right.
The comeback is always stronger than the setback.
Failure is not the opposite of success. It's part of it.
Fail forward.
You learn more from losing than from winning.
Every setback is a setup for a comeback.
Pain is temporary. Pride is forever.
Make excuses or make progress. Not both.
Small progress is still progress.
You are allowed to be a masterpiece and a work in progress at the same time.
Don't compare your chapter 1 to someone else's chapter 20.
Comparison is the thief of joy.
Run your own race.
Eyes on your own lane.
You're one workout away from a good mood.
Strong is the new standard.
Your body hears everything your mind says. Speak kindly, train hard.
Hydrate. Move. Read. Sleep. Repeat.
Health is wealth.
Your health is an investment, not an expense.
A calm mind makes better decisions.
Breathe. You've survived 100% of your worst days.
Meditation is a gym for your mind.
Ten minutes of stillness can change your whole day.
Peace is the new rich.
Journal it. Clear your head, clear your path.
Write your goals. Read them daily. Chase them hourly.
A goal without a plan is just a wish.
Plan your day or someone else will.
What gets measured gets managed.
Track it to crack it.
You can't improve what you don't measure.
Win the day. Then win the next one.
Stack small wins.
Momentum is built, not found.
Start small. Think big. Scale fast.
Clarity is power.
Simplify. Focus. Execute.
Fewer goals. More focus.
Do one thing at a time, and do it well.
Multitasking is a myth. Focus is a superpower.
Your future self is begging you to keep going.
You're closer than you think.
The harder the battle, the sweeter the victory.
You were not born to be average.
Be so good they can't ignore you. — Steve Martin
Talent is cheap. Dedication is expensive.
Effort is the one thing you can always control.
Attitude and effort cost nothing.
Show up. Shut up. Do the work.
Be relentless.
Outwork your doubts.
Win in private before you win in public.
The habit of showing up is more powerful than talent.
Your mind will quit a hundred times before your body does.
When you feel like quitting, remember why you started.
Your why must be stronger than your excuses.
Find your why and you'll find your way.
Purpose fuels persistence.
Earn it every single day.
You don't find willpower. You build it.
Self-discipline is the magic power that makes you unstoppable.
Say no to good things so you can say yes to great things.
Cheap pleasure today, expensive pain tomorrow.
Every craving you resist makes you stronger.
Urges pass. Pride stays.
Master yourself before you try to master anything else.
The strongest people are the ones who control their urges.
Be the master of your desires, not their slave.
Real strength is saying no when everything in you says yes.
Discipline is remembering what you want.
Guard your energy like it's money.
Respect your future self.
Your streak is proof you can. Keep it alive.
Never miss twice.
Bad days build better days.
If you don't build your dream, someone will hire you to help build theirs. — Tony Gaskins
Being busy is not the same as being productive.
Productivity is never an accident.
Time is the one thing you can't buy back. Spend it well.
You have the same 24 hours as everyone who made it.
Don't wait for opportunity. Create it.
Your life does not get better by chance; it gets better by change. — Jim Rohn
Either you run the day or the day runs you. — Jim Rohn
Discipline is the bridge between goals and accomplishment. — Jim Rohn
Success is nothing more than a few simple disciplines, practiced every day. — Jim Rohn
Work harder on yourself than you do on your job. — Jim Rohn
Some people want it to happen, some wish it would happen, others make it happen. — Michael Jordan
I've failed over and over and over again in my life. And that is why I succeed. — Michael Jordan
The only way to do great work is to love what you do. — Steve Jobs
Stay hungry. Stay foolish. — Steve Jobs
Your time is limited, so don't waste it living someone else's life. — Steve Jobs
Whatever you are, be a good one.
Be so busy improving yourself that you have no time to criticise others.
Watch your thoughts; they become words. Watch your words; they become actions. Watch your actions; they become habits.
A river cuts through rock not because of its power, but because of its persistence.
Drop by drop, the pot gets filled.
Rome wasn't built in a day, but they were laying bricks every hour.
Lay one brick perfectly today.
Trust the process. Respect the grind.
Become unbreakable.
Don't be afraid to be a beginner.
Be brave enough to be bad at something new.
Learning never exhausts the mind. — Leonardo da Vinci
Read 10 pages a day. In a year, that's a library in your head.
Leaders are readers.
Curiosity is the engine of growth.
Ask better questions, get better answers.
Listen more than you speak.
Speak your truth, even if your voice shakes.
Your voice matters. Use it.
Learn to put your thoughts into words and you'll command any room.
Practise your story until it sounds like a conversation.
Pause. The silence makes your words land.
Slow down. Clear speech beats fast speech.
The quality of your life is the quality of your communication.
Content is a conversation, not a lecture.
Show your work. Someone out there needs it.
Make one video today. Just one.
Your story could be someone's survival guide.
Add value first. Sales follow.
Every customer is a chance to build trust.
Under-promise. Over-deliver.
Reputation is built in drops and lost in buckets.
Integrity is doing the right thing even when no one is watching.
Be a person of your word.
Keep your word, even to yourself.
Kindness is strength, not weakness.
Gratitude turns what we have into enough.
Be grateful for the struggle. It made you.
Bloom where you are planted.
Growth is uncomfortable because you've never been here before.
You can't grow if you're not willing to change.
Change is hard at first, messy in the middle, and gorgeous at the end.
New level, new challenges. Keep going.
If it doesn't challenge you, it won't change you.
Be fearless in the pursuit of what sets your soul on fire.
Do something today that your future self will thank you for.
Tough times never last, but tough people do. — Robert H. Schuller
What you seek is seeking you. — Rumi
Yesterday I was clever, so I wanted to change the world. Today I am wise, so I am changing myself. — Rumi
You were born with wings. Why prefer to crawl through life? — Rumi
Set your life on fire. Seek those who fan your flames. — Rumi
The secret of change is to focus all of your energy not on fighting the old, but on building the new.
Happiness depends upon ourselves. — Aristotle
Wealth consists not in having great possessions, but in having few wants. — Epictetus
Difficulties strengthen the mind, as labour does the body. — Seneca
It is not that we have a short time to live, but that we waste a lot of it. — Seneca
Begin at once to live, and count each separate day as a separate life. — Seneca
While we wait for life, life passes. — Seneca
If a man knows not to which port he sails, no wind is favourable. — Seneca
We are more often frightened than hurt. — Seneca
Very little is needed to make a happy life; it is all within yourself, in your way of thinking. — Marcus Aurelius
The happiness of your life depends upon the quality of your thoughts. — Marcus Aurelius
Confine yourself to the present. — Marcus Aurelius
If it is not right, do not do it; if it is not true, do not say it. — Marcus Aurelius
The best revenge is not to be like your enemy. — Marcus Aurelius
Don't explain your philosophy. Embody it. — Epictetus
Make the best use of what is in your power, and take the rest as it happens. — Epictetus
Only the educated are free. — Epictetus
Strength does not come from physical capacity. It comes from an indomitable will. — Mahatma Gandhi
The future depends on what you do today. — Mahatma Gandhi
Live as if you were to die tomorrow. Learn as if you were to live forever. — Mahatma Gandhi
Excellence is a continuous process and not an accident. — A. P. J. Abdul Kalam
All of us do not have equal talent. But all of us have an equal opportunity to develop our talents. — A. P. J. Abdul Kalam
Man needs his difficulties because they are necessary to enjoy success. — A. P. J. Abdul Kalam
Thinking is the capital, enterprise is the way, hard work is the solution. — A. P. J. Abdul Kalam
You cannot change your future, but you can change your habits, and surely your habits will change your future. — A. P. J. Abdul Kalam
The greatest sin is to think yourself weak. — Swami Vivekananda
All the powers in the universe are already ours. — Swami Vivekananda
You cannot believe in God until you believe in yourself. — Swami Vivekananda
If you think yourself weak, weak you will be; if you think yourself strong, strong you will be. — Swami Vivekananda
It is better to live your own destiny imperfectly than to live an imitation of somebody else's life with perfection. — Bhagavad Gita
For the one who has conquered the mind, the mind is the best of friends. — Bhagavad Gita
I don't believe in taking right decisions. I take decisions and then make them right. — Ratan Tata
Ups and downs in life are very important to keep us going, because a straight line even in an ECG means we are not alive. — Ratan Tata
Think big, think fast, think ahead. Ideas are no one's monopoly. — Dhirubhai Ambani
Pressure is a privilege. — Billie Jean King
What we fear doing most is usually what we most need to do. — Tim Ferriss
Be quiet. Be focused. Be dangerous.
Your discipline is your signature.
Make yourself a priority.
Become the hardest person to distract.
The real flex is self-control.
Focus on you until the focus is you.
You can have results or excuses, not both.
A disciplined mind brings happiness.
Wake up with a goal, not a notification.
Hard work compounds just like money.
One day or day one. You decide.
Starting is the hardest part. You've done harder things.
Fear is temporary. Regret is forever.
Mood follows action.
Feelings are not facts. Do it anyway.
The best way out is always through. — Robert Frost
You are stronger than you think, braver than you believe, and smarter than you know.
Invest in yourself. You are your biggest asset.
Every master was once a disaster.
The cave you fear to enter holds the treasure you seek. — Joseph Campbell
What you allow is what will continue.
Raise your standards and your life will follow.
Your standards decide your results.
The person you'll be in five years depends on the books you read and the people you meet today.
Don't let your dreams be dreams.
Silence is better than unnecessary drama.
Be loyal to your future, not your past.
Old habits won't open new doors.
Cut the noise. Find the signal.
Discipline is choosing between what you want now and what you want most.
Sacrifice now so you can live the life others only dream about.
Do it for the person you'll become.
Your comfort zone is a beautiful place, but nothing ever grows there.
Get 1% better every day. In a year you'll be 37 times better.
Consistency is the cheat code.
Mastery is repetition with attention.
Patience is not the ability to wait, but the ability to keep a good attitude while waiting.
Be a warrior, not a worrier.
Calm minds win.
Train hard. Recover harder. Grow strongest.
Breathe in. Focus. Execute.
Become the person who doesn't need motivation.
The hardest walk is walking alone, but it is also the one that makes you strongest.
Remember: they can copy your work, never your work ethic.
Every champion was once a contender who refused to give up.
Ordinary effort brings ordinary results.
जो रुक गया, वो पीछे रह गया।
सपने वो नहीं जो सोते वक़्त आएँ, सपने वो हैं जो सोने न दें। — ए. पी. जे. अब्दुल कलाम
मेहनत का कोई विकल्प नहीं।
अनुशासन ही असली आज़ादी है।
बहाने नहीं, नतीजे चाहिए।
खुद से जीतना ही सबसे बड़ी जीत है।
जो खुद पर काबू रखता है, वही असली ताकतवर है।
आज का दर्द, कल की ताकत है।
हार मत मानो, अभी तो शुरुआत है।
लोग क्या कहेंगे, ये सोचोगे तो लोग ही रह जाओगे।
वक़्त सबको मिलता है ज़िंदगी बदलने के लिए, पर ज़िंदगी दोबारा नहीं मिलती वक़्त बदलने के लिए।
छोटे कदम, बड़ी मंज़िल।
रोज़ थोड़ा बेहतर बनो।
मंज़िल उन्हीं को मिलती है, जिनके सपनों में जान होती है। पंखों से कुछ नहीं होता, हौसलों से उड़ान होती है।
लहरों से डरकर नौका पार नहीं होती, कोशिश करने वालों की कभी हार नहीं होती।
उठो, जागो और तब तक मत रुको जब तक लक्ष्य प्राप्त न हो जाए। — स्वामी विवेकानंद
कर्म करो, फल की चिंता मत करो। — भगवद गीता
जैसा सोचोगे, वैसे बन जाओगे।
मुश्किलें हमें मज़बूत बनाने आती हैं।
खुद को इतना काबिल बनाओ कि लोग तुम्हें ढूँढें।
आराम हराम है। — जवाहरलाल नेहरू
मेहनत इतनी खामोशी से करो कि सफलता शोर मचा दे।
जो आज करेगा, वही कल राज करेगा।
फोकस रखो, फ़ालतू चीज़ों से दूर रहो।
मोबाइल कम, मेहनत ज़्यादा।
जितना बड़ा संघर्ष, उतनी बड़ी जीत।
अपने आप से किया हुआ वादा कभी मत तोड़ो।
अनुशासन वो पुल है जो सपनों को हक़ीक़त से जोड़ता है।
शरीर तंदुरुस्त, तो मन तंदुरुस्त।
सेहत ही असली दौलत है।
पैसा बचाओ, पैसा लगाओ, पैसा बढ़ाओ।
बूँद-बूँद से घड़ा भरता है।
जल्दी सोना, जल्दी उठना — यही कामयाबी का पहला कदम है।
कमज़ोर वो नहीं जो गिरता है, कमज़ोर वो है जो उठता नहीं।
हर बड़ी कामयाबी के पीछे छोटी-छोटी आदतें होती हैं।
तुलना मत करो, बस खुद से बेहतर बनो।
संयम ही शक्ति है।
इच्छाओं पर काबू, जीवन पर काबू।
मन के हारे हार है, मन के जीते जीत। — कबीर
धीरे-धीरे रे मना, धीरे सब कुछ होय। माली सींचे सौ घड़ा, ऋतु आए फल होय। — कबीर
काल करे सो आज कर, आज करे सो अब। पल में परलय होएगी, बहुरि करेगा कब। — कबीर
ऐसी वाणी बोलिए, मन का आपा खोय। औरन को शीतल करे, आपहु शीतल होय। — कबीर
जिन खोजा तिन पाइयां, गहरे पानी पैठ। — कबीर
करत-करत अभ्यास के, जड़मति होत सुजान। रसरी आवत जात ते, सिल पर परत निसान। — वृंद
बोलने से पहले सोचो, सोचकर बोलो।
साफ़ बोलो, धीरे बोलो, दिल से बोलो।
अपनी आवाज़ पर भरोसा रखो।
जो सीखना बंद कर देता है, वो बढ़ना बंद कर देता है।
लक्ष्य बड़ा रखो, शुरुआत छोटी करो।
कल का इंतज़ार मत करो, आज से शुरू करो।
सपने देखो, पर सोते मत रहो।
खुद पर काम करो, नतीजे खुद बोलेंगे।
चुप रहो, मेहनत करो, और सबको चौंका दो।
जो इंसान अपने मन का मालिक है, वो दुनिया का राजा है।
आदतें बदलो, ज़िंदगी बदल जाएगी।
दर्द से मत भागो, वही तुम्हें मज़बूत बनाएगा।
आज की तकलीफ़, कल की कहानी बनेगी।
भीड़ में चलना आसान है, अकेले चलना हिम्मत का काम है।
तुम्हारा सबसे बड़ा मुकाबला तुमसे ही है।
हिम्मत मत हारो, वक़्त बदलता है।
दिखावा नहीं, असली काम करो।
`);

export const MORNING = lines(`
Good morning. Today is another chance to get better.
Rise and grind.
Get up. Dress up. Show up.
Make your bed. Win your first battle of the day.
The morning sets the tone. Set it strong.
Wake up with purpose.
Own your morning. Elevate your life.
Every morning you have two choices: sleep with your dreams, or wake up and chase them.
The sun is up. So are you. Go.
Today's goal: be 1% better than yesterday.
Before you check your phone, check your goals.
First hour, no phone. Your mind will thank you.
Drink water. Move your body. Plan your day.
Today you write the story. Make it a good chapter.
Start the day like you mean it.
Make today so good that yesterday gets jealous.
This morning, choose discipline before comfort.
Don't snooze your dreams.
The alarm is your first test of the day. Pass it.
Early mornings, quiet wins.
A strong morning builds a strong day.
What three things will make today a win? Do them first.
Eat the frog: do the hardest task first.
Plan the day, then work the plan.
Fresh day, fresh energy, same goal.
Yesterday is gone. Today is yours.
Morning workout, unstoppable day.
Every sunrise is an invitation to begin again.
New day. New chance. Same hunger.
Smile. You get to try again today.
Breathe in courage, breathe out fear. Let's go.
Today is a gift. Don't waste it scrolling.
Sweat in the morning, peace at night.
Do something today that scares you a little.
You woke up. That's your first win. Now earn the second.
Set the intention. Then set the pace.
The best project you'll ever work on is you. Start this morning.
Nobody gets to decide how today goes but you.
Go get it. It won't come to you.
Today's effort is tomorrow's strength.
Start strong, finish stronger.
Discipline at sunrise, freedom by sunset.
Let the morning be your quiet power.
Today, be the person you promised yourself you'd become.
The day hasn't started yet. You can still make it legendary.
Write it on your heart that every day is the best day in the year. — Ralph Waldo Emerson
With the new day comes new strength and new thoughts. — Eleanor Roosevelt
Every morning we are born again. What we do today is what matters most.
An early-morning walk is a blessing for the whole day. — Henry David Thoreau
The sun himself is weak when he first rises, and gathers strength and courage as the day gets on. — Charles Dickens
Lose an hour in the morning, and you will spend all day looking for it. — Richard Whately
Early to bed and early to rise makes a man healthy, wealthy, and wise. — Benjamin Franklin
When you arise in the morning, think of what a precious privilege it is to be alive: to breathe, to think, to enjoy, to love. — Marcus Aurelius
सुप्रभात! आज फिर से खुद को साबित करने का दिन है।
उठो, आज का दिन तुम्हारा है।
सुबह की शुरुआत मेहनत से, तो दिन की जीत पक्की।
आज की पहली जीत: अलार्म बजते ही उठ जाना।
नया दिन, नई ऊर्जा, वही जुनून।
सूरज भी रोज़ उगता है, तुम भी उठो।
सुबह फ़ोन नहीं, अपने लक्ष्य देखो।
आज 1% बेहतर बनना है।
Small steps every day beat big steps once in a while.
You don't need to feel ready. You need to start.
Discipline is choosing what you want most over what you want now.
Win the morning, and the day follows.
Your future is built by what you do today, not tomorrow.
Be stronger than your excuses.
One more rep. One more page. One more step. That's how it's done.
Progress, not perfection.
The body achieves what the mind believes.
Do it tired. Do it scared. Just do it.
Consistency turns ordinary people into extraordinary ones.
You are one decision away from a better day.
Show up for yourself today like you would for someone you love.
Hard choices, easy life. Easy choices, hard life.
Every expert was once a beginner who refused to quit.
Motivation gets you started. Habits keep you going.
Make today the day your future self thanks you for.
Focus on the next right step, not the whole staircase.
Great things are built one boring day at a time.
Speak less, do more, and let results talk.
Energy flows where attention goes. Guard your focus.
Comfort is the enemy of growth.
The best time to start was yesterday. The next best time is now.
Earn your rest today.
If it matters to you, you will find a way. If not, an excuse.
Be the person who keeps promises to yourself.
A strong body, a calm mind and a clear goal. Go get it.
Money saved today is freedom tomorrow.
Stop waiting for the perfect moment. Take the moment and make it perfect.
You become what you repeat.
Start where you are. Use what you have. Do what you can.
आज की मेहनत, कल की कामयाबी।
छोटे कदम, बड़े बदलाव।
जो रोज़ थोड़ा बेहतर होता है, वही आगे निकलता है।
हार मत मानो — शुरुआत हमेशा मुश्किल होती है।
अपने सपनों के लिए आज कुछ करो, कल नहीं।
खुद पर भरोसा रखो, बाकी सब हो जाएगा।
मेहनत इतनी करो कि किस्मत भी साथ दे।
`);

export const NIGHT = lines(`
You showed up today. That matters.
Rest. Recover. Rise again.
Sleep is your secret weapon.
Plan tomorrow tonight. Wake up and execute.
Write down three wins from today.
What did today teach you?
Let go of what you couldn't control today.
You don't have to finish everything today. You just had to start.
Recharge. Tomorrow needs the best version of you.
The day is done. Be proud of the effort.
Not every day is a great day, but every day counts.
Phone down, lights off, mind calm.
Sleep early, rise early, win tomorrow.
Your body grows while you rest.
Muscles are built in recovery.
Tired is a sign you worked. Rest now.
Silence the noise. Close your eyes. Breathe.
Tonight, release the stress. Tomorrow, rise stronger.
Rest is not quitting.
Rest if you must, but don't you quit.
Even the moon takes time to become full.
Stars can't shine without darkness.
You handled today. You'll handle tomorrow.
One more day of discipline in the bank.
Another day stronger than yesterday.
Check your list. Celebrate what's done. Move the rest.
Gratitude is the best way to end a day.
Today you planted seeds. Tomorrow you water them.
Your streak grew today. Sleep proud.
The work is never wasted, even when it's invisible.
Breathe out today. Breathe in tomorrow.
You're allowed to rest. You're not allowed to give up.
Calm mind, deep sleep, strong morning.
A peaceful night starts with a clear conscience.
Forgive the mistakes. Keep the lessons.
Nothing grows overnight, except your recovery.
Be gentle with yourself tonight. Be tough with yourself tomorrow.
Good night. Tomorrow we go again.
What you did today was enough. Tomorrow, do a little more.
Don't carry today's worries into tonight's sleep.
Write it down, let it go, sleep.
The night is for reflection. The morning is for action.
Sleep is the best meditation.
A well-spent day brings happy sleep. — Leonardo da Vinci
Finish each day and be done with it. Tomorrow is a new day; begin it well and serenely. — Ralph Waldo Emerson
The best bridge between despair and hope is a good night's sleep. — E. Joseph Cossman
Sleep is the golden chain that ties health and our bodies together. — Thomas Dekker
At the end of the day, let there be no excuses, no explanations, no regrets.
It's not about perfect. It's about effort.
Your growth today might be invisible, but it's real.
You resisted today. That's power.
Every clean day is a victory. Count it.
Your future self is grateful for today's choices.
Did you keep the promises you made this morning?
Review the day like a coach, not a critic.
Celebrate small wins. They add up.
Unplug to recharge.
Let your mind rest; it worked hard today.
Close the day with gratitude, open the next with intention.
Even a slow day moves you forward.
Don't let one bad day undo your progress. Sleep and reset.
Rest well. Warriors need recovery too.
Tomorrow's success starts with tonight's sleep.
The secret to a great morning is a good night.
Turn off the screen, turn on your rest.
You are doing better than you think.
Look how far you've come.
Be proud of the small steps.
Today is done. Let it be.
No regrets, only lessons.
Sleep on it. Clarity comes with rest.
Your bed is for sleeping, not scrolling. Put the phone away.
Rest your body, rest your mind, renew your soul.
The quieter you become, the more you can hear. — Ram Dass
Almost everything will work again if you unplug it for a few minutes, including you. — Anne Lamott
Be thankful for what you have; you'll end up having more. — Oprah Winfrey
Enjoy the little things, for one day you may look back and realise they were the big things. — Robert Brault
It is during our darkest moments that we must focus to see the light.
Each day is a little life. — Arthur Schopenhauer
Day well spent. Mind at peace.
Count the reps you did, not the ones you missed.
Tomorrow's version of you is counting on tonight's sleep.
Tonight, rest. Tomorrow, lock in.
Lights off. Goals on.
Dream big tonight. Work hard tomorrow.
Go to bed with a plan, wake up with a purpose.
One day at a time. You did today.
Healing happens in the quiet.
The best thing you can do for tomorrow is sleep well tonight.
Be still. Everything is okay.
Hard day? Good. That's where growth happens.
The wound is the place where the light enters you. — Rumi
Be like a tree and let the dead leaves drop. — Rumi
Dwell on the beauty of life. Watch the stars, and see yourself running with them. — Marcus Aurelius
You can't connect the dots looking forward; you can only connect them looking backwards. — Steve Jobs
I am not afraid of storms, for I am learning how to sail my ship. — Louisa May Alcott
The unexamined life is not worth living. — Socrates
Tomorrow is another chance to do it better.
Sleep is not a waste of time. It's an investment in tomorrow.
Proud of today. Ready for tomorrow.
Every night is a reset button. Use it.
आज की मेहनत पूरी, अब आराम ज़रूरी।
अच्छी नींद, कल की ताकत।
कल की प्लानिंग आज रात करो।
जो बीत गया, उसे जाने दो।
फ़ोन रखो, आँखें बंद करो, मन शांत करो।
आज भी तुमने हार नहीं मानी, यही काफ़ी है।
हर रात एक नई सुबह का वादा है।
शुक्रिया कहो, आज के हर पल के लिए।
सब्र का फल मीठा होता है।
चाँद भी धीरे-धीरे पूरा होता है।
कल फिर से लड़ेंगे, आज आराम करेंगे।
मन शांत, नींद गहरी, सुबह दमदार।
Rest is part of the training. Sleep well.
You did more today than you think. Be proud.
Tomorrow is a fresh page. Write it well.
Don't judge the day by the harvest, but by the seeds you planted.
A slip is not a fall. Reset, and go again tomorrow.
Be grateful for one thing today, and let the rest go.
Growth is quiet. Trust the process.
Close your eyes knowing you tried. That is enough.
Every day you show up counts, even the imperfect ones.
Let today's mistakes be tomorrow's lessons.
Peace comes from keeping promises to yourself.
You are building something. Give it time.
Good sleep is the first workout of tomorrow.
Reflect, don't regret.
The work you put in today will show up when you least expect it.
Put the phone down. Your mind deserves rest too.
Small wins today are big wins over a year.
Tomorrow, just be one percent better.
Forgive yourself for today. Prepare yourself for tomorrow.
Your goals are still waiting for you in the morning. Rest now.
Be proud of how far you have come, not upset about how far you have to go.
आज जो किया, उस पर गर्व करो। कल और बेहतर करेंगे।
सुकून की नींद, मेहनत का इनाम है।
गलतियों से सीखो, और कल फिर से शुरू करो।
हर दिन एक नया मौका है।
धैर्य रखो — अच्छी चीज़ें समय लेती हैं।
आज का दिन खत्म, कल का सपना शुरू।
`);
