// Glossary terms. Ported from the first, hand-coded version of this site (34 terms).
// Each term links to the lesson that explains it.

import { findStep, type ModuleId } from '@/lib/course'

export interface GlossaryTerm {
  id: string
  term: string
  definition: string
  example: string
  lesson: { url: string; title: string }
}

// Looks up the lesson's URL and title from the course map.
const lessonRef = (moduleId: ModuleId, lessonId: string): { url: string; title: string } => {
  const step = findStep(`${moduleId}/${lessonId}`)
  if (!step) throw new Error(`Unknown lesson: ${moduleId}/${lessonId}`)
  return { url: step.url, title: step.title }
}

export const GLOSSARY: readonly GlossaryTerm[] = [
  { id: "algorithm", term: "Algorithm", definition: "A step-by-step set of instructions for solving a problem or finishing a task.", example: "A recipe is an algorithm for making dinner.", lesson: lessonRef("foundations", "what-is-ai") },
  { id: "artificial-general-intelligence", term: "Artificial general intelligence (AGI)", definition: "A hypothetical AI that could learn any task a person can. No system today meets that bar.", example: "A single system that could write a novel, fix a car and learn a new job on its own.", lesson: lessonRef("foundations", "what-is-ai") },
  { id: "artificial-intelligence", term: "Artificial intelligence (AI)", definition: "Software that does tasks we usually connect with human thinking, such as recognizing images, understanding language or making predictions.", example: "A phone that opens when it recognizes your face.", lesson: lessonRef("foundations", "what-is-ai") },
  { id: "attention", term: "Attention", definition: "The part of a transformer that lets a model weigh every earlier word when it chooses the next one.", example: "In “the trophy did not fit in the bag because it was too big”, attention helps link “it” to the trophy.", lesson: lessonRef("foundations", "language-models") },
  { id: "bias", term: "Bias", definition: "A pattern where an AI system works worse for some groups of people, or treats them worse. It usually comes from the training data.", example: "A face system that makes far more errors on darker-skinned women than on lighter-skinned men.", lesson: lessonRef("ethics", "bias-and-fairness") },
  { id: "chatbot", term: "Chatbot", definition: "A program you talk to in everyday language. Modern chatbots are built on large language models.", example: "ChatGPT, Claude and Gemini are chatbots.", lesson: lessonRef("toolkit", "ai-tools") },
  { id: "context-window", term: "Context window", definition: "The amount of text a language model can take in at once, including your prompt and the earlier conversation.", example: "In a very long chat, the model may lose track of what you said at the start.", lesson: lessonRef("foundations", "language-models") },
  { id: "data-center", term: "Data center", definition: "A building full of computers that store data and run services such as AI models.", example: "When you send a prompt, a data center somewhere does the computing.", lesson: lessonRef("ethics", "privacy-and-truth") },
  { id: "deep-learning", term: "Deep learning", definition: "Machine learning that uses neural networks with many layers. It is behind most recent progress in AI.", example: "Speech recognition and image generation both use deep learning.", lesson: lessonRef("foundations", "what-is-ai") },
  { id: "deepfake", term: "Deepfake", definition: "An image, video or audio clip made or changed by AI to show a real person doing or saying something they did not.", example: "A fake video of a politician giving a speech that never happened.", lesson: lessonRef("ethics", "privacy-and-truth") },
  { id: "disclosure", term: "Disclosure", definition: "Telling your teacher or reader that you used AI, and how.", example: "A note under your essay that says which tool gave feedback on your draft.", lesson: lessonRef("ethics", "academic-integrity") },
  { id: "generative-ai", term: "Generative AI", definition: "AI that produces new content, such as text, images, audio, video or code.", example: "An image generator that draws a picture from a description.", lesson: lessonRef("foundations", "what-is-ai") },
  { id: "hallucination", term: "Hallucination", definition: "A statement from an AI model that sounds confident and is false or invented.", example: "A chatbot citing a book that does not exist.", lesson: lessonRef("foundations", "language-models") },
  { id: "human-in-the-loop", term: "Human in the loop", definition: "A setup where a person reviews what AI produces and stays responsible for the decision.", example: "A doctor who checks an AI’s reading of a scan before telling the patient.", lesson: lessonRef("ethics", "privacy-and-truth") },
  { id: "knowledge-cutoff", term: "Knowledge cutoff", definition: "The date when a model’s training data ends. It knows nothing later unless it can search.", example: "A model with a cutoff last year cannot tell you this week’s news.", lesson: lessonRef("foundations", "language-models") },
  { id: "label", term: "Label", definition: "The correct answer attached to a training example.", example: "A photo tagged “dog” in a set used to train an image model.", lesson: lessonRef("foundations", "how-machines-learn") },
  { id: "large-language-model", term: "Large language model (LLM)", definition: "A neural network trained on a very large amount of text to predict the next token. Chatbots are built on LLMs.", example: "The model behind a chat assistant.", lesson: lessonRef("foundations", "language-models") },
  { id: "lateral-reading", term: "Lateral reading", definition: "Checking a claim by leaving the page and seeing what other reliable sources say about it.", example: "Opening a new tab to look up the author of an article before trusting it.", lesson: lessonRef("toolkit", "study-smarter") },
  { id: "machine-learning", term: "Machine learning", definition: "A kind of AI where the program finds patterns in examples, so nobody has to write every rule by hand.", example: "A spam filter that learns from emails people mark as junk.", lesson: lessonRef("foundations", "what-is-ai") },
  { id: "model", term: "Model", definition: "The trained program that turns an input into an output. Inside, it is a large set of adjustable numbers.", example: "A model takes in a photo and returns the word “cat”.", lesson: lessonRef("foundations", "how-machines-learn") },
  { id: "narrow-ai", term: "Narrow AI", definition: "AI built for one kind of task. Every AI system in use today is narrow.", example: "A translation app cannot also drive a car.", lesson: lessonRef("foundations", "what-is-ai") },
  { id: "neural-network", term: "Neural network", definition: "A model made of layers of simple connected units, loosely inspired by the brain. The strength of each connection is learned from data.", example: "The network that recognizes handwriting on a tablet.", lesson: lessonRef("foundations", "what-is-ai") },
  { id: "overfitting", term: "Overfitting", definition: "When a model memorizes its training examples and then does badly on new ones.", example: "Scoring 99% on practice data and 60% on the real test.", lesson: lessonRef("foundations", "how-machines-learn") },
  { id: "parameter", term: "Parameter", definition: "One of the adjustable numbers inside a model. Training sets their values. Large models have billions.", example: "Also called a weight.", lesson: lessonRef("foundations", "how-machines-learn") },
  { id: "prompt", term: "Prompt", definition: "The instruction or question you give an AI tool.", example: "“Quiz me on chapter 4, one question at a time.”", lesson: lessonRef("toolkit", "prompting") },
  { id: "reinforcement-learning", term: "Reinforcement learning", definition: "Learning by trial and error, where good moves earn a reward.", example: "A program that learns a board game by playing against itself.", lesson: lessonRef("foundations", "how-machines-learn") },
  { id: "supervised-learning", term: "Supervised learning", definition: "Learning from examples that come with the right answers.", example: "Training on thousands of emails already marked spam or not spam.", lesson: lessonRef("foundations", "how-machines-learn") },
  { id: "temperature", term: "Temperature", definition: "A setting that controls how predictable or surprising a language model’s word choices are.", example: "Low temperature for a summary, higher for brainstorming.", lesson: lessonRef("foundations", "language-models") },
  { id: "test-set", term: "Test set", definition: "Examples held back from training and used to check how a model does on data it has never seen.", example: "Keeping 20% of your labelled photos aside to grade the model.", lesson: lessonRef("foundations", "how-machines-learn") },
  { id: "token", term: "Token", definition: "A piece of text that a language model reads or writes: a word, or part of one.", example: "“Unboxed” might be split into “Un”, “box” and “ed”.", lesson: lessonRef("foundations", "language-models") },
  { id: "training", term: "Training", definition: "The process of adjusting a model’s numbers, example by example, until its guesses improve.", example: "Showing a model millions of sentences so it can predict the next word.", lesson: lessonRef("foundations", "how-machines-learn") },
  { id: "training-data", term: "Training data", definition: "The examples a model learns from.", example: "The photos, text or recordings used to build a model.", lesson: lessonRef("foundations", "how-machines-learn") },
  { id: "transformer", term: "Transformer", definition: "The neural network design behind most current language models, introduced in 2017.", example: "The “T” in GPT stands for transformer.", lesson: lessonRef("foundations", "language-models") },
  { id: "unsupervised-learning", term: "Unsupervised learning", definition: "Finding groups or patterns in data that has no labels.", example: "Sorting songs into clusters that sound alike.", lesson: lessonRef("foundations", "how-machines-learn") },
]
