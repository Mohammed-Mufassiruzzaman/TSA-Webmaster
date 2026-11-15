// Module 3: Ethics. Three lessons and a checkpoint.

import { lessonPage, activity, quickCheck, checkpoint, q } from "../shell.mjs";

const citeBuilder = `      <section class="panel" data-activity="cite" aria-labelledby="cite-title">
        <div class="panel__head">
          <h2 class="panel__title" id="cite-title">AI citation builder</h2>
        </div>
        <p class="panel__hint">Fill in what you used and the builder writes the citation in MLA and APA style, plus a plain sentence you can add to any assignment. Nothing you type here leaves your browser.</p>
        <div class="cite">
          <form class="fields">
            <div class="field">
              <label for="cite-tool">Tool name</label>
              <input id="cite-tool" name="tool" type="text" value="ChatGPT" autocomplete="off">
            </div>
            <div class="field">
              <label for="cite-company">Company that makes it</label>
              <input id="cite-company" name="company" type="text" value="OpenAI" autocomplete="off">
            </div>
            <div class="field">
              <label for="cite-version">Version or model</label>
              <input id="cite-version" name="version" type="text" value="" autocomplete="off" aria-describedby="cite-version-help">
              <small id="cite-version-help">Optional. Shown in the tool’s settings or model menu.</small>
            </div>
            <div class="field">
              <label for="cite-date">Date you used it</label>
              <input id="cite-date" name="date" type="date">
            </div>
            <div class="field field--full">
              <label for="cite-prompt">What you asked, in a few words</label>
              <input id="cite-prompt" name="prompt" type="text" value="Explain the causes of the Dust Bowl in simple terms" autocomplete="off">
            </div>
            <div class="field field--full">
              <label for="cite-url">Web address of the tool</label>
              <input id="cite-url" name="url" type="url" value="https://chatgpt.com" autocomplete="off">
            </div>
          </form>
          <div class="cite__out" data-cite-out aria-live="polite"></div>
        </div>
        <noscript><p>The builder needs JavaScript. The formats are shown in the table above.</p></noscript>
      </section>`;

