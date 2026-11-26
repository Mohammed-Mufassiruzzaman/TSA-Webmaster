// Next-word predictor: a small bigram model. It counts which word follows which
// in the practice sentences below, then turns those counts into probabilities.
// Ported from next-word.js in the first, hand-coded version of this site (same corpus, same math).

export const END = '.'
export const SEEDS = ['the', 'my', 'every'] as const

const CORPUS = `
the cat sat on the mat . the cat sat on the sofa . the dog sat on the floor .
the dog chased the cat . the cat chased the mouse . the mouse ate the cheese .
the dog ate my homework . my dog ate the pizza . my cat sat on my homework .
the teacher gave the class a quiz . the teacher gave the students a break .
the teacher read my essay . the teacher answered the question .
the students finished the quiz early . the students studied for the test .
the students asked the teacher a question . the class finished the project on time .
the class studied for the quiz . my friend finished the project early .
my friend studied for the test on friday . my friend asked the teacher a question .
the robot helped the students with the project . the robot read the essay out loud .
the robot sat on the sofa . the robot answered the question with a guess .
the robot made a mistake on the quiz . the model made a mistake on the test .
the model predicts the next word . the model learned from the data .
the model learned from the students . the model answered with a guess .
the test was on friday . the quiz was easy . the quiz was on monday .
the project was due on friday . the homework was due on monday .
the pizza was on the floor . the cheese was on the pizza .
a robot sat on the mat . a cat sat on my essay . a student asked the model a question .
a student finished the homework early . a teacher gave the class a quiz .
a dog chased the robot . a model predicts the next word with a guess .
every student finished the homework . every model learned from the data .
every robot made a mistake . every teacher read the essay out loud .
every dog chased the mouse . every cat sat on the sofa .
my teacher gave the class a break on friday . my homework was due on friday .
my essay was on the floor . my robot ate the cheese . my model made a guess .
the model made a mistake . the model made a guess . my friend made a mistake .
a robot made a mistake . my teacher made a mistake . every student made a mistake .
my homework was on the floor . the homework was easy .
`

export type Row = Map<string, number>
export type Model = Map<string, Row>
export interface Choice {
  word: string
  p: number
}

// Count every pair of neighbouring words. A sentence end starts fresh.
function buildModel(): Model {
  const words = CORPUS.trim().split(/\s+/)
  const table: Model = new Map()
  for (let i = 0; i < words.length - 1; i += 1) {
    const a = words[i]
    const b = words[i + 1]
    if (a === END) continue
    let row = table.get(a)
    if (!row) {
      row = new Map()
      table.set(a, row)
    }
    row.set(b, (row.get(b) ?? 0) + 1)
  }
  return table
}

export const model: Model = buildModel()

// Counts become probabilities. Temperature reshapes them: low values make the
// top choice dominate, high values flatten the odds.
export function distribution(row: Row, temperature: number): Choice[] {
  const entries = [...row.entries()].map(([word, n]) => [word, Math.pow(n, 1 / temperature)] as const)
  const total = entries.reduce((sum, [, v]) => sum + v, 0)
  return entries.map(([word, v]) => ({ word, p: v / total })).sort((a, b) => b.p - a.p)
}

// Random draw from a distribution (used by "Let the model pick").
export function sample(dist: Choice[]): string {
  let r = Math.random()
  for (const item of dist) {
    r -= item.p
    if (r <= 0) return item.word
  }
  return dist[dist.length - 1].word
}
