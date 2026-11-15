// Sources: the TSA reference page. It holds the four required items
// (source list, copyright and permissions, Student Copyright Checklist PDF,
// Resources and AI Reflection PDF) plus the technology and AI records.

import { page } from "../shell.mjs";

const L1 = "What AI is, and what it is not";
const L2 = "How machines learn from examples";
const L3 = "How a chatbot picks the next word";
const L4 = "Pick the right tool for the job";
const L5 = "Write prompts that get useful answers";
const L6 = "Study with AI, then check its work";
const L7 = "Your work, your name";
const L8 = "When AI is unfair";
const L9 = "Privacy, deepfakes and the power bill";

// [id, citation html, url, used in]
const REFS = [
  ["ref-ai4k12", "AI4K12 Initiative. (n.d.). <i>Five big ideas in artificial intelligence</i>. Association for the Advancement of Artificial Intelligence and Computer Science Teachers Association.", "https://ai4k12.org/", [L1, L2]],
  ["ref-anthropic-prompting", "Anthropic. (n.d.). <i>Prompt engineering overview</i>. Claude documentation.", "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview", [L5]],
  ["ref-gendershades", "Buolamwini, J., &amp; Gebru, T. (2018). Gender shades: Intersectional accuracy disparities in commercial gender classification. <i>Proceedings of Machine Learning Research, 81</i>, 77-91.", "https://proceedings.mlr.press/v81/buolamwini18a.html", [L8]],
  ["ref-sift", "Caulfield, M. (2019, June 19). <i>SIFT (the four moves)</i>. Hapgood.", "https://hapgood.us/2019/06/19/sift-the-four-moves/", [L6, L9]],
  ["ref-amazon", "Dastin, J. (2018, October 10). <i>Amazon scraps secret AI recruiting tool that showed bias against women</i>. Reuters.", "https://www.reuters.com/article/world/insight-amazon-scraps-secret-ai-recruiting-tool-that-showed-bias-against-women-idUSKCN1MK0AG/", [L8]],
  ["ref-ftc", "Federal Trade Commission. (2023, March 20). <i>Scammers use AI to enhance their family emergency schemes</i>. Consumer Advice.", "https://consumer.ftc.gov/consumer-alerts/2023/03/scammers-use-ai-enhance-their-family-emergency-schemes", [L9]],
  ["ref-mlcc", "Google. (n.d.). <i>Machine learning crash course</i>. Google for Developers.", "https://developers.google.com/machine-learning/crash-course", [L2]],
  ["ref-iea", "International Energy Agency. (2025). <i>Energy and AI</i>.", "https://www.iea.org/reports/energy-and-ai", [L9]],
  ["ref-khanmigo", "Khan Academy. (n.d.). <i>Khanmigo</i>.", "https://www.khanmigo.ai/", [L4]],
  ["ref-speech", "Koenecke, A., Nam, A., Lake, E., Nudell, J., Quartey, M., Mengesha, Z., Toups, C., Rickford, J. R., Jurafsky, D., &amp; Goel, S. (2020). Racial disparities in automated speech recognition. <i>Proceedings of the National Academy of Sciences, 117</i>(14), 7684-7689.", "https://doi.org/10.1073/pnas.1915768117", [L8]],
  ["ref-commonsense", "Madden, M., Calvin, A., Hasse, A., &amp; Lenhart, A. (2024). <i>The dawn of the AI era: Teens, parents, and the adoption of generative AI at home and school</i>. Common Sense Media.", "https://about.commonsensemedia.org/research/reports/dawn-ai-era-teens-parents-and-adoption-generative-ai-home-and-school", [L4]],
  ["ref-mata", "<i>Mata v. Avianca, Inc.</i>, No. 22-cv-1461 (S.D.N.Y. June 22, 2023) (opinion and order on sanctions).", "https://www.courtlistener.com/docket/63107798/54/mata-v-avianca-inc/", [L3]],
  ["ref-apa", "McAdoo, T. (2023, April 7). <i>How to cite ChatGPT</i>. APA Style.", "https://apastyle.apa.org/blog/how-to-cite-chatgpt", [L7]],
  ["ref-dartmouth", "McCarthy, J., Minsky, M. L., Rochester, N., &amp; Shannon, C. E. (1955). <i>A proposal for the Dartmouth summer research project on artificial intelligence</i>.", "http://jmc.stanford.edu/articles/dartmouth/dartmouth.pdf", [L1]],
  ["ref-mla", "MLA Style Center. (2023, March 17). <i>How do I cite generative AI in MLA style?</i> Modern Language Association.", "https://style.mla.org/citing-generative-ai/", [L7]],
  ["ref-apollo", "National Aeronautics and Space Administration. (n.d.). <i>Apollo 11 mission overview</i>.", "https://www.nasa.gov/history/apollo-11-mission-overview/", [L6]],
  ["ref-nist", "National Institute of Standards and Technology. (2023). <i>Artificial intelligence risk management framework (AI RMF 1.0)</i> (NIST AI 100-1).", "https://doi.org/10.6028/NIST.AI.100-1", [L8, L9]],
  ["ref-classifier", "OpenAI. (2023, January 31; updated July 20). <i>New AI classifier for indicating AI-written text</i>.", "https://openai.com/index/new-ai-classifier-for-indicating-ai-written-text/", [L7]],
  ["ref-openai-prompting", "OpenAI. (n.d.). <i>Prompt engineering</i>. OpenAI developer documentation.", "https://developers.openai.com/api/docs/guides/prompt-engineering", [L5]],
  ["ref-tokens", "OpenAI. (n.d.). <i>What are tokens and how to count them?</i> OpenAI Help Center.", "https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them", [L3]],
  ["ref-samuel", "Samuel, A. L. (1959). Some studies in machine learning using the game of checkers. <i>IBM Journal of Research and Development, 3</i>(3), 210-229.", "https://doi.org/10.1147/rd.33.0210", [L1, L2]],
  ["ref-pew", "Sidoti, O., Park, E., &amp; Gottfried, J. (2025, January 15). <i>About a quarter of U.S. teens have used ChatGPT for schoolwork, double the share in 2023</i>. Pew Research Center.", "https://www.pewresearch.org/short-reads/2025/01/15/about-a-quarter-of-us-teens-have-used-chatgpt-for-schoolwork-double-the-share-in-2023/", [L4]],
  ["ref-alphago", "Silver, D., Schrittwieser, J., Simonyan, K., Antonoglou, I., Huang, A., Guez, A., Hubert, T., Baker, L., Lai, M., Bolton, A., Chen, Y., Lillicrap, T., Hui, F., Sifre, L., van den Driessche, G., Graepel, T., &amp; Hassabis, D. (2017). Mastering the game of Go without human knowledge. <i>Nature, 550</i>, 354-359.", "https://doi.org/10.1038/nature24270", [L2]],
  ["ref-aiindex", "Stanford Institute for Human-Centered AI. (2025). <i>The AI Index 2025 annual report</i>. Stanford University.", "https://hai.stanford.edu/ai-index/2025-ai-index-report", [L1, L3]],
  ["ref-tsa", "Technology Student Association. (2026). <i>High school competitive events guide for the 2027 and 2028 national TSA conferences</i>, Webmaster event and Themes and Problems.", "https://tsaweb.org/competitions/themes-and-problems", [L7, "site requirements"]],
  ["ref-unesco", "UNESCO. (2023). <i>Guidance for generative AI in education and research</i>.", "https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research", [L5, L7, L9]],
  ["ref-ed", "U.S. Department of Education, Office of Educational Technology. (2023). <i>Artificial intelligence and the future of teaching and learning: Insights and recommendations</i>.", "https://www.ed.gov/sites/ed/files/documents/ai-report/ai-report.pdf", [L4, L6]],
  ["ref-transformer", "Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, L., &amp; Polosukhin, I. (2017). Attention is all you need. <i>Advances in Neural Information Processing Systems, 30</i>.", "https://arxiv.org/abs/1706.03762", [L3]],
  ["ref-lateral", "Wineburg, S., &amp; McGrew, S. (2019). Lateral reading and the nature of expertise: Reading less and learning more when evaluating digital information. <i>Teachers College Record, 121</i>(11), 1-40.", "https://doi.org/10.1177/016146811912101102", [L6]],
];