const integrity = lessonPage({
  key: "ethics/academic-integrity",
  description: "A traffic-light test for using AI on schoolwork, why disclosure matters, how to cite AI in MLA and APA style, and a citation builder.",
  sources: [
    ["ref-mla", "MLA Style Center, 2023, How do I cite generative AI in MLA style?"],
    ["ref-apa", "APA Style, 2023, How to cite ChatGPT"],
    ["ref-classifier", "OpenAI, 2023, note on withdrawing its AI text classifier"],
    ["ref-unesco", "UNESCO, 2023, Guidance for generative AI in education and research"],
    ["ref-tsa", "Technology Student Association, Competitive Events Guide"],
  ],
  body: `        <p class="big">When you hand in work with your name on it, you make a promise: this shows what I can do. AI does not cancel that promise. It changes how you keep it.</p>

        <h2>The traffic-light test</h2>
        <p>Before you use AI on an assignment, ask how close it gets to the work you hand in.</p>
        <div class="table-scroll">
          <table class="cmp">
            <thead>
              <tr><th scope="col">Light</th><th scope="col">What it means</th><th scope="col">Examples</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Green</th><td>AI helps you learn, and none of its output goes into what you hand in.</td><td>Asking for a concept to be explained. Being quizzed before a test.</td></tr>
              <tr><th scope="row">Yellow</th><td>AI shapes the work you hand in. Fine only if your teacher allows it. Ask first, then say that you used it.</td><td>Brainstorming topics. Grammar checks. Feedback on a draft. AI images for a project.</td></tr>
              <tr><th scope="row">Red</th><td>AI replaces your thinking, breaks a stated rule, or is hidden.</td><td>Submitting AI-written text as yours. Using AI on a no-help test. Citing a source you never found.</td></tr>
            </tbody>
          </table>
        </div>
        <p>Rules differ between teachers and between assignments. When a rule is unclear, yellow means you ask before you start.</p>

${activity({
  type: "sorter",
  lesson: "ethics/academic-integrity",
  title: "Green, yellow or red?",
  hint: "Eight situations. Sort each one with the traffic-light test. Miss no more than one to earn the Good Call pin.",
  attrs: 'data-badge="good-call" data-badge-max-miss="1"',
  data: {
    doneLabel: "Sorted the integrity cases",
    bins: [
      { id: "green", label: "Green: go ahead" },
      { id: "yellow", label: "Yellow: ask first" },
      { id: "red", label: "Red: not OK" },
    ],
    items: [
      { text: "You ask a chatbot to explain the quadratic formula another way, then solve your homework yourself.", bin: "green", why: "The AI helped you understand. The work you hand in is all yours." },
      { text: "You paste the essay question into a chatbot and hand in what it writes.", bin: "red", why: "The essay is supposed to show your thinking. This shows the chatbot’s." },
      { text: "You write your essay, then run an AI grammar check on it.", bin: "yellow", why: "The tool changes text you hand in. Many teachers allow it, and in a writing class grammar may be what is graded. Ask." },
      { text: "The night before a test, you ask AI to quiz you on your notes.", bin: "green", why: "Practice with feedback. Nothing from the AI is handed in." },
      { text: "You want an AI-generated image for the cover of your history project.", bin: "yellow", why: "AI output would be part of the project. Get permission, then label the image." },
      { text: "A take-home test says “no outside help”. You ask a chatbot for two answers.", bin: "red", why: "The rule is stated. A chatbot is outside help." },
      { text: "You ask AI for a list of research paper topics, pick one, and do the research yourself.", bin: "yellow", why: "The idea came partly from AI. Plenty of teachers are fine with that, and they should hear it from you." },
      { text: "A chatbot gives you a quote with a source. You cannot find the source, and you cite it anyway.", bin: "red", why: "A source you cannot find may not exist. Citing it is fabrication." },
    ],
  },
})}

        <h2>Why it matters, apart from getting caught</h2>
        <ul>
          <li><strong>The skill is the point.</strong> An essay assignment is practice at building an argument. Skipping the practice skips the skill.</li>
          <li><strong>It is fair to classmates.</strong> Grades compare work. Hidden help tilts the comparison.</li>
          <li><strong>Trust is slow to rebuild.</strong> One hidden shortcut makes a teacher doubt the honest work that follows.</li>
        </ul>
        <p>Detection software will not settle the question for you. OpenAI withdrew its own AI-text detector in 2023 because it was not accurate enough. Such tools miss AI writing and also flag human writing. Being open from the start protects you better than hoping a detector agrees with you.</p>

        <h2>Say what you used</h2>
        <p>If AI contributed to your work and your teacher allows it, disclose it and cite it. Both major style guides published formats in 2023.</p>
        <div class="table-scroll">
          <table class="cmp">
            <thead>
              <tr><th scope="col">Style</th><th scope="col">Pattern</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">MLA 9</th><td>“Description of what you asked” prompt. <i>Tool name</i>, version, Company, date you used it, web address.</td></tr>
              <tr><th scope="row">APA 7</th><td>Company. (Year). <i>Tool name</i> (Version) [Large language model]. Web address</td></tr>
            </tbody>
          </table>
        </div>
        <p>This site follows its own advice. The Technology Student Association allows generative AI in this event and asks teams to document how they used it. Our record is on the <a href="/sources/#ai-disclosure">Sources page</a>.</p>

${citeBuilder}

${quickCheck("ethics/academic-integrity", [
  q("Your teacher’s rules about AI are not clear for this assignment. What is the best move?", [
    "Use AI and mention it only if asked.",
    "Ask before you start.",
    "Assume it is banned forever.",
    "Assume it is allowed, since nobody said no.",
  ], 1, "Unclear means yellow, and yellow means ask first."),
  q("Which of these belongs in red?", [
    "Asking AI to quiz you.",
    "Asking AI to explain a hard idea.",
    "Handing in AI-written text as your own.",
    "Reading an AI summary, then reading the real chapter.",
  ], 2, "Presenting AI output as your own thinking breaks the promise behind your name."),
  q("Why disclose AI use even when it is allowed?", [
    "It makes the paper longer.",
    "AI companies require it.",
    "It shows your teacher which work is yours and keeps their trust.",
    "It raises your grade automatically.",
  ], 2, "Disclosure lets your work be judged fairly."),
])}`,
});

