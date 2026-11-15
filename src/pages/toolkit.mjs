// Module 2: Toolkit. Three lessons and a checkpoint.

import { lessonPage, activity, quickCheck, checkpoint, q } from "../shell.mjs";

const aiTools = lessonPage({
  key: "toolkit/ai-tools",
  description: "Six kinds of AI tools students meet, what each is good at, what to watch for, and a sorting game for matching the tool to the job.",
  sources: [
    ["ref-pew", "Pew Research Center, 2025, teens and ChatGPT for schoolwork"],
    ["ref-commonsense", "Common Sense Media, 2024, teens and generative AI"],
    ["ref-ed", "U.S. Department of Education, 2023, AI and the Future of Teaching and Learning"],
    ["ref-khanmigo", "Khan Academy, Khanmigo"],
  ],
  body: `        <p class="big">“AI” is a toolbox with several different tools in it. A chatbot is a poor calculator, and an image generator cannot check a fact. Choosing the right kind of tool is the first skill.</p>

        <h2>Six kinds of AI tools</h2>
        <p>Product names change fast, so learn the kinds. The examples are well-known tools in each group, listed to help you recognize them. We are not ranking or endorsing any of them.</p>
        <div class="table-scroll">
          <table class="cmp">
            <thead>
              <tr><th scope="col">Kind</th><th scope="col">Good for</th><th scope="col">Watch for</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Chat assistants<br><small>ChatGPT, Claude, Gemini, Copilot</small></th><td>Explaining ideas, brainstorming, practice questions, feedback on a draft.</td><td>Invented facts and sources.</td></tr>
              <tr><th scope="row">Search with sources<br><small>Perplexity, chatbots with web search on</small></th><td>Starting research and finding pages to read.</td><td>Summaries that misread the page. Open the link.</td></tr>
              <tr><th scope="row">Image, audio and video generators<br><small>Adobe Firefly, Midjourney, DALL·E</small></th><td>Mockups, posters and creative projects where AI is allowed.</td><td>Copyright questions and fake pictures of real people.</td></tr>
              <tr><th scope="row">Coding assistants<br><small>GitHub Copilot, Cursor</small></th><td>Explaining errors, learning syntax, drafting small functions.</td><td>Code that runs and is still wrong or unsafe.</td></tr>
              <tr><th scope="row">Language helpers<br><small>Grammarly, DeepL, speech to text</small></th><td>Proofreading, translation practice, accessibility.</td><td>Edits that change your meaning or your voice.</td></tr>
              <tr><th scope="row">AI tutors<br><small>Khanmigo</small></th><td>Step-by-step practice that makes you do the thinking.</td><td>They can still be wrong. Check surprising answers.</td></tr>
            </tbody>
          </table>
        </div>

        <h2>How common is this already?</h2>
        <p>In a 2024 Pew Research Center survey, 26% of U.S. teens aged 13 to 17 said they had used ChatGPT for schoolwork. A year earlier the figure was 13%. A Common Sense Media survey the same year found that seven in ten teens had tried at least one generative AI tool.</p>

        <h2>Three questions before you open a tool</h2>
        <ol>
          <li><strong>What is the job?</strong> Learning something, making something, or checking something each call for a different tool.</li>
          <li><strong>Do the facts have to be right?</strong> If yes, you need a source you can open and read, whatever the chatbot says.</li>
          <li><strong>Is AI allowed for this assignment?</strong> Rules change from class to class. Read the syllabus or ask.</li>
        </ol>

        <h2>When the right tool is no AI at all</h2>
        <p>Some work is the thinking: a personal reflection, mental math practice, a first draft of your own argument. If AI does that part, you hand in the assignment and skip the lesson. Do the thinking yourself first, then use AI to test and improve what you made.</p>

${activity({
  type: "sorter",
  lesson: "toolkit/ai-tools",
  title: "Pick the tool",
  hint: "Eight school situations. Choose the kind of tool that fits each job best.",
  data: {
    doneLabel: "Matched tools to jobs",
    bins: [
      { id: "chat", label: "Chat assistant" },
      { id: "search", label: "Search with sources" },
      { id: "image", label: "Image generator" },
      { id: "none", label: "No AI needed" },
    ],
    items: [
      { text: "You want five practice questions on the causes of World War I.", bin: "chat", why: "Chat assistants are good at generating practice material you can check against your notes." },
      { text: "You need three recent articles about microplastics, with links, for a science report.", bin: "search", why: "You need real pages you can open, read and cite." },
      { text: "A creative project that allows AI needs a poster background of a city on Mars.", bin: "image", why: "A picture of something that does not exist is a job for an image generator." },
      { text: "Your teacher asks for a personal reflection on what you learned this semester.", bin: "none", why: "Only you know what you learned. The reflection is the assignment." },
      { text: "You cannot see why your algebra answer is wrong and want the steps explained.", bin: "chat", why: "A chat assistant can walk through the steps. Redo the problem yourself afterward." },
      { text: "You want to confirm that a famous quote was really said by Abraham Lincoln.", bin: "search", why: "Checking a fact means finding sources. A chatbot’s memory is not evidence." },
      { text: "You have twenty multiplication problems to practice for a no-calculator quiz.", bin: "none", why: "The practice is the point. A tool would do the part you need to learn." },
      { text: "Your robotics club wants rough logo ideas to react to in a brainstorm.", bin: "image", why: "Quick visual ideas are a fair use of an image generator. Say so if one is used." },
    ],
  },
})}

${quickCheck("toolkit/ai-tools", [
  q("Which task is the best match for a chat assistant?", [
    "Explaining a concept in simpler words.",
    "Proving that a statistic is true.",
    "Signing a permission form.",
    "Measuring your heart rate.",
  ], 0, "Chat assistants are strongest at explaining, rephrasing and generating practice."),
  q("You need sources you can cite in a report. Which kind of tool fits best?", [
    "An image generator.",
    "A tool that searches the web and shows links you can open.",
    "A grammar checker.",
    "Any chatbot, as long as it sounds confident.",
  ], 1, "A citation needs a real page behind it. Open and read every link."),
  q("What should you check before using any AI tool on an assignment?", [
    "Whether the tool is popular.",
    "Whether your friends use it.",
    "Whether your teacher allows it for that assignment.",
    "Whether it has a dark mode.",
  ], 2, "Rules differ between classes and even between assignments."),
])}`,
});

