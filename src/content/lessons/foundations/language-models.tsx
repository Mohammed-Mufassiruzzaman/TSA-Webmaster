import Term from '@/components/ui/Term'
import { NextWord } from '@/components/activities'
import { QuickCheck } from '@/components/quiz'
import type { LessonDef } from '@/content/types'

const description = "Tokens, probability, temperature and hallucinations: how large language models write, with a working next-word predictor you can run in the browser."

const sources: LessonDef['sources'] = [
  { id: "ref-transformer", label: "Vaswani and others, 2017, Attention Is All You Need" },
  { id: "ref-tokens", label: "OpenAI, What are tokens and how to count them" },
  { id: "ref-mata", label: "Mata v. Avianca, 2023, court sanctions order" },
  { id: "ref-aiindex", label: "Stanford HAI, AI Index Report 2025" },
]

function Body() {
  return (
    <>
      <p className="lead">A chatbot writes one small piece of text at a time. Before each piece, it works out what is likely to come next, given everything so far. It repeats that step at enormous scale.</p>
      <h2>Text becomes tokens</h2>
      <p>Before a model reads anything, the text is cut into <Term id={"token"}>tokens</Term>. A token is a word or a piece of a word. In English, one token averages about three quarters of a word, so a 750-word essay is roughly 1,000 tokens.</p>
      <h2>What a large language model is</h2>
      <p>A <Term id={"large-language-model"}>large language model</Term> (LLM) is a neural network trained on a huge amount of text to predict the next token. Most current LLMs use a design called the <Term id={"transformer"}>transformer</Term>, introduced by researchers at Google in 2017. Its central idea, called attention, lets the model weigh every earlier word when it chooses the next one.</p>
      <h2>Probability in place of lookup</h2>
      <p>A chatbot does not look answers up in a database. For each step it produces a probability for every token it knows, then picks one. A setting called <Term id={"temperature"}>temperature</Term> controls how adventurous that pick is.</p>
      <ul>
        <li><strong>Low temperature:</strong> the top choice wins almost every time. Output is steady and predictable.</li>
        <li><strong>High temperature:</strong> less likely words get a real chance. Output is more varied, and more likely to wander.</li>
      </ul>
      <NextWord
        lessonKey={"foundations/language-models"}
        title={"Run a tiny language model"}
        hint={"This is a real language model, shrunk to fit in your browser. It learned from 64 short practice sentences and looks back only one word. Build a sentence of seven words or more by picking from its predictions, or let the model pick. Then move the temperature slider and try again."}
      />
      <h2>Why chatbots make things up</h2>
      <p>The goal is a likely next word. Truth is not part of the calculation. So a model can produce a smooth, confident sentence that is false. This is called a <Term id={"hallucination"}>hallucination</Term>. The model is not lying. It has no built-in step that checks facts.</p>
      <p>Invented sources have already caused real trouble. In 2023 a federal judge in New York fined two lawyers and their firm $5,000 after they filed a court document citing six cases that a chatbot had invented.</p>
      <h2>Two more limits</h2>
      <ul>
        <li><strong><Term id={"context-window"}>Context window</Term>.</strong> A model can only take in a limited amount of text at once. In a long chat, the earliest parts can fall out of view.</li>
        <li><strong><Term id={"knowledge-cutoff"}>Knowledge cutoff</Term>.</strong> Training stops on a certain date. Unless the tool can search the web, it knows nothing after that.</li>
      </ul>
      <QuickCheck
        lessonKey={"foundations/language-models"}
        questions={[
          {
            text: "What is a large language model trained to do?",
            options: ["Look facts up in a database.", "Predict the next token in a sequence.", "Understand how the user feels.", "Search the web for answers."],
            answer: 1,
            why: "Next-token prediction is the core task. Everything else is built on it.",
          },
          {
            text: "What happens when the temperature setting is raised?",
            options: ["Output becomes more predictable.", "Output becomes more varied and surprising.", "Output is always more accurate.", "Output is always shorter."],
            answer: 1,
            why: "Higher temperature gives less likely tokens a better chance.",
          },
          {
            text: "Why can a chatbot state something false with total confidence?",
            options: ["It wants to trick the user.", "It generates likely-sounding text and has no built-in fact check.", "Its database is full.", "It only does this when the internet is down."],
            answer: 1,
            why: "Fluent wording comes from probability. Accuracy has to be checked separately.",
          },
        ]}
      />
    </>
  )
}

export const lesson: LessonDef = {
  key: "foundations/language-models",
  description,
  sources,
  Body,
}