const BUILD_REFS = [
  ["ref-mdn", "Mozilla. (n.d.). <i>MDN Web Docs</i>. Reference for HTML, CSS, JavaScript and Web Storage.", "https://developer.mozilla.org/en-US/", ["site code"]],
  ["ref-wcag", "World Wide Web Consortium. (2023). <i>Web content accessibility guidelines (WCAG) 2.2</i>.", "https://www.w3.org/TR/WCAG22/", ["color contrast, keyboard access, target sizes"]],
  ["ref-atkinson", "Braille Institute of America. (n.d.). <i>Atkinson Hyperlegible font</i>.", "https://www.brailleinstitute.org/freefont/", ["body and code typefaces"]],
  ["ref-bricolage", "Triay, M. (2023). <i>Bricolage Grotesque</i> [Typeface]. Google Fonts.", "https://fonts.google.com/specimen/Bricolage+Grotesque", ["heading typeface"]],
  ["ref-ofl", "SIL International. (2007). <i>SIL Open Font License, version 1.1</i>.", "https://openfontlicense.org/", ["font licensing"]],
  ["ref-emil", "Kowalski, E. (n.d.). <i>Design engineering skills</i> [Guidance for interface animation].", "https://emilkowal.ski/", ["motion timing and easing"]],
  ["ref-impeccable", "Bakaus, P. (n.d.). <i>Impeccable</i> [Design guidance for AI coding tools].", "https://impeccable.style/", ["layout, type and contrast checks"]],
  ["ref-easing", "<i>Easing.dev</i>. (n.d.). Easing curve reference.", "https://www.easing.dev/", ["animation curves"]],
  ["ref-higgsfield", "Higgsfield. (n.d.). <i>Higgsfield</i> [Image generation platform and website design method].", "https://higgsfield.ai/", ["all images, design boards"]],
];