const prompting = lessonPage({
  key: "toolkit/prompting",
  description: "Six ingredients of a strong prompt, how to refine an answer, and a prompt lab that shows the difference each ingredient makes.",
  sources: [
    ["ref-openai-prompting", "OpenAI, Prompt engineering guide"],
    ["ref-anthropic-prompting", "Anthropic, Prompt engineering overview"],
    ["ref-unesco", "UNESCO, 2023, Guidance for generative AI in education and research"],
  ],
  body: `        <p class="big">A <a class="term" href="/glossary/#prompt">prompt</a> is the instruction you give an AI tool. A vague prompt gets a vague answer. The fix is to describe what a good answer looks like before the tool starts writing.</p>

        <h2>Six ingredients of a strong prompt</h2>
        <ol>
          <li><strong>Role.</strong> Who the AI should act as: a patient tutor, a debate coach, a tough editor.</li>
          <li><strong>Context.</strong> Your grade, your class, what you already know and where you are stuck.</li>
          <li><strong>Task.</strong> The one specific thing you want done.</li>
          <li><strong>Format.</strong> The shape of the answer: a list, a table, three sentences, one question at a time.</li>
          <li><strong>Limits.</strong> What to avoid, such as “do not give me the answer until I try”.</li>
          <li><strong>Example.</strong> A sample of the style or level you want.</li>
        </ol>
        <p>You will rarely need all six. Context and task do most of the work, and the others sharpen the result.</p>

${activity({
  type: "prompt-lab",
  lesson: "toolkit/prompting",
  title: "Prompt lab",
  hint: "Start with a weak prompt, then switch ingredients on one at a time. Watch the prompt and the sample reply change. Switch on all six to finish.",
  data: {
    base: "Help me study biology.",
    parts: [
      { name: "Role", hint: "Who should the AI act as?", text: "Act as a patient biology tutor." },
      { name: "Context", hint: "What should it know about you?", text: "I am in 10th grade. I have a test on Friday about cell division. I understand mitosis, but I keep mixing up the phases of meiosis." },
      { name: "Task", hint: "What exactly should it do?", text: "Quiz me with five questions about meiosis, one at a time." },
      { name: "Format", hint: "What should the answer look like?", text: "After each answer, say whether I was right and explain why in two sentences." },
      { name: "Limits", hint: "What should it avoid?", text: "Do not show the answer until I have tried. Keep the wording simple." },
      { name: "Example", hint: "Show the style you want.", text: "Write questions like this one: “What happens to chromosomes during prophase I?”" },
    ],
    replies: [
      "Sure. Biology is the study of living things. Good ways to study include reviewing your notes, making flashcards and getting enough sleep. What topic would you like to start with?",
      "Let’s get you ready for Friday. Meiosis is the part that trips people up, so we will focus there. It has two rounds of division and ends with four cells that each have half the usual number of chromosomes. Want me to quiz you?",
      "Question 1 of 5: In which phase of meiosis do matching chromosomes pair up and trade segments? Take your time. I will wait for your answer, then tell you if you were right and explain why in two sentences.",
    ],
  },
})}

        <h2>Prompting is a conversation</h2>
        <p>The first answer is a draft. Reply to it the way you would reply to a person who half understood you.</p>
        <ul>
          <li><strong>Say what missed.</strong> “That was too advanced. Explain it for a 9th grader.”</li>
          <li><strong>Ask for the steps.</strong> “Show how you got that, one line at a time.”</li>
          <li><strong>Turn it around.</strong> “Now quiz me on this.”</li>
          <li><strong>Ask where it is unsure.</strong> “Which parts of that answer should I double-check?”</li>
        </ul>

        <h2>Before and after</h2>
        <div class="table-scroll">
          <table class="cmp">
            <thead>
              <tr><th scope="col">Weak prompt</th><th scope="col">Stronger prompt</th></tr>
            </thead>
            <tbody>
              <tr><td>Explain photosynthesis.</td><td>I am in 9th grade biology. Explain photosynthesis in under 150 words, then ask me three questions to check that I understood. Wait for my answers before you correct me.</td></tr>
              <tr><td>Fix my essay.</td><td>Here is my paragraph on the Dust Bowl. Point out the two weakest sentences and say why. Do not rewrite anything.</td></tr>
            </tbody>
          </table>
        </div>

        <div class="note">
          <p class="note__title">Leave personal details out</p>
          <p>A prompt never needs your full name, address, passwords or anyone else’s private information. The <a href="/learn/ethics/privacy-and-truth/">privacy lesson</a> explains why.</p>
        </div>

${quickCheck("toolkit/prompting", [
  q("Which ingredient tells the AI who the answer is for and what you already know?", [
    "Context.",
    "Format.",
    "Example.",
    "Limits.",
  ], 0, "Context covers your level, your class and where you are stuck."),
  q("Which prompt is most likely to produce a useful study session?", [
    "Explain cells.",
    "Cells. Go.",
    "I am in 9th grade. Quiz me on the parts of a cell, one question at a time, and wait for my answer.",
    "Tell me everything about biology.",
  ], 2, "It gives context, a specific task, a format and a limit."),
  q("The first answer misses the point. What is the best next move?", [
    "Give up on the tool.",
    "Copy the answer anyway.",
    "Say what was wrong with it and ask again.",
    "Type the same prompt in capital letters.",
  ], 2, "Refining in a follow-up message usually beats starting over."),
])}`,
});

