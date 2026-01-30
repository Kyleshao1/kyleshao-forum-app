import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import axios from 'axios';

function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ title: '', content: '' });
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000/api';

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
    }

    // Fetch posts
    fetchPosts();
  }, [fetchPosts]);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await axios.get(`${backendUrl}/posts`);
      setPosts(res.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching posts:', err);
      setLoading(false);
    }
  }, [backendUrl]);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const token = localStorage.getItem('token');
    if (!token) {
      alert('Please login to create a post');
      return;
    }

    try {
      const res = await axios.post(`${backendUrl}/posts`, formData, {
        headers: {
          'x-auth-token': token
        }
      });
      
      setPosts([res.data, ...posts]);
      setFormData({ title: '', content: '' });
    } catch (err) {
      console.error('Error creating post:', err);
      alert('Error creating post');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    const loginData = {
      email: 'demo@example.com',  // For demo purposes
      password: 'password123'
    };
    
    try {
      const res = await axios.post(`${backendUrl}/auth/login`, loginData);
      localStorage.setItem('token', res.data.token);
      setIsLoggedIn(true);
      alert('Logged in successfully');
    } catch (err) {
      console.error('Login error:', err);
      alert('Login failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    alert('Logged out successfully');
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>KyleShao Forum</h1>
        
        <div className="auth-section">
          {!isLoggedIn ? (
            <button onClick={handleLogin}>Demo Login</button>
          ) : (
            <button onClick={handleLogout}>Logout</button>
          )}
        </div>
        
        <form onSubmit={handleSubmit} className="post-form">
          <h2>Create New Post</h2>
          <input
            type="text"
            name="title"
            placeholder="Post Title"
            value={formData.title}
            onChange={handleInputChange}
            required
          />
          <textarea
            name="content"
            placeholder="Post Content"
            value={formData.content}
            onChange={handleInputChange}
            required
          />
          <button type="submit">Create Post</button>
        </form>
        
        <div className="posts-container">
          <h2>Recent Posts</h2>
          
          {loading ? (
            <p>Loading posts...</p>
          ) : posts.length === 0 ? (
            <p>No posts yet. Be the first to create one!</p>
          ) : (
            <div className="posts-list">
              {posts.map(post => (
                <div key={post._id} className="post-card">
                  <h3>{post.title}</h3>
                  <p>{post.content}</p>
                  <small>By {post.author?.username || 'Anonymous'} on {new Date(post.date).toLocaleDateString()}</small>
                </div>
              ))}
            </div>
          )}
        </div>
      </header>
    </div>
  );
}

export default App;
