const USERNAME = "shady";
const PASSWORD = "1234";
const AUTH_KEY = "writing_hub_auth";

function isLoggedIn() {
  return localStorage.getItem(AUTH_KEY) === "1";
}

function requireAuth() {
  if (!isLoggedIn()) {
    window.location.href = "login.html";
  }
}

function logout() {
  localStorage.removeItem(AUTH_KEY);
  window.location.href = "login.html";
}

function initLoginForm() {
  const form = document.getElementById("loginForm");
  if (!form) return;

  const errorBox = document.getElementById("errorMsg");
  if (isLoggedIn()) {
    window.location.href = "index.html";
    return;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (username === USERNAME && password === PASSWORD) {
      localStorage.setItem(AUTH_KEY, "1");
      window.location.href = "index.html";
      return;
    }

    errorBox.style.display = "block";
    errorBox.textContent = "Incorrect username or password.";
  });
}

function initProtectedPage() {
  if (document.body.dataset.protected === "true") {
    requireAuth();
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", logout);
    }
  }
}

function initContactForm() {
  const form = document.getElementById("contactForm");
  const successBox = document.getElementById("successMsg");
  if (!form || !successBox) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    successBox.style.display = "block";
    form.reset();
  });
}

function markActiveLink() {
  const links = document.querySelectorAll(".links a");
  const current = window.location.pathname.split("/").pop() || "index.html";
  links.forEach((link) => {
    const href = link.getAttribute("href");
    if (href === current) {
      link.classList.add("active");
    }
  });
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

async function safeFetchJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

async function loadQuote() {
  const quoteBox = document.getElementById("quoteBox");
  if (!quoteBox) return;
  quoteBox.textContent = "Loading quote...";
  try {
    const data = await safeFetchJson("https://dummyjson.com/quotes/random");
    quoteBox.textContent = `"${data.quote}" - ${data.author}`;
  } catch (err) {
    quoteBox.textContent = "Could not load quote right now.";
  }
}

async function loadWritingPrompt() {
  const promptBox = document.getElementById("promptBox");
  if (!promptBox) return;
  promptBox.textContent = "Loading prompt...";
  try {
    const data = await safeFetchJson("https://api.adviceslip.com/advice");
    promptBox.textContent = `Write 180 words about this idea: "${data.slip.advice}"`;
  } catch (err) {
    promptBox.textContent = "Could not load writing prompt.";
  }
}

async function generateWordOfDay() {
  const wordEl = document.getElementById("wordOfDay");
  if (!wordEl) return;
  wordEl.textContent = "Loading word...";
  try {
    const data = await safeFetchJson("https://random-word-api.herokuapp.com/word?number=1");
    const word = data[0];
    wordEl.textContent = word;
    const input = document.getElementById("wordInput");
    if (input) input.value = word;
  } catch (err) {
    wordEl.textContent = "vocabulary";
  }
}

async function searchWord() {
  const input = document.getElementById("wordInput");
  const meaningEl = document.getElementById("wordMeaning");
  const synonymEl = document.getElementById("synonyms");
  if (!input || !meaningEl || !synonymEl) return;

  const word = input.value.trim().toLowerCase();
  if (!word) return;

  meaningEl.textContent = "Loading definition...";
  synonymEl.textContent = "Loading synonyms...";

  try {
    const dictionary = await safeFetchJson(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`);
    const firstMeaning = dictionary[0]?.meanings?.[0]?.definitions?.[0]?.definition;
    meaningEl.textContent = firstMeaning || "No definition found.";
  } catch (err) {
    meaningEl.textContent = "Could not fetch definition.";
  }

  try {
    const synonyms = await safeFetchJson(`https://api.datamuse.com/words?rel_syn=${encodeURIComponent(word)}&max=8`);
    if (!synonyms.length) {
      synonymEl.textContent = "No synonyms found.";
    } else {
      synonymEl.textContent = synonyms.map((item) => item.word).join(", ");
    }
  } catch (err) {
    synonymEl.textContent = "Could not fetch synonyms.";
  }
}

async function checkGrammar() {
  const textArea = document.getElementById("grammarInput");
  const output = document.getElementById("grammarOutput");
  if (!textArea || !output) return;
  const text = textArea.value.trim();
  if (!text) {
    output.textContent = "Write text first.";
    return;
  }

  output.textContent = "Checking grammar...";
  try {
    const body = new URLSearchParams();
    body.append("text", text);
    body.append("language", "en-US");
    const data = await safeFetchJson("https://api.languagetool.org/v2/check", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString()
    });

    if (!data.matches?.length) {
      output.textContent = "Great job! No obvious grammar issues found.";
      return;
    }

    const top = data.matches.slice(0, 4).map((m, i) => {
      const suggestion = m.replacements?.[0]?.value || "No direct suggestion";
      return `${i + 1}. ${m.message} -> ${suggestion}`;
    });
    output.textContent = top.join("\n");
  } catch (err) {
    output.textContent = "Grammar check is unavailable now. Try again shortly.";
  }
}

async function loadSpeakingResources() {
  const podcastList = document.getElementById("podcastList");
  const roleplayBox = document.getElementById("roleplayPartner");
  if (podcastList) {
    podcastList.innerHTML = "<li>Loading speaking podcasts...</li>";
  }

  try {
    const podcasts = await safeFetchJson("https://itunes.apple.com/search?term=english+speaking&entity=podcast&limit=6");
    if (podcastList) {
      podcastList.innerHTML = "";
      podcasts.results.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = `${item.collectionName} - ${item.artistName}`;
        podcastList.appendChild(li);
      });
    }
  } catch (err) {
    if (podcastList) {
      podcastList.innerHTML = "<li>Could not load podcasts currently.</li>";
    }
  }

  if (roleplayBox) {
    roleplayBox.textContent = "Loading roleplay partner...";
    try {
      const userData = await safeFetchJson("https://randomuser.me/api/");
      const person = userData.results[0];
      roleplayBox.textContent = `Partner: ${person.name.first} (${person.nat}) - Topic: Describe your best learning habit in 90 seconds.`;
    } catch (err) {
      roleplayBox.textContent = "Partner: Alex - Topic: Introduce yourself in 60 seconds.";
    }
  }
}

