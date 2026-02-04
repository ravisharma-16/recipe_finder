import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [search, setSearch] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [likedRecipes, setLikedRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [view, setView] = useState('home'); // 'home' | 'likes'
  const [check , setcheck] = useState(true);

  // Load liked recipes from localStorage on mount
  useEffect(() => {
    const storedLikes = JSON.parse(localStorage.getItem('likedRecipes')) || [];
    setLikedRecipes(storedLikes);
  }, []);

  // Like handler
  const handleLike = (meal) => {
    const alreadyLiked = likedRecipes.find(item => item.idMeal === meal.idMeal);
    if (!alreadyLiked) {
      const updatedLikes = [...likedRecipes, meal];
      setLikedRecipes(updatedLikes);
      localStorage.setItem('likedRecipes', JSON.stringify(updatedLikes));
    }
  };

  // Search handler
  const fetchRecipes = async () => {
    if (!search.trim()) {
      setError('Please enter a recipe name');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${search}`
      );
      const data = await res.json();
      if (data.meals) {
        setcheck(false);
        setRecipes(data.meals);
        setView('home');
      } else {
        setRecipes([]);
        setError('No recipes found');
      }
    } catch (err) {
      setError('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  // Reset home view
  const handleRefresh = () => {
    setView('home');
    window.location.reload();
    setSearch('');
    setRecipes([]);
  };

  return (
    <>
      <div className="header">
        <button onClick={handleRefresh}>Home</button>
        <button style={{display :check ? 'flex' : 'none' }}>History</button>
        <button onClick={() => setView('likes')}>Like recipes</button>
      </div>

      {view === 'home' && (
        <div className="container" style={{display :check ? 'flex' : 'none' }}>
          <div className="search">
            <h1>🍽️ Recipe Finder</h1>
            <div className="input-group">
              <input
                type="text"
                id="recipe"
                name="recipe"
                placeholder="Enter your recipe..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button className="submit-btn" onClick={fetchRecipes}>
                Search
              </button>
            </div>
            {loading && <p className='loading'>Loading recipes...</p>}
            {error && <p className="error">{error}</p>}
          </div>
        </div>
      )}

      <div className="recipe-list" style={{display :check ? 'none' : 'grid' }} >
        {(view === 'home' ? recipes : likedRecipes).map((meal) => (
          <div key={meal.idMeal} className="recipe-card">
            <button
              onClick={() => handleLike(meal)}
              className={`heart-btn ${likedRecipes.find(item => item.idMeal === meal.idMeal) ? 'liked' : ''}`}
            >
              ❤️
            </button>
            <img src={meal.strMealThumb} alt={meal.strMeal} />
            <h3>{meal.strMeal}</h3>
            <p><strong>Category:</strong> {meal.strCategory}</p>
            <a href={meal.strSource || meal.strYoutube} target="_blank" rel="noreferrer">
              View Recipe 🔗
            </a>
          </div>
        ))}
      </div>
    </>
  );
}

export default App;
