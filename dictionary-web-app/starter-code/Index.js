 const themetoggle = document.querySelector(".theme-toggle");
    const body = document.querySelector("body");
    const dictionary = document.querySelector(".dictionary");
    const inputsearch = document.querySelector(".input-query");
    const err = document.querySelector(".err");
    const wordclass = document.querySelector(".word-class");
    const transcription = document.querySelector(".transcription");
    const audio = document.querySelector(".word-audio");
    const playBtn = document.querySelector(".play-btn");
    const meaning = document.querySelector(".meaning");
    const synonymword = document.querySelector(".synonym-word");
    const verbmeaning = document.querySelector(".verb-meaning");
    const exampleText = document.querySelector(".example-text");

    // Theme toggle
    themetoggle.addEventListener("click", () => {
      dictionary.classList.toggle("dark");
      body.classList.toggle("dark");
      themetoggle.classList.toggle("dark");
    });

    // Fetch word details
    async function getWord(word) {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
      if (!res.ok) throw new Error("Word not found");
      const data = await res.json();
      const wordData = data[0];

      let transcriptionText = "", audioSrc = "";
      for (const p of wordData.phonetics) {
        if (p.text && !transcriptionText) transcriptionText = p.text;
        if (p.audio && !audioSrc) audioSrc = p.audio;
        if (transcriptionText && audioSrc) break;
      }

      const nounMeaning = wordData.meanings.find(m => m.partOfSpeech === "noun") || {};
      const verbMeaning = wordData.meanings.find(m => m.partOfSpeech === "verb") || {};

      return {
        word: wordData.word,
        transcription: transcriptionText,
        audio: audioSrc,
        nounDef: nounMeaning.definitions?.[0]?.definition || "",
        synonyms: nounMeaning.definitions?.[0]?.synonyms || [],
        verbDef: verbMeaning.definitions?.[0]?.definition || "",
        example: nounMeaning.definitions?.[0]?.example || verbMeaning.definitions?.[0]?.example || ""
      };
    }

    // Play audio
    playBtn.addEventListener("click", () => {
      if (audio.src) audio.play();
    });

    // Search event
    inputsearch.addEventListener("keydown", async (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const query = inputsearch.value.trim();
        if (!query) {
          err.style.display = "block";
          err.textContent = "Please input a word";
          return;
        }
        err.style.display = "none";
        try {
          const wordDetails = await getWord(query);
          wordclass.textContent = wordDetails.word;
          transcription.textContent = wordDetails.transcription;
          audio.src = wordDetails.audio || "";
          meaning.textContent = wordDetails.nounDef;
          synonymword.textContent = wordDetails.synonyms.join(", ") || "No synonyms";
          verbmeaning.textContent = wordDetails.verbDef;
          exampleText.textContent = wordDetails.example;
        } catch (err) {
          console.error(err);
          err.style.display = "block";
          err.textContent = "Word not found!";
        }
      }
    });