function initToolActions() {
  const promptBtn = document.getElementById("newPromptBtn");
  const quoteBtn = document.getElementById("newQuoteBtn");
  const searchBtn = document.getElementById("searchWordBtn");
  const grammarBtn = document.getElementById("checkGrammarBtn");
  const speakBtn = document.getElementById("speakTextBtn");
  const loadSpeakingBtn = document.getElementById("reloadSpeakingBtn");

  if (promptBtn) promptBtn.addEventListener("click", loadWritingPrompt);
  if (quoteBtn) quoteBtn.addEventListener("click", loadQuote);
  if (searchBtn) searchBtn.addEventListener("click", searchWord);
  if (grammarBtn) grammarBtn.addEventListener("click", checkGrammar);
  if (loadSpeakingBtn) loadSpeakingBtn.addEventListener("click", loadSpeakingResources);

  if (speakBtn) {
    speakBtn.addEventListener("click", () => {
      const textArea = document.getElementById("speakInput");
      if (!textArea || !textArea.value.trim()) return;
      speakLongText(textArea.value.trim());
    });
  }
}

function speakLongText(text) {
  if (!text) return;
  speechSynthesis.cancel();

  const chunks = text.match(/[^.!?]+[.!?]*/g) || [text];
  chunks.forEach((chunk, index) => {
    const utterance = new SpeechSynthesisUtterance(chunk.trim());
    utterance.lang = "en-US";
    utterance.rate = 0.93;
    utterance.pitch = 1;
    if (index > 0) {
      utterance.volume = 1;
    }
    speechSynthesis.speak(utterance);
  });
}