const bias = lessonPage({
  key: "ethics/bias-and-fairness",
  description: "Where bias in AI comes from, three documented cases, what fairness work looks like, and a lab where you rebalance a voice assistant’s training data.",
  sources: [
    ["ref-gendershades", "Buolamwini and Gebru, 2018, Gender Shades"],
    ["ref-amazon", "Dastin, 2018, Reuters report on Amazon’s recruiting tool"],
    ["ref-speech", "Koenecke and others, 2020, Racial disparities in automated speech recognition"],
    ["ref-nist", "NIST, 2023, AI Risk Management Framework"],
  ],
  body: `        <p class="big">An AI system learns from records of the past. If those records leave people out or carry old unfairness, the system repeats it, quickly and at scale, in the neutral voice of a machine.</p>

        <h2>Where bias comes from</h2>
        <ul>
          <li><strong>Unbalanced data.</strong> Some groups appear far less often in the training examples, so the model has less to learn from.</li>
          <li><strong>History in the data.</strong> Past decisions made by people are used as the “right answers”, including the unfair ones.</li>
          <li><strong>Design choices.</strong> People decide what to measure, what counts as success and who tests the product.</li>
        </ul>
        <p>In AI, <a class="term" href="/glossary/#bias">bias</a> means a system that works consistently worse for some groups of people, or treats them worse.</p>

        <h2>Three documented cases</h2>
        <h3>Face analysis, 2018</h3>
        <p>Researchers Joy Buolamwini and Timnit Gebru tested three commercial systems that guess a person’s gender from a photo. For lighter-skinned men, the error rate was never above 0.8%. For darker-skinned women, it reached 34.7%.</p>
        <h3>Hiring, 2018</h3>
        <p>Reuters reported that Amazon dropped an experimental tool for rating résumés. It had been trained on ten years of applications that came mostly from men, and it learned to mark down résumés containing the word “women’s”.</p>
        <h3>Speech recognition, 2020</h3>
        <p>A Stanford-led study of five major speech-to-text systems found that they got about 35% of words wrong for Black speakers, compared with 19% for white speakers.</p>

${activity({
  type: "bias-lab",
  lesson: "ethics/bias-and-fairness",
  title: "Close the gap",
  hint: "Your school is building a voice assistant. It is trained on recordings from two groups of speakers, and right now nine out of ten recordings come from Group A. Move the sliders until the assistant understands both groups at least 90% of the time. This is a simplified simulation built for teaching.",
})}

        <h2>What fairness work looks like</h2>
        <ul>
          <li><strong>Check the data.</strong> Who is in it, and who is missing?</li>
          <li><strong>Test by group.</strong> One average can hide a large gap, as the lab shows.</li>
          <li><strong>Keep people in charge.</strong> Someone must be able to question and overrule the system.</li>
          <li><strong>Be open.</strong> Say what the system was trained on and where it struggles.</li>
        </ul>
        <p>The U.S. National Institute of Standards and Technology lists “fair, with harmful bias managed” among the qualities of trustworthy AI.</p>

        <h2>What you can do</h2>
        <p>Treat AI output as one opinion with a point of view. When a tool describes people, ranks them or makes a choice about them, ask whose data it learned from. If a tool works worse for you or for someone you know, report it. Those reports are how gaps get found.</p>

${quickCheck("ethics/bias-and-fairness", [
  q("What is the most common source of bias in a machine learning system?", [
    "The computer is too slow.",
    "Training data that leaves out or misrepresents some groups.",
    "Users typing too fast.",
    "The model being too new.",
  ], 1, "A model can only learn from the examples it is given."),
  q("In the Gender Shades study, which group had the highest error rate?", [
    "Lighter-skinned men.",
    "Lighter-skinned women.",
    "Darker-skinned men.",
    "Darker-skinned women.",
  ], 3, "Error rates reached 34.7% for darker-skinned women, against at most 0.8% for lighter-skinned men."),
  q("A system is 92% accurate on average. Why is that not enough to call it fair?", [
    "92% is a failing grade.",
    "An average can hide much lower accuracy for one group.",
    "Averages are always wrong.",
    "Fairness only applies to people.",
  ], 1, "Accuracy has to be measured group by group."),
])}`,
});

