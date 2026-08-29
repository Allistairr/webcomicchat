# Comic Chat - Browser-Based Retro Chat Application

A browser-based comic chat application inspired by the classic Microsoft Comic Chat, running entirely in the browser with no server or client installation required.

## Features

- **Character Creation**: Create your own pixel comic character with customizable body color, accessories (glasses, hat, bow, mask), and facial expressions (happy, surprised, angry, tongue, normal)
- **Retro 16-bit Room**: Experience a classic comic book-style chat room with 16-bit graphics
- **Chat System**: Type messages in the chat input and see your character speak in comic-style speech bubbles
- **Character Movement**: Click anywhere in the room to move your character
- **Remote Characters**: The room includes AI-controlled characters that move around and respond to messages
- **Persistent Characters**: Your character settings are saved in local storage for next time

## How to Use

1. **Open the Application**: Simply open `index.html` in any modern web browser

2. **Create Your Character**:
   - Enter your name
   - Choose your character's body color
   - Select an accessory style (glasses, hat, bow, mask)
   - Choose a facial expression
   - Click "Enter Chat Room"

3. **Chat in the Room**:
   - Type messages in the chat input box
   - Press Enter or click Send to chat
   - Your character will speak your message in a comic-style speech bubble
   - Click anywhere on the floor to move your character
   - Remote characters will move around and respond to messages

4. **Leave the Room**: Click the "Leave" button to return to character creation

## Files

- `index.html` - Main HTML structure
- `styles.css` - Retro 16-bit styling
- `character.js` - Character generation and rendering system
- `app.js` - Main application logic
- `README.md` - This documentation

## Technical Details

- **No Backend Required**: Everything runs entirely in the browser using HTML5 Canvas and JavaScript
- **Local Storage**: Character preferences are saved to localStorage for persistence
- **Pixel Art**: Custom pixel art rendering system with smooth animations
- **Responsive Design**: Works on desktop and mobile devices
- **Modern JavaScript**: Uses ES6+ features for clean, maintainable code

## Browser Support

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Credits

Inspired by Microsoft Comic Chat from the 1990s.

## License

This project is provided as-is for educational and entertainment purposes.