function initAudioStories() {
  const listEl = document.getElementById("storyList");
  const scriptEl = document.getElementById("storyScript");
  const focusEl = document.getElementById("storyFocus");
  const playBtn = document.getElementById("playStoryBtn");
  const stopBtn = document.getElementById("stopStoryBtn");
  if (!listEl || !scriptEl || !focusEl || !playBtn || !stopBtn) return;

  const stories = [
    {
      title: "The 5 AM Learner",
      script: `Mina did not plan to become an English mentor, and she never imagined that a small promise to herself would slowly reshape the rhythm of her entire life. She was twenty-four years old, living in a crowded neighborhood where mornings started loudly and quickly. Buses shouted in the street, shopkeepers rolled up metal doors, and people moved through narrow sidewalks with coffee cups and unfinished conversations. In that noisy routine, Mina often felt that her own voice was too quiet. She could read English texts, answer grammar exercises, and write short paragraphs, but speaking felt different. Whenever she tried to speak, her thoughts came faster than her words, and fear closed the distance between what she knew and what she could actually say.

One evening, after a long day at work, she sat at her desk and opened a notebook she had bought months earlier. The first page was empty except for one sentence she had written and forgotten: "If I speak every day, I will sound like myself in English." She stared at the sentence for several minutes. It felt simple, almost naive, but it was honest. She decided to make one small rule: she would wake up at five in the morning, before the city became loud, and speak English aloud for at least thirty minutes. She would not wait for perfect conditions, perfect confidence, or perfect pronunciation. She would just begin.

The first morning was difficult. Her alarm rang at five, and she almost turned it off. She was tired, the room was cold, and the bed felt safer than any ambition. Still, she stood up, made tea, and sat near the window with her notebook. She opened a short story and tried to read it aloud. Her voice shook. She repeated words three or four times. She paused every few lines to check pronunciation on her phone. At one point she laughed at herself because she said "vegetable" in three different ways within the same minute. The session felt messy and slow, but when she finished, she wrote a note: "Day 1 complete. Not beautiful, but real."

She continued the next day, and the day after that. During the first week, progress was invisible. She still hesitated, still felt nervous, still disliked listening to her own recordings. Yet she noticed one small change: she no longer stopped after one mistake. Before, one wrong word could ruin her entire mood. Now she treated mistakes like road signs, not dead ends. She circled difficult words, practiced sentence stress, and tried to imitate natural rhythm from podcasts. Instead of asking, "Why am I not fluent yet?" she started asking, "What can I improve in the next ten minutes?"

By the second week, Mina created a structured routine. The first ten minutes were for breathing and warm-up sentences. She would stand, relax her shoulders, and read simple lines slowly, focusing on clarity. The next ten minutes were for shadowing. She played short audio clips, paused after each sentence, and repeated with matching intonation. The final ten minutes were free speaking. She chose a topic and spoke without stopping, even if her grammar was imperfect. Some mornings she described her childhood kitchen. Other mornings she explained a work problem, reviewed a film, or imagined a conversation at an airport. When she ran out of ideas, she used random prompts written on folded paper in a small jar.

At work, Mina was part of a customer support team in an online education company. Most communication happened in Arabic, but sometimes international clients joined meetings. In the past, Mina avoided these meetings or stayed silent with her camera off. She told herself she was "not ready." During the third week of her speaking routine, her manager asked if anyone could join a short call with a teacher from Canada. Mina felt her chest tighten. The old fear returned immediately. She wanted to look away and wait for someone else to volunteer. Instead, almost without thinking, she said, "I can join."

The call lasted fifteen minutes. Mina introduced herself, asked two clear questions, and confirmed a scheduling detail. She made several mistakes, including one funny moment when she confused "sheet" and "seat," but she stayed calm and corrected herself. After the call, the teacher smiled and said, "Great communication, Mina. Thanks for being clear." That sentence stayed with her all day. It was not praise for perfect grammar. It was recognition that she had been understandable, present, and useful. For Mina, that was a breakthrough.

A month passed. Her five o'clock practice became part of her identity. She no longer negotiated with the alarm. She still had difficult mornings, especially on days when sleep was short or work stress was high, but she protected her routine like an appointment with her future self. She also adjusted her environment. She placed her notebook and headphones on the desk each night so the morning required less decision-making. She created a playlist of short talks with different accents. She prepared weekly themes: storytelling week, opinion week, interview week, and problem-solving week. She tracked recurring errors in a "mistake bank" and reviewed them every Friday.

One Saturday, Mina met her cousins at a family gathering. Her younger cousin Yara, a university student, asked for help with an English presentation. Mina sat with her in the living room and listened while Yara practiced. She noticed the same fear she used to have: rushing words, apologizing too much, and stopping after tiny errors. Mina shared her own process and invited Yara to join a morning speaking challenge for two weeks. They started with voice notes. Each morning they sent one ninety-second message about a simple topic: favorite meal, a difficult decision, a memorable teacher, or a city they wanted to visit. They gave each other feedback with three rules: be specific, be kind, and always mention one strength before one correction.

As weeks turned into months, Mina's progress became visible to others. Her manager began assigning her to more international calls. She volunteered to host a short internal training in English about customer empathy. At first she prepared every line carefully, afraid of forgetting words. Later she used fewer notes and spoke more naturally. She discovered that fluency was not about speed; it was about flow. It was the ability to stay connected to meaning even when vocabulary was imperfect. She also learned that pronunciation improved when she focused on stress and rhythm, not on forcing every sound to be perfect.

One rainy morning, while reviewing old recordings, Mina listened to her Day 1 voice again. She expected to cringe, but instead she felt proud. The voice was uncertain, yes, but it was brave. That first version of herself had started without proof, without applause, and without guarantees. Mina wrote a long reflection in her notebook: "Confidence is not the opposite of fear. Confidence is what grows when you act while fear is still present." She underlined the sentence twice.

Later that year, Mina and two friends from work launched a small community club called "Morning Voices." They met online at 5:30 a.m. three times a week. The format was simple: warm-up, storytelling, mini debate, and feedback. New members were always nervous in the beginning, and Mina understood that feeling deeply. She welcomed them with one message she repeated often: "You don't need to sound like someone else. You need to sound like yourself, clearly." The club grew from six members to forty-two in four months. Participants came from different cities, backgrounds, and professions. Some were students preparing for exams. Others were nurses, engineers, designers, and parents returning to learning after long breaks.

In one session, Mina introduced a storytelling exercise called "One Moment, Three Versions." Each participant told the same story in three ways: first in simple present tense, then in past tense with emotional detail, and finally as advice for someone younger. The exercise helped learners notice grammar naturally through meaning. It also trained flexibility, which Mina believed was central to real speaking ability. She observed that people improved faster when they focused on communication goals rather than perfection goals.

Her own speaking journey continued to evolve. She started listening to longer interviews during evening walks and summarizing them aloud in the morning. She experimented with recording short public videos about learning habits. The first video received only a few views, but one comment changed everything: "I started practicing because your voice sounds real, not perfect." Mina replied with gratitude and kept posting. Over time, her videos reached thousands of learners. She never claimed to be the best speaker. She presented herself as a disciplined learner who believed in consistent practice.

Near the end of the year, Mina received an invitation to speak at a local education event about self-directed language learning. The event hall was modest, but for Mina it felt enormous. Before walking to the stage, she remembered the cold morning when she almost ignored her first alarm. She remembered the shaky voice, the repeated words, and the tiny note: "Not beautiful, but real." She smiled.

Her talk was titled "Thirty Minutes Before Sunrise." She described the practical methods that helped her: short daily sessions, voice recording, mistake tracking, shadowing, and supportive peer feedback. She also spoke about identity. "When I said, 'I am trying to speak English,' I stayed stuck for years," she told the audience. "When I said, 'I am a person who practices speaking every morning,' everything changed." The audience listened quietly, then applauded warmly.

After the event, a father approached Mina with his teenage son. The boy looked shy and avoided eye contact. The father said, "He thinks his English will never improve." Mina bent slightly to speak to the boy at eye level and asked, "Can you give me ten minutes a day for one month?" He nodded. She continued, "Then your job is simple. Show up, speak out loud, and don't quit because of one bad day." The boy smiled for the first time.

That night, Mina returned home, made tea, and opened her notebook. On the last page she wrote, "I used to wait for confidence before speaking. Now I speak, and confidence follows." She closed the notebook and set her alarm for five a.m., not because she needed motivation, but because she had become the kind of person who keeps promises to herself.

And when the city woke up noisy and fast the next morning, Mina was already by the window, reading aloud in a clear steady voice, building one more day of progress with patience, discipline, and hope.`,
      focus: "wake up, notebook, slowly, confident, notice"
    },
    {
      title: "A Conversation On The Bus",
      script:
        "On the way to work, Sam sits next to a tourist on the bus. The tourist asks for directions to the museum. Sam feels nervous, but he smiles and explains the route step by step. The tourist says thank you, and Sam feels proud because he spoke naturally.",
      focus: "tourist, directions, museum, nervous, naturally"
    },
    {
      title: "The Market Challenge",
      script:
        "Laila visits a local market where many visitors speak English. She decides to ask three people about prices and quality. Her first question is short, but the second and third questions are better. By the end of the day, she realizes speaking practice can happen anywhere.",
      focus: "visitors, decides, quality, realizes, anywhere"
    }
  ];

  let activeStory = stories[0];

  function selectStory(story, autoPlay = false) {
    activeStory = story;
    scriptEl.value = story.script;
    focusEl.textContent = story.focus;
    if (autoPlay) {
      speakLongText(story.script);
    }
  }

  function renderStories() {
    listEl.innerHTML = "";
    stories.forEach((story) => {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn secondary";
      button.style.width = "100%";
      button.textContent = story.title;
      button.addEventListener("click", () => {
        selectStory(story, true);
      });
      li.appendChild(button);
      listEl.appendChild(li);
    });
  }

  renderStories();
  selectStory(activeStory, false);

  playBtn.addEventListener("click", () => {
    speakLongText(activeStory.script);
  });

  stopBtn.addEventListener("click", () => {
    speechSynthesis.cancel();
  });
}