const privacy = lessonPage({
  key: "ethics/privacy-and-truth",
  description: "What happens to the text you give an AI tool, how to respond to deepfakes, what AI costs in electricity, and why a person should stay in charge.",
  sources: [
    ["ref-iea", "International Energy Agency, 2025, Energy and AI"],
    ["ref-unesco", "UNESCO, 2023, Guidance for generative AI in education and research"],
    ["ref-ftc", "Federal Trade Commission, 2023, consumer alert on voice cloning scams"],
    ["ref-sift", "Caulfield, SIFT: The Four Moves"],
    ["ref-nist", "NIST, 2023, AI Risk Management Framework"],
  ],
  body: `        <p class="big">Three more things to know before you call yourself a responsible AI user: where your words go, how to doubt what you see, and what all this computing costs.</p>

        <h2>What you type may not stay private</h2>
        <p>Many AI tools store your conversations, and some use them to train later models unless you switch that setting off. Treat a chatbot like a notice board in a school hallway. If you would not pin it up there, do not type it in.</p>
        <p>Keep these out of every prompt:</p>
        <ul>
          <li>Passwords and login details.</li>
          <li>Your full name together with your address, phone number or school ID.</li>
          <li>Health, money or family details.</li>
          <li>Other people’s photos, messages or personal information.</li>
        </ul>
        <p>Age rules apply too. Many AI tools require users to be at least 13, with a parent’s permission under 18. UNESCO’s 2023 guidance for schools recommends 13 as the minimum age for using generative AI in class.</p>

${activity({
  type: "sorter",
  lesson: "ethics/privacy-and-truth",
  title: "Would you paste this?",
  hint: "Eight things a student might type or upload to a chatbot. Decide which are fine and which should stay out. Get all eight right to earn the Lockbox pin.",
  attrs: 'data-badge="lockbox" data-badge-max-miss="0"',
  data: {
    doneLabel: "Sorted what to keep private",
    bins: [
      { id: "ok", label: "Fine to share" },
      { id: "no", label: "Keep it out" },
    ],
    items: [
      { text: "A math problem from your textbook.", bin: "ok", why: "Nothing personal in it." },
      { text: "Your full name, home address and phone number.", bin: "no", why: "Together these identify you and where you live." },
      { text: "A paragraph you wrote about the Civil War, with no names in it.", bin: "ok", why: "It is your own work and holds no personal details. Check that AI feedback is allowed first." },
      { text: "A photo of your friend, to turn into a meme.", bin: "no", why: "It is their face and their choice. Ask them, and think about where the image could end up." },
      { text: "Your school account password, so the chatbot can “check your grades”.", bin: "no", why: "Never share a password with any tool. A chatbot cannot log in for you anyway." },
      { text: "A public news article you want summarized.", bin: "ok", why: "It is already public. Read the article too, since summaries can miss things." },
      { text: "Screenshots of a private group chat.", bin: "no", why: "Those messages belong to everyone in the chat, and they did not agree to share them." },
      { text: "A list of vocabulary words to be quizzed on.", bin: "ok", why: "Ordinary study material." },
    ],
  },
})}

        <h2>A picture is no longer proof</h2>
        <p>A <a class="term" href="/glossary/#deepfake">deepfake</a> is an image, video or audio clip made or altered by AI to show a real person doing or saying something they never did. Voices can be copied from a short recording, and the U.S. Federal Trade Commission has warned about scam calls that use a cloned voice of a family member.</p>
        <p>The SIFT moves from <a href="/learn/toolkit/study-smarter/">the study lesson</a> work here as well:</p>
        <ul>
          <li>Pause before you react or share, especially if the clip makes you angry.</li>
          <li>Look for the original. Who posted it first, and when?</li>
          <li>See whether reliable news outlets report the same thing.</li>
          <li>Never make or pass on a fake of a real person. It can do lasting harm, and in many places it is against the law.</li>
        </ul>

        <h2>The power bill</h2>
        <p>AI runs in data centers, which are warehouses full of computers. The International Energy Agency estimates that data centers used about 415 terawatt-hours of electricity in 2024, close to 1.5% of the world’s total. It expects that figure to more than double by 2030, with AI as the main cause.</p>
        <p>You do not need to feel guilty about a study session. It is still worth asking whether a task needs AI at all, since a quick search or your own notes often do the job.</p>

        <h2>Keep a person in charge</h2>
        <p>AI can draft, sort and suggest. A person should decide, and that person stays responsible for the result. This idea is called keeping a <a class="term" href="/glossary/#human-in-the-loop">human in the loop</a>. When you use AI for school, that person is you.</p>

${quickCheck("ethics/privacy-and-truth", [
  q("Which of these is safest to paste into a chatbot?", [
    "Your home address.",
    "A practice question from your textbook.",
    "A friend’s private messages.",
    "Your school password.",
  ], 1, "It contains nothing personal about you or anyone else."),
  q("A video of a celebrity saying something shocking shows up in your feed. What do you do first?", [
    "Share it before it gets taken down.",
    "Decide whether it looks real.",
    "Look for the original source or reliable coverage.",
    "Comment that it is fake.",
  ], 2, "Looks are a weak test. Finding the source is a strong one."),
  q("According to the International Energy Agency, about what share of the world’s electricity did data centers use in 2024?", [
    "0.01%",
    "1.5%",
    "15%",
    "50%",
  ], 1, "About 415 terawatt-hours, or close to 1.5%, and rising."),
])}`,
});

