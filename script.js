/* =====================================================
   HALLOWEEN CHRONICLES — FULL ADVENTURE
   Town Square, Pumpkin House, Witch House, Ghost House, and Final Treasure Hunt.
===================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // --------------------------------------------------
  // BACKGROUND MUSIC — MENU + ADVENTURE TRACKS
  // Music stays off until enabled by the player. The preference
  // is remembered in this browser, and track changes cross-fade.
  // --------------------------------------------------
  const menuMusic = document.getElementById("menuMusic");
  const adventureMusic = document.getElementById("adventureMusic");
  const musicToggle = document.getElementById("musicToggle");
  const musicLabel = document.getElementById("musicLabel");
  const musicStorageKey = "halloweenChroniclesMusicEnabled";
  const musicVolume = 1;
  let currentMusicTrack = "menu";
  // Music is enabled on a first visit; players can turn it off in Settings.
  // Browsers will only begin playback after the first real user gesture.
  let musicEnabled = true;
  let musicFadeTimer = null;

  try {
    const savedMusicPreference = window.localStorage.getItem(musicStorageKey);
    if (savedMusicPreference !== null) {
      musicEnabled = savedMusicPreference === "true";
    }
  } catch (error) {
    console.warn("Music preference could not be read:", error);
  }

  [menuMusic, adventureMusic].forEach((audio) => {
    if (audio) {
      audio.volume = musicVolume;
      audio.loop = true;
    }
  });

  function syncMusicControls() {
    const activeAudio = currentMusicTrack === "adventure" ? adventureMusic : menuMusic;
    const isActuallyPlaying = Boolean(activeAudio && !activeAudio.paused);
    if (musicToggle && musicLabel) {
      musicToggle.classList.toggle("is-playing", musicEnabled && isActuallyPlaying);
      musicToggle.setAttribute("aria-pressed", String(musicEnabled));
      musicToggle.setAttribute("aria-label", musicEnabled ? "Turn music off" : "Turn music on");
      musicLabel.textContent = musicEnabled ? "MUSIC ON" : "MUSIC OFF";
    }
    const settingsCheckbox = document.getElementById("musicEnabledCheckbox");
    if (settingsCheckbox) settingsCheckbox.checked = musicEnabled;
  }

  function stopMusicTracks() {
    if (musicFadeTimer !== null) {
      window.clearInterval(musicFadeTimer);
      musicFadeTimer = null;
    }
    [menuMusic, adventureMusic].forEach((audio) => {
      if (audio) {
        audio.pause();
        audio.volume = musicVolume;
      }
    });
    syncMusicControls();
  }

  function startCurrentMusic() {
    const activeAudio = currentMusicTrack === "adventure" ? adventureMusic : menuMusic;
    const otherAudio = currentMusicTrack === "adventure" ? menuMusic : adventureMusic;
    if (!musicEnabled || !activeAudio) return;

    if (musicFadeTimer !== null) {
      window.clearInterval(musicFadeTimer);
      musicFadeTimer = null;
    }
    if (otherAudio) otherAudio.pause();
    activeAudio.volume = musicVolume;
    const attempt = activeAudio.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch((error) => {
        console.warn("Background music playback was blocked:", error);
        if (musicLabel) musicLabel.textContent = "TAP TO PLAY";
      });
    }
    syncMusicControls();
  }

  function setMusicEnabled(enabled) {
    musicEnabled = Boolean(enabled);
    try {
      window.localStorage.setItem(musicStorageKey, String(musicEnabled));
    } catch (error) {
      console.warn("Music preference could not be saved:", error);
    }

    if (!musicEnabled) {
      stopMusicTracks();
      return;
    }
    startCurrentMusic();
    syncMusicControls();
  }

  function selectMusicTrack(trackName) {
    const nextTrack = trackName === "adventure" ? "adventure" : "menu";
    if (nextTrack === currentMusicTrack) {
      if (musicEnabled) startCurrentMusic();
      syncMusicControls();
      return;
    }

    const previousAudio = currentMusicTrack === "adventure" ? adventureMusic : menuMusic;
    const nextAudio = nextTrack === "adventure" ? adventureMusic : menuMusic;
    currentMusicTrack = nextTrack;

    if (!musicEnabled || !nextAudio) {
      if (previousAudio) previousAudio.pause();
      if (nextAudio) nextAudio.pause();
      syncMusicControls();
      return;
    }

    if (musicFadeTimer !== null) {
      window.clearInterval(musicFadeTimer);
      musicFadeTimer = null;
    }

    const previousStartVolume = previousAudio && !previousAudio.paused ? previousAudio.volume : 0;
    nextAudio.volume = 0;
    const attempt = nextAudio.play();
    if (attempt && typeof attempt.catch === "function") {
      attempt.catch((error) => {
        console.warn("Adventure music playback was blocked:", error);
        if (musicFadeTimer !== null) {
          window.clearInterval(musicFadeTimer);
          musicFadeTimer = null;
        }
        nextAudio.pause();
        nextAudio.volume = musicVolume;
        if (previousAudio && previousStartVolume > 0) {
          previousAudio.volume = musicVolume;
          currentMusicTrack = previousAudio === adventureMusic ? "adventure" : "menu";
        }
        syncMusicControls();
      });
    }

    const duration = 650;
    const steps = 20;
    let step = 0;
    musicFadeTimer = window.setInterval(() => {
      step += 1;
      const progress = Math.min(step / steps, 1);
      nextAudio.volume = musicVolume * progress;
      if (previousAudio && previousStartVolume > 0) {
        previousAudio.volume = previousStartVolume * (1 - progress);
      }
      if (progress >= 1) {
        window.clearInterval(musicFadeTimer);
        musicFadeTimer = null;
        if (previousAudio) {
          previousAudio.pause();
          previousAudio.volume = musicVolume;
        }
        nextAudio.volume = musicVolume;
      }
    }, duration / steps);
    syncMusicControls();
  }

  if (musicToggle) {
    musicToggle.addEventListener("click", () => setMusicEnabled(!musicEnabled));
  }

  // A saved ON preference may resume only after the browser receives a
  // real user gesture; this avoids unreliable autoplay on mobile browsers.
  if (musicEnabled) {
    const resumeSavedMusic = (event) => {
      if (event && event.target instanceof Element && event.target.closest("#musicToggle")) return;
      if (musicEnabled) startCurrentMusic();
      document.removeEventListener("pointerdown", resumeSavedMusic, true);
      document.removeEventListener("keydown", resumeSavedMusic, true);
    };
    document.addEventListener("pointerdown", resumeSavedMusic, true);
    document.addEventListener("keydown", resumeSavedMusic, true);
  }
  syncMusicControls();

  // --------------------------------------------------
  // ELEMENTS
  // --------------------------------------------------
  const playButton = document.getElementById("playButton");
  const instructionsButton = document.getElementById("instructionsButton");
  const settingsButton = document.getElementById("settingsButton");
  const modal = document.getElementById("infoModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const closeModalButton = document.getElementById("closeModalButton");
  const modalConfirmButton = document.getElementById("modalConfirmButton");
  const mainMenu = document.getElementById("mainMenu");
  const openingScene = document.getElementById("openingScene");
  const enterTownButton = document.getElementById("enterTownButton");
  const openingBackButton = document.getElementById("openingBackButton");

  const townStoryScene = document.getElementById("townStoryScene");
  const townStoryImage = document.getElementById("townStoryImage");
  const townStoryBackdrop = document.getElementById("townStoryBackdrop");
  const townDialogue = document.getElementById("townDialogue");
  const townSpeaker = document.getElementById("townSpeaker");
  const townDialogueText = document.getElementById("townDialogueText");
  const townNextButton = document.getElementById("townNextButton");
  const townPreviousButton = document.getElementById("townPreviousButton");
  const townSceneCounter = document.getElementById("townSceneCounter");
  const mapFullscreenUI = document.getElementById("mapFullscreenUI");
  const backToTownButton = document.getElementById("backToTownButton");
  const mapSettingsButton = document.getElementById("mapSettingsButton");

  // Interactive Adventure Map controls
  const mapHotspots = document.getElementById("mapHotspots");
  const mapStopCard = document.getElementById("mapStopCard");
  const mapStopEyebrow = document.getElementById("mapStopEyebrow");
  const mapStopTitle = document.getElementById("mapStopTitle");
  const mapStopDescription = document.getElementById("mapStopDescription");
  const mapStopStatus = document.getElementById("mapStopStatus");
  const closeMapStopCard = document.getElementById("closeMapStopCard");
  const enterMapStopButton = document.getElementById("enterMapStopButton");

  // Pumpkin House scene and learning challenge elements.
  const pumpkinHouseScene = document.getElementById("pumpkinHouseScene");
  const houseBackToMapButton = document.getElementById("houseBackToMapButton");
  const pumpkinSettingsButton = document.getElementById("pumpkinSettingsButton");
  const pumpkinStoryPreviousButton = document.getElementById("pumpkinStoryPreviousButton");
  const pumpkinRiddleBackButton = document.getElementById("pumpkinRiddleBackButton");
  const pumpkinClueBackButton = document.getElementById("pumpkinClueBackButton");
  const pumpkinActivityReviewButton = document.getElementById("pumpkinActivityReviewButton");
  const pumpkinActivityRiddleButton = document.getElementById("pumpkinActivityRiddleButton");
  const pumpkinCompletionReviewButton = document.getElementById("pumpkinCompletionReviewButton");
  const pumpkinCompletionRiddleButton = document.getElementById("pumpkinCompletionRiddleButton");
  const pumpkinCompletionClueButton = document.getElementById("pumpkinCompletionClueButton");
  const pumpkinCompletionActivityButton = document.getElementById("pumpkinCompletionActivityButton");
  const pumpkinActivityBackCompletionButton = document.getElementById("pumpkinActivityBackCompletionButton");
  const clueJournalButton = document.getElementById("clueJournalButton");
  const pumpkinHouseStoryImage = document.getElementById("pumpkinHouseStoryImage");
  const pumpkinHouseSpeaker = document.getElementById("pumpkinHouseSpeaker");
  const pumpkinHouseDialogueText = document.getElementById("pumpkinHouseDialogueText");
  const pumpkinSceneCounter = document.getElementById("pumpkinSceneCounter");
  const pumpkinHouseNextButton = document.getElementById("pumpkinHouseNextButton");
  const pumpkinRiddleScreen = document.getElementById("pumpkinRiddleScreen");
  const pumpkinAnswerChoices = document.getElementById("pumpkinAnswerChoices");
  const pumpkinAnswerFeedback = document.getElementById("pumpkinAnswerFeedback");
  const pumpkinRevealClueButton = document.getElementById("pumpkinRevealClueButton");
  const pumpkinClueRevealScreen = document.getElementById("pumpkinClueRevealScreen");
  const collectPumpkinClueButton = document.getElementById("collectPumpkinClueButton");
  const pumpkinStoryActivityScreen = document.getElementById("pumpkinStoryActivityScreen");
  const pumpkinPictureChoices = document.getElementById("pumpkinPictureChoices");
  const pumpkinSentenceFields = document.getElementById("pumpkinSentenceFields");
  const pumpkinSelectedCount = document.getElementById("pumpkinSelectedCount");
  const pumpkinActivityFeedback = document.getElementById("pumpkinActivityFeedback");
  const completePumpkinActivityButton = document.getElementById("completePumpkinActivityButton");
  const viewPumpkinClueButton = document.getElementById("viewPumpkinClueButton");
  const pumpkinCompletionScreen = document.getElementById("pumpkinCompletionScreen");
  const pumpkinCompletionMapButton = document.getElementById("pumpkinCompletionMapButton");
  const clueJournalPanel = document.getElementById("clueJournalPanel");
  const clueJournalCloseButton = document.getElementById("clueJournalCloseButton");
  const clueJournalProgress = document.getElementById("clueJournalProgress");
  const clueJournalSlots = document.getElementById("clueJournalSlots");

  const extendedHouseScene = document.getElementById("extendedHouseScene");
  const extendedHouseBackdrop = document.getElementById("extendedHouseBackdrop");
  const extendedHouseKicker = document.getElementById("extendedHouseKicker");
  const extendedHouseTitle = document.getElementById("extendedHouseTitle");
  const extendedClueJournalButton = document.getElementById("extendedClueJournalButton");
  const extendedSettingsButton = document.getElementById("extendedSettingsButton");
  const extendedMapButton = document.getElementById("extendedMapButton");
  const extendedStoryImage = document.getElementById("extendedStoryImage");
  const extendedStoryDialogue = document.getElementById("extendedStoryDialogue");
  const extendedStorySpeaker = document.getElementById("extendedStorySpeaker");
  const extendedStoryText = document.getElementById("extendedStoryText");
  const extendedSceneCounter = document.getElementById("extendedSceneCounter");
  const extendedStoryPreviousButton = document.getElementById("extendedStoryPreviousButton");
  const extendedStoryHomeButton = document.getElementById("extendedStoryHomeButton");
  const extendedStoryNextButton = document.getElementById("extendedStoryNextButton");
  const extendedRiddleScreen = document.getElementById("extendedRiddleScreen");
  const extendedGuardianEmblem = document.getElementById("extendedGuardianEmblem");
  const extendedRiddleEyebrow = document.getElementById("extendedRiddleEyebrow");
  const extendedRiddleTitle = document.getElementById("extendedRiddleTitle");
  const extendedRiddleIntro = document.getElementById("extendedRiddleIntro");
  const extendedRiddlePrompt = document.getElementById("extendedRiddlePrompt");
  const extendedAnswerChoices = document.getElementById("extendedAnswerChoices");
  const extendedAnswerFeedback = document.getElementById("extendedAnswerFeedback");
  const extendedRiddleBackButton = document.getElementById("extendedRiddleBackButton");
  const extendedRiddleContinueButton = document.getElementById("extendedRiddleContinueButton");
  const extendedActivityScreen = document.getElementById("extendedActivityScreen");
  const extendedActivityEyebrow = document.getElementById("extendedActivityEyebrow");
  const extendedActivityTitle = document.getElementById("extendedActivityTitle");
  const extendedActivityInstruction = document.getElementById("extendedActivityInstruction");
  const extendedActivityTag = document.getElementById("extendedActivityTag");
  const extendedActivityContent = document.getElementById("extendedActivityContent");
  const extendedActivityFeedback = document.getElementById("extendedActivityFeedback");
  const extendedActivityBackButton = document.getElementById("extendedActivityBackButton");
  const extendedActivityReviewButton = document.getElementById("extendedActivityReviewButton");
  const extendedActivityCompleteButton = document.getElementById("extendedActivityCompleteButton");
  const extendedClueScreen = document.getElementById("extendedClueScreen");
  const extendedClueEyebrow = document.getElementById("extendedClueEyebrow");
  const extendedClueTitle = document.getElementById("extendedClueTitle");
  const extendedClueText = document.getElementById("extendedClueText");
  const extendedClueWord = document.getElementById("extendedClueWord");
  const extendedClueNumber = document.getElementById("extendedClueNumber");
  const extendedClueBackButton = document.getElementById("extendedClueBackButton");
  const extendedCollectClueButton = document.getElementById("extendedCollectClueButton");
  const extendedCompletionScreen = document.getElementById("extendedCompletionScreen");
  const extendedCompletionEyebrow = document.getElementById("extendedCompletionEyebrow");
  const extendedCompletionTitle = document.getElementById("extendedCompletionTitle");
  const extendedCompletionText = document.getElementById("extendedCompletionText");
  const extendedCompletionClue = document.getElementById("extendedCompletionClue");
  const extendedCompletionClueWord = document.getElementById("extendedCompletionClueWord");
  const extendedCompletionClueCount = document.getElementById("extendedCompletionClueCount");
  const extendedNextDestination = document.getElementById("extendedNextDestination");
  const extendedCompletionReviewButton = document.getElementById("extendedCompletionReviewButton");
  const extendedCompletionRiddleButton = document.getElementById("extendedCompletionRiddleButton");
  const extendedCompletionClueButton = document.getElementById("extendedCompletionClueButton");
  const extendedCompletionActivityButton = document.getElementById("extendedCompletionActivityButton");
  const extendedCompletionMapButton = document.getElementById("extendedCompletionMapButton");
  const extendedCompletionHomeButton = document.getElementById("extendedCompletionHomeButton");

  const required = [
    playButton, instructionsButton, settingsButton, modal, modalTitle, modalBody,
    closeModalButton, modalConfirmButton, mainMenu, openingScene, enterTownButton, openingBackButton,
    townStoryScene, townStoryImage, townStoryBackdrop, townDialogue, townSpeaker,
    townDialogueText, townNextButton, townPreviousButton, townSceneCounter, mapFullscreenUI, backToTownButton, mapSettingsButton,
    mapHotspots, mapStopCard, mapStopEyebrow, mapStopTitle,
    mapStopDescription, mapStopStatus, closeMapStopCard, enterMapStopButton,
    pumpkinHouseScene, houseBackToMapButton, pumpkinSettingsButton, pumpkinStoryPreviousButton, pumpkinRiddleBackButton, pumpkinClueBackButton,
    pumpkinActivityReviewButton, pumpkinActivityRiddleButton, pumpkinCompletionReviewButton, pumpkinCompletionRiddleButton, pumpkinCompletionClueButton,
    pumpkinCompletionActivityButton, pumpkinActivityBackCompletionButton, clueJournalButton,
    pumpkinHouseStoryImage, pumpkinHouseSpeaker, pumpkinHouseDialogueText,
    pumpkinSceneCounter, pumpkinHouseNextButton, pumpkinRiddleScreen,
    pumpkinAnswerChoices, pumpkinAnswerFeedback, pumpkinRevealClueButton,
    pumpkinClueRevealScreen, collectPumpkinClueButton, pumpkinStoryActivityScreen,
    pumpkinPictureChoices, pumpkinSentenceFields, pumpkinSelectedCount,
    pumpkinActivityFeedback, completePumpkinActivityButton, viewPumpkinClueButton,
    pumpkinCompletionScreen, pumpkinCompletionMapButton, clueJournalPanel,
    clueJournalCloseButton, clueJournalProgress, clueJournalSlots,
    extendedHouseScene, extendedHouseBackdrop, extendedHouseKicker, extendedHouseTitle,
    extendedClueJournalButton, extendedSettingsButton, extendedMapButton, extendedStoryImage,
    extendedStoryDialogue, extendedStorySpeaker, extendedStoryText, extendedSceneCounter,
    extendedStoryPreviousButton, extendedStoryHomeButton, extendedStoryNextButton, extendedRiddleScreen, extendedGuardianEmblem,
    extendedRiddleEyebrow, extendedRiddleTitle, extendedRiddleIntro, extendedRiddlePrompt,
    extendedAnswerChoices, extendedAnswerFeedback, extendedRiddleBackButton, extendedRiddleContinueButton,
    extendedActivityScreen, extendedActivityEyebrow, extendedActivityTitle, extendedActivityInstruction,
    extendedActivityTag, extendedActivityContent, extendedActivityFeedback, extendedActivityBackButton,
    extendedActivityReviewButton, extendedActivityCompleteButton, extendedClueScreen,
    extendedClueEyebrow, extendedClueTitle, extendedClueText, extendedClueWord, extendedClueNumber,
    extendedClueBackButton, extendedCollectClueButton, extendedCompletionScreen,
    extendedCompletionEyebrow, extendedCompletionTitle, extendedCompletionText, extendedCompletionClue,
    extendedCompletionClueWord, extendedCompletionClueCount, extendedNextDestination,
    extendedCompletionReviewButton, extendedCompletionRiddleButton, extendedCompletionClueButton,
    extendedCompletionActivityButton, extendedCompletionMapButton, extendedCompletionHomeButton
  ];
  if (required.some((element) => !element)) {
    console.error("Halloween Chronicles: a required scene element is missing.");
    return;
  }

  const townScenes = [
    {
      src: "assets/scenes/town-square/01-arriving.png",
      alt: "Jack, Sally, and Molly arriving at the moonlit Halloween town square",
      speaker: "THE THREE TRAVELERS",
      text: "Jack, Sally, and Molly arrived at the quiet town square. The castle stood beyond the trees.",
      button: "LOOK AROUND"
    },
    {
      src: "assets/scenes/town-square/02-exploring.png",
      alt: "The three friends pausing to explore the Halloween town square",
      speaker: "THE THREE TRAVELERS",
      text: "They stopped for a moment and looked around the mysterious town. A stranger seemed to be waiting nearby.",
      button: "MEET THE OLD MAN"
    },
    {
      src: "assets/scenes/town-square/03-meeting-old-man.png",
      alt: "The three friends meeting a friendly mysterious old man",
      speaker: "THE OLD MAN",
      text: "Good evening, young travelers. You look as if you are searching for an adventure.",
      button: "CONTINUE"
    },
    {
      src: "assets/scenes/town-square/04-receiving-map.png",
      alt: "The old man showing the parchment adventure map to the three friends",
      speaker: "THE OLD MAN",
      text: "Visit all three houses and solve the riddles inside. Each house will give you one clue. Collect all three clues to find the Halloween treasure!",
      button: "LOOK AT THE MAP"
    },
    {
      src: "assets/scenes/town-square/05-map-closeup.png",
      alt: "A close-up of the parchment adventure map held by the old man and the three friends",
      speaker: "THE MYSTERIOUS MAP",
      text: "The parchment reveals five places connected by one winding route. Three houses hold three clues, and one hidden treasure waits at the end.",
      button: "ZOOM TO THE MAP"
    },
    {
      src: "assets/map/halloween-adventure-map.png",
      alt: "The standalone parchment adventure map showing Town Square, Pumpkin House, Witch's House, Ghost House, and the Old Oak Tree",
      speaker: "THE MYSTERIOUS MAP",
      text: "The route is clear: Town Square, Pumpkin House, Witch's House, Ghost House, and finally the Old Oak Tree.",
      button: "OPEN THE MAP"
    }
  ];

  // House 1 continues directly from the approved Pumpkin House arrival image.
  const pumpkinScenes = [
    {
      src: "assets/scenes/pumpkin-house/01-arriving.png",
      alt: "Jack, Sally, and Molly arriving at the Pumpkin House",
      speaker: "THE THREE TRAVELERS",
      text: "Jack, Sally, and Molly followed the map and arrived at the Pumpkin House.",
      button: "NEXT SCENE"
    },
    {
      src: "assets/scenes/pumpkin-house/02-knocking-door.png",
      alt: "Jack knocking on the Pumpkin House door while Sally and Molly watch",
      speaker: "THE THREE TRAVELERS",
      text: "Next, Jack knocked on the wooden door while Sally and Molly waited beside him.",
      button: "NEXT SCENE"
    },
    {
      src: "assets/scenes/pumpkin-house/03-guardian-opens-door.png",
      alt: "The Pumpkin Guardian opening the door and welcoming the three friends",
      speaker: "PUMPKIN GUARDIAN",
      text: "The Pumpkin Guardian opened the door and invited the three friends inside.",
      button: "ENTER THE HOUSE"
    },
    {
      src: "assets/scenes/pumpkin-house/04-solving-riddle.png",
      alt: "The Pumpkin Guardian presenting a riddle to Jack, Sally, and Molly inside the house",
      speaker: "PUMPKIN GUARDIAN",
      text: "Inside the house, the guardian prepared a little riddle for the three adventurers.",
      button: "TAKE THE RIDDLE"
    },
    {
      src: "assets/scenes/pumpkin-house/05-receiving-clue.png",
      alt: "After completing their activity, the friends receive the first clue UNDER from the Pumpkin Guardian",
      speaker: "PUMPKIN GUARDIAN",
      text: "After completing their story activity, the three friends received their first clue: UNDER. They kept it safe for the next part of their adventure.",
      button: "COLLECT THE FIRST CLUE"
    }
  ];

  const pumpkinPictureSources = [
    "assets/scenes/pumpkin-house/01-arriving.png",
    "assets/scenes/pumpkin-house/02-knocking-door.png",
    "assets/scenes/pumpkin-house/03-guardian-opens-door.png",
    "assets/scenes/pumpkin-house/04-solving-riddle.png",
    "assets/scenes/pumpkin-house/05-receiving-clue.png"
  ];

  // Preload story frames so the scene changes do not flash or show a broken image.
  [...townScenes, ...pumpkinScenes].forEach((scene) => {
    const preload = new Image();
    preload.src = scene.src;
  });
  pumpkinPictureSources.forEach((src) => {
    const preload = new Image();
    preload.src = src;
  });

  let lastFocusedElement = null;
  let modalCloseTimer = null;
  let sceneTimer = null;
  let townStage = 0;
  let mapIsFullscreen = false;
  let isChangingScene = false;
  let lastFocusedMapHotspot = null;
  let selectedMapStop = null;
  let pumpkinReviewReturnTarget = null;
  let pumpkinRiddleReturnTarget = null;
  let pumpkinClueReturnTarget = null;
  let extendedHouseType = "witch";
  let extendedSceneIndex = 0;
  let extendedReviewReturnTarget = null;
  let extendedRiddleReturnTarget = "story";
  let extendedClueReturnTarget = "activity";
  let extendedIsFinalAdventure = false;
  let extendedAfterAnswer = false;

  // The Town Square is the starting point and is already completed.
  const mapStopOrder = [
    "town-square",
    "pumpkin-house",
    "witch-house",
    "ghost-house",
    "old-oak-tree"
  ];

  const mapStopInfo = {
    "town-square": {
      title: "START — TOWN SQUARE",
      description: "Jack, Sally, and Molly received their mysterious adventure map here.",
      availableText: "STARTING POINT COMPLETED"
    },
    "pumpkin-house": {
      title: "PUMPKIN HOUSE",
      description: "Meet Pumpkin, solve the first riddle, and collect the first clue: UNDER.",
      availableText: "FIRST DESTINATION — CHALLENGE READY"
    },
    "witch-house": {
      title: "WITCH'S HOUSE",
      description: "Meet the Witch, solve her riddle, arrange the events in chronological order, and collect the second clue: THE OLD.",
      availableText: "SECOND DESTINATION — CHALLENGE READY"
    },
    "ghost-house": {
      title: "GHOST HOUSE",
      description: "Meet the Ghost, solve the final riddle, tell your complete Halloween story, and collect the final clue: OAK TREE.",
      availableText: "THIRD DESTINATION — CHALLENGE READY"
    },
    "old-oak-tree": {
      title: "OLD OAK TREE",
      description: "Combine UNDER, THE OLD, and OAK TREE. Follow the map to find the hidden treasure beneath the ancient oak.",
      availableText: "FINAL DESTINATION — TREASURE HUNT READY"
    }
  };

  const progressStorageKey = "halloweenChroniclesProgressV4";
  let savedProgress = {};
  try {
    savedProgress = JSON.parse(window.localStorage.getItem(progressStorageKey) || "{}") || {};
  } catch (error) {
    console.warn("Halloween Chronicles: saved progress could not be read.", error);
  }
  let pumpkinRiddleSolved = Boolean(savedProgress.pumpkinRiddleSolved);
  let pumpkinClueCollected = Boolean(savedProgress.pumpkinClueCollected);
  let pumpkinActivitySubmitted = Boolean(savedProgress.pumpkinActivitySubmitted || savedProgress.pumpkinActivityComplete);
  let pumpkinActivityComplete = Boolean(savedProgress.pumpkinActivityComplete);
  const pumpkinSelectedPictures = new Set(Array.isArray(savedProgress.pumpkinSelectedPictures)
    ? savedProgress.pumpkinSelectedPictures.map(Number).filter((id) => id >= 1 && id <= 5)
    : []);
  // House 2, House 3, and Final Adventure progress. Existing Pumpkin House data is preserved.
  let witchRiddleSolved = Boolean(savedProgress.witchRiddleSolved);
  let witchActivityComplete = Boolean(savedProgress.witchActivityComplete);
  let witchClueCollected = Boolean(savedProgress.witchClueCollected);
  let witchOrderVerified = Boolean(savedProgress.witchOrderVerified);
  let witchOrderState = Array.isArray(savedProgress.witchOrderState)
    ? savedProgress.witchOrderState.map(Number).filter((id) => Number.isInteger(id) && id >= 0 && id <= 4)
    : [2, 0, 4, 1, 3];
  if (new Set(witchOrderState).size !== 5 || witchOrderState.length !== 5) witchOrderState = [2, 0, 4, 1, 3];

  let ghostRiddleSolved = Boolean(savedProgress.ghostRiddleSolved);
  let ghostActivityComplete = Boolean(savedProgress.ghostActivityComplete);
  let ghostClueCollected = Boolean(savedProgress.ghostClueCollected);
  let ghostStoryDraft = typeof savedProgress.ghostStoryDraft === "string" ? savedProgress.ghostStoryDraft : "";
  let ghostStoryChecks = {
    simplePast: Boolean(savedProgress.ghostStoryChecks?.simplePast),
    sequenceWords: Boolean(savedProgress.ghostStoryChecks?.sequenceWords),
    chronological: Boolean(savedProgress.ghostStoryChecks?.chronological)
  };
  let finalAdventureComplete = Boolean(savedProgress.finalAdventureComplete);
  const completedMapStops = new Set(["town-square"]);
  if (pumpkinActivityComplete || pumpkinClueCollected) completedMapStops.add("pumpkin-house");
  if (witchClueCollected) completedMapStops.add("witch-house");
  if (ghostClueCollected) completedMapStops.add("ghost-house");
  if (finalAdventureComplete) completedMapStops.add("old-oak-tree");

  function saveGameProgress() {
    const sentenceDraft = {};
    for (let id = 1; id <= 5; id += 1) {
      const field = document.getElementById(`pumpkinSentence${id}`);
      sentenceDraft[id] = field ? field.value : "";
    }
    const data = {
      pumpkinRiddleSolved,
      pumpkinClueCollected,
      pumpkinActivitySubmitted,
      pumpkinActivityComplete,
      pumpkinSelectedPictures: [...pumpkinSelectedPictures],
      pumpkinSentenceDraft: sentenceDraft,
      witchRiddleSolved,
      witchActivityComplete,
      witchClueCollected,
      witchOrderVerified,
      witchOrderState: [...witchOrderState],
      ghostRiddleSolved,
      ghostActivityComplete,
      ghostClueCollected,
      ghostStoryDraft,
      ghostStoryChecks: { ...ghostStoryChecks },
      finalAdventureComplete
    };
    // Keep the in-memory copy synchronized so returning to House 1 restores the latest draft.
    savedProgress = data;
    try {
      window.localStorage.setItem(progressStorageKey, JSON.stringify(data));
    } catch (error) {
      console.warn("Halloween Chronicles: progress could not be saved in this browser.", error);
    }
  }

  function updateClueJournal() {
    // Show only clues the player has actually collected. Future clues are never exposed early.
    const collectedClues = [];
    if (pumpkinClueCollected) collectedClues.push({ number: "01", word: "UNDER" });
    if (witchClueCollected) collectedClues.push({ number: "02", word: "THE OLD" });
    if (ghostClueCollected) collectedClues.push({ number: "03", word: "OAK TREE" });

    const label = `CLUE JOURNAL · ${collectedClues.length}/3`;
    clueJournalButton.textContent = label;
    if (extendedClueJournalButton) extendedClueJournalButton.textContent = label;
    clueJournalProgress.textContent = `${collectedClues.length} OF 3 CLUES COLLECTED`;
    clueJournalSlots.replaceChildren();

    if (collectedClues.length === 0) {
      const emptyMessage = document.createElement("p");
      emptyMessage.className = "clue-journal-empty";
      emptyMessage.textContent = "No clues collected yet. Complete a house challenge to discover your first clue.";
      clueJournalSlots.appendChild(emptyMessage);
      return;
    }

    collectedClues.forEach((clue) => {
      const slot = document.createElement("div");
      slot.className = "clue-journal-slot is-collected";
      const number = document.createElement("span");
      number.textContent = clue.number;
      const word = document.createElement("b");
      word.textContent = clue.word;
      const status = document.createElement("small");
      status.textContent = "COLLECTED";
      slot.append(number, word, status);
      clueJournalSlots.appendChild(slot);
    });
  }

  // Reset is intentionally separate from Refresh and Back navigation.
  // Refresh and Back preserve the player's progress; this action clears it only after confirmation.
  function resetGameProgress() {
    pumpkinRiddleSolved = false;
    pumpkinClueCollected = false;
    pumpkinActivitySubmitted = false;
    pumpkinActivityComplete = false;
    pumpkinReviewReturnTarget = null;
    pumpkinRiddleReturnTarget = null;
    pumpkinClueReturnTarget = null;
    pumpkinSelectedPictures.clear();
    witchRiddleSolved = false;
    witchActivityComplete = false;
    witchClueCollected = false;
    witchOrderVerified = false;
    witchOrderState = [2, 0, 4, 1, 3];
    ghostRiddleSolved = false;
    ghostActivityComplete = false;
    ghostClueCollected = false;
    ghostStoryDraft = "";
    ghostStoryChecks = { simplePast: false, sequenceWords: false, chronological: false };
    finalAdventureComplete = false;
    extendedReviewReturnTarget = null;
    extendedRiddleReturnTarget = "story";
    extendedClueReturnTarget = "activity";
    savedProgress = {};
    extendedActivityContent.replaceChildren();
    completedMapStops.clear();
    completedMapStops.add("town-square");

    for (let id = 1; id <= 5; id += 1) {
      const field = document.getElementById(`pumpkinSentence${id}`);
      if (field) field.value = "";
    }

    pumpkinAnswerChoices.querySelectorAll("[data-answer]").forEach((button) => {
      button.disabled = false;
      button.classList.remove("is-correct", "is-wrong");
    });
    pumpkinAnswerFeedback.textContent = "Choose one answer to continue.";
    pumpkinAnswerFeedback.classList.remove("is-correct-feedback", "is-wrong-feedback");
    pumpkinRevealClueButton.hidden = true;
    collectPumpkinClueButton.textContent = "COLLECT CLUE";
    pumpkinRiddleBackButton.textContent = "← BACK TO STORY";
    pumpkinClueBackButton.textContent = "← BACK TO ACTIVITY";
    pumpkinClueBackButton.hidden = false;
    isViewingCollectedClue = false;

    try {
      window.localStorage.removeItem(progressStorageKey);
    } catch (error) {
      console.warn("Halloween Chronicles: saved progress could not be removed.", error);
      try {
        window.localStorage.setItem(progressStorageKey, "{}");
      } catch (fallbackError) {
        console.error("Halloween Chronicles: progress reset could not be saved.", fallbackError);
      }
    }

    syncPumpkinPictureSelection(false);
    updateClueJournal();
    updateMapHotspotStates();
    if (pumpkinHouseScene.classList.contains("is-visible") || extendedHouseScene.classList.contains("is-visible")) {
      returnToAdventureMap();
    } else if (mapIsFullscreen) {
      mapStopCard.hidden = true;
    }
  }

  function getNextMapStop() {
    return mapStopOrder.find((stopId) => !completedMapStops.has(stopId)) || null;
  }

  function updateMapHotspotStates() {
    const nextStop = getNextMapStop();
    mapHotspots.querySelectorAll("[data-map-stop]").forEach((button) => {
      const stopId = button.dataset.mapStop;
      const isComplete = completedMapStops.has(stopId);
      const isAvailable = stopId === nextStop;
      const isLocked = !isComplete && !isAvailable;
      const symbol = button.querySelector(".map-hotspot-symbol");

      button.classList.toggle("is-complete", isComplete);
      button.classList.toggle("is-available", isAvailable);
      button.classList.toggle("is-locked", isLocked);
      button.dataset.state = isComplete ? "completed" : isAvailable ? "available" : "locked";
      if (symbol) symbol.textContent = isComplete ? "✓" : isAvailable ? String(mapStopOrder.indexOf(stopId)) : "🔒";

      const stateLabel = isComplete ? "completed" : isAvailable ? "available" : "locked";
      button.setAttribute("aria-label", `${mapStopInfo[stopId].title}, ${stateLabel}`);
    });
  }

  function showMapStopCard(eyebrow, title, description, status, showAction = false, actionLabel = "ENTER PUMPKIN HOUSE", actionStop = null) {
    mapStopEyebrow.textContent = eyebrow;
    mapStopTitle.textContent = title;
    mapStopDescription.textContent = description;
    mapStopStatus.textContent = status;
    selectedMapStop = actionStop;
    enterMapStopButton.hidden = !showAction;
    enterMapStopButton.textContent = actionLabel;
    mapStopCard.hidden = false;
    if (showAction) enterMapStopButton.focus();
    else closeMapStopCard.focus();
  }

  function hideMapStopCard() {
    mapStopCard.hidden = true;
    enterMapStopButton.hidden = true;
    selectedMapStop = null;
    if (lastFocusedMapHotspot && document.contains(lastFocusedMapHotspot)) {
      lastFocusedMapHotspot.focus();
    }
  }

  function handleMapHotspotClick(event) {
    const button = event.target.closest("[data-map-stop]");
    if (!button) return;

    const stopId = button.dataset.mapStop;
    const stop = mapStopInfo[stopId];
    if (!stop) return;
    lastFocusedMapHotspot = button;

    if (completedMapStops.has(stopId)) {
      const reviews = {
        "town-square": ["REVIEW TOWN STORY", "The Town Square story is complete. You can revisit all scenes and read the dialogue again at any time."],
        "pumpkin-house": ["REVIEW PUMPKIN HOUSE", "Your first clue and Create Your Story activity are saved. Reopen the house to review its story, riddle, clue, and writing."],
        "witch-house": ["REVIEW WITCH HOUSE", "Your second clue and Put the Story in Order activity are saved. You can review the scenes, riddle, and completed event order."],
        "ghost-house": ["REVIEW GHOST HOUSE", "Your final clue and Tell Your Halloween Story activity are saved. You can review the story, riddle, and your recount draft."],
        "old-oak-tree": ["REVIEW FINAL ADVENTURE", "The treasure has been found. Revisit the clues, journey to the old oak, and happy ending."]
      };
      const review = reviews[stopId];
      showMapStopCard(
        "COMPLETED LOCATION",
        stop.title,
        review ? review[1] : stop.description,
        "COMPLETED — STORY REVIEW IS AVAILABLE",
        true,
        review ? review[0] : "REVIEW STORY",
        stopId
      );
      return;
    }

    const nextStop = getNextMapStop();
    if (stopId !== nextStop) {
      const stopIndex = mapStopOrder.indexOf(stopId);
      const previousStopId = mapStopOrder[stopIndex - 1];
      const previousStop = mapStopInfo[previousStopId];
      showMapStopCard(
        "LOCATION LOCKED",
        stop.title,
        `Complete ${previousStop.title} before visiting this destination.`,
        "FOLLOW THE ADVENTURE ROUTE IN ORDER"
      );
      return;
    }

    const entryDetails = {
      "pumpkin-house": ["READY — ENTER THE HOUSE TO BEGIN THE FIRST CHALLENGE", "ENTER PUMPKIN HOUSE"],
      "witch-house": ["READY — ENTER THE HOUSE TO BEGIN THE SECOND CHALLENGE", "ENTER WITCH'S HOUSE"],
      "ghost-house": ["READY — ENTER THE HOUSE TO BEGIN THE FINAL HOUSE CHALLENGE", "ENTER GHOST HOUSE"],
      "old-oak-tree": ["ALL THREE CLUES COLLECTED — THE TREASURE HUNT IS READY", "START TREASURE HUNT"]
    };
    const [status, label] = entryDetails[stopId] || [stop.availableText, "CONTINUE"];
    showMapStopCard("AVAILABLE DESTINATION", stop.title, stop.description, status, true, label, stopId);
  }

  // A location becomes complete only after its activity and clue-collection step.
  function completeMapStop(stopId) {
    if (!mapStopInfo[stopId] || stopId !== getNextMapStop()) return false;
    completedMapStops.add(stopId);
    if (stopId === "pumpkin-house") pumpkinActivityComplete = true;
    if (stopId === "witch-house") witchClueCollected = true;
    if (stopId === "ghost-house") ghostClueCollected = true;
    if (stopId === "old-oak-tree") finalAdventureComplete = true;
    saveGameProgress();
    updateMapHotspotStates();
    updateClueJournal();
    return true;
  }

  // Expose a small API so future house challenges can unlock the next map stop.
  window.HalloweenChroniclesMap = {
    completeStop: completeMapStop,
    update: updateMapHotspotStates
  };

  const prefersReducedMotion = () =>
    document.body.classList.contains("reduce-motion") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const delay = (normal, reduced = 20) => prefersReducedMotion() ? reduced : normal;

  function clearSceneTimer() {
    if (sceneTimer !== null) {
      window.clearTimeout(sceneTimer);
      sceneTimer = null;
    }
  }

  // --------------------------------------------------
  // MODAL: PLAY, HOW TO PLAY, SETTINGS
  // --------------------------------------------------
  function openModal(title, content, confirmLabel = "CONTINUE", view = "story") {
    if (modalCloseTimer !== null) {
      window.clearTimeout(modalCloseTimer);
      modalCloseTimer = null;
    }
    lastFocusedElement = document.activeElement;
    modalTitle.textContent = title;
    modalBody.innerHTML = content;
    modalConfirmButton.textContent = confirmLabel;
    modal.dataset.view = view;
    modal.classList.remove("is-closing");
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    closeModalButton.focus();
  }

  function closeModal(afterClose = null, closeDuration = 300) {
    if (!modal.classList.contains("is-open") || modal.classList.contains("is-closing")) return;
    modal.classList.add("is-closing");
    modal.setAttribute("aria-hidden", "true");
    modalCloseTimer = window.setTimeout(() => {
      modal.classList.remove("is-open", "is-closing");
      modalCloseTimer = null;
      if (typeof afterClose === "function") afterClose();
      else if (lastFocusedElement && typeof lastFocusedElement.focus === "function") lastFocusedElement.focus();
    }, closeDuration);
  }

  playButton.addEventListener("click", () => {
    openModal(
      "THE ADVENTURE BEGINS",
      `
        <p>Jack, Sally, and Molly are ready to explore a mysterious Halloween world.</p>
        <p>A mysterious old man is waiting somewhere in the town square with a map to three haunted houses.</p>
        <p class="modal-highlight">Are you ready to begin the adventure?</p>
      `,
      "CONTINUE",
      "story"
    );
  });

  instructionsButton.addEventListener("click", () => {
    openModal(
      "HOW TO PLAY",
      `
        <p>Welcome to Halloween Chronicles!</p>
        <ol>
          <li>Explore the Halloween Adventure Map.</li>
          <li>Visit each house, meet its guardian, solve the riddle, and collect one mystery clue.</li>
          <li>Complete <strong>Create Your Story</strong> by choosing pictures and writing simple past sentences.</li>
          <li>Complete <strong>Put the Story in Order</strong> by arranging events chronologically with sequence words.</li>
          <li>Complete <strong>Tell Your Halloween Story</strong> by combining and retelling your recount.</li>
        </ol>
        <p class="modal-highlight">Complete every challenge to finish your Halloween adventure!</p>
      `,
      "CONTINUE",
      "instructions"
    );
  });

  function openSettingsModal() {
    const isReduced = document.body.classList.contains("reduce-motion");
    openModal(
      "GAME SETTINGS",
      `
        <section class="settings-group" aria-labelledby="audioSettingsTitle">
          <h3 id="audioSettingsTitle" class="settings-group-title">AUDIO SETTINGS</h3>
          <p>Choose whether background music plays during your adventure.</p>
          <label class="setting-row music-setting-row">
            <input type="checkbox" id="musicEnabledCheckbox" ${musicEnabled ? "checked" : ""}>
            <span>Enable background music</span>
          </label>
          <p class="setting-note">The menu theme plays on the Main Menu. The adventure theme begins when you press Continue after Play.</p>
        </section>
        <section class="settings-group" aria-labelledby="visualSettingsTitle">
          <h3 id="visualSettingsTitle" class="settings-group-title">VISUAL SETTINGS</h3>
          <p>Customize the visual movement in the game.</p>
          <label class="setting-row">
            <input type="checkbox" id="reduceMotionCheckbox" ${isReduced ? "checked" : ""}>
            <span>Reduce background animations</span>
          </label>
          <p class="setting-note">Turn this on to pause moving clouds, leaves, fog, lantern, and character idle motion.</p>
        </section>
        <section class="settings-group settings-progress-group" aria-labelledby="progressSettingsTitle">
          <h3 id="progressSettingsTitle" class="settings-group-title">ADVENTURE PROGRESS</h3>
          <p>Your completed houses, collected clues, picture selections, activity results, and writing drafts are saved in this browser. Refreshing the page or using a Back button will not erase them.</p>
          <button class="settings-reset-button" id="resetProgressButton" type="button">RESET GAME PROGRESS</button>
          <div class="settings-reset-confirmation" id="resetProgressConfirmation" hidden>
            <p class="settings-reset-warning">Are you sure? This will erase all collected clues, completed houses, picture selections, story drafts, activity results, and final adventure progress in this browser.</p>
            <div class="settings-reset-actions">
              <button class="settings-reset-cancel" id="cancelResetProgressButton" type="button">KEEP MY PROGRESS</button>
              <button class="settings-reset-confirm" id="confirmResetProgressButton" type="button">YES, RESET</button>
            </div>
          </div>
          <p class="settings-reset-feedback" id="resetProgressFeedback" role="status" aria-live="polite"></p>
        </section>
      `,
      "DONE",
      "settings"
    );

    const musicEnabledCheckbox = document.getElementById("musicEnabledCheckbox");
    if (musicEnabledCheckbox) {
      musicEnabledCheckbox.addEventListener("change", () => {
        setMusicEnabled(musicEnabledCheckbox.checked);
      });
    }

    const reduceMotionCheckbox = document.getElementById("reduceMotionCheckbox");
    if (reduceMotionCheckbox) {
      reduceMotionCheckbox.addEventListener("change", () => {
        document.body.classList.toggle("reduce-motion", reduceMotionCheckbox.checked);
      });
    }

    const resetProgressButton = document.getElementById("resetProgressButton");
    const resetConfirmation = document.getElementById("resetProgressConfirmation");
    const cancelResetProgressButton = document.getElementById("cancelResetProgressButton");
    const confirmResetProgressButton = document.getElementById("confirmResetProgressButton");
    const resetProgressFeedback = document.getElementById("resetProgressFeedback");

    resetProgressButton?.addEventListener("click", () => {
      resetConfirmation.hidden = false;
      resetProgressButton.hidden = true;
      cancelResetProgressButton.focus();
    });

    cancelResetProgressButton?.addEventListener("click", () => {
      resetConfirmation.hidden = true;
      resetProgressButton.hidden = false;
      resetProgressButton.focus();
    });

    confirmResetProgressButton?.addEventListener("click", () => {
      resetGameProgress();
      resetConfirmation.hidden = true;
      resetProgressButton.hidden = false;
      resetProgressFeedback.textContent = "Progress reset. Town Square remains complete; Pumpkin House is available again, and all later destinations are locked.";
      resetProgressButton.focus();
    });
  }

  settingsButton.addEventListener("click", openSettingsModal);
  mapSettingsButton.addEventListener("click", openSettingsModal);
  pumpkinSettingsButton.addEventListener("click", openSettingsModal);

  closeModalButton.addEventListener("click", () => closeModal());
  modalConfirmButton.addEventListener("click", () => {
    if (modal.dataset.view === "story") {
      selectMusicTrack("adventure");
      closeModal(startOpeningScene, delay(500, 30));
    } else {
      closeModal();
    }
  });

  modal.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.hasAttribute("data-close-modal")) {
      closeModal();
    }
  });

  // --------------------------------------------------
  // SCENE 1: OPENING FOREST
  // --------------------------------------------------
  function startOpeningScene() {
    clearSceneTimer();
    mainMenu.classList.add("is-entering-town");
    sceneTimer = window.setTimeout(() => {
      openingScene.classList.add("is-visible");
      openingScene.setAttribute("aria-hidden", "false");
      sceneTimer = null;
      window.setTimeout(() => enterTownButton.focus(), delay(850, 20));
    }, delay(780, 20));
  }

  // --------------------------------------------------
  // SCENE 2: TOWN SQUARE STORY IMAGES
  // --------------------------------------------------
  function setTownStage(index, animate = true) {
    if (!Number.isInteger(index) || index < 0 || index >= townScenes.length) return;
    townStage = index;
    const scene = townScenes[index];

    const updateImage = () => {
      townStoryImage.src = scene.src;
      townStoryBackdrop.src = scene.src;
      townStoryImage.alt = scene.alt;
      townSpeaker.textContent = scene.speaker;
      townDialogueText.textContent = scene.text;
      townNextButton.textContent = scene.button;
      townSceneCounter.textContent = `SCENE ${index + 1} OF ${townScenes.length}`;
      townPreviousButton.textContent = index === 0 ? "← BACK TO OPENING" : "← PREVIOUS SCENE";
      isChangingScene = false;
      townNextButton.disabled = false;
      townStoryImage.classList.remove("is-changing");
    };

    if (animate && !prefersReducedMotion()) {
      isChangingScene = true;
      townNextButton.disabled = true;
      townStoryImage.classList.add("is-changing");
      window.setTimeout(updateImage, 220);
    } else {
      updateImage();
    }
  }

  function returnToMainMenuFromOpening() {
    clearSceneTimer();
    openingScene.classList.remove("is-visible");
    openingScene.setAttribute("aria-hidden", "true");
    townStoryScene.classList.remove("is-visible", "is-map-fullscreen");
    townStoryScene.setAttribute("aria-hidden", "true");
    mainMenu.classList.remove("is-entering-town");
    playButton.focus();
  }

  // Return directly to the game's home page from the final ending without
  // resetting collected clues, completed activities, or saved learning work.
  function returnToHomePage() {
    clearSceneTimer();
    if (typeof pumpkinSceneTimer !== "undefined" && pumpkinSceneTimer !== null) {
      window.clearTimeout(pumpkinSceneTimer);
      pumpkinSceneTimer = null;
    }
    if (modalCloseTimer !== null) {
      window.clearTimeout(modalCloseTimer);
      modalCloseTimer = null;
    }

    modal.classList.remove("is-open", "is-closing");
    modal.setAttribute("aria-hidden", "true");
    openingScene.classList.remove("is-visible");
    openingScene.setAttribute("aria-hidden", "true");
    townStoryScene.classList.remove("is-visible", "is-map-fullscreen");
    townStoryScene.setAttribute("aria-hidden", "true");
    pumpkinHouseScene.classList.remove("is-visible");
    pumpkinHouseScene.setAttribute("aria-hidden", "true");
    extendedHouseScene.classList.remove("is-visible");
    extendedHouseScene.setAttribute("aria-hidden", "true");
    hideExtendedScreens();
    clueJournalPanel.hidden = true;
    mapStopCard.hidden = true;
    townDialogue.setAttribute("aria-hidden", "false");
    mapFullscreenUI.setAttribute("aria-hidden", "true");
    mapIsFullscreen = false;
    mainMenu.classList.remove("is-entering-town");

    // The menu track resumes only when the player's saved music setting is ON.
    selectMusicTrack("menu");
    playButton.focus();
  }

  function returnToOpeningFromTown() {
    clearSceneTimer();
    mapIsFullscreen = false;
    townStoryScene.classList.remove("is-visible", "is-map-fullscreen");
    townStoryScene.setAttribute("aria-hidden", "true");
    townDialogue.setAttribute("aria-hidden", "false");
    mapFullscreenUI.setAttribute("aria-hidden", "true");
    openingScene.classList.add("is-visible");
    openingScene.setAttribute("aria-hidden", "false");
    enterTownButton.focus();
  }

  function goBackTownStory() {
    if (isChangingScene || mapIsFullscreen) return;
    if (townStage > 0) {
      setTownStage(townStage - 1, true);
    } else {
      returnToOpeningFromTown();
    }
  }

  function reviewTownSquare() {
    hideMapStopCard();
    mapIsFullscreen = false;
    townStoryScene.classList.remove("is-map-fullscreen");
    townStoryScene.classList.add("is-visible");
    townStoryScene.setAttribute("aria-hidden", "false");
    mapFullscreenUI.setAttribute("aria-hidden", "true");
    townDialogue.setAttribute("aria-hidden", "false");
    setTownStage(0, false);
    townPreviousButton.focus();
  }

  function enterTownSquare() {
    clearSceneTimer();
    openingScene.classList.remove("is-visible");
    openingScene.setAttribute("aria-hidden", "true");
    sceneTimer = window.setTimeout(() => {
      townStage = 0;
      mapIsFullscreen = false;
      townStoryScene.classList.remove("is-map-fullscreen");
      townStoryScene.classList.add("is-visible");
      townStoryScene.setAttribute("aria-hidden", "false");
      mapFullscreenUI.setAttribute("aria-hidden", "true");
      setTownStage(0, false);
      sceneTimer = null;
      window.setTimeout(() => townNextButton.focus(), delay(850, 20));
    }, delay(420, 20));
  }

  function advanceTownStory() {
    if (isChangingScene || mapIsFullscreen) return;
    if (townStage < townScenes.length - 1) {
      setTownStage(townStage + 1, true);
      return;
    }
    revealAdventureMap();
  }

  function revealAdventureMap() {
    if (townStage !== townScenes.length - 1 || mapIsFullscreen) return;
    mapIsFullscreen = true;
    updateMapHotspotStates();
    mapStopCard.hidden = true;
    townStoryScene.classList.add("is-map-fullscreen");
    townDialogue.setAttribute("aria-hidden", "true");
    mapFullscreenUI.setAttribute("aria-hidden", "false");
    window.setTimeout(() => backToTownButton.focus(), delay(1050, 20));
  }

  function returnToTownStory() {
    if (!mapIsFullscreen) return;
    mapIsFullscreen = false;
    mapStopCard.hidden = true;
    townStoryScene.classList.remove("is-map-fullscreen");
    townDialogue.setAttribute("aria-hidden", "false");
    mapFullscreenUI.setAttribute("aria-hidden", "true");
    window.setTimeout(() => townNextButton.focus(), delay(700, 20));
  }

  // --------------------------------------------------
  // HOUSE 1: THE PUMPKIN HOUSE
  // --------------------------------------------------
  let pumpkinSceneIndex = 0;
  let pumpkinSceneTimer = null;
  let pumpkinActivityReviewMode = false;

  function hidePumpkinSubScreens() {
    pumpkinRiddleScreen.hidden = true;
    pumpkinClueRevealScreen.hidden = true;
    pumpkinStoryActivityScreen.hidden = true;
    pumpkinCompletionScreen.hidden = true;
    clueJournalPanel.hidden = true;
    pumpkinStoryStage.hidden = true;
  }

  function enterPumpkinHouse() {
    hideMapStopCard();
    townStoryScene.classList.remove("is-visible");
    townStoryScene.setAttribute("aria-hidden", "true");
    pumpkinHouseScene.classList.add("is-visible");
    pumpkinHouseScene.setAttribute("aria-hidden", "false");
    hidePumpkinSubScreens();
    pumpkinReviewReturnTarget = null;
    pumpkinRiddleReturnTarget = null;
    pumpkinClueReturnTarget = null;
    updateClueJournal();

    if (pumpkinActivityComplete) {
      showPumpkinCompletionScreen();
      return;
    }
    if (pumpkinActivitySubmitted) {
      showPumpkinClueReveal("post-activity");
      return;
    }
    // Preserve existing browser progress from the earlier version: if the riddle
    // or clue was already completed, resume the learning activity rather than
    // forcing the player to replay the opening scenes.
    if (pumpkinRiddleSolved || pumpkinClueCollected) {
      showPumpkinActivityScreen();
      return;
    }
    pumpkinSceneIndex = 0;
    setPumpkinScene(0, false);
    pumpkinStoryStage.hidden = false;
    pumpkinHouseNextButton.focus();
  }

  function showPumpkinActivityScreen(reviewMode = false) {
    hidePumpkinSubScreens();
    pumpkinActivityReviewMode = Boolean(reviewMode);
    restorePumpkinLearningDraft();
    viewPumpkinClueButton.disabled = !pumpkinClueCollected;
    viewPumpkinClueButton.hidden = pumpkinActivityReviewMode;
    viewPumpkinClueButton.textContent = pumpkinClueCollected ? "VIEW COLLECTED CLUE: UNDER" : "CLUE UNLOCKS AFTER ACTIVITY";
    pumpkinPictureChoices.querySelectorAll("[data-picture-id]").forEach((button) => { button.disabled = pumpkinActivityReviewMode; });
    pumpkinSentenceFields.querySelectorAll("textarea").forEach((field) => { field.readOnly = pumpkinActivityReviewMode; });
    pumpkinActivityBackCompletionButton.hidden = !pumpkinActivityReviewMode;
    completePumpkinActivityButton.disabled = pumpkinActivityReviewMode || completePumpkinActivityButton.disabled;
    completePumpkinActivityButton.textContent = pumpkinActivityReviewMode ? "ACTIVITY ALREADY COMPLETED" : "COMPLETE HOUSE 1 ACTIVITY";
    if (pumpkinActivityReviewMode) pumpkinActivityFeedback.textContent = "Review mode: your selected pictures and sentences are saved. Your completed progress will not change.";
    pumpkinStoryActivityScreen.classList.toggle("is-review-mode", pumpkinActivityReviewMode);
    pumpkinStoryActivityScreen.hidden = false;
    (pumpkinActivityReviewMode ? pumpkinActivityBackCompletionButton : completePumpkinActivityButton).focus();
  }

  function showPumpkinCompletionScreen() {
    hidePumpkinSubScreens();
    pumpkinCompletionScreen.hidden = false;
    pumpkinCompletionMapButton.focus();
  }

  function returnToPumpkinReviewTarget(target) {
    pumpkinReviewReturnTarget = null;
    pumpkinRiddleReturnTarget = null;
    pumpkinClueReturnTarget = null;
    if (target === "completion" && pumpkinActivityComplete) {
      showPumpkinCompletionScreen();
    } else {
      showPumpkinActivityScreen(pumpkinActivityReviewMode);
    }
  }

  function startPumpkinStoryReview(target = "activity") {
    pumpkinReviewReturnTarget = target;
    pumpkinRiddleReturnTarget = null;
    pumpkinClueReturnTarget = null;
    hidePumpkinSubScreens();
    pumpkinStoryStage.hidden = false;
    setPumpkinScene(0, false);
    pumpkinHouseNextButton.focus();
  }

  function showPumpkinRiddleScreen(returnTarget = null) {
    pumpkinRiddleReturnTarget = returnTarget;
    hidePumpkinSubScreens();
    pumpkinRiddleScreen.hidden = false;
    pumpkinAnswerChoices.querySelectorAll("[data-answer]").forEach((button) => {
      button.classList.remove("is-correct", "is-wrong");
      button.disabled = pumpkinRiddleSolved;
      if (pumpkinRiddleSolved && button.dataset.answer === "pumpkin") button.classList.add("is-correct");
    });
    if (pumpkinRiddleSolved) {
      pumpkinAnswerFeedback.textContent = 'Well done! Jack answered correctly: “A pumpkin!”';
      pumpkinAnswerFeedback.classList.add("is-correct-feedback");
      pumpkinAnswerFeedback.classList.remove("is-wrong-feedback");
      pumpkinRevealClueButton.hidden = false;
      pumpkinRevealClueButton.textContent = pumpkinClueCollected
        ? "VIEW THE FIRST CLUE"
        : pumpkinRiddleReturnTarget
          ? "BACK TO ACTIVITY"
          : "CONTINUE TO CREATE YOUR STORY";
    } else {
      pumpkinAnswerFeedback.textContent = "Choose one answer to continue.";
      pumpkinAnswerFeedback.classList.remove("is-correct-feedback", "is-wrong-feedback");
      pumpkinRevealClueButton.hidden = true;
      pumpkinRevealClueButton.textContent = "CONTINUE TO CREATE YOUR STORY";
    }
    pumpkinRiddleBackButton.textContent = returnTarget
      ? (returnTarget === "completion" ? "← BACK TO COMPLETION" : "← BACK TO ACTIVITY")
      : "← BACK TO STORY";
    (pumpkinRiddleSolved ? pumpkinRevealClueButton : pumpkinAnswerChoices.querySelector("[data-answer]")).focus();
  }

  function showPumpkinClueReveal(returnTarget = "riddle") {
    pumpkinClueReturnTarget = returnTarget;
    hidePumpkinSubScreens();
    pumpkinClueRevealScreen.hidden = false;
    collectPumpkinClueButton.textContent = pumpkinClueCollected
      ? (returnTarget === "riddle" ? "RETURN TO RIDDLE"
        : returnTarget === "completion" ? "RETURN TO COMPLETION"
        : returnTarget === "post-activity" ? "CONTINUE TO COMPLETION"
        : "RETURN TO CREATE YOUR STORY")
      : "COLLECT UNDER";
    pumpkinClueBackButton.hidden = pumpkinClueCollected;
    pumpkinClueBackButton.textContent = returnTarget === "riddle"
      ? "← BACK TO RIDDLE"
      : returnTarget === "completion" ? "← BACK TO COMPLETION" : "← BACK TO ACTIVITY";
    collectPumpkinClueButton.focus();
  }

  function getPumpkinStorySceneCount() {
    return (pumpkinActivitySubmitted || pumpkinClueCollected || pumpkinActivityComplete) ? 5 : 4;
  }

  function setPumpkinScene(index, animate = true) {
    if (!Number.isInteger(index) || index < 0 || index >= getPumpkinStorySceneCount()) return;
    pumpkinSceneIndex = index;
    const scene = pumpkinScenes[index];
    const updateFrame = () => {
      pumpkinHouseStoryImage.src = scene.src;
      pumpkinHouseStoryImage.alt = scene.alt;
      pumpkinHouseSpeaker.textContent = scene.speaker;
      pumpkinHouseDialogueText.textContent = scene.text;
      pumpkinHouseNextButton.textContent = pumpkinReviewReturnTarget && index === getPumpkinStorySceneCount() - 1
        ? (pumpkinReviewReturnTarget === "completion" ? "RETURN TO COMPLETION" : "RETURN TO ACTIVITY")
        : scene.button;
      pumpkinStoryPreviousButton.hidden = index === 0 && !pumpkinReviewReturnTarget;
      pumpkinStoryPreviousButton.textContent = index === 0
        ? (pumpkinReviewReturnTarget === "completion" ? "← BACK TO COMPLETION" : "← BACK TO ACTIVITY")
        : "← PREVIOUS SCENE";
      pumpkinSceneCounter.textContent = `SCENE ${index + 1} OF ${getPumpkinStorySceneCount()}`;
      pumpkinHouseStoryImage.classList.remove("is-changing");
      pumpkinHouseNextButton.disabled = false;
    };
    if (pumpkinSceneTimer !== null) window.clearTimeout(pumpkinSceneTimer);
    if (animate && !prefersReducedMotion()) {
      pumpkinHouseNextButton.disabled = true;
      pumpkinHouseStoryImage.classList.add("is-changing");
      pumpkinSceneTimer = window.setTimeout(() => {
        updateFrame();
        pumpkinSceneTimer = null;
      }, 220);
    } else {
      updateFrame();
    }
  }

  function goBackPumpkinStory() {
    if (pumpkinSceneTimer !== null) {
      window.clearTimeout(pumpkinSceneTimer);
      pumpkinSceneTimer = null;
    }
    if (pumpkinSceneIndex > 0) {
      setPumpkinScene(pumpkinSceneIndex - 1, true);
      return;
    }
    if (pumpkinReviewReturnTarget) {
      returnToPumpkinReviewTarget(pumpkinReviewReturnTarget);
      return;
    }
    returnToAdventureMap();
  }

  function advancePumpkinStory() {
    if (pumpkinHouseNextButton.disabled || !pumpkinHouseScene.classList.contains("is-visible")) return;
    const visibleSceneCount = pumpkinReviewReturnTarget ? getPumpkinStorySceneCount() : 4;
    if (pumpkinSceneIndex < visibleSceneCount - 1) {
      setPumpkinScene(pumpkinSceneIndex + 1, true);
      return;
    }
    if (pumpkinReviewReturnTarget) {
      returnToPumpkinReviewTarget(pumpkinReviewReturnTarget);
      return;
    }
    showPumpkinRiddleScreen();
  }

  function goBackFromPumpkinRiddle() {
    if (pumpkinRiddleReturnTarget) {
      returnToPumpkinReviewTarget(pumpkinRiddleReturnTarget);
      return;
    }
    pumpkinRiddleScreen.hidden = true;
    pumpkinStoryStage.hidden = false;
    setPumpkinScene(3, false);
    pumpkinHouseNextButton.focus();
  }

  function handlePumpkinAnswer(event) {
    const button = event.target.closest("[data-answer]");
    if (!button || button.disabled) return;
    const selected = button.dataset.answer;
    pumpkinAnswerChoices.querySelectorAll("[data-answer]").forEach((choice) => {
      choice.classList.remove("is-wrong", "is-correct");
    });

    if (selected === "pumpkin") {
      button.classList.add("is-correct");
      pumpkinRiddleSolved = true;
      saveGameProgress();
      pumpkinAnswerChoices.querySelectorAll("[data-answer]").forEach((choice) => { choice.disabled = true; });
      pumpkinAnswerFeedback.textContent = 'Well done! Jack answered correctly: “A pumpkin!”';
      pumpkinAnswerFeedback.classList.add("is-correct-feedback");
      pumpkinAnswerFeedback.classList.remove("is-wrong-feedback");
      pumpkinRevealClueButton.hidden = false;
      pumpkinRevealClueButton.focus();
    } else {
      button.classList.add("is-wrong");
      pumpkinAnswerFeedback.textContent = "Not quite. Think of something orange and round that can have a scary face. Try again!";
      pumpkinAnswerFeedback.classList.add("is-wrong-feedback");
      pumpkinAnswerFeedback.classList.remove("is-correct-feedback");
    }
  }

  function revealPumpkinClue() {
    // During first play, the correct riddle answer unlocks the learning task.
    // Scene 05 (the clue handoff) is deliberately shown after that activity.
    if (pumpkinRiddleReturnTarget) {
      if (pumpkinClueCollected) {
        showPumpkinClueReveal(pumpkinRiddleReturnTarget === "completion" ? "completion" : "activity");
      } else {
        returnToPumpkinReviewTarget(pumpkinRiddleReturnTarget);
      }
      return;
    }
    if (!pumpkinClueCollected) {
      showPumpkinActivityScreen();
      return;
    }
    showPumpkinClueReveal(pumpkinActivityComplete ? "completion" : "activity");
  }

  function completePumpkinHouse() {
    pumpkinRiddleSolved = true;
    pumpkinActivitySubmitted = true;
    pumpkinClueCollected = true;
    if (!pumpkinActivityComplete) completeMapStop("pumpkin-house");
    saveGameProgress();
    updateClueJournal();
    showPumpkinCompletionScreen();
  }

  function collectPumpkinClue() {
    pumpkinActivitySubmitted = true;
    completePumpkinHouse();
  }

  function goBackFromPumpkinClue() {
    if (pumpkinClueReturnTarget === "riddle") {
      showPumpkinRiddleScreen();
      return;
    }
    if (pumpkinClueReturnTarget === "post-activity") {
      showPumpkinActivityScreen();
      return;
    }
    returnToPumpkinReviewTarget(pumpkinClueReturnTarget || "activity");
  }

  function reviewPumpkinRiddle(target = "activity") {
    showPumpkinRiddleScreen(target);
  }

  function restorePumpkinLearningDraft() {
    const draft = savedProgress.pumpkinSentenceDraft || {};
    for (let id = 1; id <= 5; id += 1) {
      const field = document.getElementById(`pumpkinSentence${id}`);
      if (field && typeof draft[id] === "string" && !field.value) field.value = draft[id];
    }
    syncPumpkinPictureSelection(false);
  }

  function syncPumpkinPictureSelection(save = true) {
    pumpkinPictureChoices.querySelectorAll("[data-picture-id]").forEach((button) => {
      const id = Number(button.dataset.pictureId);
      const selected = pumpkinSelectedPictures.has(id);
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
      const entry = pumpkinSentenceFields.querySelector(`[data-sentence-entry="${id}"]`);
      if (entry) entry.hidden = !selected;
    });
    const selectedCount = pumpkinSelectedPictures.size;
    pumpkinSelectedCount.textContent = `${selectedCount} / 5 SELECTED`;
    updatePumpkinActivityReadiness();
    if (save) saveGameProgress();
  }

  function updatePumpkinActivityReadiness() {
    const selectedIds = [...pumpkinSelectedPictures];
    const completedEntries = selectedIds.filter((id) => {
      const field = document.getElementById(`pumpkinSentence${id}`);
      return field && field.value.trim().length >= 6;
    });
    const ready = selectedIds.length >= 3 && completedEntries.length === selectedIds.length;
    completePumpkinActivityButton.disabled = !ready;
    if (selectedIds.length < 3) {
      pumpkinActivityFeedback.textContent = `Select at least three pictures. You have selected ${selectedIds.length}.`;
    } else if (!ready) {
      pumpkinActivityFeedback.textContent = `Write a sentence for each selected picture. ${completedEntries.length} of ${selectedIds.length} sentences are ready.`;
    } else {
      pumpkinActivityFeedback.textContent = "Great work! Your selected pictures and sentences are ready.";
    }
  }

  function handlePumpkinPictureClick(event) {
    if (pumpkinActivityReviewMode) return;
    const button = event.target.closest("[data-picture-id]");
    if (!button) return;
    const id = Number(button.dataset.pictureId);
    if (!Number.isInteger(id) || id < 1 || id > 5) return;
    if (pumpkinSelectedPictures.has(id)) {
      pumpkinSelectedPictures.delete(id);
    } else {
      pumpkinSelectedPictures.add(id);
    }
    syncPumpkinPictureSelection(true);
  }

  function finishPumpkinActivity() {
    if (pumpkinActivityReviewMode || completePumpkinActivityButton.disabled) return;
    pumpkinActivitySubmitted = true;
    saveGameProgress();
    // Scene 05 is the final story event and appears only after students finish
    // selecting pictures and writing their Simple Past sentences.
    showPumpkinClueReveal("post-activity");
  }

  function returnToAdventureMap() {
    if (pumpkinSceneTimer !== null) {
      window.clearTimeout(pumpkinSceneTimer);
      pumpkinSceneTimer = null;
    }
    pumpkinHouseScene.classList.remove("is-visible");
    pumpkinHouseScene.setAttribute("aria-hidden", "true");
    extendedHouseScene.classList.remove("is-visible");
    extendedHouseScene.setAttribute("aria-hidden", "true");
    hideExtendedScreens();
    clueJournalPanel.hidden = true;
    townStoryScene.classList.add("is-visible", "is-map-fullscreen");
    townStoryScene.setAttribute("aria-hidden", "false");
    townDialogue.setAttribute("aria-hidden", "true");
    mapFullscreenUI.setAttribute("aria-hidden", "false");
    mapIsFullscreen = true;
    mapStopCard.hidden = true;
    updateMapHotspotStates();
    const nextHotspot = mapHotspots.querySelector(`[data-map-stop="${getNextMapStop()}"]`);
    if (nextHotspot) window.setTimeout(() => nextHotspot.focus(), delay(500, 20));
    else backToTownButton.focus();
  }

  let clueJournalInvoker = clueJournalButton;
  function toggleClueJournal(forceOpen = null, invoker = null) {
    if (invoker) clueJournalInvoker = invoker;
    const shouldOpen = forceOpen === null ? clueJournalPanel.hidden : forceOpen;
    clueJournalPanel.hidden = !shouldOpen;
    if (shouldOpen) clueJournalCloseButton.focus();
    else if (clueJournalInvoker && clueJournalInvoker.isConnected && !clueJournalInvoker.closest("[hidden]") && clueJournalInvoker.offsetParent !== null) clueJournalInvoker.focus();
    else if (extendedHouseScene.classList.contains("is-visible")) extendedClueJournalButton.focus();
    else clueJournalButton.focus();
  }

  let isViewingCollectedClue = false;

  function openViewFirstClue() {
    if (!pumpkinClueCollected) return;
    showPumpkinClueReveal(pumpkinActivityComplete ? "completion" : "activity");
  }

  function handleClueRevealAction() {
    if (pumpkinClueReturnTarget === "post-activity" && pumpkinClueCollected) {
      // Older saved progress may already contain UNDER from the previous flow.
      // Keep it, show Scene 05 after the activity, and then finish the house.
      completePumpkinHouse();
      return;
    }
    if (pumpkinClueCollected) {
      goBackFromPumpkinClue();
      return;
    }
    collectPumpkinClue();
  }

  // --------------------------------------------------
  // HOUSE 2, HOUSE 3, AND FINAL ADVENTURE
  // --------------------------------------------------
  const witchOpeningScenes = [
    {
      src: "assets/scenes/witch-house/01-arriving-witch-house.png",
      alt: "Molly pets a black cat while Jack and Sally wait outside the Witch's House",
      speaker: "THE THREE TRAVELERS",
      text: "After leaving the Pumpkin House, Jack, Sally, and Molly arrived at the Witch's House. Molly gently petted a black cat near the steps.",
      button: "NEXT SCENE"
    },
    {
      src: "assets/scenes/witch-house/02-witch-opens-door.png",
      alt: "The Witch opens the cottage door after hearing the cat",
      speaker: "THE WITCH",
      text: "The cat meowed. The Witch heard the sound, opened the door, and looked at the three visitors.",
      button: "NEXT SCENE"
    },
    {
      src: "assets/scenes/witch-house/03-witch-riddle.png",
      alt: "The Witch presents a riddle to the three friends inside her cottage",
      speaker: "THE WITCH",
      text: "Inside the cottage, the Witch raised one hand and gave the travelers a riddle.",
      button: "TAKE THE RIDDLE"
    }
  ];
  const witchAnswerScene = {
    src: "assets/scenes/witch-house/04-answering-riddle.png",
    alt: "Sally answers the Witch's riddle while Jack and Molly react",
    speaker: "SALLY",
    text: "Sally thought quickly and answered, “A witch!” The Witch laughed at her clever answer.",
    button: "CONTINUE TO PUT THE STORY IN ORDER"
  };
  const witchClueScene = {
    src: "assets/scenes/witch-house/05-receiving-second-clue.png",
    alt: "The Witch hands the second clue THE OLD to the three friends",
    speaker: "THE WITCH",
    text: "The Witch gave them the second card: THE OLD. They thanked her and followed the map to the last house.",
    button: "COLLECT THE SECOND CLUE"
  };

  const ghostOpeningScenes = [
    {
      src: "assets/scenes/ghost-house/01-arriving-ghost-house.png",
      alt: "Jack, Sally, and Molly approach the haunted Gothic Ghost House",
      speaker: "THE THREE TRAVELERS",
      text: "Then, they walked through the dark forest and arrived at the Ghost House. The old mansion looked mysterious beneath the full moon.",
      button: "NEXT SCENE"
    },
    {
      src: "assets/scenes/ghost-house/02-knocking-ghost-house.png",
      alt: "Jack knocks nervously while Sally and Molly wait near the closed Ghost House door",
      speaker: "THE THREE TRAVELERS",
      text: "They knocked on the heavy wooden door, but nobody answered.",
      button: "WAIT A MOMENT"
    },
    {
      src: "assets/scenes/ghost-house/03-ghost-appears.png",
      alt: "The translucent ghost pirate suddenly appears behind the startled friends",
      speaker: "THE GHOST",
      text: "Suddenly, a large translucent ghost appeared behind them! Molly gasped, and Jack jumped back. The Ghost began to laugh.",
      button: "HEAR THE FINAL RIDDLE"
    }
  ];
  const ghostAnswerScene = {
    src: "assets/scenes/ghost-house/04-solving-final-riddle.png",
    alt: "Molly thinks carefully while the Ghost waits for her answer",
    speaker: "MOLLY",
    text: "Molly thought carefully and answered, “A tree!” The Ghost smiled at her answer.",
    button: "CONTINUE TO TELL YOUR STORY"
  };
  const ghostClueScene = {
    src: "assets/scenes/ghost-house/05-receiving-final-clue.png",
    alt: "The Ghost gives the final clue OAK TREE to Jack, Sally, and Molly",
    speaker: "THE GHOST",
    text: "The Ghost gave them the final card: OAK TREE. “You have all three clues now! Put them together to find your treasure!”",
    button: "COLLECT THE FINAL CLUE"
  };

  const finalAdventureScenes = [
    {
      src: "assets/scenes/final-adventure/01-putting-clues-together.png",
      alt: "Jack, Sally, and Molly hold the three mystery clue cards in the correct order",
      speaker: "THE THREE TRAVELERS",
      text: "After that, they took out the three cards and arranged the clues in the correct order: UNDER – THE OLD – OAK TREE.",
      button: "FOLLOW THE MAP"
    },
    {
      src: "assets/scenes/final-adventure/02-following-map-to-oak-tree.png",
      alt: "The three friends follow the map toward the complete old oak tree",
      speaker: "THE THREE TRAVELERS",
      text: "They looked at the map, found the old oak tree near the finish point, and followed the forest path toward it.",
      button: "SEARCH UNDER THE TREE"
    },
    {
      src: "assets/scenes/final-adventure/03-finding-hidden-treasure.png",
      alt: "The friends discover a closed treasure chest hidden among the old oak roots",
      speaker: "MOLLY",
      text: "They searched beneath the great roots and found a wooden treasure chest hidden among the leaves.",
      button: "OPEN THE TREASURE"
    },
    {
      src: "assets/scenes/final-adventure/04-opening-halloween-treasure.png",
      alt: "The three friends open the treasure chest and discover Halloween candies, chocolates, and gifts",
      speaker: "THE THREE TRAVELERS",
      text: "Finally, they opened the chest and found Halloween candies, chocolates, and special gifts. They shared the treats and celebrated their unforgettable adventure!",
      button: "FINISH THE ADVENTURE"
    }
  ];

  const houseOrderSentences = [
    "They kept the first clue, UNDER, safe and followed the map.",
    "They arrived at the Witch's House and saw a black cat near the door.",
    "The Witch opened the door, welcomed them, and gave them a riddle.",
    "Sally thought carefully and answered, “A witch!”",
    "Finally, the Witch gave them the second clue, THE OLD."
  ];
  const houseSequenceWords = ["First", "Next", "Then", "After that", "Finally"];
  const ghostVerbHints = ["found", "gave", "followed", "arrived", "saw", "knocked", "appeared", "jumped", "thought", "answered", "smiled", "shared"];

  function getExtendedFlag(name) {
    if (extendedHouseType === "witch") {
      return name === "riddle" ? witchRiddleSolved : name === "activity" ? witchActivityComplete : witchClueCollected;
    }
    if (extendedHouseType === "ghost") {
      return name === "riddle" ? ghostRiddleSolved : name === "activity" ? ghostActivityComplete : ghostClueCollected;
    }
    return false;
  }

  function hideExtendedScreens() {
    extendedRiddleScreen.hidden = true;
    extendedActivityScreen.hidden = true;
    extendedClueScreen.hidden = true;
    extendedCompletionScreen.hidden = true;
    extendedStoryDialogue.hidden = false;
  }

  function getHouseScenes(type = extendedHouseType, includeFinalClue = false) {
    if (type === "witch") {
      const scenes = [...witchOpeningScenes, witchAnswerScene];
      if (includeFinalClue) scenes.push(witchClueScene);
      return scenes;
    }
    if (type === "ghost") {
      const scenes = [...ghostOpeningScenes, ghostAnswerScene];
      if (includeFinalClue) scenes.push(ghostClueScene);
      return scenes;
    }
    return finalAdventureScenes;
  }

  function setExtendedStoryFrame(scene, index, total, nextLabel, previousLabel = "← PREVIOUS SCENE") {
    extendedSceneIndex = index;
    extendedStoryImage.src = scene.src;
    extendedHouseBackdrop.src = scene.src;
    extendedStoryImage.alt = scene.alt;
    extendedStorySpeaker.textContent = scene.speaker;
    extendedStoryText.textContent = scene.text;
    extendedSceneCounter.textContent = `SCENE ${index + 1} OF ${total}`;
    extendedStoryPreviousButton.hidden = false;
    extendedStoryPreviousButton.textContent = previousLabel;
    const isReviewLastFrame = Boolean(extendedReviewReturnTarget) && index === total - 1;
    extendedStoryNextButton.textContent = isReviewLastFrame
      ? (extendedReviewReturnTarget === "activity" ? "RETURN TO ACTIVITY" : "RETURN TO COMPLETION")
      : (nextLabel || scene.button);
    extendedStoryNextButton.disabled = false;
    // Show the direct Home shortcut only on the actual final-adventure ending frame.
    // Story-review mode keeps its original review navigation unchanged.
    const isFinalAdventureEndingFrame = extendedIsFinalAdventure
      && index === total - 1
      && !extendedReviewReturnTarget;
    extendedStoryHomeButton.hidden = !isFinalAdventureEndingFrame;
    extendedStoryImage.classList.remove("is-changing");
    extendedStoryDialogue.hidden = false;
    hideExtendedScreens();
  }

  function showExtendedNormalScene(index) {
    const scenes = extendedHouseType === "witch" ? witchOpeningScenes : ghostOpeningScenes;
    const scene = scenes[index];
    if (!scene) return;
    const firstLabel = index === 0 ? "← ADVENTURE MAP" : "← PREVIOUS SCENE";
    setExtendedStoryFrame(scene, index, scenes.length, scene.button, firstLabel);
    extendedReviewReturnTarget = null;
    extendedAfterAnswer = false;
  }

  function showExtendedAnswerScene() {
    const scene = extendedHouseType === "witch" ? witchAnswerScene : ghostAnswerScene;
    const firstScenes = extendedHouseType === "witch" ? witchOpeningScenes : ghostOpeningScenes;
    extendedAfterAnswer = true;
    extendedReviewReturnTarget = null;
    setExtendedStoryFrame(scene, firstScenes.length, firstScenes.length + 1, scene.button, "← PREVIOUS SCENE");
    extendedStoryNextButton.textContent = extendedHouseType === "witch"
      ? "CONTINUE TO PUT THE STORY IN ORDER"
      : "CONTINUE TO TELL YOUR STORY";
  }

  function showExtendedStoryReview(returnTarget = "completion") {
    extendedReviewReturnTarget = returnTarget;
    extendedAfterAnswer = false;
    const includeClue = extendedHouseType === "witch" ? witchClueCollected : ghostClueCollected;
    const scenes = getHouseScenes(extendedHouseType, includeClue);
    extendedSceneIndex = 0;
    const previousLabel = returnTarget === "activity" ? "← BACK TO ACTIVITY" : "← BACK TO COMPLETION";
    setExtendedStoryFrame(scenes[0], 0, scenes.length, scenes[0].button, previousLabel);
    extendedReviewReturnTarget = returnTarget;
  }

  function returnFromExtendedReview() {
    const target = extendedReviewReturnTarget;
    extendedReviewReturnTarget = null;
    if (extendedIsFinalAdventure) showExtendedCompletionScreen(true);
    else if (target === "activity") showExtendedActivityScreen(extendedActivityReviewMode);
    else showExtendedCompletionScreen(false);
  }

  function advanceExtendedStory() {
    if (extendedIsFinalAdventure && extendedReviewReturnTarget) {
      if (extendedSceneIndex < finalAdventureScenes.length - 1) {
        const nextIndex = extendedSceneIndex + 1;
        const nextScene = finalAdventureScenes[nextIndex];
        setExtendedStoryFrame(nextScene, nextIndex, finalAdventureScenes.length, nextScene.button,
          nextIndex === 0 ? "← BACK TO COMPLETION" : "← PREVIOUS SCENE");
        extendedReviewReturnTarget = "completion";
      } else {
        returnFromExtendedReview();
      }
      return;
    }
    if (extendedIsFinalAdventure) {
      if (extendedSceneIndex < finalAdventureScenes.length - 1) {
        const nextIndex = extendedSceneIndex + 1;
        const nextScene = finalAdventureScenes[nextIndex];
        setExtendedStoryFrame(nextScene, nextIndex, finalAdventureScenes.length, nextScene.button,
          nextIndex === 0 ? "← ADVENTURE MAP" : "← PREVIOUS SCENE");
      } else {
        finalAdventureComplete = true;
        completeMapStop("old-oak-tree");
        saveGameProgress();
        updateClueJournal();
        showExtendedCompletionScreen(true);
      }
      return;
    }

    if (extendedReviewReturnTarget) {
      const scenes = getHouseScenes(extendedHouseType, extendedHouseType === "witch" ? witchClueCollected : ghostClueCollected);
      if (extendedSceneIndex < scenes.length - 1) {
        const nextIndex = extendedSceneIndex + 1;
        const nextScene = scenes[nextIndex];
        setExtendedStoryFrame(nextScene, nextIndex, scenes.length, nextScene.button,
          nextIndex === 0 ? "← BACK TO COMPLETION" : "← PREVIOUS SCENE");
        extendedReviewReturnTarget = "completion";
      } else {
        returnFromExtendedReview();
      }
      return;
    }

    if (extendedAfterAnswer) {
      showExtendedActivityScreen();
      return;
    }

    const openingScenes = extendedHouseType === "witch" ? witchOpeningScenes : ghostOpeningScenes;
    if (extendedSceneIndex < openingScenes.length - 1) {
      showExtendedNormalScene(extendedSceneIndex + 1);
      return;
    }
    showExtendedRiddleScreen("story");
  }

  function goBackExtendedStory() {
    if (extendedReviewReturnTarget && extendedSceneIndex === 0) {
      returnFromExtendedReview();
      return;
    }
    if (extendedSceneIndex > 0) {
      if (extendedReviewReturnTarget) {
        const scenes = getHouseScenes(extendedHouseType, extendedHouseType === "witch" ? witchClueCollected : ghostClueCollected);
        const nextIndex = extendedSceneIndex - 1;
        const scene = scenes[nextIndex];
        setExtendedStoryFrame(scene, nextIndex, scenes.length, scene.button,
          nextIndex === 0 ? "← BACK TO COMPLETION" : "← PREVIOUS SCENE");
        extendedReviewReturnTarget = "completion";
      } else if (extendedAfterAnswer && extendedSceneIndex === 3) {
        showExtendedNormalScene(2);
      } else {
        showExtendedNormalScene(Math.max(0, extendedSceneIndex - 1));
      }
      return;
    }
    returnToAdventureMap();
  }

  function renderExtendedAnswerChoices() {
    const options = [
      { answer: "pumpkin", icon: "🎃", label: "PUMPKIN" },
      { answer: "witch", icon: "🧙", label: "WITCH" },
      { answer: "tree", icon: "🌳", label: "TREE" }
    ];
    extendedAnswerChoices.replaceChildren();
    options.forEach((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pumpkin-answer-card";
      button.dataset.answer = option.answer;
      const icon = document.createElement("span");
      icon.className = "pumpkin-answer-icon";
      icon.textContent = option.icon;
      const label = document.createElement("span");
      label.textContent = option.label;
      button.append(icon, label);
      extendedAnswerChoices.appendChild(button);
    });
  }

  function showExtendedRiddleScreen(returnTarget = "story") {
    extendedRiddleReturnTarget = returnTarget;
    hideExtendedScreens();
    extendedRiddleScreen.hidden = false;
    const isWitch = extendedHouseType === "witch";
    extendedGuardianEmblem.textContent = isWitch ? "🧙" : "👻";
    extendedRiddleEyebrow.textContent = isWitch ? "MYSTERY RIDDLE · 02" : "FINAL MYSTERY RIDDLE · 03";
    extendedRiddleTitle.textContent = isWitch ? "THE WITCH'S RIDDLE" : "THE GHOST'S FINAL RIDDLE";
    extendedRiddleIntro.textContent = isWitch
      ? "The Witch watched the three travelers and asked them to solve her riddle."
      : "The Ghost smiled and presented one final riddle before revealing the last clue.";
    extendedRiddlePrompt.textContent = isWitch
      ? "“I have a hat and a broom. I can fly in the night. Who am I?”"
      : "“I am big and tall. I have many branches and leaves. What am I?”";
    renderExtendedAnswerChoices();
    const solved = isWitch ? witchRiddleSolved : ghostRiddleSolved;
    const correctAnswer = isWitch ? "witch" : "tree";
    extendedAnswerChoices.querySelectorAll("[data-answer]").forEach((button) => {
      button.disabled = solved;
      if (solved && button.dataset.answer === correctAnswer) button.classList.add("is-correct");
    });
    extendedAnswerFeedback.textContent = solved
      ? (isWitch ? 'Correct! Sally answered, “A witch!”' : 'Correct! Molly answered, “A tree!”')
      : "Choose one answer to continue.";
    extendedAnswerFeedback.classList.toggle("is-correct-feedback", solved);
    extendedAnswerFeedback.classList.remove("is-wrong-feedback");
    extendedRiddleContinueButton.hidden = !solved;
    extendedRiddleContinueButton.textContent = solved
      ? (returnTarget === "completion" ? "RETURN TO COMPLETION" : returnTarget === "activity" ? "BACK TO ACTIVITY" : "CONTINUE TO THE ANSWER")
      : "CONTINUE";
    extendedRiddleBackButton.textContent = returnTarget === "completion"
      ? "← BACK TO COMPLETION"
      : returnTarget === "activity" ? "← BACK TO ACTIVITY" : "← BACK TO STORY";
    extendedStoryDialogue.hidden = true;
    if (returnTarget === "story") {
      const riddleScene = (isWitch ? witchOpeningScenes : ghostOpeningScenes)[2];
      extendedStoryImage.src = riddleScene.src;
      extendedHouseBackdrop.src = riddleScene.src;
      extendedStoryImage.alt = riddleScene.alt;
    }
    (solved ? extendedRiddleContinueButton : extendedAnswerChoices.querySelector("[data-answer]")).focus();
  }

  function handleExtendedAnswer(event) {
    const button = event.target.closest("[data-answer]");
    if (!button || button.disabled) return;
    const isWitch = extendedHouseType === "witch";
    const correctAnswer = isWitch ? "witch" : "tree";
    const solved = button.dataset.answer === correctAnswer;
    extendedAnswerChoices.querySelectorAll("[data-answer]").forEach((choice) => {
      choice.disabled = true;
      if (choice.dataset.answer === correctAnswer) choice.classList.add("is-correct");
      else if (choice === button && !solved) choice.classList.add("is-wrong");
    });
    if (solved) {
      if (isWitch) witchRiddleSolved = true;
      else ghostRiddleSolved = true;
      saveGameProgress();
      extendedAnswerFeedback.textContent = isWitch
        ? 'Well done! Sally answered correctly: “A witch!”'
        : 'Well done! Molly answered correctly: “A tree!”';
      extendedAnswerFeedback.classList.add("is-correct-feedback");
      extendedAnswerFeedback.classList.remove("is-wrong-feedback");
      extendedRiddleContinueButton.hidden = false;
      extendedRiddleContinueButton.textContent = extendedRiddleReturnTarget === "completion"
        ? "RETURN TO COMPLETION" : extendedRiddleReturnTarget === "activity" ? "BACK TO ACTIVITY" : "CONTINUE TO THE ANSWER";
      extendedRiddleContinueButton.focus();
    } else {
      // Keep the remaining options available so a learner can try again.
      button.disabled = true;
      extendedAnswerChoices.querySelectorAll("[data-answer]").forEach((choice) => {
        if (choice.dataset.answer !== button.dataset.answer) choice.disabled = false;
      });
      extendedAnswerFeedback.textContent = isWitch
        ? "Not quite. Think about the character who wears a hat and carries a broom. Try again!"
        : "Not quite. Think of something tall with many branches and leaves. Try again!";
      extendedAnswerFeedback.classList.add("is-wrong-feedback");
      extendedAnswerFeedback.classList.remove("is-correct-feedback");
    }
  }

  function renderWitchOrderActivity() {
    const list = document.createElement("div");
    list.className = "witch-order-list";
    witchOrderState.forEach((sentenceId, position) => {
      const item = document.createElement("article");
      item.className = "witch-order-card";
      const label = document.createElement("div");
      label.className = "witch-order-label";
      label.innerHTML = `<span>${String(position + 1).padStart(2, "0")}</span><b>${houseSequenceWords[position]}</b>`;
      const sentence = document.createElement("p");
      sentence.textContent = houseOrderSentences[sentenceId];
      const controls = document.createElement("div");
      controls.className = "witch-order-controls";
      const up = document.createElement("button");
      up.type = "button";
      up.className = "house-secondary-button";
      up.dataset.orderMove = "up";
      up.dataset.orderId = String(sentenceId);
      up.textContent = "↑";
      up.setAttribute("aria-label", `Move event ${position + 1} up`);
      up.disabled = extendedActivityReviewMode || position === 0 || witchOrderVerified;
      const down = document.createElement("button");
      down.type = "button";
      down.className = "house-secondary-button";
      down.dataset.orderMove = "down";
      down.dataset.orderId = String(sentenceId);
      down.textContent = "↓";
      down.setAttribute("aria-label", `Move event ${position + 1} down`);
      down.disabled = extendedActivityReviewMode || position === witchOrderState.length - 1 || witchOrderVerified;
      controls.append(up, down);
      item.append(label, sentence, controls);
      list.appendChild(item);
    });
    extendedActivityContent.replaceChildren();
    extendedActivityContent.appendChild(list);
    const helper = document.createElement("div");
    helper.className = "pumpkin-sequence-helper extended-sequence-helper";
    helper.innerHTML = `<span class="pumpkin-helper-label">SEQUENCE WORDS:</span>${houseSequenceWords.map((word) => `<span>${word}</span>`).join("")}`;
    extendedActivityContent.appendChild(helper);
    extendedActivityCompleteButton.textContent = witchOrderVerified ? "CONTINUE TO THE SECOND CLUE" : "CHECK MY STORY ORDER";
    // Learners must be able to press the button to check their ordering attempt.
    // Once the order is correct, the same button continues to the clue reveal.
    extendedActivityCompleteButton.disabled = extendedActivityReviewMode;
    extendedActivityFeedback.textContent = extendedActivityReviewMode
      ? "Review mode: your saved chronological order is shown below."
      : witchOrderVerified
      ? "Excellent! The five events are now in chronological order."
      : "Move the event cards up or down until the story follows the correct order.";
  }

  function checkWitchOrder() {
    const isCorrect = witchOrderState.every((sentenceId, index) => sentenceId === index);
    witchOrderVerified = isCorrect;
    if (isCorrect) {
      extendedActivityFeedback.textContent = "Excellent! You arranged the Witch's House events in the correct chronological order.";
      extendedActivityFeedback.classList.add("is-correct-feedback");
      extendedActivityFeedback.classList.remove("is-wrong-feedback");
    } else {
      extendedActivityFeedback.textContent = "Not quite yet. Think about what happened first, next, then, after that, and finally.";
      extendedActivityFeedback.classList.add("is-wrong-feedback");
      extendedActivityFeedback.classList.remove("is-correct-feedback");
    }
    saveGameProgress();
    renderWitchOrderActivity();
    if (isCorrect) extendedActivityCompleteButton.focus();
  }

  function updateGhostActivityReadiness() {
    const draft = extendedActivityContent.querySelector("#ghostStoryDraft");
    if (!draft) return;
    ghostStoryDraft = draft.value;
    const count = ghostStoryDraft.trim().length;
    const allChecks = ghostStoryChecks.simplePast && ghostStoryChecks.sequenceWords && ghostStoryChecks.chronological;
    const ready = count >= 100 && allChecks;
    extendedActivityCompleteButton.disabled = extendedActivityReviewMode || !ready;
    extendedActivityCompleteButton.textContent = extendedActivityReviewMode ? "ACTIVITY ALREADY COMPLETED" : "COMPLETE HOUSE 3 ACTIVITY";
    if (extendedActivityReviewMode) {
      extendedActivityFeedback.textContent = "Review mode: your saved recount and self-check answers are shown below.";
    } else if (count < 100) {
      extendedActivityFeedback.textContent = `Develop your recount into a complete story. ${count}/100 characters written.`;
    } else if (!allChecks) {
      extendedActivityFeedback.textContent = "Review your story and tick all three self-check items before continuing.";
    } else {
      extendedActivityFeedback.textContent = "Great work! Your recount includes the required language features and event order.";
    }
    saveGameProgress();
  }

  function renderGhostTellActivity() {
    extendedActivityContent.innerHTML = `
      <div class="ghost-story-workspace">
        <label class="ghost-story-label" for="ghostStoryDraft">MY HALLOWEEN ADVENTURE</label>
        <p class="ghost-story-help">Combine the beginning in Town Square with the events from Pumpkin House, Witch's House, and Ghost House. Write one connected recount text.</p>
        <textarea id="ghostStoryDraft" rows="7" maxlength="2400" placeholder="Last Halloween, Jack, Sally, and Molly began an adventure... First, they... Next, they... Then, they... After that, they... Finally, they..."></textarea>
        <div class="pumpkin-verb-helper extended-verb-helper"><span>PAST VERB HELP:</span>${ghostVerbHints.map((word) => `<span>${word}</span>`).join("")}</div>
        <div class="pumpkin-sequence-helper extended-sequence-helper"><span class="pumpkin-helper-label">SEQUENCE WORDS:</span>${["First", "Next", "Then", "After that", "Finally"].map((word) => `<span>${word}</span>`).join("")}</div>
        <div class="ghost-story-checklist">
          <p>BEFORE YOU FINISH, CHECK YOUR STORY:</p>
          <label><input type="checkbox" id="ghostCheckSimplePast" data-ghost-check="simplePast"> I used simple past verbs.</label>
          <label><input type="checkbox" id="ghostCheckSequence" data-ghost-check="sequenceWords"> I used sequence words.</label>
          <label><input type="checkbox" id="ghostCheckChronological" data-ghost-check="chronological"> I told the events in chronological order.</label>
        </div>
      </div>`;
    const draft = extendedActivityContent.querySelector("#ghostStoryDraft");
    draft.value = ghostStoryDraft;
    draft.readOnly = extendedActivityReviewMode;
    ["simplePast", "sequenceWords", "chronological"].forEach((key) => {
      const checkbox = extendedActivityContent.querySelector(`[data-ghost-check="${key}"]`);
      checkbox.checked = ghostStoryChecks[key];
      checkbox.disabled = extendedActivityReviewMode;
    });
    extendedActivityCompleteButton.textContent = "COMPLETE HOUSE 3 ACTIVITY";
    updateGhostActivityReadiness();
  }

  function showExtendedActivityScreen(reviewMode = false) {
    hideExtendedScreens();
    extendedActivityScreen.hidden = false;
    extendedStoryDialogue.hidden = true;
    extendedActivityReviewMode = Boolean(reviewMode);
    extendedActivityScreen.classList.toggle("is-review-mode", extendedActivityReviewMode);
    extendedReviewReturnTarget = null;
    if (extendedHouseType === "witch") {
      extendedActivityEyebrow.textContent = "HOUSE 2 · LEARNING ACTIVITY";
      extendedActivityTitle.textContent = "PUT THE STORY IN ORDER";
      extendedActivityInstruction.textContent = "Arrange the five events from the Pumpkin House journey through the Witch's House. Move each card into chronological order and follow the sequence words.";
      extendedActivityTag.textContent = "ARRANGE";
      extendedActivityBackButton.textContent = extendedActivityReviewMode ? "← BACK TO COMPLETION" : "← BACK TO RIDDLE";
      extendedActivityReviewButton.hidden = false;
      renderWitchOrderActivity();
    } else {
      extendedActivityEyebrow.textContent = "HOUSE 3 · LEARNING ACTIVITY";
      extendedActivityTitle.textContent = "TELL YOUR HALLOWEEN STORY";
      extendedActivityInstruction.textContent = "Combine the beginning and all three houses into one complete recount text. Use simple past verbs and sequence words.";
      extendedActivityTag.textContent = "TELL";
      extendedActivityBackButton.textContent = extendedActivityReviewMode ? "← BACK TO COMPLETION" : "← BACK TO RIDDLE";
      extendedActivityReviewButton.hidden = false;
      renderGhostTellActivity();
    }
    if (extendedActivityReviewMode) {
      extendedActivityCompleteButton.disabled = true;
      extendedActivityCompleteButton.textContent = "ACTIVITY ALREADY COMPLETED";
      extendedActivityFeedback.textContent = "Review mode: your completed activity is saved and cannot be changed here.";
    }
    (extendedActivityReviewMode ? extendedActivityBackButton : extendedActivityCompleteButton).focus();
  }

  function showExtendedClueReveal(returnTarget = "activity") {
    hideExtendedScreens();
    const isWitch = extendedHouseType === "witch";
    const scene = isWitch ? witchClueScene : ghostClueScene;
    extendedStoryImage.src = scene.src;
    extendedHouseBackdrop.src = scene.src;
    extendedStoryImage.alt = scene.alt;
    extendedStoryDialogue.hidden = true;
    extendedClueScreen.hidden = false;
    extendedClueEyebrow.textContent = "SCENE 05 OF 05 · FINAL EVENT";
    extendedClueTitle.textContent = isWitch ? "THE SECOND CLUE IS YOURS" : "THE FINAL CLUE IS YOURS";
    extendedClueText.textContent = isWitch
      ? "“Good job! You now have two clues. You need one more clue to find your treasure!” said the Witch."
      : "“You have all three clues now! Put the clues together to find your treasure!” said the Ghost.";
    extendedClueWord.textContent = isWitch ? "THE OLD" : "OAK TREE";
    extendedClueNumber.textContent = isWitch ? "CLUE 2 OF 3" : "CLUE 3 OF 3";
    const alreadyCollected = isWitch ? witchClueCollected : ghostClueCollected;
    extendedClueBackButton.textContent = alreadyCollected ? "← BACK TO COMPLETION" : "← BACK TO ACTIVITY";
    extendedClueBackButton.hidden = false;
    extendedCollectClueButton.textContent = alreadyCollected
      ? "RETURN TO COMPLETION"
      : isWitch ? "COLLECT THE OLD" : "COLLECT OAK TREE";
    extendedClueReturnTarget = returnTarget;
    extendedCollectClueButton.focus();
  }

  function showExtendedCompletionScreen(isFinal = false) {
    hideExtendedScreens();
    extendedCompletionScreen.hidden = false;
    extendedStoryDialogue.hidden = true;
    if (isFinal) {
      extendedCompletionEyebrow.textContent = "THE END · ADVENTURE COMPLETE";
      extendedCompletionTitle.textContent = "WHAT AN UNFORGETTABLE ADVENTURE!";
      extendedCompletionText.textContent = "Jack, Sally, and Molly solved all three riddles, found the treasure beneath the old oak tree, and shared the Halloween treats and gifts. Their adventure is complete!";
      extendedCompletionClue.hidden = true;
      extendedNextDestination.hidden = true;
      extendedCompletionReviewButton.textContent = "REVIEW FINAL ADVENTURE";
      extendedCompletionActivityButton.hidden = true;
      extendedCompletionRiddleButton.hidden = true;
      extendedCompletionClueButton.hidden = true;
      extendedCompletionMapButton.textContent = "RETURN TO ADVENTURE MAP";
      extendedCompletionHomeButton.hidden = false;
    } else {
      extendedCompletionHomeButton.hidden = true;
      const isWitch = extendedHouseType === "witch";
      extendedCompletionEyebrow.textContent = isWitch ? "HOUSE 2 CHALLENGE COMPLETE" : "HOUSE 3 CHALLENGE COMPLETE";
      extendedCompletionTitle.textContent = isWitch ? "WELL DONE, ADVENTURERS!" : "THE FINAL CLUE IS YOURS!";
      extendedCompletionText.textContent = isWitch
        ? "You solved the Witch's riddle, arranged the events in chronological order, and collected the second clue."
        : "You solved the Ghost's riddle, completed your Halloween recount, and collected the final clue.";
      extendedCompletionClue.hidden = false;
      extendedCompletionClueWord.textContent = isWitch ? "THE OLD" : "OAK TREE";
      extendedCompletionClueCount.textContent = isWitch ? "2 OF 3 CLUES COLLECTED" : "3 OF 3 CLUES COLLECTED";
      extendedNextDestination.hidden = false;
      extendedNextDestination.textContent = isWitch ? "NEXT DESTINATION · GHOST HOUSE UNLOCKED" : "NEXT DESTINATION · OLD OAK TREE UNLOCKED";
      extendedCompletionReviewButton.textContent = "REVIEW HOUSE STORY";
      extendedCompletionActivityButton.hidden = false;
      extendedCompletionActivityButton.textContent = "REVIEW ACTIVITY";
      extendedCompletionRiddleButton.hidden = false;
      extendedCompletionClueButton.hidden = false;
      extendedCompletionMapButton.textContent = "RETURN TO ADVENTURE MAP";
    }
    extendedCompletionMapButton.focus();
  }

  function collectExtendedClue() {
    if (extendedIsFinalAdventure) return;
    const isWitch = extendedHouseType === "witch";
    if (isWitch) {
      if (witchClueCollected) {
        showExtendedCompletionScreen(false);
        return;
      }
      if (!witchActivityComplete) return;
      witchClueCollected = true;
      completeMapStop("witch-house");
    } else {
      if (ghostClueCollected) {
        showExtendedCompletionScreen(false);
        return;
      }
      if (!ghostActivityComplete) return;
      ghostClueCollected = true;
      completeMapStop("ghost-house");
    }
    saveGameProgress();
    updateClueJournal();
    updateMapHotspotStates();
    showExtendedCompletionScreen(false);
  }

  function completeExtendedActivity() {
    if (extendedHouseType === "witch") {
      if (!witchOrderVerified) {
        checkWitchOrder();
        return;
      }
      witchActivityComplete = true;
      saveGameProgress();
      showExtendedClueReveal("activity");
      return;
    }
    updateGhostActivityReadiness();
    if (extendedActivityCompleteButton.disabled) return;
    ghostActivityComplete = true;
    saveGameProgress();
    showExtendedClueReveal("activity");
  }

  function enterExtendedHouse(type) {
    extendedHouseType = type;
    extendedIsFinalAdventure = false;
    extendedReviewReturnTarget = null;
    extendedAfterAnswer = false;
    hideMapStopCard();
    townStoryScene.classList.remove("is-visible", "is-map-fullscreen");
    townStoryScene.setAttribute("aria-hidden", "true");
    mapFullscreenUI.setAttribute("aria-hidden", "true");
    mapIsFullscreen = false;
    pumpkinHouseScene.classList.remove("is-visible");
    pumpkinHouseScene.setAttribute("aria-hidden", "true");
    extendedHouseScene.classList.add("is-visible");
    extendedHouseScene.setAttribute("aria-hidden", "false");
    const isWitch = type === "witch";
    extendedHouseKicker.textContent = isWitch ? "HALLOWEEN CHRONICLES · HOUSE 02" : "HALLOWEEN CHRONICLES · HOUSE 03";
    extendedHouseTitle.textContent = isWitch ? "THE WITCH'S HOUSE" : "THE GHOST HOUSE";
    updateClueJournal();

    const clueCollected = isWitch ? witchClueCollected : ghostClueCollected;
    const activityComplete = isWitch ? witchActivityComplete : ghostActivityComplete;
    const riddleSolved = isWitch ? witchRiddleSolved : ghostRiddleSolved;
    if (clueCollected) {
      const clueScene = isWitch ? witchClueScene : ghostClueScene;
      extendedStoryImage.src = clueScene.src;
      extendedHouseBackdrop.src = clueScene.src;
      extendedStoryImage.alt = clueScene.alt;
      showExtendedCompletionScreen(false);
    } else if (activityComplete) {
      showExtendedClueReveal("activity");
    } else if (riddleSolved) {
      showExtendedActivityScreen();
    } else {
      showExtendedNormalScene(0);
      extendedStoryNextButton.focus();
    }
  }

  function enterFinalAdventure() {
    extendedHouseType = "final";
    extendedIsFinalAdventure = true;
    extendedReviewReturnTarget = null;
    extendedAfterAnswer = false;
    hideMapStopCard();
    townStoryScene.classList.remove("is-visible", "is-map-fullscreen");
    townStoryScene.setAttribute("aria-hidden", "true");
    mapFullscreenUI.setAttribute("aria-hidden", "true");
    mapIsFullscreen = false;
    pumpkinHouseScene.classList.remove("is-visible");
    pumpkinHouseScene.setAttribute("aria-hidden", "true");
    extendedHouseScene.classList.add("is-visible");
    extendedHouseScene.setAttribute("aria-hidden", "false");
    extendedHouseKicker.textContent = "HALLOWEEN CHRONICLES · FINAL ADVENTURE";
    extendedHouseTitle.textContent = "FINDING THE TREASURE";
    updateClueJournal();
    if (finalAdventureComplete) {
      const finalScene = finalAdventureScenes[finalAdventureScenes.length - 1];
      extendedStoryImage.src = finalScene.src;
      extendedHouseBackdrop.src = finalScene.src;
      extendedStoryImage.alt = finalScene.alt;
      showExtendedCompletionScreen(true);
      return;
    }
    const first = finalAdventureScenes[0];
    setExtendedStoryFrame(first, 0, finalAdventureScenes.length, first.button, "← ADVENTURE MAP");
    extendedStoryNextButton.focus();
  }

  function reviewExtendedRiddle() {
    showExtendedRiddleScreen("completion");
  }

  function reviewExtendedClue() {
    showExtendedClueReveal("completion");
  }

  function returnFromExtendedClue() {
    if (extendedClueReturnTarget === "completion" || getExtendedFlag("clue")) {
      showExtendedCompletionScreen(false);
    } else {
      showExtendedActivityScreen();
    }
  }

  function handleExtendedActivityMove(event) {
    const button = event.target.closest("[data-order-move]");
    if (extendedActivityReviewMode || !button || extendedHouseType !== "witch" || witchOrderVerified) return;
    const id = Number(button.dataset.orderId);
    const position = witchOrderState.indexOf(id);
    if (position < 0) return;
    const target = button.dataset.orderMove === "up" ? position - 1 : position + 1;
    if (target < 0 || target >= witchOrderState.length) return;
    [witchOrderState[position], witchOrderState[target]] = [witchOrderState[target], witchOrderState[position]];
    witchOrderVerified = false;
    saveGameProgress();
    renderWitchOrderActivity();
  }

  function handleGhostDraftInput(event) {
    if (extendedActivityReviewMode) return;
    const target = event.target;
    if (target.id === "ghostStoryDraft") {
      ghostStoryDraft = target.value;
      updateGhostActivityReadiness();
      return;
    }
    if (target.matches("[data-ghost-check]")) {
      ghostStoryChecks[target.dataset.ghostCheck] = target.checked;
      updateGhostActivityReadiness();
    }
  }

  function enterExtendedActivityReviewFromCompletion() {
    if (extendedIsFinalAdventure) return;
    const completed = extendedHouseType === "witch" ? witchActivityComplete : ghostActivityComplete;
    if (!completed) return;
    showExtendedActivityScreen(true);
  }

  function enterExtendedReviewFromCompletion() {
    if (extendedIsFinalAdventure) {
      extendedReviewReturnTarget = "completion";
      const scenes = finalAdventureScenes;
      setExtendedStoryFrame(scenes[0], 0, scenes.length, scenes[0].button, "← BACK TO COMPLETION");
      extendedReviewReturnTarget = "completion";
      return;
    }
    showExtendedStoryReview("completion");
  }


  enterTownButton.addEventListener("click", enterTownSquare);
  openingBackButton.addEventListener("click", returnToMainMenuFromOpening);
  townNextButton.addEventListener("click", advanceTownStory);
  townPreviousButton.addEventListener("click", goBackTownStory);
  backToTownButton.addEventListener("click", returnToTownStory);
  mapHotspots.addEventListener("click", handleMapHotspotClick);
  closeMapStopCard.addEventListener("click", hideMapStopCard);
  enterMapStopButton.addEventListener("click", () => {
    const destination = selectedMapStop;
    if (destination === "town-square") reviewTownSquare();
    else if (destination === "pumpkin-house") enterPumpkinHouse();
    else if (destination === "witch-house") enterExtendedHouse("witch");
    else if (destination === "ghost-house") enterExtendedHouse("ghost");
    else if (destination === "old-oak-tree") enterFinalAdventure();
    hideMapStopCard();
  });

  houseBackToMapButton.addEventListener("click", returnToAdventureMap);
  pumpkinHouseNextButton.addEventListener("click", advancePumpkinStory);
  pumpkinStoryPreviousButton.addEventListener("click", goBackPumpkinStory);
  pumpkinRiddleBackButton.addEventListener("click", goBackFromPumpkinRiddle);
  pumpkinClueBackButton.addEventListener("click", goBackFromPumpkinClue);
  pumpkinAnswerChoices.addEventListener("click", handlePumpkinAnswer);
  pumpkinRevealClueButton.addEventListener("click", revealPumpkinClue);
  collectPumpkinClueButton.addEventListener("click", handleClueRevealAction);
  pumpkinPictureChoices.addEventListener("click", handlePumpkinPictureClick);
  pumpkinSentenceFields.addEventListener("input", () => {
    updatePumpkinActivityReadiness();
    saveGameProgress();
  });
  completePumpkinActivityButton.addEventListener("click", finishPumpkinActivity);
  viewPumpkinClueButton.addEventListener("click", openViewFirstClue);
  pumpkinActivityReviewButton.addEventListener("click", () => startPumpkinStoryReview("activity"));
  pumpkinActivityRiddleButton.addEventListener("click", () => reviewPumpkinRiddle("activity"));
  pumpkinCompletionReviewButton.addEventListener("click", () => startPumpkinStoryReview("completion"));
  pumpkinCompletionRiddleButton.addEventListener("click", () => reviewPumpkinRiddle("completion"));
  pumpkinCompletionClueButton.addEventListener("click", () => showPumpkinClueReveal("completion"));
  pumpkinCompletionActivityButton.addEventListener("click", () => showPumpkinActivityScreen(true));
  pumpkinActivityBackCompletionButton.addEventListener("click", () => showPumpkinCompletionScreen());
  pumpkinCompletionMapButton.addEventListener("click", returnToAdventureMap);
  clueJournalButton.addEventListener("click", () => toggleClueJournal(null, clueJournalButton));
  extendedClueJournalButton.addEventListener("click", () => toggleClueJournal(null, extendedClueJournalButton));
  clueJournalCloseButton.addEventListener("click", () => toggleClueJournal(false));

  // Shared House 2 / House 3 / Final Adventure controls.
  extendedMapButton.addEventListener("click", returnToAdventureMap);
  extendedSettingsButton.addEventListener("click", openSettingsModal);
  extendedStoryNextButton.addEventListener("click", advanceExtendedStory);
  extendedStoryPreviousButton.addEventListener("click", goBackExtendedStory);
  extendedStoryHomeButton.addEventListener("click", returnToHomePage);
  extendedAnswerChoices.addEventListener("click", handleExtendedAnswer);
  extendedRiddleBackButton.addEventListener("click", () => {
    if (extendedRiddleReturnTarget === "completion") showExtendedCompletionScreen(false);
    else if (extendedRiddleReturnTarget === "activity") showExtendedActivityScreen();
    else showExtendedNormalScene(2);
  });
  extendedRiddleContinueButton.addEventListener("click", () => {
    if (extendedRiddleReturnTarget === "completion") showExtendedCompletionScreen(false);
    else if (extendedRiddleReturnTarget === "activity") showExtendedActivityScreen();
    else showExtendedAnswerScene();
  });
  extendedActivityContent.addEventListener("click", handleExtendedActivityMove);
  extendedActivityContent.addEventListener("input", handleGhostDraftInput);
  extendedActivityContent.addEventListener("change", handleGhostDraftInput);
  extendedActivityBackButton.addEventListener("click", () => {
    if (extendedActivityReviewMode) showExtendedCompletionScreen(false);
    else showExtendedRiddleScreen("activity");
  });
  extendedActivityReviewButton.addEventListener("click", () => showExtendedStoryReview("activity"));
  extendedActivityCompleteButton.addEventListener("click", completeExtendedActivity);
  extendedClueBackButton.addEventListener("click", returnFromExtendedClue);
  extendedCollectClueButton.addEventListener("click", collectExtendedClue);
  extendedCompletionReviewButton.addEventListener("click", enterExtendedReviewFromCompletion);
  extendedCompletionRiddleButton.addEventListener("click", reviewExtendedRiddle);
  extendedCompletionClueButton.addEventListener("click", reviewExtendedClue);
  extendedCompletionActivityButton.addEventListener("click", enterExtendedActivityReviewFromCompletion);
  extendedCompletionMapButton.addEventListener("click", returnToAdventureMap);
  extendedCompletionHomeButton.addEventListener("click", returnToHomePage);

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (modal.classList.contains("is-open")) {
      closeModal();
    } else if (!clueJournalPanel.hidden) {
      toggleClueJournal(false);
    } else if (extendedHouseScene.classList.contains("is-visible") && !extendedClueScreen.hidden) {
      returnFromExtendedClue();
    } else if (extendedHouseScene.classList.contains("is-visible") && !extendedRiddleScreen.hidden) {
      if (extendedRiddleReturnTarget === "completion") showExtendedCompletionScreen(false);
      else if (extendedRiddleReturnTarget === "activity") showExtendedActivityScreen();
      else showExtendedNormalScene(2);
    } else if (extendedHouseScene.classList.contains("is-visible") && !extendedActivityScreen.hidden) {
      if (extendedActivityReviewMode) showExtendedCompletionScreen(false);
      else showExtendedRiddleScreen("activity");
    } else if (extendedHouseScene.classList.contains("is-visible") && !extendedCompletionScreen.hidden) {
      returnToAdventureMap();
    } else if (extendedHouseScene.classList.contains("is-visible")) {
      goBackExtendedStory();
    } else if (!pumpkinClueRevealScreen.hidden) {
      goBackFromPumpkinClue();
    } else if (!pumpkinRiddleScreen.hidden) {
      goBackFromPumpkinRiddle();
    } else if (pumpkinHouseScene.classList.contains("is-visible") && !pumpkinStoryStage.hidden) {
      goBackPumpkinStory();
    } else if (pumpkinHouseScene.classList.contains("is-visible") && !pumpkinStoryActivityScreen.hidden) {
      if (pumpkinActivityReviewMode) showPumpkinCompletionScreen();
      else returnToAdventureMap();
    } else if (pumpkinHouseScene.classList.contains("is-visible") && !pumpkinCompletionScreen.hidden) {
      returnToAdventureMap();
    } else if (pumpkinHouseScene.classList.contains("is-visible")) {
      returnToAdventureMap();
    } else if (mapIsFullscreen && !mapStopCard.hidden) {
      hideMapStopCard();
    } else if (mapIsFullscreen) {
      returnToTownStory();
    } else if (townStoryScene.classList.contains("is-visible")) {
      goBackTownStory();
    } else if (openingScene.classList.contains("is-visible")) {
      returnToMainMenuFromOpening();
    }
  });

  updateMapHotspotStates();
  updateClueJournal();
  syncPumpkinPictureSelection(false);
  console.log("Halloween Chronicles: Town Square, Pumpkin, Witch, Ghost, Treasure Hunt, and learning activities are ready.");
});
