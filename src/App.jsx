import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [search, setSearch] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [likedRecipes, setLikedRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [view, setView] = useState('home'); // 'home' | 'likes'
  const [showSearch, setShowSearch] = useState(true);

  // Load liked recipes from localStorage on mount
  useEffect(() => {
    const storedLikes = JSON.parse(localStorage.getItem('likedRecipes')) || [];
    setLikedRecipes(storedLikes);
  }, []);

  // Like/Unlike handler
  const handleLike = (meal) => {
    const alreadyLiked = likedRecipes.find(item => item.idMeal === meal.idMeal);
    let updatedLikes;
    
    if (alreadyLiked) {
      updatedLikes = likedRecipes.filter(item => item.idMeal !== meal.idMeal);
    } else {
      updatedLikes = [...likedRecipes, meal];
    }
    
    setLikedRecipes(updatedLikes);
    localStorage.setItem('likedRecipes', JSON.stringify(updatedLikes));
  };

  // Check if a recipe is liked
  const isLiked = (meal) => {
    return likedRecipes.some(item => item.idMeal === meal.idMeal);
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
        setRecipes(data.meals);
        setView('home');
        setShowSearch(false);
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

  // Reset to home view with search
  const handleRefresh = () => {
    setView('home');
    setSearch('');
    setRecipes([]);
    setError('');
    setShowSearch(true);
  };

  // View liked recipes
  const handleViewLikes = () => {
    setView('likes');
    setShowSearch(false);
  };

  // View search history (placeholder for future implementation)
  const handleViewHistory = () => {
    setView('history');
    setShowSearch(false);
  };

  const currentRecipes = view === 'home' ? recipes : likedRecipes;
  const isLikesView = view === 'likes';

  return (
    <>
      <div className="header">
        <button onClick={handleRefresh}>Home</button>
        <button onClick={handleViewHistory}>History</button>
        <button onClick={handleViewLikes}>Like recipes</button>
      </div>

      {/* Search Section */}
      {showSearch && view === 'home' && (
        <div className="container">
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

      {/* Recipe List Section */}
      <div className="recipe-list">
        {currentRecipes.length === 0 && !loading && !error && (
          <p className="no-recipes">
            {isLikesView 
              ? 'No liked recipes yet. Search for recipes and click the heart to save them!'
              : showSearch 
                ? 'Search for a recipe to get started'
                : 'No recipes found. Try a different search term.'
            }
          </p>
        )}
        
        {currentRecipes.map((meal) => (
          <div key={meal.idMeal} className="recipe-card">
            <button
              onClick={() => handleLike(meal)}
              className={`heart-btn ${isLiked(meal) ? 'liked' : ''}`}
              aria-label={isLiked(meal) ? 'Remove from likes' : 'Add to likes'}
            >
              {isLiked(meal) ? '❤️' : '🤍'}
            </button>
            <img src={meal.strMealThumb} alt={meal.strMeal} />
            <h3>{meal.strMeal}</h3>
            <p><strong>Category:</strong> {meal.strCategory}</p>
            <p><strong>Area:</strong> {meal.strArea}</p>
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