// Sources data. Citations are split into plain text and italic parts, so no HTML
// is ever parsed. Links are stored without a scheme and built as https in the page.

export type CitePart = string | { em: string }

export interface Reference {
  id: string
  cite: CitePart[]
  link: string
  usedIn: string[]
}

// Lesson sources, in alphabetical order by author.
export const REFERENCES: readonly Reference[] = [
  { id: "ref-ai4k12", cite: ["AI4K12 Initiative. (n.d.). ", { em: "Five big ideas in artificial intelligence" }, ". Association for the Advancement of Artificial Intelligence and Computer Science Teachers Association."], link: "ai4k12.org/", usedIn: ["What AI is, and what it is not","How machines learn from examples"] },
  { id: "ref-anthropic-prompting", cite: ["Anthropic. (n.d.). ", { em: "Prompt engineering overview" }, ". Claude documentation."], link: "platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview", usedIn: ["Write prompts that get useful answers"] },
  { id: "ref-gendershades", cite: ["Buolamwini, J., & Gebru, T. (2018). Gender shades: Intersectional accuracy disparities in commercial gender classification. ", { em: "Proceedings of Machine Learning Research, 81" }, ", 77-91."], link: "proceedings.mlr.press/v81/buolamwini18a.html", usedIn: ["When AI is unfair"] },
  { id: "ref-sift", cite: ["Caulfield, M. (2019, June 19). ", { em: "SIFT (the four moves)" }, ". Hapgood."], link: "hapgood.us/2019/06/19/sift-the-four-moves/", usedIn: ["Study with AI, then check its work","Privacy, deepfakes and the power bill"] },
  { id: "ref-amazon", cite: ["Dastin, J. (2018, October 10). ", { em: "Amazon scraps secret AI recruiting tool that showed bias against women" }, ". Reuters."], link: "www.reuters.com/article/world/insight-amazon-scraps-secret-ai-recruiting-tool-that-showed-bias-against-women-idUSKCN1MK0AG/", usedIn: ["When AI is unfair"] },
  { id: "ref-ftc", cite: ["Federal Trade Commission. (2023, March 20). ", { em: "Scammers use AI to enhance their family emergency schemes" }, ". Consumer Advice."], link: "consumer.ftc.gov/consumer-alerts/2023/03/scammers-use-ai-enhance-their-family-emergency-schemes", usedIn: ["Privacy, deepfakes and the power bill"] },
  { id: "ref-mlcc", cite: ["Google. (n.d.). ", { em: "Machine learning crash course" }, ". Google for Developers."], link: "developers.google.com/machine-learning/crash-course", usedIn: ["How machines learn from examples"] },
  { id: "ref-iea", cite: ["International Energy Agency. (2025). ", { em: "Energy and AI" }, "."], link: "www.iea.org/reports/energy-and-ai", usedIn: ["Privacy, deepfakes and the power bill"] },
  { id: "ref-khanmigo", cite: ["Khan Academy. (n.d.). ", { em: "Khanmigo" }, "."], link: "www.khanmigo.ai/", usedIn: ["Pick the right tool for the job"] },
  { id: "ref-speech", cite: ["Koenecke, A., Nam, A., Lake, E., Nudell, J., Quartey, M., Mengesha, Z., Toups, C., Rickford, J. R., Jurafsky, D., & Goel, S. (2020). Racial disparities in automated speech recognition. ", { em: "Proceedings of the National Academy of Sciences, 117" }, "(14), 7684-7689."], link: "doi.org/10.1073/pnas.1915768117", usedIn: ["When AI is unfair"] },
  { id: "ref-commonsense", cite: ["Madden, M., Calvin, A., Hasse, A., & Lenhart, A. (2024). ", { em: "The dawn of the AI era: Teens, parents, and the adoption of generative AI at home and school" }, ". Common Sense Media."], link: "about.commonsensemedia.org/research/reports/dawn-ai-era-teens-parents-and-adoption-generative-ai-home-and-school", usedIn: ["Pick the right tool for the job"] },
  { id: "ref-mata", cite: [{ em: "Mata v. Avianca, Inc." }, ", No. 22-cv-1461 (S.D.N.Y. June 22, 2023) (opinion and order on sanctions)."], link: "www.courtlistener.com/docket/63107798/54/mata-v-avianca-inc/", usedIn: ["How a chatbot picks the next word"] },
  { id: "ref-apa", cite: ["McAdoo, T. (2023, April 7). ", { em: "How to cite ChatGPT" }, ". APA Style."], link: "apastyle.apa.org/blog/how-to-cite-chatgpt", usedIn: ["Your work, your name"] },
  { id: "ref-dartmouth", cite: ["McCarthy, J., Minsky, M. L., Rochester, N., & Shannon, C. E. (1955). ", { em: "A proposal for the Dartmouth summer research project on artificial intelligence" }, "."], link: "jmc.stanford.edu/articles/dartmouth/dartmouth.pdf", usedIn: ["What AI is, and what it is not"] },
  { id: "ref-mla", cite: ["MLA Style Center. (2023, March 17). ", { em: "How do I cite generative AI in MLA style?" }, " Modern Language Association."], link: "style.mla.org/citing-generative-ai/", usedIn: ["Your work, your name"] },
  { id: "ref-apollo", cite: ["National Aeronautics and Space Administration. (n.d.). ", { em: "Apollo 11 mission overview" }, "."], link: "www.nasa.gov/history/apollo-11-mission-overview/", usedIn: ["Study with AI, then check its work"] },
  { id: "ref-nist", cite: ["National Institute of Standards and Technology. (2023). ", { em: "Artificial intelligence risk management framework (AI RMF 1.0)" }, " (NIST AI 100-1)."], link: "doi.org/10.6028/NIST.AI.100-1", usedIn: ["When AI is unfair","Privacy, deepfakes and the power bill"] },
  { id: "ref-classifier", cite: ["OpenAI. (2023, January 31; updated July 20). ", { em: "New AI classifier for indicating AI-written text" }, "."], link: "openai.com/index/new-ai-classifier-for-indicating-ai-written-text/", usedIn: ["Your work, your name"] },
  { id: "ref-openai-prompting", cite: ["OpenAI. (n.d.). ", { em: "Prompt engineering" }, ". OpenAI developer documentation."], link: "developers.openai.com/api/docs/guides/prompt-engineering", usedIn: ["Write prompts that get useful answers"] },
  { id: "ref-tokens", cite: ["OpenAI. (n.d.). ", { em: "What are tokens and how to count them?" }, " OpenAI Help Center."], link: "help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them", usedIn: ["How a chatbot picks the next word"] },
  { id: "ref-samuel", cite: ["Samuel, A. L. (1959). Some studies in machine learning using the game of checkers. ", { em: "IBM Journal of Research and Development, 3" }, "(3), 210-229."], link: "doi.org/10.1147/rd.33.0210", usedIn: ["What AI is, and what it is not","How machines learn from examples"] },
  { id: "ref-pew", cite: ["Sidoti, O., Park, E., & Gottfried, J. (2025, January 15). ", { em: "About a quarter of U.S. teens have used ChatGPT for schoolwork, double the share in 2023" }, ". Pew Research Center."], link: "www.pewresearch.org/short-reads/2025/01/15/about-a-quarter-of-us-teens-have-used-chatgpt-for-schoolwork-double-the-share-in-2023/", usedIn: ["Pick the right tool for the job"] },
  { id: "ref-alphago", cite: ["Silver, D., Schrittwieser, J., Simonyan, K., Antonoglou, I., Huang, A., Guez, A., Hubert, T., Baker, L., Lai, M., Bolton, A., Chen, Y., Lillicrap, T., Hui, F., Sifre, L., van den Driessche, G., Graepel, T., & Hassabis, D. (2017). Mastering the game of Go without human knowledge. ", { em: "Nature, 550" }, ", 354-359."], link: "doi.org/10.1038/nature24270", usedIn: ["How machines learn from examples"] },
  { id: "ref-aiindex", cite: ["Stanford Institute for Human-Centered AI. (2025). ", { em: "The AI Index 2025 annual report" }, ". Stanford University."], link: "hai.stanford.edu/ai-index/2025-ai-index-report", usedIn: ["What AI is, and what it is not","How a chatbot picks the next word"] },
  { id: "ref-tsa", cite: ["Technology Student Association. (2026). ", { em: "High school competitive events guide for the 2027 and 2028 national TSA conferences" }, ", Webmaster event and Themes and Problems."], link: "tsaweb.org/competitions/themes-and-problems", usedIn: ["Your work, your name","site requirements"] },
  { id: "ref-unesco", cite: ["UNESCO. (2023). ", { em: "Guidance for generative AI in education and research" }, "."], link: "www.unesco.org/en/articles/guidance-generative-ai-education-and-research", usedIn: ["Write prompts that get useful answers","Your work, your name","Privacy, deepfakes and the power bill"] },
  { id: "ref-ed", cite: ["U.S. Department of Education, Office of Educational Technology. (2023). ", { em: "Artificial intelligence and the future of teaching and learning: Insights and recommendations" }, "."], link: "www.ed.gov/sites/ed/files/documents/ai-report/ai-report.pdf", usedIn: ["Pick the right tool for the job","Study with AI, then check its work"] },
  { id: "ref-transformer", cite: ["Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, L., & Polosukhin, I. (2017). Attention is all you need. ", { em: "Advances in Neural Information Processing Systems, 30" }, "."], link: "arxiv.org/abs/1706.03762", usedIn: ["How a chatbot picks the next word"] },
  { id: "ref-lateral", cite: ["Wineburg, S., & McGrew, S. (2019). Lateral reading and the nature of expertise: Reading less and learning more when evaluating digital information. ", { em: "Teachers College Record, 121" }, "(11), 1-40."], link: "doi.org/10.1177/016146811912101102", usedIn: ["Study with AI, then check its work"] },
]

