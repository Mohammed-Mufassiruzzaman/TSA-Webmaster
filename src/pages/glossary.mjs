// Glossary: every key term from the course in one searchable list.

import { page } from "../shell.mjs";

// [id, term, definition, example, lesson url, lesson title]
const F1 = ["/learn/foundations/what-is-ai/", "What AI is, and what it is not"];
const F2 = ["/learn/foundations/how-machines-learn/", "How machines learn from examples"];
const F3 = ["/learn/foundations/language-models/", "How a chatbot picks the next word"];
const T1 = ["/learn/toolkit/ai-tools/", "Pick the right tool for the job"];
const T2 = ["/learn/toolkit/prompting/", "Write prompts that get useful answers"];
const T3 = ["/learn/toolkit/study-smarter/", "Study with AI, then check its work"];
const E1 = ["/learn/ethics/academic-integrity/", "Your work, your name"];
const E2 = ["/learn/ethics/bias-and-fairness/", "When AI is unfair"];
const E3 = ["/learn/ethics/privacy-and-truth/", "Privacy, deepfakes and the power bill"];

const TERMS = [
  ["algorithm", "Algorithm", "A step-by-step set of instructions for solving a problem or finishing a task.", "A recipe is an algorithm for making dinner.", F1],
  ["artificial-general-intelligence", "Artificial general intelligence (AGI)", "A hypothetical AI that could learn any task a person can. No system today meets that bar.", "A single system that could write a novel, fix a car and learn a new job on its own.", F1],
  ["artificial-intelligence", "Artificial intelligence (AI)", "Software that does tasks we usually connect with human thinking, such as recognizing images, understanding language or making predictions.", "A phone that opens when it recognizes your face.", F1],
  ["attention", "Attention", "The part of a transformer that lets a model weigh every earlier word when it chooses the next one.", "In “the trophy did not fit in the bag because it was too big”, attention helps link “it” to the trophy.", F3],
  ["bias", "Bias", "A pattern where an AI system works worse for some groups of people, or treats them worse. It usually comes from the training data.", "A face system that makes far more errors on darker-skinned women than on lighter-skinned men.", E2],
  ["chatbot", "Chatbot", "A program you talk to in everyday language. Modern chatbots are built on large language models.", "ChatGPT, Claude and Gemini are chatbots.", T1],
  ["context-window", "Context window", "The amount of text a language model can take in at once, including your prompt and the earlier conversation.", "In a very long chat, the model may lose track of what you said at the start.", F3],
  ["data-center", "Data center", "A building full of computers that store data and run services such as AI models.", "When you send a prompt, a data center somewhere does the computing.", E3],
  ["deep-learning", "Deep learning", "Machine learning that uses neural networks with many layers. It is behind most recent progress in AI.", "Speech recognition and image generation both use deep learning.", F1],
  ["deepfake", "Deepfake", "An image, video or audio clip made or changed by AI to show a real person doing or saying something they did not.", "A fake video of a politician giving a speech that never happened.", E3],
  ["disclosure", "Disclosure", "Telling your teacher or reader that you used AI, and how.", "A note under your essay that says which tool gave feedback on your draft.", E1],
  ["generative-ai", "Generative AI", "AI that produces new content, such as text, images, audio, video or code.", "An image generator that draws a picture from a description.", F1],
  ["hallucination", "Hallucination", "A statement from an AI model that sounds confident and is false or invented.", "A chatbot citing a book that does not exist.", F3],
  ["human-in-the-loop", "Human in the loop", "A setup where a person reviews what AI produces and stays responsible for the decision.", "A doctor who checks an AI’s reading of a scan before telling the patient.", E3],
  ["knowledge-cutoff", "Knowledge cutoff", "The date when a model’s training data ends. It knows nothing later unless it can search.", "A model with a cutoff last year cannot tell you this week’s news.", F3],
  ["label", "Label", "The correct answer attached to a training example.", "A photo tagged “dog” in a set used to train an image model.", F2],
  ["large-language-model", "Large language model (LLM)", "A neural network trained on a very large amount of text to predict the next token. Chatbots are built on LLMs.", "The model behind a chat assistant.", F3],
  ["lateral-reading", "Lateral reading", "Checking a claim by leaving the page and seeing what other reliable sources say about it.", "Opening a new tab to look up the author of an article before trusting it.", T3],
  ["machine-learning", "Machine learning", "A kind of AI where the program finds patterns in examples, so nobody has to write every rule by hand.", "A spam filter that learns from emails people mark as junk.", F1],
  ["model", "Model", "The trained program that turns an input into an output. Inside, it is a large set of adjustable numbers.", "A model takes in a photo and returns the word “cat”.", F2],
  ["narrow-ai", "Narrow AI", "AI built for one kind of task. Every AI system in use today is narrow.", "A translation app cannot also drive a car.", F1],
  ["neural-network", "Neural network", "A model made of layers of simple connected units, loosely inspired by the brain. The strength of each connection is learned from data.", "The network that recognizes handwriting on a tablet.", F1],
  ["overfitting", "Overfitting", "When a model memorizes its training examples and then does badly on new ones.", "Scoring 99% on practice data and 60% on the real test.", F2],
  ["parameter", "Parameter", "One of the adjustable numbers inside a model. Training sets their values. Large models have billions.", "Also called a weight.", F2],
  ["prompt", "Prompt", "The instruction or question you give an AI tool.", "“Quiz me on chapter 4, one question at a time.”", T2],
  ["reinforcement-learning", "Reinforcement learning", "Learning by trial and error, where good moves earn a reward.", "A program that learns a board game by playing against itself.", F2],
  ["supervised-learning", "Supervised learning", "Learning from examples that come with the right answers.", "Training on thousands of emails already marked spam or not spam.", F2],
  ["temperature", "Temperature", "A setting that controls how predictable or surprising a language model’s word choices are.", "Low temperature for a summary, higher for brainstorming.", F3],
  ["test-set", "Test set", "Examples held back from training and used to check how a model does on data it has never seen.", "Keeping 20% of your labelled photos aside to grade the model.", F2],
  ["token", "Token", "A piece of text that a language model reads or writes: a word, or part of one.", "“Unboxed” might be split into “Un”, “box” and “ed”.", F3],
  ["training", "Training", "The process of adjusting a model’s numbers, example by example, until its guesses improve.", "Showing a model millions of sentences so it can predict the next word.", F2],
  ["training-data", "Training data", "The examples a model learns from.", "The photos, text or recordings used to build a model.", F2],
  ["transformer", "Transformer", "The neural network design behind most current language models, introduced in 2017.", "The “T” in GPT stands for transformer.", F3],
  ["unsupervised-learning", "Unsupervised learning", "Finding groups or patterns in data that has no labels.", "Sorting songs into clusters that sound alike.", F2],
];

