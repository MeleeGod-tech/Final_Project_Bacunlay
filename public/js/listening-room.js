(function () {
  "use strict";

  const tracks = [
    {
      id: "rain",
      title: "Rain on the Windows",
      artist: "The Soft Signals",
      album: "After the Rain",
      duration: 16,
      audio: "assets/audio/rain-on-the-windows.wav",
      productId: "after-the-rain-vinyl"
    },
    {
      id: "train",
      title: "Last Train Home",
      artist: "Mira Sol",
      album: "Blue Hour Radio",
      duration: 17,
      audio: "assets/audio/last-train-home.wav",
      productId: "blue-hour-vinyl"
    },
    {
      id: "satellites",
      title: "Paper Satellites",
      artist: "June Arcade",
      album: "Paper Moons",
      duration: 18,
      audio: "assets/audio/paper-satellites.wav",
      productId: "paper-moons-vinyl"
    },
    {
      id: "windowlight",
      title: "Windowlight Interlude",
      artist: "The Glass Satellites",
      album: "Night Bus Sessions",
      duration: 19,
      audio: "assets/audio/windowlight-interlude.wav",
      productId: "night-bus-cd"
    },
    {
      id: "dawn",
      title: "A Room Before Dawn",
      artist: "Eli North",
      album: "Songs for Small Hours",
      duration: 20,
      audio: "assets/audio/a-room-before-dawn.wav",
      productId: "small-hours-cd"
    }
  ];

  const body = document.querySelector("#track-table-body");
  const search = document.querySelector("#track-search");
  const count = document.querySelector("#track-count");
  const empty = document.querySelector("#track-empty");
  const trackStatus = document.querySelector("#track-status");
  const audio = document.querySelector("#room-audio");
  const playerTitle = document.querySelector("#player-track-title");
  const playerArtist = document.querySelector("#player-track-artist");
  const playerStatus = document.querySelector("#player-status");
  const toggleButton = document.querySelector("[data-player-toggle]");
  const toggleLabel = document.querySelector("[data-player-toggle-label]");
  const previousButton = document.querySelector("[data-player-previous]");
  const nextButton = document.querySelector("[data-player-next]");
  const elapsed = document.querySelector("#player-elapsed");
  const duration = document.querySelector("#player-duration");
  const seek = document.querySelector("#player-seek");
  const volume = document.querySelector("#player-volume");
  const muteButton = document.querySelector("[data-player-mute]");

  if (
    !body || !search || !count || !empty || !audio ||
    !playerTitle || !playerArtist || !playerStatus ||
    !toggleButton || !toggleLabel || !previousButton ||
    !nextButton || !elapsed || !duration || !seek ||
    !volume || !muteButton
  ) {
    return;
  }

  if (!Array.isArray(window.PRODUCTS) || !window.NeedleCart) {
    playerStatus.textContent = "The shop services could not be loaded.";
    return;
  }

  const validTracks = tracks.filter(function (track) {
    return window.PRODUCTS.some(function (product) {
      return product.id === track.productId;
    });
  });

  let visibleTracks = validTracks.slice();
  let currentTrackId = null;
  let sortKey = "";
  let sortDirection = 1;

  audio.volume = Number(volume.value);

  function findTrack(id) {
    return validTracks.find(function (track) {
      return track.id === id;
    }) || null;
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
      return "0:00";
    }

    const wholeSeconds = Math.floor(seconds);
    const minutes = Math.floor(wholeSeconds / 60);
    const remainder = String(wholeSeconds % 60).padStart(2, "0");

    return minutes + ":" + remainder;
  }

  function setTrackStatus(message) {
    if (trackStatus) {
      trackStatus.textContent = message;
    }
  }

  function updateSortHeaders() {
    document.querySelectorAll("[data-sort-heading]").forEach(function (heading) {
      const key = heading.getAttribute("data-sort-heading");

      if (key !== sortKey) {
        heading.setAttribute("aria-sort", "none");
      } else {
        heading.setAttribute(
          "aria-sort",
          sortDirection === 1 ? "ascending" : "descending"
        );
      }
    });
  }

  function updatePlayerControls() {
    const track = findTrack(currentTrackId);
    const isPlaying = Boolean(track && !audio.paused);

    toggleButton.disabled = !track;
    previousButton.disabled = validTracks.length < 1;
    nextButton.disabled = validTracks.length < 1;
    toggleLabel.textContent = isPlaying ? "Pause" : "Play";
    toggleButton.setAttribute(
      "aria-label",
      isPlaying ? "Pause preview" : "Play preview"
    );
    toggleButton.setAttribute("aria-pressed", String(isPlaying));

    const muted = audio.muted;
    muteButton.textContent = muted ? "Unmute" : "Mute";
    muteButton.setAttribute(
      "aria-label",
      muted ? "Unmute audio" : "Mute audio"
    );
    muteButton.setAttribute("aria-pressed", String(muted));

    document.querySelectorAll("[data-play-track]").forEach(function (button) {
      const isCurrent = button.getAttribute("data-play-track") === currentTrackId;
      const isCurrentPlaying = isCurrent && isPlaying;
      const rowTrack = findTrack(button.getAttribute("data-play-track"));

      button.textContent = isCurrentPlaying ? "Pause" : "Play";
      button.setAttribute(
        "aria-label",
        (isCurrentPlaying ? "Pause " : "Play ") +
          (rowTrack ? rowTrack.title : "preview")
      );
      button.setAttribute("aria-pressed", String(isCurrentPlaying));
    });

    body.querySelectorAll("tr[data-track-id]").forEach(function (row) {
      const isCurrent = row.getAttribute("data-track-id") === currentTrackId;
      row.classList.toggle("is-current", isCurrent);
      row.classList.toggle("is-playing", isCurrent && isPlaying);
    });
  }

  function updateTime() {
    const track = findTrack(currentTrackId);
    const actualDuration = Number.isFinite(audio.duration)
      ? audio.duration
      : (track ? track.duration : 0);
    const currentTime = Number.isFinite(audio.currentTime)
      ? audio.currentTime
      : 0;

    elapsed.textContent = formatTime(currentTime);
    duration.textContent = formatTime(actualDuration);

    const canSeek = Boolean(
      track && Number.isFinite(audio.duration) && audio.duration > 0
    );

    seek.disabled = !canSeek;

    if (canSeek) {
      seek.value = String(
        Math.round((currentTime / audio.duration) * 1000)
      );
    } else {
      seek.value = "0";
    }
  }

  function renderTracks() {
    body.replaceChildren();

    visibleTracks.forEach(function (track) {
      const originalNumber = validTracks.indexOf(track) + 1;
      const row = document.createElement("tr");
      row.setAttribute("data-track-id", track.id);

      const numberCell = document.createElement("td");
      numberCell.textContent = String(originalNumber).padStart(2, "0");

      const titleCell = document.createElement("td");
      titleCell.className = "track-title-cell";
      titleCell.textContent = track.title;

      const artistCell = document.createElement("td");
      artistCell.textContent = track.artist;

      const albumCell = document.createElement("td");
      albumCell.textContent = track.album;

      const durationCell = document.createElement("td");
      durationCell.textContent = formatTime(track.duration);

      const previewCell = document.createElement("td");
      const previewButton = document.createElement("button");
      previewButton.type = "button";
      previewButton.className = "track-action";
      previewButton.setAttribute("data-play-track", track.id);
      previewCell.appendChild(previewButton);

      const addCell = document.createElement("td");
      const addButton = document.createElement("button");
      addButton.type = "button";
      addButton.className = "track-action track-add";
      addButton.setAttribute("data-add-product", track.productId);
      addButton.textContent = "Add album";
      addCell.appendChild(addButton);

      row.append(
        numberCell,
        titleCell,
        artistCell,
        albumCell,
        durationCell,
        previewCell,
        addCell
      );

      body.appendChild(row);
    });

    count.textContent = "Showing " + visibleTracks.length +
      " of " + validTracks.length + " tracks";
    empty.hidden = visibleTracks.length !== 0;

    updatePlayerControls();
  }

  function applySearchAndSort() {
    const query = search.value.trim().toLocaleLowerCase();

    visibleTracks = validTracks.filter(function (track) {
      const searchable = [
        track.title,
        track.artist,
        track.album
      ].join(" ").toLocaleLowerCase();

      return searchable.includes(query);
    });

    if (sortKey) {
      visibleTracks.sort(function (left, right) {
        let comparison;

        if (sortKey === "duration") {
          comparison = left.duration - right.duration;
        } else {
          comparison = left[sortKey].localeCompare(
            right[sortKey],
            undefined,
            { sensitivity: "base" }
          );
        }

        if (comparison === 0) {
          comparison = validTracks.indexOf(left) -
            validTracks.indexOf(right);
        }

        return comparison * sortDirection;
      });
    }

    updateSortHeaders();
    renderTracks();
  }

  function startPlayback() {
    if (!currentTrackId) {
      return;
    }

    try {
      const result = audio.play();

      if (result && typeof result.then === "function") {
        result.then(function () {
          updatePlayerControls();
          playerStatus.textContent = "Playing: " +
            findTrack(currentTrackId).title;
        }).catch(function () {
          updatePlayerControls();
          playerStatus.textContent =
            "Playback could not start. Use the play button to try again.";
        });
      }
    } catch (error) {
      playerStatus.textContent = "Playback could not start.";
    }
  }

  function selectTrack(id, playImmediately) {
    const track = findTrack(id);

    if (!track) {
      return;
    }

    audio.pause();
    currentTrackId = track.id;
    audio.src = track.audio;
    audio.load();

    playerTitle.textContent = track.title;
    playerArtist.textContent = track.artist;
    elapsed.textContent = "0:00";
    duration.textContent = formatTime(track.duration);
    seek.value = "0";
    seek.disabled = true;

    updatePlayerControls();
    playerStatus.textContent = "Selected: " + track.title;

    if (playImmediately) {
      startPlayback();
    }
  }

  function moveTrack(offset) {
    if (validTracks.length === 0) {
      return;
    }

    const currentIndex = validTracks.findIndex(function (track) {
      return track.id === currentTrackId;
    });

    const startIndex = currentIndex < 0 ? 0 : currentIndex;
    const nextIndex =
      (startIndex + offset + validTracks.length) % validTracks.length;

    selectTrack(validTracks[nextIndex].id, true);
  }

  search.addEventListener("input", applySearchAndSort);

  document.querySelectorAll("[data-sort]").forEach(function (button) {
    button.addEventListener("click", function () {
      const key = button.getAttribute("data-sort");

      if (sortKey === key) {
        sortDirection *= -1;
      } else {
        sortKey = key;
        sortDirection = 1;
      }

      applySearchAndSort();
    });
  });

  body.addEventListener("click", function (event) {
    const target = event.target;
    const playButton = target && target.closest
      ? target.closest("[data-play-track]")
      : null;
    const addButton = target && target.closest
      ? target.closest("[data-add-product]")
      : null;

    if (playButton) {
      const id = playButton.getAttribute("data-play-track");

      if (id === currentTrackId && !audio.paused) {
        audio.pause();
      } else {
        selectTrack(id, true);
      }

      return;
    }

    if (addButton) {
      const productId = addButton.getAttribute("data-add-product");
      const track = validTracks.find(function (entry) {
        return entry.productId === productId;
      });

      const saved = window.NeedleCart.addItem(productId);

      setTrackStatus(
        saved
          ? "Added " + (track ? track.album : "album") + " to your cart."
          : "The album could not be saved. Check browser storage and try again."
      );
    }
  });

  toggleButton.addEventListener("click", function () {
    if (!currentTrackId) {
      if (validTracks.length > 0) {
        selectTrack(validTracks[0].id, true);
      }
      return;
    }

    if (audio.paused) {
      startPlayback();
    } else {
      audio.pause();
    }
  });

  previousButton.addEventListener("click", function () {
    moveTrack(-1);
  });

  nextButton.addEventListener("click", function () {
    moveTrack(1);
  });

  seek.addEventListener("input", function () {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime =
        (Number(seek.value) / 1000) * audio.duration;
    }
  });

  volume.addEventListener("input", function () {
    audio.volume = Number(volume.value);

    if (audio.muted && audio.volume > 0) {
      audio.muted = false;
    }

    updatePlayerControls();
  });

  muteButton.addEventListener("click", function () {
    audio.muted = !audio.muted;
    updatePlayerControls();
  });

  audio.addEventListener("timeupdate", updateTime);
  audio.addEventListener("loadedmetadata", updateTime);
  audio.addEventListener("durationchange", updateTime);
  audio.addEventListener("play", function () {
    updatePlayerControls();
  });
  audio.addEventListener("pause", function () {
    updatePlayerControls();
  });
  audio.addEventListener("ended", function () {
    updatePlayerControls();
    updateTime();
    playerStatus.textContent = "Preview finished.";
  });
  audio.addEventListener("error", function () {
    updatePlayerControls();
    playerStatus.textContent =
      "This audio preview could not be loaded. Check the local audio file.";
  });
  audio.addEventListener("volumechange", updatePlayerControls);

  applySearchAndSort();
  updateTime();
}());