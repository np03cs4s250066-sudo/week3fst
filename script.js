const API_URL = 'http://localhost:3000/movies';
const movieListDiv = document.getElementById('movie-list');
const searchInput = document.getElementById('search-input');
const form = document.getElementById('add-movie-form');
let allMovies = [];

// =======================
// RENDER MOVIES (WITH NUMBERS)
// =======================
function renderMovies(moviesToDisplay) {
  movieListDiv.innerHTML = '';

  if (moviesToDisplay.length === 0) {
    movieListDiv.innerHTML = '<p>No movies found matching your criteria.</p>';
    return;
  }

  moviesToDisplay.forEach((movie, index) => {
    const movieElement = document.createElement('div');
    movieElement.classList.add('movie-item');

    movieElement.innerHTML = `
      <p><strong>${index + 1}. ${movie.title}</strong> (${movie.year}) - ${movie.genre}</p>
      <button data-id="${movie.id}" class="edit-btn">Edit</button>
      <button data-id="${movie.id}" class="delete-btn">Delete</button>
    `;

    movieListDiv.appendChild(movieElement);
  });

  // Attach event listeners
  movieListDiv.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => deleteMovie(btn.dataset.id));
  });

  movieListDiv.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const movie = allMovies.find(m => m.id == btn.dataset.id);
      editMoviePrompt(movie.id, movie.title, movie.year, movie.genre);
    });
  });
}

// =======================
// FETCH MOVIES (GET)
// =======================
function fetchMovies() {
  fetch(API_URL)
    .then(response => response.json())
    .then(movies => {
      allMovies = movies;
      renderMovies(allMovies);
    })
    .catch(error => console.error('Error fetching movies:', error));
}

fetchMovies();

// =======================
// SEARCH MOVIES
// =======================
searchInput.addEventListener('input', function() {
  const searchTerm = searchInput.value.toLowerCase();

  const filteredMovies = allMovies.filter(movie => {
    const titleMatch = movie.title.toLowerCase().includes(searchTerm);
    const genreMatch = movie.genre.toLowerCase().includes(searchTerm);
    return titleMatch || genreMatch;
  });

  renderMovies(filteredMovies);
});

// =======================
// ADD MOVIE (POST)
// =======================
form.addEventListener('submit', function(event) {
  event.preventDefault();

  const newMovie = {
    title: document.getElementById('title').value,
    genre: document.getElementById('genre').value,
    year: parseInt(document.getElementById('year').value)
  };

  fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newMovie)
  })
    .then(response => {
      if (!response.ok) throw new Error('Failed to add movie');
      return response.json();
    })
    .then(() => {
      form.reset();
      fetchMovies();
    })
    .catch(error => console.error('Error adding movie:', error));
});

// =======================
// EDIT MOVIE PROMPT
// =======================
function editMoviePrompt(id, currentTitle, currentYear, currentGenre) {
  const newTitle = prompt('Enter new Title:', currentTitle);
  const newYearStr = prompt('Enter new Year:', currentYear);
  const newGenre = prompt('Enter new Genre:', currentGenre);

  if (newTitle && newYearStr && newGenre) {
    const updatedMovie = {
      id: id,
      title: newTitle,
      year: parseInt(newYearStr),
      genre: newGenre
    };
    updateMovie(id, updatedMovie);
  }
}

// =======================
// UPDATE MOVIE (PUT)
// =======================
function updateMovie(movieId, updatedMovieData) {
  fetch(`${API_URL}/${movieId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updatedMovieData)
  })
    .then(response => {
      if (!response.ok) throw new Error('Failed to update movie');
      return response.json();
    })
    .then(() => fetchMovies())
    .catch(error => console.error('Error updating movie:', error));
}

// =======================
// DELETE MOVIE (DELETE)
// =======================
function deleteMovie(movieId) {
  fetch(`${API_URL}/${movieId}`, {
    method: 'DELETE'
  })
    .then(response => {
      if (!response.ok) throw new Error('Failed to delete movie');
      fetchMovies();
    })
    .catch(error => console.error('Error deleting movie:', error));
}
