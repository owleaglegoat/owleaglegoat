# Portfolio AI, speech and music

The guide generates replies on the visitor’s device with [LiquidAI LFM2.5-350M](https://huggingface.co/LiquidAI/LFM2.5-350M-GGUF/tree/657e078c94084481950a2d555a941481f715536b) (Q4_K_M). The unmodified weights are fetched from Hugging Face when needed. See the [Liquid AI license](llm/lfm-license.txt).

The browser runs [wllama 4.1.0](https://github.com/ngxson/wllama) including the compatibility build ([MIT notice](llm/wllama-license.txt)) and [llama.cpp](https://github.com/ggml-org/llama.cpp) ([MIT notice](llm/llama-cpp-license.txt)).

The in-browser search table is an int8 conversion of [minishlab/potion-base-2M](https://huggingface.co/minishlab/potion-base-2M/tree/389b9f64be5aa4ae7a6bc6fe95ef20ce485ae5da), an MIT-licensed Model2Vec model. See [MIT notice](assets/potion-license.txt).

Generated replies use an installed local English voice when available. The recorded greeting was synthesized using [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) and [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx), with the British English George voice.

Windward is an original piece written for this portfolio and rendered with [GeneralUser GS](https://github.com/mrbumpy409/GeneralUser-GS) by S. Christian Collins. See [instrument credits](assets/GeneralUser-license.txt).

Company marks are listed in [company credits](assets/companies/SOURCES.md). Font licenses are included beside the fonts.
