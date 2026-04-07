import React from 'react';
import { Link } from 'react-router-dom';
import './NotFound.css';

function NotFound() {
    return (
        <div className="notfound">
            <div className="notfound-content">
                <div className="notfound-icon">🎂</div>
                <h1>404</h1>
                <h2>Page Not Found</h2>
                <p>Looks like this page got eaten. Let's get you back to something sweet.</p>
                <Link to="/" className="notfound-btn">Back to Home</Link>
            </div>
        </div>
    );
}

export default NotFound;
