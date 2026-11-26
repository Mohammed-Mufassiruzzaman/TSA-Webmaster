import { Sorter } from '@/components/activities'
import { QuickCheck } from '@/components/quiz'
import type { LessonDef } from '@/content/types'

const description = "Six kinds of AI tools students meet, what each is good at, what to watch for, and a sorting game for matching the tool to the job."

const sources: LessonDef['sources'] = [
  { id: "ref-pew", label: "Pew Research Center, 2025, teens and ChatGPT for schoolwork" },
  { id: "ref-commonsense", label: "Common Sense Media, 2024, teens and generative AI" },
  { id: "ref-ed", label: "U.S. Department of Education, 2023, AI and the Future of Teaching and Learning" },
  { id: "ref-khanmigo", label: "Khan Academy, Khanmigo" },
]

function Body() {
  return (
    <>
      <p className="lead">“AI” is a toolbox with several different tools in it. A chatbot is a poor calculator, and an image generator cannot check a fact. Choosing the right kind of tool is the first skill.</p>
      <h2>Six kinds of AI tools</h2>
      <p>Product names change fast, so learn the kinds. The examples are well-known tools in each group, listed to help you recognize them. We are not ranking or endorsing any of them.</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th scope="col">Kind</th>
              <th scope="col">Good for</th>
              <th scope="col">Watch for</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Chat assistants<br /><small>ChatGPT, Claude, Gemini, Copilot</small></th>
              <td>Explaining ideas, brainstorming, practice questions, feedback on a draft.</td>
              <td>Invented facts and sources.</td>
            </tr>
            <tr>
              <th scope="row">Search with sources<br /><small>Perplexity, chatbots with web search on</small></th>
              <td>Starting research and finding pages to read.</td>
              <td>Summaries that misread the page. Open the link.</td>
            </tr>
            <tr>
              <th scope="row">Image, audio and video generators<br /><small>Adobe Firefly, Midjourney, DALL·E</small></th>
              <td>Mockups, posters and creative projects where AI is allowed.</td>
              <td>Copyright questions and fake pictures of real people.</td>
            </tr>
            <tr>
              <th scope="row">Coding assistants<br /><small>GitHub Copilot, Cursor</small></th>
              <td>Explaining errors, learning syntax, drafting small functions.</td>
              <td>Code that runs and is still wrong or unsafe.</td>
            </tr>
            <tr>
              <th scope="row">Language helpers<br /><small>Grammarly, DeepL, speech to text</small></th>
              <td>Proofreading, translation practice, accessibility.</td>
              <td>Edits that change your meaning or your voice.</td>
            </tr>
            <tr>
              <th scope="row">AI tutors<br /><small>Khanmigo</small></th>
              <td>Step-by-step practice that makes you do the thinking.</td>
              <td>They can still be wrong. Check surprising answers.</td>
            </tr>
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
      <Sorter
        lessonKey={"toolkit/ai-tools"}
        title={"Pick the tool"}
        hint={"Eight school situations. Choose the kind of tool that fits each job best."}
        data={{
            "doneLabel": "Matched tools to jobs",
            "bins": [
              {
                "id": "chat",
                "label": "Chat assistant"
              },
              {
                "id": "search",
                "label": "Search with sources"
              },
              {
                "id": "image",
                "label": "Image generator"
              },
              {
                "id": "none",
                "label": "No AI needed"
              }
            ],
            "items": [
              {
                "text": "You want five practice questions on the causes of World War I.",
                "bin": "chat",
                "why": "Chat assistants are good at generating practice material you can check against your notes."
              },
              {
                "text": "You need three recent articles about microplastics, with links, for a science report.",
                "bin": "search",
                "why": "You need real pages you can open, read and cite."
              },
              {
                "text": "A creative project that allows AI needs a poster background of a city on Mars.",
                "bin": "image",
                "why": "A picture of something that does not exist is a job for an image generator."
              },
              {
                "text": "Your teacher asks for a personal reflection on what you learned this semester.",
                "bin": "none",
                "why": "Only you know what you learned. The reflection is the assignment."
              },
              {
                "text": "You cannot see why your algebra answer is wrong and want the steps explained.",
                "bin": "chat",
                "why": "A chat assistant can walk through the steps. Redo the problem yourself afterward."
              },
              {
                "text": "You want to confirm that a famous quote was really said by Abraham Lincoln.",
                "bin": "search",
                "why": "Checking a fact means finding sources. A chatbot’s memory is not evidence."
              },
              {
                "text": "You have twenty multiplication problems to practice for a no-calculator quiz.",
                "bin": "none",
                "why": "The practice is the point. A tool would do the part you need to learn."
              },
              {
                "text": "Your robotics club wants rough logo ideas to react to in a brainstorm.",
                "bin": "image",
                "why": "Quick visual ideas are a fair use of an image generator. Say so if one is used."
              }
            ]
          }}
      />
      <QuickCheck
        lessonKey={"toolkit/ai-tools"}
        questions={[
          {
            text: "Which task is the best match for a chat assistant?",
            options: ["Explaining a concept in simpler words.", "Proving that a statistic is true.", "Signing a permission form.", "Measuring your heart rate."],
            answer: 0,
            why: "Chat assistants are strongest at explaining, rephrasing and generating practice.",
          },
          {
            text: "You need sources you can cite in a report. Which kind of tool fits best?",
            options: ["An image generator.", "A tool that searches the web and shows links you can open.", "A grammar checker.", "Any chatbot, as long as it sounds confident."],
            answer: 1,
            why: "A citation needs a real page behind it. Open and read every link.",
          },
          {
            text: "What should you check before using any AI tool on an assignment?",
            options: ["Whether the tool is popular.", "Whether your friends use it.", "Whether your teacher allows it for that assignment.", "Whether it has a dark mode."],
            answer: 2,
            why: "Rules differ between classes and even between assignments.",
          },
        ]}
      />
    </>
  )
}

export const lesson: LessonDef = {
  key: "toolkit/ai-tools",
  description,
  sources,
  Body,
}