function initCommonWordsList() {
  const listEl = document.getElementById("commonWordsList");
  const searchEl = document.getElementById("commonWordSearch");
  if (!listEl || !searchEl) return;

  const words = [
    { en: "the", ar: "ال" }, { en: "be", ar: "يكون" }, { en: "to", ar: "إلى" }, { en: "of", ar: "من" },
    { en: "and", ar: "و" }, { en: "a", ar: "أداة نكرة" }, { en: "in", ar: "في" }, { en: "that", ar: "ذلك / أن" },
    { en: "have", ar: "يمتلك" }, { en: "I", ar: "أنا" }, { en: "it", ar: "هو / هي لغير العاقل" }, { en: "for", ar: "لـ" },
    { en: "not", ar: "ليس / لا" }, { en: "on", ar: "على" }, { en: "with", ar: "مع" }, { en: "he", ar: "هو" },
    { en: "as", ar: "كما / كـ" }, { en: "you", ar: "أنت" }, { en: "do", ar: "يفعل" }, { en: "at", ar: "عند" },
    { en: "this", ar: "هذا" }, { en: "but", ar: "لكن" }, { en: "his", ar: "له / خاصته" }, { en: "by", ar: "بواسطة / بجانب" },
    { en: "from", ar: "من" }, { en: "they", ar: "هم" }, { en: "we", ar: "نحن" }, { en: "say", ar: "يقول" },
    { en: "her", ar: "لها / خاصتها" }, { en: "she", ar: "هي" }, { en: "or", ar: "أو" }, { en: "an", ar: "أداة نكرة" },
    { en: "will", ar: "سوف" }, { en: "my", ar: "لي / خاصتي" }, { en: "one", ar: "واحد" }, { en: "all", ar: "الكل" },
    { en: "would", ar: "سوف (شرطية)" }, { en: "there", ar: "هناك" }, { en: "their", ar: "خاصتهم" }, { en: "what", ar: "ماذا" },
    { en: "so", ar: "لذلك / جدًا" }, { en: "up", ar: "أعلى / إلى أعلى" }, { en: "out", ar: "خارج" }, { en: "if", ar: "إذا" },
    { en: "about", ar: "حول" }, { en: "who", ar: "من" }, { en: "get", ar: "يحصل على" }, { en: "which", ar: "أي / الذي" },
    { en: "go", ar: "يذهب" }, { en: "me", ar: "لي / إياي" }, { en: "when", ar: "متى" }, { en: "make", ar: "يصنع" },
    { en: "can", ar: "يستطيع" }, { en: "like", ar: "مثل / يحب" }, { en: "time", ar: "وقت" }, { en: "no", ar: "لا" },
    { en: "just", ar: "فقط" }, { en: "him", ar: "له / إياه" }, { en: "know", ar: "يعرف" }, { en: "take", ar: "يأخذ" },
    { en: "people", ar: "الناس" }, { en: "into", ar: "إلى داخل" }, { en: "year", ar: "سنة" }, { en: "your", ar: "خاصتك" },
    { en: "good", ar: "جيد" }, { en: "some", ar: "بعض" }, { en: "could", ar: "يمكن (ماضٍ)" }, { en: "them", ar: "لهم / إياهم" },
    { en: "see", ar: "يرى" }, { en: "other", ar: "آخر" }, { en: "than", ar: "من (للمقارنة)" }, { en: "then", ar: "ثم" },
    { en: "now", ar: "الآن" }, { en: "look", ar: "ينظر" }, { en: "only", ar: "فقط" }, { en: "come", ar: "يأتي" },
    { en: "its", ar: "خاصته لغير العاقل" }, { en: "over", ar: "فوق / على مدى" }, { en: "think", ar: "يفكر" }, { en: "also", ar: "أيضًا" },
    { en: "back", ar: "عودة / الخلف" }, { en: "after", ar: "بعد" }, { en: "use", ar: "يستخدم" }, { en: "two", ar: "اثنان" },
    { en: "how", ar: "كيف" }, { en: "our", ar: "خاصتنا" }, { en: "work", ar: "عمل" }, { en: "first", ar: "الأول" },
    { en: "well", ar: "جيدًا" }, { en: "way", ar: "طريقة" }, { en: "even", ar: "حتى" }, { en: "new", ar: "جديد" },
    { en: "want", ar: "يريد" }, { en: "because", ar: "لأن" }, { en: "any", ar: "أي / أيًّا" }, { en: "these", ar: "هؤلاء / هذه" },
    { en: "give", ar: "يعطي" }, { en: "day", ar: "يوم" }, { en: "most", ar: "معظم / الأكثر" }, { en: "us", ar: "لنا / إيانا" }
  ];

  function render(filtered) {
    listEl.innerHTML = "";
    filtered.forEach((item) => {
      const row = document.createElement("div");
      row.className = "word-item";
      row.innerHTML = `<span class="en pronounce">${item.en}</span><span class="ar">${item.ar}</span>`;
      const enEl = row.querySelector(".en");
      if (enEl) {
        enEl.addEventListener("mouseenter", () => pronounceWord(item.en));
      }
      listEl.appendChild(row);
    });
  }

  render(words);
  searchEl.addEventListener("input", () => {
    const q = searchEl.value.trim().toLowerCase();
    const filtered = words.filter((w) => w.en.includes(q) || w.ar.includes(q));
    render(filtered);
  });
}