const entries = TERMS.map(
  ([id, term, def, eg, [url, title]]) => `        <details id="${id}">
          <summary>${term}</summary>
          <div class="gloss__body">
            <p>${def}</p>
            <p class="eg">Example: ${eg}</p>
            <p><a class="link link--arrow" href="${url}">${title}</a></p>
          </div>
        </details>`
).join("\n");

const main = `    <div class="wrap" data-glossary style="padding-bottom:clamp(3rem,7vw,5rem)">
      <header class="page-head">
        <h1>Glossary</h1>
        <p class="lede">${TERMS.length} terms from the course, each in one or two plain sentences with an example and a link to the lesson that explains it. Open ten to earn the Word Nerd pin.</p>
      </header>

      <div class="search">
        <label for="gloss-search">Search the glossary</label>
        <input id="gloss-search" type="search" autocomplete="off" data-glossary-search>
        <p class="search__count" data-glossary-count role="status">${TERMS.length} terms.</p>
      </div>

      <div class="gloss">
${entries}
        <p class="gloss__none" data-glossary-none hidden>No term matches that search. Try a shorter word.</p>
      </div>
    </div>`;

export default {
  out: "glossary/index.html",
  html: page({
    title: "Glossary · Unboxed",
    description: `Plain definitions of ${TERMS.length} AI terms, from algorithm to unsupervised learning, each with an example and a link to its lesson.`,
    nav: "glossary",
    main,
  }),
};