// Design and development references. Each names what it supports on this site.
export const DESIGN_REFERENCES: readonly Reference[] = [
  { id: "ref-mdn", cite: ["Mozilla. (n.d.). ", { em: "MDN Web Docs" }, ". Reference for HTML, CSS, JavaScript and Web Storage."], link: "developer.mozilla.org/en-US/", usedIn: ["site code"] },
  { id: "ref-wcag", cite: ["World Wide Web Consortium. (2023). ", { em: "Web content accessibility guidelines (WCAG) 2.2" }, "."], link: "www.w3.org/TR/WCAG22/", usedIn: ["color contrast, keyboard access, target sizes"] },
  { id: "ref-intertight", cite: ["Andersson, R. (n.d.). ", { em: "Inter Tight" }, " [Typeface]. Licensed under the SIL Open Font License 1.1."], link: "fonts.google.com/specimen/Inter+Tight", usedIn: ["main typeface for every page"] },
  { id: "ref-geist", cite: ["Vercel. (2024). ", { em: "Geist" }, " [Typeface]."], link: "vercel.com/font", usedIn: ["Geist Mono, for small labels, lot numbers and data"] },
  { id: "ref-ofl", cite: ["SIL International. (2007). ", { em: "SIL Open Font License, version 1.1" }, "."], link: "openfontlicense.org/", usedIn: ["font licensing"] },
  { id: "ref-emil", cite: ["Kowalski, E. (n.d.). ", { em: "Design engineering guidelines" }, " [Guidance for interface animation]."], link: "emilkowal.ski/", usedIn: ["motion timing and easing"] },
  { id: "ref-easing", cite: [{ em: "Easing.dev" }, ". (n.d.). Easing curve reference."], link: "www.easing.dev/", usedIn: ["animation curves"] },
  { id: "ref-react", cite: ["React Team. (n.d.). ",{"em":"React"}," [JavaScript library for user interfaces]. React documentation."], link: "react.dev", usedIn: ["Framework for every page"] },
  { id: "ref-vite", cite: ["Vite Team. (n.d.). ",{"em":"Vite"}," [Build tool and development server]."], link: "vite.dev", usedIn: ["Build and development server"] },
  { id: "ref-tailwind", cite: ["Tailwind Labs. (n.d.). ",{"em":"Tailwind CSS"}," [Utility-first CSS framework]."], link: "tailwindcss.com", usedIn: ["Styling"] },
  { id: "ref-motion", cite: ["Motion. (n.d.). ",{"em":"Motion"}," [Animation library for React]."], link: "motion.dev", usedIn: ["Page and component animation"] },
  { id: "ref-gsap", cite: ["GreenSock. (n.d.). ",{"em":"GSAP"}," [JavaScript animation library and @gsap/react]. Used under the Standard \"No Charge\" License from Webflow."], link: "gsap.com", usedIn: ["Scroll reveals"] },
  { id: "ref-reactbits", cite: ["React Bits. (n.d.). ",{"em":"React Bits"}," [Animated React components]. Used under its MIT and Commons Clause license."], link: "reactbits.dev", usedIn: ["Count-up numbers (adapted)"] },
  { id: "ref-kokonut", cite: ["Kokonut UI. (n.d.). ",{"em":"Kokonut UI"}," [React components]. Used under the MIT License."], link: "kokonutui.com", usedIn: ["Hold-to-reset button (adapted)"] },
  { id: "ref-watermelon", cite: ["Watermelon. (n.d.). ",{"em":"Watermelon UI"}," [React components]. Used under the MIT License."], link: "ui.watermelon.sh", usedIn: ["Onboarding checklist (adapted)"] },
  { id: "ref-echarts", cite: ["Apache ECharts. (n.d.). ",{"em":"Apache ECharts"}," [Charting library]. Apache License 2.0."], link: "echarts.apache.org", usedIn: ["Progress charts"] },
  { id: "ref-animejs", cite: ["Anime.js. (n.d.). ",{"em":"Anime.js"}," [JavaScript animation library]."], link: "animejs.com", usedIn: ["Line drawing and celebrations"] },
  { id: "ref-sonner", cite: ["Emil Kowalski. (n.d.). ",{"em":"Sonner"}," [Toast component for React]."], link: "sonner.emilkowal.ski", usedIn: ["Pop-up messages"] },
  { id: "ref-lucide", cite: ["Lucide. (n.d.). ",{"em":"Lucide"}," [Open source icon library]. ISC License."], link: "lucide.dev", usedIn: ["Icons"] },
  { id: "ref-cfassets", cite: ["Cloudflare. (n.d.). ",{"em":"Cloudflare Workers static assets"}," [Developer documentation]."], link: "developers.cloudflare.com/workers/static-assets/", usedIn: ["Hosting and the security check"] },
  { id: "ref-turnstile", cite: ["Cloudflare. (n.d.). ",{"em":"Cloudflare Turnstile"}," [Developer documentation]."], link: "developers.cloudflare.com/turnstile/", usedIn: ["Human check on first visit"] },
  { id: "ref-cfaudit", cite: ["Cloudflare. (n.d.). ",{"em":"Security audit guide"}," [Security review checklist]."], link: "github.com/cloudflare/security-audit-skill", usedIn: ["Security review"] },
  { id: "ref-kokoro", cite: ["hexgrad. (n.d.). ",{"em":"Kokoro-82M"}," [Text-to-speech model, voice af_heart]. Source at github.com/hexgrad/kokoro. Apache License 2.0."], link: "huggingface.co/hexgrad/Kokoro-82M", usedIn: ["Narration voice for lesson videos (AI voice)"] },
  { id: "ref-ffmpeg", cite: ["FFmpeg Developers. (n.d.). ",{"em":"FFmpeg"}," [Multimedia framework]. GNU Lesser General Public License (LGPL), version 2.1 or later."], link: "ffmpeg.org/legal.html", usedIn: ["Encoding lesson videos"] },
  { id: "ref-owasp", cite: ["OWASP Foundation. (n.d.). ",{"em":"Secure Headers Project"},"."], link: "owasp.org/www-project-secure-headers/", usedIn: ["Security headers"] },
]

export const TECH_ROWS: readonly { part: string; uses: string }[] = [
  { part: 'Framework', uses: 'React 19 with React Router 7, built with Vite 7 and TypeScript.' },
  { part: 'Styling', uses: 'Tailwind CSS 4.' },
  { part: 'Animation', uses: 'Motion, Anime.js and GSAP.' },
  { part: 'Components', uses: 'React Bits, Kokonut UI and Watermelon UI: open-source copy-paste component code, adapted and restyled by us.' },
  { part: 'Charts', uses: 'Apache ECharts.' },
  { part: 'Videos', uses: 'Lesson videos are drawn from HTML with our own renderer and encoded with ffmpeg. The narration is an AI voice from Kokoro-82M.' },
  { part: 'Toasts', uses: 'Sonner.' },
  { part: 'Icons', uses: 'Lucide.' },
  { part: 'Fonts', uses: 'Inter Tight and Geist Mono (SIL Open Font License, self-hosted).' },
  { part: 'Hosting', uses: 'Cloudflare Workers with static assets, and a small security Worker that checks every request and runs the human check (Cloudflare Turnstile).' },
  { part: 'Progress storage', uses: "The browser's localStorage only." },
]