function initVocabularyScreens() {
  const wordsBtn = document.getElementById("openWordsScreenBtn");
  const jobsBtn = document.getElementById("openJobsScreenBtn");
  const wordsScreen = document.getElementById("wordsScreen");
  const jobsScreen = document.getElementById("jobsScreen");
  if (!wordsBtn || !jobsBtn || !wordsScreen || !jobsScreen) return;

  function showWords() {
    wordsScreen.classList.add("active");
    jobsScreen.classList.remove("active");
    wordsBtn.classList.remove("secondary");
    jobsBtn.classList.add("secondary");
  }

  function showJobs() {
    jobsScreen.classList.add("active");
    wordsScreen.classList.remove("active");
    jobsBtn.classList.remove("secondary");
    wordsBtn.classList.add("secondary");
  }

  wordsBtn.addEventListener("click", showWords);
  jobsBtn.addEventListener("click", showJobs);
  showWords();
}

function pronounceWord(word) {
  if (!word) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = "en-US";
  utterance.rate = 0.92;
  utterance.pitch = 1;
  speechSynthesis.speak(utterance);
}

function initJobsList() {
  const listEl = document.getElementById("jobsList");
  const searchEl = document.getElementById("jobSearch");
  if (!listEl || !searchEl) return;

  const jobs = [
    { en: "doctor", ar: "طبيب" }, { en: "nurse", ar: "ممرض / ممرضة" }, { en: "teacher", ar: "معلم / معلمة" },
    { en: "engineer", ar: "مهندس" }, { en: "lawyer", ar: "محامي" }, { en: "accountant", ar: "محاسب" },
    { en: "pharmacist", ar: "صيدلي" }, { en: "dentist", ar: "طبيب أسنان" }, { en: "architect", ar: "مهندس معماري" },
    { en: "programmer", ar: "مبرمج" }, { en: "developer", ar: "مطور برمجيات" }, { en: "designer", ar: "مصمم" },
    { en: "manager", ar: "مدير" }, { en: "chef", ar: "طباخ محترف" }, { en: "cook", ar: "طباخ" },
    { en: "waiter", ar: "نادل" }, { en: "driver", ar: "سائق" }, { en: "pilot", ar: "طيار" },
    { en: "police officer", ar: "ضابط شرطة" }, { en: "firefighter", ar: "رجل إطفاء" }, { en: "soldier", ar: "جندي" },
    { en: "journalist", ar: "صحفي" }, { en: "writer", ar: "كاتب" }, { en: "translator", ar: "مترجم" },
    { en: "interpreter", ar: "مترجم شفهي" }, { en: "photographer", ar: "مصور" }, { en: "artist", ar: "فنان" },
    { en: "musician", ar: "موسيقي" }, { en: "actor", ar: "ممثل" }, { en: "electrician", ar: "كهربائي" },
    { en: "mechanic", ar: "ميكانيكي" }, { en: "plumber", ar: "سباك" }, { en: "carpenter", ar: "نجار" },
    { en: "tailor", ar: "خياط" }, { en: "hairdresser", ar: "مصفف شعر" }, { en: "barber", ar: "حلاق" },
    { en: "receptionist", ar: "موظف استقبال" }, { en: "cashier", ar: "أمين صندوق" }, { en: "salesperson", ar: "مندوب مبيعات" },
    { en: "marketer", ar: "مسوق" }, { en: "consultant", ar: "مستشار" }, { en: "researcher", ar: "باحث" },
    { en: "scientist", ar: "عالم" }, { en: "professor", ar: "أستاذ جامعي" }, { en: "librarian", ar: "أمين مكتبة" },
    { en: "farmer", ar: "مزارع" }, { en: "veterinarian", ar: "طبيب بيطري" }, { en: "builder", ar: "بنّاء" },
    { en: "security guard", ar: "حارس أمن" }, { en: "entrepreneur", ar: "رائد أعمال" }
  ];

  function render(filtered) {
    listEl.innerHTML = "";
    filtered.forEach((item) => {
      const row = document.createElement("div");
      row.className = "word-item";
      row.innerHTML = `<span class="en pronounce">${item.en}</span><span class="ar">${item.ar}</span>`;
      const enEl = row.querySelector(".en");
      if (enEl) {
        enEl.addEventListener("mouseenter", () => pronounceWord(item.en));
      }
      listEl.appendChild(row);
    });
  }

  render(jobs);
  searchEl.addEventListener("input", () => {
    const q = searchEl.value.trim().toLowerCase();
    const filtered = jobs.filter((j) => j.en.includes(q) || j.ar.includes(q));
    render(filtered);
  });
}