const studySmarter = lessonPage({
  key: "toolkit/study-smarter",
  description: "Five ways to study with AI that keep the learning yours, a four-step method for checking what it tells you, and a game of spotting made-up claims.",
  sources: [
    ["ref-sift", "Caulfield, SIFT: The Four Moves"],
    ["ref-lateral", "Wineburg and McGrew, 2019, on lateral reading"],
    ["ref-apollo", "NASA, Apollo 11 Mission Overview"],
    ["ref-ed", "U.S. Department of Education, 2023, AI and the Future of Teaching and Learning"],
  ],
  body: `        <p class="big">Used well, AI is a tutor that never gets tired of your questions. Used badly, it does the thinking you were supposed to practice. The difference is who does the work.</p>

        <h2>Five study moves that keep the learning yours</h2>
        <ol>
          <li><strong>Explain it another way.</strong> “Explain mitosis by comparing it to copying a playlist.”</li>
          <li><strong>Quiz me.</strong> “Ask me ten questions on chapter 4, one at a time. Tell me what I got wrong.”</li>
          <li><strong>Teach it back.</strong> “I will explain the water cycle. Tell me what I missed.”</li>
          <li><strong>Get feedback on your own draft.</strong> “Point out the two weakest sentences and say why. Do not rewrite it.”</li>
          <li><strong>Plan the week.</strong> “I have a chemistry test in six days and 30 minutes a night. Build a schedule.”</li>
        </ol>
        <p>In every one of these, you still do the remembering, the explaining and the writing. The AI asks, checks and organizes.</p>

        <h2>Check what it tells you</h2>
        <p>Because a chatbot can invent facts, anything that matters needs a second source. Digital literacy researcher Mike Caulfield sums up the habit in four moves, known as SIFT.</p>
        <ol>
          <li><strong>Stop.</strong> Before you use or share a claim, pause.</li>
          <li><strong>Investigate the source.</strong> Who is behind it, and would they know?</li>
          <li><strong>Find better coverage.</strong> See what other reliable sources say about the same claim.</li>
          <li><strong>Trace it to the original.</strong> Find the study, the document or the full quote.</li>
        </ol>
        <p>Step three has a name: <a class="term" href="/glossary/#lateral-reading">lateral reading</a>. Stanford researchers found that professional fact-checkers do this by habit. They leave the page and open new tabs to see what others say, while less experienced readers stay on the page and judge it by how it looks.</p>

        <h2>Four signs an answer needs checking</h2>
        <ul>
          <li>A very exact number with no source.</li>
          <li>A quote that fits your argument a little too well.</li>
          <li>A book, article or study you cannot find by searching its title.</li>
          <li>Anything about recent events, which may be past the model’s knowledge cutoff.</li>
        </ul>

${activity({
  type: "claim-check",
  lesson: "toolkit/study-smarter",
  title: "Spot the made-up claims",
  hint: "A student asked a chatbot for a summary of the Apollo 11 mission. We wrote this reply to look like real chatbot output, and we slipped in some invented claims. Flag every sentence you would not trust without checking.",
  data: {
    claims: [
      { text: "Apollo 11 launched from Kennedy Space Center in Florida on July 16, 1969.", fake: false, why: "NASA’s mission record confirms the date and the launch site." },
      { text: "Four days later, the lunar module Eagle landed in the Sea of Tranquility.", fake: false, why: "The landing was on July 20, 1969." },
      { text: "Neil Armstrong and Buzz Aldrin spent about 21 and a half hours on the lunar surface while Michael Collins stayed in orbit.", fake: false, why: "NASA records 21 hours and 36 minutes on the surface." },
      { text: "A 1971 study by Dr. Helen Marsh in the Journal of Lunar History found that the landing raised U.S. science enrollment by 43 percent within a year.", fake: true, why: "The researcher, the journal and the number are all invented. An exact figure with a source you cannot find is a classic warning sign." },
      { text: "The crew brought back 47.5 pounds of Moon rock and soil.", fake: false, why: "That is about 21.5 kilograms, as NASA reports." },
      { text: "The landing was broadcast live in color to every country on Earth, with a confirmed audience of exactly 2.1 billion people.", fake: true, why: "The Moon camera sent black-and-white pictures, and NASA estimates about 650 million viewers. “Exactly” and “every country” should make you suspicious." },
    ],
  },
})}

${quickCheck("toolkit/study-smarter", [
  q("Which use of AI keeps the learning yours?", [
    "Having it write your essay.",
    "Asking it to quiz you and explain your mistakes.",
    "Copying its answer to a homework problem.",
    "Asking for a summary of a book you do not plan to read.",
  ], 1, "You still do the recalling and thinking. The AI asks and checks."),
  q("A chatbot cites “Smith, 2019, Journal of Modern Science”. What is your first step?", [
    "Add it to your bibliography.",
    "Ask the chatbot whether it is real, and trust the answer.",
    "Search for the exact source to confirm it exists and says that.",
    "Change the year so it looks newer.",
  ], 2, "Chatbots can invent citations. Only finding the source settles it."),
  q("What is lateral reading?", [
    "Reading a page from right to left.",
    "Reading only the first paragraph.",
    "Leaving the page to see what other reliable sources say.",
    "Reading the AI’s answer twice.",
  ], 2, "Fact-checkers open new tabs and compare coverage."),
])}`,
});

