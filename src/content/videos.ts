// Lesson videos. A lesson shows a video only when it has an entry here.
// Files live in public/video/: <slug>.mp4 (the video), <slug>.vtt (captions) and
// <slug>-poster.jpg (the first frame). Nine videos, about nine minutes in total.
// The narration is the scene text of each lesson's video script, read by an AI voice.

export interface LessonVideo {
  // File name stem, e.g. "foundations-what-is-ai".
  slug: string
  // One line, shown on the page and used as the player's label.
  title: string
  // Length as shown on the page, e.g. "1 min 10 s".
  duration: string
  // The narration, read aloud in the video. Shown as the transcript.
  narration: string
}

// Keyed by lesson key (module/lesson), as in src/lib/course.ts.
export const VIDEOS: Readonly<Record<string, LessonVideo>> = {
  'foundations/what-is-ai': {
    slug: 'foundations-what-is-ai',
    title: 'What AI is, and what it is not',
    duration: '61 s',
    narration:
      'You used AI today, probably before breakfast. It filtered your inbox and picked your next video. None of it is magic, and none of it thinks the way you do. Artificial intelligence is software that does tasks people connect with human thinking, like recognizing a face. The name dates from 1955, when John McCarthy proposed a summer workshop at Dartmouth. Did a person write the rule, or did the software learn it from data? A calculator follows rules a person wrote. A spam filter learned from emails that people marked as junk. Four terms nest inside each other like boxes. Machine learning is AI that learns patterns from examples. Deep learning uses neural networks with many layers. Generative AI makes new text, images, audio or code. Every AI system in use today is narrow, built for one kind of job. It matches patterns, depends on its examples, and can sound sure while it is wrong. So when you meet an AI tool, ask the calculator question. Did a person write the rule, or did the software learn it from data?',
  },
  'foundations/how-machines-learn': {
    slug: 'foundations-how-machines-learn',
    title: 'How machines learn from examples',
    duration: '62 s',
    narration:
      'Nobody told a spam filter what spam looks like. It studied millions of emails that people had marked junk or not junk. That process is called training. Training needs three ingredients. Training data is the examples. Labels are the right answers. A model is a large set of adjustable numbers that turns an input into a guess. Training has four steps. Show one example. Let the model guess. Measure how wrong it was. Nudge its numbers. Repeat, often billions of times. A model can memorize its training examples and still fail on new ones. Engineers hold back a test set. The score on examples the model has never seen is the one that counts. Supervised learning uses examples with answers, like photos labeled cat or dog. Unsupervised learning finds groups in data with no labels. Reinforcement learning learns by trial and error, with rewards. Bad data gets learned as if it were true. A model cannot tell that an example is wrong. The idea scales up. Examples go in, and a pattern comes out.',
  },
  'foundations/language-models': {
    slug: 'foundations-language-models',
    title: 'How a chatbot picks the next word',
    duration: '59 s',
    narration:
      'A chatbot writes one small piece of text at a time. Before each piece, it works out what is likely to come next. Text is cut into tokens, which are words or pieces of words. In English, a token is about three quarters of a word. So a 750-word essay is roughly 1,000 tokens. A large language model is a neural network trained on huge amounts of text to predict the next token. For each step, the model gives every token it knows a probability, then picks one. A setting called temperature controls how adventurous that pick is. The goal is a likely next word, not a true one. So a model can state falsehoods in smooth, confident sentences. In 2023, a New York judge fined two lawyers for filing six invented cases. Context window: a model reads only so much text at once. Knowledge cutoff: without web search, it knows nothing after its training date. Fluent wording is not evidence. Check the facts that matter against a source you can open.',
  },
  'toolkit/prompting': {
    slug: 'toolkit-prompting',
    title: 'Write prompts that get useful answers',
    duration: '53 s',
    narration:
      'Explain photosynthesis. A prompt that short gets a vague answer. The fix is to describe what a good answer looks like before the tool starts writing. Here is the same topic, prompted two ways. The stronger one names the grade, sets a length, and asks for three questions to check understanding. Six ingredients help: role, context, task, format, limits and example. You will rarely need all six. Context and task do most of the work. The first answer is a draft. Reply to it: say what missed, ask for the steps, or ask where it is unsure. Follow-ups that work: say what missed, ask for the steps, turn it around into a quiz, or ask where it is unsure. Keep your full name, address, passwords and other people\'s private details out of every prompt. A prompt never needs them. So give context, a clear task, a format and a limit. Then reply until the answer is useful.',
  },
  'toolkit/ai-tools': {
    slug: 'toolkit-ai-tools',
    title: 'Pick the right tool for the job',
    duration: '51 s',
    narration:
      'A chatbot is a poor calculator, and an image generator cannot check a fact. Choosing the right kind of tool is the first skill. Chat assistants explain and brainstorm. Search tools link to sources you can open. Generators make images, audio and video. Coding assistants explain errors. Language helpers proofread. AI tutors make you do the thinking. In 2024, 26 percent of U.S. teens aged 13 to 17 said they had used ChatGPT for schoolwork. A year earlier, the figure was 13 percent. Before you open a tool, ask three things. What is the job? Do the facts have to be right? Is AI allowed for this assignment? Some work is the thinking itself, like a personal reflection or mental math practice. Do that part yourself first. Then use AI to test and improve what you made. Product names change fast, so learn the kinds.',
  },
  'toolkit/study-smarter': {
    slug: 'toolkit-study-smarter',
    title: 'Study with AI, then check its work',
    duration: '52 s',
    narration:
      'A chatbot can invent facts, so anything that matters needs a second source. Five moves keep the learning yours. Explain it another way. Quiz me. Teach it back. Get feedback on your own draft. Plan the week. In each move, you still do the remembering and the writing. The AI asks questions and checks your answers. The SIFT method has four moves. Stop before you share. Investigate the source. Find better coverage. Trace the claim to the original. Step three has a name, lateral reading. Fact-checkers leave the page and open new tabs. Less experienced readers stay on the page. Four signs an answer needs checking: a very exact number with no source, a quote that fits too well, a study you cannot find by its title, and recent events. Use AI to quiz you and explain your mistakes. Then check every claim that matters against a source you can open.',
  },
  'ethics/academic-integrity': {
    slug: 'ethics-academic-integrity',
    title: 'Your work, your name',
    duration: '56 s',
    narration:
      'You paste the essay question into a chatbot and hand in what it writes. Is that OK? Here is a test to find out. Use the traffic-light test. Green means AI helps you learn, and none of its output is handed in. Yellow means AI shapes your work, so ask first. Red means AI replaces your thinking or breaks a rule. Rules differ between teachers and assignments. When a rule is unclear, yellow means ask before you start. Why it matters, apart from getting caught. The skill is the point. Hidden help is unfair to classmates. Trust is slow to rebuild after one hidden shortcut. Detection software will not settle it for you. OpenAI withdrew its own AI text classifier in 2023 because it was not accurate enough. If AI contributed and your teacher allows it, disclose it and cite it. Both major style guides published formats for AI in 2023. Being open from the start protects you better than hoping a detector agrees with you.',
  },
  'ethics/bias-and-fairness': {
    slug: 'ethics-bias-and-fairness',
    title: 'When AI is unfair',
    duration: '60 s',
    narration:
      'Amazon tested a tool for rating résumés. It had learned from ten years of applications, mostly from men, and it marked down résumés that contained the word women\'s. Bias enters in three places. Some groups are rare in the data. Past decisions become the right answers. People choose what to measure and who tests it. In a 2018 study of three face-analysis systems, error rates for lighter-skinned men never rose above 0.8 percent. For darker-skinned women they reached 34.7 percent. A 2020 study of five speech-to-text systems got about 35 percent of words wrong for Black speakers, against 19 percent for white speakers. One average can hide a large gap. Test by group, and check who is in the data and who is missing. Check the data. Test by group. Keep people in charge. Be open about training data and weak spots. Treat AI output as one opinion, not a neutral fact. If a tool works worse for you, report it. Those reports are how gaps get found.',
  },
  'ethics/privacy-and-truth': {
    slug: 'ethics-privacy-and-truth',
    title: 'Privacy, deepfakes and the power bill',
    duration: '63 s',
    narration:
      'Treat a chatbot like a notice board in a school hallway. If you would not pin it up there, do not type it in. Keep these out of every prompt: passwords, your full name with your address or school ID, health, money or family details, and other people\'s private information. Many AI tools require users to be 13 or older. UNESCO recommends 13 as the minimum age for generative AI in class. A deepfake is an image, video or audio clip that AI made or altered to show a real person doing something they never did. If a clip makes you angry, pause. Look for the original. Check whether reliable outlets report it. Never make a fake of a real person. The International Energy Agency says they used about 415 terawatt-hours in 2024, close to 1.5 percent of world electricity. It expects that to more than double by 2030. AI can draft, sort and suggest. A person decides, and that person is responsible for the result. When you use AI for school, that person is you.',
  },
};