function initRevealAnimations() {
  const targets = document.querySelectorAll(".hero, .section, .panel, .card, .kpi, .page-header, .auth-box, .two-col, .grid, footer");
  targets.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  targets.forEach((el) => observer.observe(el));
}

function initMouseLight() {
  const layer = document.createElement("div");
  layer.className = "mouse-light";
  document.body.appendChild(layer);

  document.addEventListener("mousemove", (event) => {
    document.body.style.setProperty("--mx", `${event.clientX}px`);
    document.body.style.setProperty("--my", `${event.clientY}px`);
  });
}

function injectSiteCredit() {
  const footerContainer = document.querySelector("footer .container");
  if (!footerContainer) return;
  const credit = document.createElement("p");
  credit.className = "muted";
  credit.style.marginTop = "8px";
  credit.textContent = "This website was developed by Engineer Samy Ayman.";
  footerContainer.appendChild(credit);
}

window.addEventListener("DOMContentLoaded", () => {
  initLoginForm();
  initProtectedPage();
  initContactForm();
  markActiveLink();
  initToolActions();
  loadQuote();
  loadWritingPrompt();
  generateWordOfDay();
  loadSpeakingResources();
  initAudioStories();
  initVocabularyScreens();
  initCommonWordsList();
  initJobsList();
  initMouseLight();
  injectSiteCredit();
  initQuizSystem();
  initMobileMenu();
});

function initMobileMenu() {
  const menuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.querySelector(".links");
  if (!menuBtn || !navLinks) return;

  menuBtn.addEventListener("click", () => {
    menuBtn.classList.toggle("active");
    navLinks.classList.toggle("active");
  });

  // Close menu when clicking a link
  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      menuBtn.classList.remove("active");
      navLinks.classList.remove("active");
    });
  });
}

/* --- QUIZ SYSTEM --- */
let quizState = {
  level: "",
  questions: [],
  currentIndex: 0,
  score: 0,
  isAnswered: false
};

