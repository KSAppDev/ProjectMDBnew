const emptyTemplate = document.getElementById("empty-page-template");
const emptyContainer = document.getElementById("emptyContainer");

const fullContainer = document.getElementById("card-container");
const fullTemplate = document.getElementById("movie-card-template");

function getFavouriteMovies() {
  const favourites = JSON.parse(localStorage.getItem("favourites")) || [];
  console.log(favourites);
  if (favourites.length === 0) {
    const card = emptyTemplate.content.cloneNode(true);
    emptyContainer.classList.remove("hidden");
    emptyContainer.appendChild(card);
    return;
  } else {
    favourites.forEach((movie) => {
      const card = fullTemplate.content.cloneNode(true);
      const userNotes = card.querySelector(".user-notes");
      card.querySelector(".movie-title").textContent = movie.title;
      card.querySelector(".movie-info").textContent = movie.overview;
      card
        .querySelector(".movie-rate")
        .append(Number(movie.vote_average.toFixed(1)));
      card
        .querySelector(".movie-release-date")
        .append(movie.release_date.split("-")[0]);
      card.querySelector(".image").src =
        "https://image.tmdb.org/t/p/w500" + movie.poster_path;
      fullContainer.appendChild(card);

      if (movie.note) {
        userNotes.value = movie.note;
      }
      userNotes.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();

          const value = e.target.value.trim();
          if (!value) return;

          console.log("Saved note for:", movie.original_title, value);
          savedNotes(movie.id, value);
        }
      });
    });
  }
}

getFavouriteMovies();

function getDataFromLocalstorage() {
  return JSON.parse(localStorage.getItem("favourites")) || [];
}

function savedNotes(movieId, userNotes) {
  const favourites = getDataFromLocalstorage();
  const updated = favourites.map((m) => {
    if (m.id === movieId) {
      return { ...m, note: userNotes };
    }
    return m;
  });
  localStorage.setItem("favourites", JSON.stringify(updated));
}
