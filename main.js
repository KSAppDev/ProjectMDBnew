import { MDB_KEY } from "./config.js";

const API_KEY = MDB_KEY;
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";
const BASE_URL = "https://api.themoviedb.org/3";

const searchInput = document.querySelector(".search");
const movieDialog = document.getElementById("movieDialog");
const dialogContainer = document.getElementById("dialog-card-container");
const notFound = document.querySelector(".not-found-results ");

const loadMoreBtn = document.getElementById("loadMore");

const close = document.getElementById("close");

const container = document.getElementById("card-container");
const template = document.getElementById("movie-card-template");

let currentPage = 1;
let allMovies = [];
let isLoading = false;

async function getPopularMovies(page = 1) {
  const url = `${BASE_URL}/movie/popular?language=en-US&page=${page}&api_key=${API_KEY}`;

  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { accept: "application/json" },
    });
    const data = await res.json();
    return data.results;
  } catch (err) {
    console.error(err);
    return [];
  }
}

function renderPopularMovies(movies, targetContainer, append = false) {
  if (!append) {
    targetContainer.innerHTML = "";
  }

  movies.forEach((movie) => {
    const card = template.content.cloneNode(true);
    card.querySelector(".movie-title").textContent = movie.title;
    card.querySelector(".movie-info").textContent = movie.overview;
    card
      .querySelector(".movie-rate")
      .append(Number(movie.vote_average.toFixed(1)));
    card
      .querySelector(".movie-release-date")
      .append(movie.release_date.split("-")[0]);
    card.querySelector("img").src = IMAGE_BASE_URL + movie.poster_path;

    const favouriteBtn = card.querySelector(".favouriteBtn");
    const heartIcon = favouriteBtn.querySelector("i");

    if (isFavourite(movie.id)) {
      favouriteBtn.classList.remove("bg-white");
      favouriteBtn.classList.add("bg-red-500");
      heartIcon.classList.add("text-white");
      heartIcon.classList.remove("text-black");
    }
    favouriteBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isFav = isFavourite(movie.id);
      if (!isFav) {
        favouriteBtn.classList.add("bg-red-500");
        favouriteBtn.classList.remove("bg-white");
        heartIcon.classList.add("text-white");
        heartIcon.classList.remove("text-black");
        saveToLocalStorage(movie);
      } else {
        favouriteBtn.classList.remove("bg-red-500");
        favouriteBtn.classList.add("bg-white");
        heartIcon.classList.remove("text-white");
        heartIcon.classList.add("text-black");
        removeFromLocalStorage(movie);
      }
    });

    if (movie.poster_path) {
      targetContainer.appendChild(card);
    }
  });
}

async function initPopularMovies() {
  isLoading = true;

  const movies = await getPopularMovies(currentPage);
  allMovies = movies;

  renderPopularMovies(allMovies, container);

  isLoading = false;
}

initPopularMovies();

async function getAllMovies() {
  const movies = await getPopularMovies();
  return movies;
}

async function searchMovies(keyword, page = 1) {
  const url = `${BASE_URL}/search/movie?include_adult=false&include_video=false&page=${page}&sort_by=popularity.desc&query=${encodeURIComponent(
    keyword
  )}&api_key=${API_KEY}`;

  try {
    const res = await fetch(url, {
      headers: { accept: "application/json" },
    });
    const data = await res.json();
    return data.results;
  } catch (err) {
    console.error(err);
    return [];
  }
}

async function search() {
  searchInput.addEventListener("keydown", async (e) => {
    notFound.classList.add("hidden");

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const value = e.target.value.toLowerCase().trim();
      const filteredMovies = await searchMovies(value);
      console.log(filteredMovies);

      if (filteredMovies.length > 0) {
        movieDialog.showModal();
        notFound.classList.add("hidden");

        renderPopularMovies(filteredMovies, dialogContainer);
        close.addEventListener("click", () => {
          movieDialog.close();
        });
      } else if (filteredMovies.length === 0) {
        movieDialog.showModal();
        notFound.classList.remove("hidden");
        close.addEventListener("click", () => {
          movieDialog.close();
        });
      }
    }
  });
}

search();

function getFavouritesMovies() {
  return JSON.parse(localStorage.getItem("favourites")) || [];
}

function saveToLocalStorage(movie) {
  const saved = getFavouritesMovies();

  const exists = saved.some((m) => m.id === movie.id);
  if (exists) return;
  localStorage.setItem("favourites", JSON.stringify([...saved, movie]));
}

function removeFromLocalStorage(movie) {
  const saved = getFavouritesMovies();

  const filteredList = saved.filter((m) => m.id !== movie.id);
  localStorage.setItem("favourites", JSON.stringify(filteredList));
}

function isFavourite(movieId) {
  return getFavouritesMovies().some((m) => m.id === movieId);
}

loadMoreBtn.addEventListener("click", async () => {
  if (isLoading) return;

  isLoading = true;
  currentPage++;

  const newMovies = await getPopularMovies(currentPage);

  allMovies = [...allMovies, ...newMovies];

  renderPopularMovies(newMovies, container, true);

  isLoading = false;
});