const quizData = {
  easy: [
    { q: "She ___ a doctor.", a: ["is", "are", "am", "be"], c: 0 },
    { q: "I have ___ orange.", a: ["a", "an", "the", "no article"], c: 1 },
    { q: "They ___ to the park every Sunday.", a: ["go", "goes", "going", "gone"], c: 0 },
    { q: "Look! The baby ___.", a: ["sleeps", "is sleeping", "sleep", "slept"], c: 1 },
    { q: "Where ___ you from?", a: ["is", "am", "are", "be"], c: 2 },
    { q: "Yesterday, I ___ a new car.", a: ["buy", "bought", "buys", "buying"], c: 1 },
    { q: "He doesn't ___ coffee.", a: ["likes", "like", "liking", "liked"], c: 1 },
    { q: "These are ___ books.", a: ["my", "me", "I", "mine"], c: 0 },
    { q: "How ___ sugar do you want?", a: ["many", "much", "few", "a lot"], c: 1 },
    { q: "There ___ some apples on the table.", a: ["is", "are", "am", "be"], c: 1 },
    { q: "Can you help ___?", a: ["I", "me", "my", "mine"], c: 1 },
    { q: "She is ___ than her sister.", a: ["tall", "taller", "tallest", "more tall"], c: 1 },
    { q: "We ___ at home last night.", a: ["was", "were", "are", "be"], c: 1 },
    { q: "Listen! She ___ the piano.", a: ["play", "plays", "is playing", "played"], c: 2 },
    { q: "Do you have ___ siblings?", a: ["any", "some", "a", "much"], c: 0 },
    { q: "I ___ English now.", a: ["study", "studies", "am studying", "studied"], c: 2 },
    { q: "He ___ breakfast at 8 AM.", a: ["has", "have", "having", "is have"], c: 0 },
    { q: "This is the ___ film I've seen.", a: ["good", "better", "best", "goodest"], c: 2 },
    { q: "___ you like pizza?", a: ["Do", "Does", "Are", "Is"], c: 0 },
    { q: "I ___ speak French.", a: ["no", "not", "cannot", "am not"], c: 2 }
  ],
  medium: [
    { q: "I ___ my homework yet.", a: ["didn't finish", "haven't finished", "don't finish", "not finished"], c: 1 },
    { q: "If it rains, we ___ at home.", a: ["stay", "will stay", "would stay", "stayed"], c: 1 },
    { q: "She is interested ___ learning music.", a: ["in", "on", "at", "with"], c: 0 },
    { q: "The man ___ lives next door is a pilot.", a: ["which", "who", "whom", "whose"], c: 1 },
    { q: "You ___ smoke here. It's forbidden.", a: ["shouldn't", "mustn't", "don't have to", "might not"], c: 1 },
    { q: "I wish I ___ more time.", a: ["have", "had", "will have", "am having"], c: 1 },
    { q: "By the time he arrived, the train ___.", a: ["leaves", "has left", "had left", "left"], c: 2 },
    { q: "She apologized ___ being late.", a: ["for", "to", "at", "of"], c: 0 },
    { q: "This car is ___ expensive for me.", a: ["too", "enough", "very", "much"], c: 0 },
    { q: "He told me that he ___ visit us.", a: ["will", "would", "shall", "can"], c: 1 },
    { q: "I'm looking forward ___ you.", a: ["to see", "to seeing", "see", "seeing"], c: 1 },
    { q: "She ___ English for five years.", a: ["is studying", "has been studying", "studies", "studied"], c: 1 },
    { q: "I don't mind ___ early.", a: ["to wake up", "waking up", "wake up", "woke up"], c: 1 },
    { q: "The cake ___ by my mother yesterday.", a: ["is baked", "was baked", "baked", "was baking"], c: 1 },
    { q: "He is good ___ playing chess.", a: ["at", "in", "with", "on"], c: 0 },
    { q: "You should ___ up smoking.", a: ["give", "get", "take", "put"], c: 0 },
    { q: "If I ___ you, I would go.", a: ["am", "was", "were", "be"], c: 2 },
    { q: "He didn't know ___ to do.", a: ["what", "which", "how", "where"], c: 0 },
    { q: "They ___ playing football when it started to rain.", a: ["are", "was", "were", "have been"], c: 2 },
    { q: "___ you ever been to London?", a: ["Do", "Did", "Have", "Were"], c: 2 }
  ],
  advanced: [
    { q: "Hardly ___ entered the room when the phone rang.", a: ["had he", "he had", "did he", "he did"], c: 0 },
    { q: "I'd rather you ___ tell anyone about this.", a: ["didn't", "don't", "not", "won't"], c: 0 },
    { q: "It is essential that she ___ on time.", a: ["is", "be", "was", "to be"], c: 1 },
    { q: "Were it not for your help, I ___.", a: ["would fail", "will fail", "would have failed", "failed"], c: 2 },
    { q: "Not only ___ beautiful, but she is also kind.", a: ["she is", "is she", "does she", "she has"], c: 1 },
    { q: "The company is ___ the verge of bankruptcy.", a: ["on", "in", "at", "by"], c: 0 },
    { q: "I'm used to ___ in cold weather.", a: ["live", "living", "lived", "lives"], c: 1 },
    { q: "No sooner had I left ___ it started pouring.", a: ["than", "then", "when", "that"], c: 0 },
    { q: "___ the weather be good, we will go hiking.", a: ["Should", "Would", "Could", "Might"], c: 0 },
    { q: "He has a tendency ___ things too seriously.", a: ["to take", "taking", "of taking", "to taking"], c: 0 },
    { q: "I suggested that he ___ a doctor.", a: ["see", "sees", "saw", "to see"], c: 0 },
    { q: "Try ___ I might, I couldn't open the door.", a: ["as", "how", "what", "that"], c: 0 },
    { q: "The decision was made in ___ with the law.", a: ["accordance", "agreement", "conformity", "compliance"], c: 0 },
    { q: "Under no circumstances ___ you leave the door unlocked.", a: ["must", "should", "you should", "should you"], c: 3 },
    { q: "Provided ___ you finish early, you can go.", a: ["that", "which", "if", "unless"], c: 0 },
    { q: "The report is based on a ___ of evidence.", a: ["plethora", "many", "lot", "much"], c: 0 },
    { q: "He is ___ to win the race.", a: ["likely", "probable", "possible", "maybe"], c: 0 },
    { q: "I regret ___ you that your application was rejected.", a: ["to inform", "informing", "inform", "to informing"], c: 0 },
    { q: "She has little ___ of winning.", a: ["hope", "expectation", "possibility", "chance"], c: 0 },
    { q: "By next year, I ___ here for ten years.", a: ["will have been living", "will live", "have lived", "live"], c: 0 }
  ]
};

