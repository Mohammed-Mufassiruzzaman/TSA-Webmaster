// Module 1: Foundations. Three lessons and a checkpoint.

import { readFileSync } from "node:fs";
import { lessonPage, activity, quickCheck, checkpoint, q } from "../shell.mjs";

// Count the practice sentences in the demo so the lesson text stays accurate.
const demo = readFileSync(new URL("../../assets/js/activities/next-word.js", import.meta.url), "utf8");
const sentenceCount = (demo.match(/const CORPUS = `([^`]*)`/)[1].match(/ \./g) || []).length;

const whatIsAi = lessonPage({
  key: "foundations/what-is-ai",
  description: "A plain definition of artificial intelligence, the four terms people mix up, and a sorting game to test whether software learned its rules or was given them.",
  sources: [
    ["ref-dartmouth", "McCarthy and others, the 1955 Dartmouth proposal"],
    ["ref-samuel", "Samuel, 1959, on machine learning"],
    ["ref-ai4k12", "AI4K12, Five Big Ideas in AI"],
    ["ref-aiindex", "Stanford HAI, AI Index Report 2025"],
  ],
  body: `        <p class="big">You have used AI today, probably before breakfast. It filtered your inbox, lined up the next video and guessed the word you were about to type. None of that is magic, and none of it thinks the way you do.</p>

        <h2>A working definition</h2>
        <p><a class="term" href="/glossary/#artificial-intelligence">Artificial intelligence</a> (AI) is software that performs tasks we usually connect with human thinking: recognizing a face, translating a sentence, predicting what comes next. The name dates from 1955, when computer scientist John McCarthy and three colleagues proposed a summer research workshop at Dartmouth College.</p>
        <p>What separates most modern AI from ordinary software is where the rules come from. In a regular program, a person writes every rule. In <a class="term" href="/glossary/#machine-learning">machine learning</a>, the program works out its own rules by studying examples. Arthur Samuel made the phrase popular in 1959 with a program that got better at checkers the more games it played.</p>

        <div class="note">
          <p class="note__title">One question sorts almost everything</p>
          <p>Did a person write the rule, or did the software learn it from data? A calculator follows rules a person wrote. A spam filter learned from millions of emails that people marked as junk.</p>
        </div>

        <h2>Four terms people mix up</h2>
        <p>These four terms fit inside each other like nesting boxes. Each row is a smaller box inside the row above it.</p>
        <div class="table-scroll">
          <table class="cmp">
            <thead>
              <tr><th scope="col">Term</th><th scope="col">What it means</th><th scope="col">Everyday example</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Artificial intelligence</th><td>The whole field: software that does tasks that seem to need thinking.</td><td>A chess program</td></tr>
              <tr><th scope="row">Machine learning</th><td>AI that learns patterns from examples.</td><td>A spam filter</td></tr>
              <tr><th scope="row">Deep learning</th><td>Machine learning built on <a class="term" href="/glossary/#neural-network">neural networks</a> with many layers.</td><td>Face recognition on a phone</td></tr>
              <tr><th scope="row">Generative AI</th><td>Deep learning that produces new text, images, audio or code.</td><td>A chatbot or an image generator</td></tr>
            </tbody>
          </table>
        </div>

        <h2>What AI cannot do today</h2>
        <p>Every AI system in use right now is <a class="term" href="/glossary/#narrow-ai">narrow AI</a>. It is built for one kind of job. A system that writes essays cannot drive a car, and a system that drives a car cannot write an essay.</p>
        <p>A machine that could learn any task a person can is often called artificial general intelligence, or AGI. Researchers disagree about whether and when one could be built. No system today meets that bar.</p>
        <p>Three limits are worth remembering for the rest of this course:</p>
        <ul>
          <li><strong>It matches patterns.</strong> A model can describe a sunset without ever having seen one.</li>
          <li><strong>It is only as good as its examples.</strong> Missing or one-sided data produces missing or one-sided answers.</li>
          <li><strong>It can be wrong and sound sure.</strong> Confidence in the wording tells you nothing about accuracy.</li>
        </ul>