const refItem = ([id, cite, url, used]) =>
  `          <li id="${id}"><span>${cite} <a href="${url}" rel="noopener">${url.replace(/^https?:\/\//, "")}</a><span class="used">Used in: ${used.join("; ")}</span></span></li>`;

const main = `    <div class="wrap" style="padding-bottom:clamp(3rem,7vw,5rem)">
      <header class="page-head">
        <h1>Sources</h1>
        <p class="lede">Where every fact on this site comes from, what the site is built with, who owns what, and how AI was used to make it.</p>
        <ul class="anchors">
          <li><a class="link" href="#forms">TSA forms</a></li>
          <li><a class="link" href="#references">References</a></li>
          <li><a class="link" href="#technology">Technology</a></li>
          <li><a class="link" href="#copyright">Copyright and permissions</a></li>
          <li><a class="link" href="#ai-disclosure">AI disclosure</a></li>
          <li><a class="link" href="#design">Design process</a></li>
        </ul>
      </header>

      <section class="section--tight" id="forms" aria-labelledby="forms-title" style="padding-bottom:0">
        <h2 id="forms-title" style="margin-bottom:1.25rem">TSA forms</h2>
        <ul class="docs">
          <li><a class="doc" href="/docs/student-copyright-checklist.pdf"><span class="doc__ext">PDF</span><span><b>Student Copyright Checklist</b><small>One page. What this site uses and who owns it.</small></span></a></li>
          <li><a class="doc" href="/docs/resources-and-ai-reflection.pdf"><span class="doc__ext">PDF</span><span><b>Resources and AI Reflection</b><small>How AI and other tools shaped the site.</small></span></a></li>
        </ul>
      </section>

      <section class="section--tight prose wide" id="references" aria-labelledby="refs-title" style="padding-bottom:0">
        <h2 id="refs-title">References</h2>
        <p style="max-width:38rem">${REFS.length} sources for the lesson content, in alphabetical order. Each entry lists the lessons that rely on it, and each lesson links back here.</p>
        <ol class="refs">
${REFS.map(refItem).join("\n")}
        </ol>

        <h3>Design and development references</h3>
        <ol class="refs" style="counter-reset:ref ${REFS.length}">
${BUILD_REFS.map(refItem).join("\n")}
        </ol>
      </section>

      <section class="section--tight prose" id="technology" aria-labelledby="tech-title" style="padding-bottom:0">
        <h2 id="tech-title">Technology</h2>
        <p><strong>No web framework, website builder or content management system was used.</strong> The site is hand-coded HTML, CSS and JavaScript, served as static files.</p>
        <div class="table-scroll">
          <table class="cmp">
            <thead><tr><th scope="col">Part</th><th scope="col">What is used</th></tr></thead>
            <tbody>
              <tr><th scope="row">Pages</th><td>HTML5 with semantic landmarks, one stylesheet, no CSS framework.</td></tr>
              <tr><th scope="row">Interactivity</th><td>Plain JavaScript modules. No libraries. The activities, quizzes and XP engine are original code.</td></tr>
              <tr><th scope="row">Progress</th><td>The browser’s localStorage. Nothing is sent to a server, and the site sets no cookies and does no tracking.</td></tr>
              <tr><th scope="row">Page assembly</th><td>A short Node.js script of our own (<code>tools/build.mjs</code>) stamps the shared header and footer onto each page before upload. It has no dependencies.</td></tr>
              <tr><th scope="row">Animation</th><td>CSS transitions and keyframes, plus the browser’s Web Animations API for the pin burst. No animation library. All motion is reduced or switched off for visitors whose device asks for less.</td></tr>
              <tr><th scope="row">Images</th><td>WebP files, resized with the open-source sharp library before upload.</td></tr>
              <tr><th scope="row">Type</th><td>Bricolage Grotesque for headings. Atkinson Hyperlegible Next and Mono for text, chosen because the Braille Institute designed them to be easy to tell apart letter by letter. All self-hosted.</td></tr>
              <tr><th scope="row">Hosting</th><td>Cloudflare, deployed from a GitHub repository.</td></tr>
              <tr><th scope="row">Testing</th><td>Chromium driven by Playwright for link, layout and interaction checks at desktop, tablet and phone widths.</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="section--tight prose" id="copyright" aria-labelledby="copyright-title" style="padding-bottom:0">
        <h2 id="copyright-title">Copyright and permissions</h2>
        <p>No copyrighted material from other sources is reproduced on this site, so no written permissions were needed. Here is what the site contains and who owns it.</p>
        <ul>
          <li><strong>Text.</strong> Written for this site. Facts, figures and study results are stated in our own words and credited in the reference list.</li>
          <li><strong>Photographs and pins.</strong> Every image was generated for this site with Higgsfield, using the GPT Image 2.6 model. No stock photos, no images from other websites and no pictures of real people are used.</li>
          <li><strong>Logo and icons.</strong> Drawn for this site as SVG.</li>
          <li><strong>Fonts.</strong> Bricolage Grotesque, Atkinson Hyperlegible Next and Atkinson Hyperlegible Mono are licensed under the SIL Open Font License 1.1, which allows free use and self-hosting. The license files are in <a href="/assets/fonts/OFL-Bricolage-Grotesque.txt">the fonts folder</a>.</li>
          <li><strong>Product names.</strong> ChatGPT, Claude, Gemini, Copilot and the other tools named in the lessons are trademarks of their owners. They are named only to identify them. No logos are shown, and no company sponsors or endorses this site.</li>
          <li><strong>Code.</strong> Original to this project. No third-party scripts run on the site.</li>
        </ul>
      </section>

      <section class="section--tight prose" id="ai-disclosure" aria-labelledby="ai-title" style="padding-bottom:0">
        <h2 id="ai-title">AI disclosure</h2>
        <p>A site that teaches students to disclose AI use should do it first. TSA permits generative AI in this event. This is the full record.</p>
        <div class="table-scroll">
          <table class="cmp">
            <thead><tr><th scope="col">Tool</th><th scope="col">What it did</th></tr></thead>
            <tbody>
              <tr><th scope="row">Claude Code<br><small>Anthropic</small></th><td>Wrote the site’s HTML, CSS and JavaScript and drafted the lesson text, working from the TSA event rules and rating form, the team’s direction, and the sources listed above.</td></tr>
              <tr><th scope="row">Higgsfield, GPT Image 2.6<br><small>Higgsfield, OpenAI</small></th><td>Generated four design boards before any code was written, a first set of five photographs, the sheet of twelve pins, and the five scenes now on the site.</td></tr>
              <tr><th scope="row">Design guidance sets<br><small>Higgsfield, Emil Kowalski, Impeccable, Taste Skill</small></th><td>Written rules for AI tools about layout, type, motion and plain wording. They shaped the look and the editing.</td></tr>
            </tbody>
          </table>
        </div>
        <h3>What AI does not do here</h3>
        <p>No AI model runs on this website. The next-word predictor is a small program that counts word pairs in your browser. The sample chatbot replies in the prompt lab and the claim check were written in advance and are labelled as such. Nothing you type is sent anywhere.</p>
        <h3>How the work was checked</h3>
        <ul>
          <li>Every statistic, date and quotation in the lessons is tied to a source in the reference list, and was compared with that source.</li>
          <li>Every link, image and activity was tested in a browser at desktop, tablet and phone sizes.</li>
          <li>Text and controls were checked for color contrast and keyboard access against WCAG 2.2.</li>
        </ul>
        <p>The team is responsible for everything published here, including the parts that AI drafted.</p>
      </section>

      <section class="section--tight prose wide" id="design" aria-labelledby="design-title" style="padding-bottom:0">
        <h2 id="design-title">Design process</h2>
        <p style="max-width:38rem">The idea behind the name: people call AI a black box, so the site opens the box and lays the parts out. Before any code existed, the design was drawn as four boards. The first build followed them closely, with a yellow field and objects laid out flat. After review the team wanted a more professional look, so the palette moved to deep indigo with one coral accent, the photographs became small worlds rising out of the box, and motion was added throughout. The layouts on the boards stayed.</p>
        <ul class="boards">
          <li><img src="/docs/design/board-hero.webp" width="1344" height="752" alt="Design board for the home page: a yellow field, the headline “AI isn’t magic. Lift the lid.” and an open black box with its contents laid out." loading="lazy" decoding="async"><span>Board 1: home page</span></li>
          <li><img src="/docs/design/board-modules.webp" width="1344" height="752" alt="Design board for the module section: three tall panels in blue, red and green, numbered 1 to 3." loading="lazy" decoding="async"><span>Board 2: the three modules</span></li>
          <li><img src="/docs/design/board-lesson.webp" width="1344" height="752" alt="Design board for a lesson page: a lesson list on the left, an article with a next-word demo and a quiz question." loading="lazy" decoding="async"><span>Board 3: lesson page</span></li>
          <li><img src="/docs/design/board-progress.webp" width="1344" height="752" alt="Design board for the progress page: a yellow level panel, module progress bars and a tray of round pins." loading="lazy" decoding="async"><span>Board 4: progress page</span></li>
        </ul>
      </section>
    </div>`;

const lost = `    <section class="lost on-brand">
      <div class="lost__copy">
        <h1>Nothing in this box</h1>
        <p>That page does not exist, or it has moved. The lessons are all still where you left them.</p>
        <a class="btn btn--lg" href="/learn/">See all lessons</a>
      </div>
      <div class="lost__art">
        <img src="/assets/img/empty-box-640.webp" srcset="/assets/img/empty-box-640.webp 640w, /assets/img/empty-box-1024.webp 1024w" sizes="(max-width: 62rem) 100vw, 50vw" width="1024" height="688" alt="An empty black box with its lid leaning on it. One small glowing marble has rolled far away across the floor." decoding="async">
      </div>
    </section>`;

export default [
  {
    out: "sources/index.html",
    html: page({
      title: "Sources and AI disclosure · Unboxed",
      description: "The Unboxed reference page: every source behind the lessons, the technology used, copyright and permissions, the required TSA forms and a full AI disclosure.",
      nav: "sources",
      main,
    }),
  },
  {
    out: "404.html",
    html: page({
      title: "Page not found · Unboxed",
      description: "This page does not exist. Head back to the Unboxed lessons.",
      bodyClass: "page-home",
      noindex: true,
      main: lost,
    }),
  },
];
