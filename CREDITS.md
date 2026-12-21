# Portfolio AI, speech and music

Built with [Llama 3.3 70B Instruct](https://www.llama.com/) served by [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/). The guide sends the current question and, for context, public topic identifiers to the portfolio’s Cloudflare Worker. It uses a small set of public portfolio records. AI answers can contain mistakes.

The browser can display a labeled portfolio excerpt if the AI service is unavailable. It does not download model weights.

When Voice is on, the guide reads generated replies with [Deepgram Aura](https://developers.cloudflare.com/workers-ai/models/aura-1/) on Cloudflare Workers AI using the Luna voice. Only a checked answer with a short-lived playback ticket can be narrated. The browser reuses the current recording for replay. If the service is unavailable, the guide can use an installed English voice or a recorded overview.

The offline recordings and story summaries use [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) and [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx), blending Heart and Bella. Audio is synthesized, and no voice model is downloaded by the visitor.

Windward is an original piece written for this portfolio and rendered with [GeneralUser GS](https://github.com/mrbumpy409/GeneralUser-GS) by S. Christian Collins. See [instrument credits](assets/GeneralUser-license.txt).

Company marks are listed in [company credits](assets/companies/SOURCES.md). Font licenses are included beside the fonts.

## Publication previews

The VR title and Figure 6 come from [Selvaraju, Arshad, Mukhlason and Mahananto, PLATFORM 7(2)](https://pressjournal.utp.edu.my/index.php/PJST/article/view/112), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The previews show excerpts from pages 1 and 7 of the PDF.

The rockmelon title and author line are from [Chua et al., i-IDeA 2024, p. 199](https://ir.uitm.edu.my/id/eprint/105328/). The salary report preview summarizes [section 3.1 of the authors’ technical report](https://www.researchgate.net/publication/373841757_Analysis_Of_The_Salary_For_Cyber_Security_And_AiMl_Professionals_Worldwide).

[Astro Awani](https://www.astroawani.com/berita-malaysia/utp-terus-unggul-1441-graduan-dirai-gemilang-548905), [Bernama](https://www.bernama.com/bm/news.php?id=2484414) and [Lenovo StoryHub](https://news.lenovo.com/pressroom/press-releases/all-48-teams-use-fifa-ai-pro-world-cup-2026/) host the photos and interface image. LinkedIn hosts the embedded posts. The interactive examples use invented data.