${activity({
  type: "sorter",
  lesson: "foundations/what-is-ai",
  title: "Learned or programmed?",
  hint: "Eight pieces of everyday technology. For each one, decide whether it learned its behavior from data or follows fixed rules that a person wrote.",
  data: {
    doneLabel: "Sorted learned from programmed",
    bins: [
      { id: "learned", label: "Learned from data" },
      { id: "rules", label: "Follows fixed rules" },
    ],
    items: [
      { text: "An email spam filter that improves as you mark messages as junk.", bin: "learned", why: "It adjusts to examples of what people call spam. That is machine learning." },
      { text: "A pocket calculator.", bin: "rules", why: "Arithmetic rules were written in by engineers. Nothing is learned." },
      { text: "A streaming app that suggests shows based on what you watched.", bin: "learned", why: "Recommendations come from patterns in viewing data across many users." },
      { text: "A traffic light that changes on a timer.", bin: "rules", why: "A fixed schedule set by a person. It does the same thing whatever happens." },
      { text: "Face recognition that opens your phone.", bin: "learned", why: "A deep learning model was trained on many face images to tell faces apart." },
      { text: "The popcorn button on a microwave.", bin: "rules", why: "It runs a preset time and power level. A person chose both." },
      { text: "A phone keyboard that suggests your next word.", bin: "learned", why: "It predicts from patterns in language, and often from your own typing." },
      { text: "A vending machine that returns the right change.", bin: "rules", why: "Subtraction and a coin table. Useful, and not AI." },
    ],
  },
})}

${quickCheck("foundations/what-is-ai", [
  q("Which statement best describes machine learning?", [
    "A person writes every rule the program follows.",
    "The program finds patterns in examples and uses them to make predictions.",
    "A computer that has feelings and opinions.",
    "Any program that runs on a very fast computer.",
  ], 1, "Machine learning systems build their own rules from examples."),
  q("Which of these is generative AI?", [
    "A spam filter that sorts email.",
    "Face recognition on a phone.",
    "A tool that writes a paragraph from a prompt.",
    "A calculator app.",
  ], 2, "Generative AI produces new content, such as text or images."),
  q("What does “narrow AI” mean?", [
    "AI that only runs on small devices.",
    "AI built for one kind of task.",
    "AI that never makes mistakes.",
    "AI that only works with numbers.",
  ], 1, "Narrow AI does one kind of job. Every AI system in use today is narrow."),
])}`,
});

const howMachinesLearn = lessonPage({
  key: "foundations/how-machines-learn",
  description: "How training works: data, labels and a model that adjusts itself. Includes a hands-on lab where you teach a small model by labelling songs.",
  sources: [
    ["ref-mlcc", "Google, Machine Learning Crash Course"],
    ["ref-samuel", "Samuel, 1959, on machine learning"],
    ["ref-alphago", "Silver and others, 2017, on learning Go by self-play"],
    ["ref-ai4k12", "AI4K12, Five Big Ideas in AI"],
  ],
  body: `        <p class="big">Nobody told a spam filter what spam looks like. It was shown millions of emails that people had already marked as junk or not junk, and it worked out the difference. That process is called training.</p>

        <h2>Three ingredients</h2>
        <ul>
          <li><strong><a class="term" href="/glossary/#training-data">Training data</a>.</strong> The examples: emails, photos, songs, sentences.</li>
          <li><strong><a class="term" href="/glossary/#label">Labels</a>.</strong> The right answer attached to each example, such as “spam” or “not spam”.</li>
          <li><strong>A <a class="term" href="/glossary/#model">model</a>.</strong> A large set of adjustable numbers that turns an input into a guess.</li>
        </ul>

        <h2>Training in four steps</h2>
        <ol>
          <li>Show the model one example.</li>
          <li>Let it guess the answer.</li>
          <li>Measure how wrong the guess was.</li>
          <li>Nudge the model’s numbers so the next guess is slightly better.</li>
        </ol>
        <p>Then repeat, often billions of times. No one types in the final numbers. They settle into place because of the examples.</p>

        <h2>Three ways to learn</h2>
        <div class="table-scroll">
          <table class="cmp">
            <thead>
              <tr><th scope="col">Kind</th><th scope="col">How it learns</th><th scope="col">Example</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row"><a class="term" href="/glossary/#supervised-learning">Supervised</a></th><td>From examples that come with the right answer.</td><td>Photos labelled “cat” or “dog”</td></tr>
              <tr><th scope="row"><a class="term" href="/glossary/#unsupervised-learning">Unsupervised</a></th><td>By finding groups in data that has no labels.</td><td>Grouping songs that sound alike</td></tr>
              <tr><th scope="row"><a class="term" href="/glossary/#reinforcement-learning">Reinforcement</a></th><td>By trial and error, with a reward for good moves.</td><td>A program that learns Go by playing itself</td></tr>
            </tbody>
          </table>
        </div>

        <h2>Why models are tested on new examples</h2>
        <p>A model can memorize its training examples, score perfectly on them, and still fail on anything new. That failure is called <a class="term" href="/glossary/#overfitting">overfitting</a>. To catch it, engineers hold some data back as a <a class="term" href="/glossary/#test-set">test set</a>. The score on examples the model has never seen is the one that counts.</p>

        <h2>Bad data in, bad answers out</h2>
        <p>A model cannot tell that an example is wrong. Mislabelled, missing or one-sided data gets learned as if it were true. You will see this happen in the lab below, and again in <a href="/learn/ethics/bias-and-fairness/">the lesson on bias</a>.</p>