const ethicsCheckpoint = lessonPage({
  key: "ethics/checkpoint",
  description: "Six questions on academic integrity, bias, privacy and keeping a person in charge of AI.",
  body: `        <p class="big">This is the last checkpoint. It covers the three Ethics lessons. Pass it with the other two and you have finished the course.</p>

${checkpoint("ethics", [
  q("You are not sure whether AI is allowed on an assignment. Which light is that?", [
    "Green: go ahead.",
    "Yellow: ask first.",
    "Red: never use it.",
    "It does not matter.",
  ], 1, "Unclear rules mean you ask before you start. See <a href=\"/learn/ethics/academic-integrity/\">Your work, your name</a>."),
  q("Which details belong in both an MLA and an APA citation of an AI tool?", [
    "Your password and username.",
    "The tool’s name and the company that makes it.",
    "The number of words in the answer.",
    "The device you used.",
  ], 1, "Both styles name the tool and its maker. See <a href=\"/learn/ethics/academic-integrity/\">Your work, your name</a>."),
  q("Why did Amazon’s experimental hiring tool mark down résumés from women?", [
    "It was programmed with a rule to do so.",
    "It was trained on past résumés that came mostly from men.",
    "Women applied for fewer jobs that year.",
    "The tool had a hardware fault.",
  ], 1, "It learned the pattern from its data. See <a href=\"/learn/ethics/bias-and-fairness/\">When AI is unfair</a>."),
  q("What is the best way to check whether an AI system treats groups fairly?", [
    "Look at its average accuracy.",
    "Ask the company that sells it.",
    "Measure its accuracy separately for each group.",
    "Use it for a year and see.",
  ], 2, "Averages hide gaps. See <a href=\"/learn/ethics/bias-and-fairness/\">When AI is unfair</a>."),
  q("Which of these should never go into a prompt?", [
    "A classmate’s private messages.",
    "A question about the water cycle.",
    "A paragraph from a public news article.",
    "A list of Spanish verbs.",
  ], 0, "Other people’s private information is not yours to share. See <a href=\"/learn/ethics/privacy-and-truth/\">Privacy, deepfakes and the power bill</a>."),
  q("What does keeping a “human in the loop” mean?", [
    "A person types every prompt by hand.",
    "People review what AI produces and stay responsible for decisions.",
    "AI systems are trained only by volunteers.",
    "A person watches the screen at all times.",
  ], 1, "AI assists and a person decides. See <a href=\"/learn/ethics/privacy-and-truth/\">Privacy, deepfakes and the power bill</a>."),
])}`,
});

export default [
  { out: "learn/ethics/academic-integrity/index.html", html: integrity },
  { out: "learn/ethics/bias-and-fairness/index.html", html: bias },
  { out: "learn/ethics/privacy-and-truth/index.html", html: privacy },
  { out: "learn/ethics/checkpoint/index.html", html: ethicsCheckpoint },
];