function initQuizSystem() {
  const quizSection = document.getElementById("quizSection");
  if (!quizSection) return;
  // Methods are global for simplicity since we used onclick in HTML
}

window.startQuiz = function(level) {
  quizState.level = level;
  quizState.questions = quizData[level];
  quizState.currentIndex = 0;
  quizState.score = 0;
  quizState.isAnswered = false;

  document.getElementById("quizSelection").style.display = "none";
  document.getElementById("quizResult").style.display = "none";
  document.getElementById("quizActive").style.display = "block";
  document.getElementById("currentLevelBadge").textContent = level.toUpperCase();
  
  showQuestion();
};

function showQuestion() {
  const q = quizState.questions[quizState.currentIndex];
  quizState.isAnswered = false;
  
  document.getElementById("qNum").textContent = quizState.currentIndex + 1;
  document.getElementById("qScore").textContent = quizState.score;
  document.getElementById("questionText").textContent = q.q;
  document.getElementById("quizFeedback").textContent = "";
  document.getElementById("nextBtn").style.display = "none";
  
  const optionsList = document.getElementById("optionsList");
  optionsList.innerHTML = "";
  
  q.a.forEach((opt, idx) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = opt;
    btn.onclick = () => checkAnswer(idx, btn);
    optionsList.appendChild(btn);
  });

  const progress = ((quizState.currentIndex) / 20) * 100;
  document.getElementById("progressFill").style.width = `${progress}%`;
}

function checkAnswer(idx, btn) {
  if (quizState.isAnswered) return;
  quizState.isAnswered = true;
  
  const q = quizState.questions[quizState.currentIndex];
  const allBtns = document.querySelectorAll(".option-btn");
  
  if (idx === q.c) {
    quizState.score++;
    btn.classList.add("correct");
    document.getElementById("quizFeedback").textContent = "Correct! Well done.";
    document.getElementById("quizFeedback").style.color = "#22c55e";
  } else {
    btn.classList.add("incorrect");
    allBtns[q.c].classList.add("correct");
    document.getElementById("quizFeedback").textContent = "Incorrect. The right answer is highlighted.";
    document.getElementById("quizFeedback").style.color = "#ef4444";
  }
  
  allBtns.forEach(b => b.disabled = true);
  document.getElementById("nextBtn").style.display = "inline-block";
  document.getElementById("qScore").textContent = quizState.score;
}

window.nextQuestion = function() {
  quizState.currentIndex++;
  if (quizState.currentIndex < 20) {
    showQuestion();
  } else {
    showResults();
  }
};

function showResults() {
  document.getElementById("quizActive").style.display = "none";
  document.getElementById("quizResult").style.display = "block";
  document.getElementById("resultText").textContent = `You scored ${quizState.score} out of 20 in ${quizState.level.toUpperCase()} level.`;
  document.getElementById("progressFill").style.width = `100%`;
}

window.resetQuiz = function() {
  document.getElementById("quizSelection").style.display = "block";
  document.getElementById("quizActive").style.display = "none";
  document.getElementById("quizResult").style.display = "none";
  document.getElementById("progressFill").style.width = `0%`;
};