${activity({
  type: "label-lab",
  lesson: "foundations/how-machines-learn",
  title: "Teach a model your taste",
  hint: "Each dot is a song, placed by tempo and energy. A listener likes some and skips others, but the model does not know which. Tap dots to label them and watch the model’s guesses spread across the chart. Your goal is 90% of all 40 songs guessed right.",
})}

        <p>The model in that lab never saw a rule such as “likes fast, loud songs”. It only looked at the three nearest labelled songs and went with the majority. Real systems are far larger, and the idea is the same: examples in, pattern out.</p>

${quickCheck("foundations/how-machines-learn", [
  q("In supervised learning, what is a label?", [
    "The name of the model.",
    "The correct answer attached to a training example.",
    "The speed of the computer.",
    "A rule written by a programmer.",
  ], 1, "Labels are the answers a supervised model learns from."),
  q("Why do engineers test a model on data it has not seen before?", [
    "To make training faster.",
    "To check that it learned a pattern and did not only memorize.",
    "Because old data gets deleted.",
    "To make the model larger.",
  ], 1, "A held-back test set shows how the model will do on new cases."),
  q("A model is trained on photos where most dogs are labelled “cat”. What happens?", [
    "It notices the mistake and fixes the labels.",
    "It learns the wrong pattern.",
    "It refuses to train.",
    "It becomes more accurate.",
  ], 1, "A model treats its labels as the truth, including the wrong ones."),
])}`,
});

const languageModels = lessonPage({
  key: "foundations/language-models",
  description: "Tokens, probability, temperature and hallucinations: how large language models write, with a working next-word predictor you can run in the browser.",
  sources: [
    ["ref-transformer", "Vaswani and others, 2017, Attention Is All You Need"],
    ["ref-tokens", "OpenAI, What are tokens and how to count them"],
    ["ref-mata", "Mata v. Avianca, 2023, court sanctions order"],
    ["ref-aiindex", "Stanford HAI, AI Index Report 2025"],
  ],
  body: `        <p class="big">A chatbot writes one small piece of text at a time. Before each piece it works out what is likely to come next, given everything so far. That is the whole method, repeated at enormous scale.</p>

        <h2>Text becomes tokens</h2>
        <p>Before a model reads anything, the text is cut into <a class="term" href="/glossary/#token">tokens</a>. A token is a word or a piece of a word. In English, one token averages about three quarters of a word, so a 750-word essay is roughly 1,000 tokens.</p>

        <h2>What a large language model is</h2>
        <p>A <a class="term" href="/glossary/#large-language-model">large language model</a> (LLM) is a neural network trained on a huge amount of text to predict the next token. Most current LLMs use a design called the <a class="term" href="/glossary/#transformer">transformer</a>, introduced by researchers at Google in 2017. Its central idea, called attention, lets the model weigh every earlier word when it chooses the next one.</p>

        <h2>Probability in place of lookup</h2>
        <p>A chatbot does not look answers up in a database. For each step it produces a probability for every token it knows, then picks one. A setting called <a class="term" href="/glossary/#temperature">temperature</a> controls how adventurous that pick is.</p>
        <ul>
          <li><strong>Low temperature:</strong> the top choice wins almost every time. Output is steady and predictable.</li>
          <li><strong>High temperature:</strong> less likely words get a real chance. Output is more varied, and more likely to wander.</li>
        </ul>

${activity({
  type: "next-word",
  lesson: "foundations/language-models",
  title: "Run a tiny language model",
  hint: `This is a real language model, shrunk to fit in your browser. It learned from ${sentenceCount} short practice sentences and looks back only one word. Build a sentence of seven words or more by picking from its predictions, or let the model pick. Then move the temperature slider and try again.`,
})}

        <h2>Why chatbots make things up</h2>
        <p>The goal is a likely next word. Truth is not part of the calculation. So a model can produce a smooth, confident sentence that is false. This is called a <a class="term" href="/glossary/#hallucination">hallucination</a>. The model is not lying. It has no built-in step that checks facts.</p>
        <p>The cost can be real. In 2023 a federal judge in New York fined two lawyers and their firm $5,000 after they filed a court document citing six cases that a chatbot had invented.</p>

        <h2>Two more limits</h2>
        <ul>
          <li><strong><a class="term" href="/glossary/#context-window">Context window</a>.</strong> A model can only take in a limited amount of text at once. In a long chat, the earliest parts can fall out of view.</li>
          <li><strong><a class="term" href="/glossary/#knowledge-cutoff">Knowledge cutoff</a>.</strong> Training stops on a certain date. Unless the tool can search the web, it knows nothing after that.</li>
        </ul>