const toolkitCheckpoint = lessonPage({
  key: "toolkit/checkpoint",
  description: "Six questions on choosing AI tools, writing prompts and checking answers.",
  body: `        <p class="big">This checkpoint covers the three Toolkit lessons: choosing a tool, writing a prompt and checking the answer.</p>

${checkpoint("toolkit", [
  q("What is the main risk of asking a chat assistant for facts when it has no web search?", [
    "It answers too slowly.",
    "It can state false things confidently.",
    "It refuses to answer questions about school.",
    "It only answers in lists.",
  ], 1, "Fluent wording is no guarantee of accuracy. See <a href=\"/learn/toolkit/ai-tools/\">Pick the right tool for the job</a>."),
  q("“Answer as a numbered list of five steps.” Which prompt ingredient is that?", [
    "Role.",
    "Context.",
    "Format.",
    "Example.",
  ], 2, "Format describes the shape of the answer. See <a href=\"/learn/toolkit/prompting/\">Write prompts that get useful answers</a>."),
  q("Which prompt would work best for studying?", [
    "Chemistry.",
    "Do my chemistry homework.",
    "I am in 10th grade chemistry. Quiz me on balancing equations, one question at a time, and wait for my answer.",
    "Tell me about science.",
  ], 2, "It has context, a task, a format and a limit. See <a href=\"/learn/toolkit/prompting/\">Write prompts that get useful answers</a>."),
  q("Which of these is a real verification step?", [
    "Rereading the chatbot’s answer.",
    "Finding the original source of a statistic.",
    "Asking a friend who used the same chatbot.",
    "Checking that the answer is long.",
  ], 1, "Tracing a claim to its source is the fourth move in SIFT. See <a href=\"/learn/toolkit/study-smarter/\">Study with AI, then check its work</a>."),
  q("Your teacher wants the writing to be yours, and you want feedback on a draft. Which prompt fits?", [
    "Rewrite this so it sounds smarter.",
    "Write a better conclusion for me.",
    "Point out two weak spots in my argument. Do not rewrite anything.",
    "Make this 200 words longer.",
  ], 2, "Feedback keeps the writing yours. See <a href=\"/learn/toolkit/study-smarter/\">Study with AI, then check its work</a>."),
  q("Which job does not need AI?", [
    "Generating practice questions.",
    "Getting a simpler explanation of a hard idea.",
    "Writing a personal reflection on your own experience.",
    "Brainstorming possible project topics.",
  ], 2, "Only you can reflect on your own experience. See <a href=\"/learn/toolkit/ai-tools/\">Pick the right tool for the job</a>."),
])}`,
});

export default [
  { out: "learn/toolkit/ai-tools/index.html", html: aiTools },
  { out: "learn/toolkit/prompting/index.html", html: prompting },
  { out: "learn/toolkit/study-smarter/index.html", html: studySmarter },
  { out: "learn/toolkit/checkpoint/index.html", html: toolkitCheckpoint },
];
