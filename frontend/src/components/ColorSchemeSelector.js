import React from 'react';
import { availableColorSchemes } from '../utils/colorMap';
import '../styles/ColorSchemeSelector.css';

const ColorSchemeSelector = ({ currentScheme, onSchemeChange }) => {
  return (
    <div className="color-scheme-selector">
      <svg className="selector-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path fill="currentColor" d="M8 1a7 7 0 1 0 0 14c.9 0 1.5-.6 1.5-1.4 0-.4-.1-.7-.4-1-.2-.3-.4-.6-.4-1 0-.8.7-1.4 1.5-1.4H12a3 3 0 0 0 3-3C15 3.9 11.9 1 8 1Zm-4 7.2a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Zm2-3a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Zm4 0a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Zm2 3a1.1 1.1 0 1 1 0-2.2 1.1 1.1 0 0 1 0 2.2Z"/>
      </svg>
      <select 
        id="color-scheme"
        value={currentScheme}
        onChange={(e) => onSchemeChange(e.target.value)}
        className="scheme-dropdown"
      >
        {availableColorSchemes.map(scheme => (
          <option key={scheme.id} value={scheme.id}>
            {scheme.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default ColorSchemeSelector;