${quickCheck("foundations/language-models", [
  q("What is a large language model trained to do?", [
    "Look facts up in a database.",
    "Predict the next token in a sequence.",
    "Understand how the user feels.",
    "Search the web for answers.",
  ], 1, "Next-token prediction is the core task. Everything else is built on it."),
  q("What happens when the temperature setting is raised?", [
    "Output becomes more predictable.",
    "Output becomes more varied and surprising.",
    "Output is always more accurate.",
    "Output is always shorter.",
  ], 1, "Higher temperature gives less likely tokens a better chance."),
  q("Why can a chatbot state something false with total confidence?", [
    "It wants to trick the user.",
    "It generates likely-sounding text and has no built-in fact check.",
    "Its database is full.",
    "It only does this when the internet is down.",
  ], 1, "Fluent wording comes from probability. Accuracy has to be checked separately."),
])}`,
});

const foundationsCheckpoint = lessonPage({
  key: "foundations/checkpoint",
  description: "Six questions on how AI works: the nesting terms, training, testing, tokens and hallucinations.",
  body: `        <p class="big">This checkpoint covers the three Foundations lessons. Nothing here is a trick question. If one stumps you, the explanation that appears after you check your answers points to what to review.</p>

${checkpoint("foundations", [
  q("Which list runs from the widest idea to the narrowest?", [
    "Artificial intelligence, machine learning, deep learning, generative AI.",
    "Generative AI, deep learning, machine learning, artificial intelligence.",
    "Machine learning, artificial intelligence, generative AI, deep learning.",
    "Deep learning, artificial intelligence, machine learning, generative AI.",
  ], 0, "Each term sits inside the one before it. See <a href=\"/learn/foundations/what-is-ai/\">What AI is, and what it is not</a>."),
  q("A program learns to sort photos by studying 10,000 pictures that are each tagged with the right answer. Which kind of learning is this?", [
    "Supervised learning.",
    "Unsupervised learning.",
    "Reinforcement learning.",
    "No learning at all.",
  ], 0, "Examples that come with answers mean supervised learning. See <a href=\"/learn/foundations/how-machines-learn/\">How machines learn from examples</a>."),
  q("A model scores 99% on its training data and 60% on new data. What is the most likely explanation?", [
    "The new data is too easy.",
    "It memorized the training examples.",
    "The model is too small to store its data.",
    "The labels in the training data were perfect.",
  ], 1, "A big drop on new data is the sign of overfitting. See <a href=\"/learn/foundations/how-machines-learn/\">How machines learn from examples</a>."),
  q("What is a token?", [
    "A password that unlocks a chatbot.",
    "A piece of text, such as a word or part of a word.",
    "A type of neural network.",
    "A reward used in reinforcement learning.",
  ], 1, "Models read and write text as tokens. See <a href=\"/learn/foundations/language-models/\">How a chatbot picks the next word</a>."),
  q("Which of these is an example of narrow AI?", [
    "A translation app.",
    "A machine that can learn any job a person can do.",
    "A person who is good at math.",
    "A light switch.",
  ], 0, "A translation app does one kind of task, which makes it narrow AI. See <a href=\"/learn/foundations/what-is-ai/\">What AI is, and what it is not</a>."),
  q("A chatbot gives you a quote and a page number for your history essay. What should you do first?", [
    "Use it. Chatbots copy from real books.",
    "Ask the chatbot whether it is sure, and trust its answer.",
    "Check that the source exists and says what the chatbot claims.",
    "Change a few words so it looks original.",
  ], 2, "Chatbots can invent sources. Only the original can confirm a quote. See <a href=\"/learn/foundations/language-models/\">How a chatbot picks the next word</a>."),
])}`,
});

export default [
  { out: "learn/foundations/what-is-ai/index.html", html: whatIsAi },
  { out: "learn/foundations/how-machines-learn/index.html", html: howMachinesLearn },
  { out: "learn/foundations/language-models/index.html", html: languageModels },
  { out: "learn/foundations/checkpoint/index.html", html: foundationsCheckpoint },
];
