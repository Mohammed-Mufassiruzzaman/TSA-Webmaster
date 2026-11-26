// Converted from the first, hand-coded version of this site. Maps each step key to its lesson.
import type { LessonDef } from '@/content/types'
import { lesson as foundations_what_is_ai } from './foundations/what-is-ai'
import { lesson as foundations_how_machines_learn } from './foundations/how-machines-learn'
import { lesson as foundations_language_models } from './foundations/language-models'
import { lesson as foundations_checkpoint } from './foundations/checkpoint'
import { lesson as toolkit_ai_tools } from './toolkit/ai-tools'
import { lesson as toolkit_prompting } from './toolkit/prompting'
import { lesson as toolkit_study_smarter } from './toolkit/study-smarter'
import { lesson as toolkit_checkpoint } from './toolkit/checkpoint'
import { lesson as ethics_academic_integrity } from './ethics/academic-integrity'
import { lesson as ethics_bias_and_fairness } from './ethics/bias-and-fairness'
import { lesson as ethics_privacy_and_truth } from './ethics/privacy-and-truth'
import { lesson as ethics_checkpoint } from './ethics/checkpoint'

export const lessons: Record<string, LessonDef> = {
  "foundations/what-is-ai": foundations_what_is_ai,
  "foundations/how-machines-learn": foundations_how_machines_learn,
  "foundations/language-models": foundations_language_models,
  "foundations/checkpoint": foundations_checkpoint,
  "toolkit/ai-tools": toolkit_ai_tools,
  "toolkit/prompting": toolkit_prompting,
  "toolkit/study-smarter": toolkit_study_smarter,
  "toolkit/checkpoint": toolkit_checkpoint,
  "ethics/academic-integrity": ethics_academic_integrity,
  "ethics/bias-and-fairness": ethics_bias_and_fairness,
  "ethics/privacy-and-truth": ethics_privacy_and_truth,
  "ethics/checkpoint": ethics_checkpoint,
}
