# Comic Chat - Browser-Based Retro Chat Application

A browser-based comic chat application inspired by the classic Microsoft Comic Chat, running entirely in the browser with no server or client installation required.

## Features

- **Character Creation**: Create your own comic book character with customizable body color, style (Hero, Villain, Sidekick, Alien, Monster), and facial expressions (Neutral, Happy, Shocked, Angry, Love)
- **Comic Book Art Style**: Cartoons-style characters with proper comic book aesthetics - speech bubbles, thought bubbles, and expressive faces
- **Retro 16-bit Room**: Experience a classic comic book-style chat room with 16-bit graphics and comic panel borders
- **Chat System**: Type messages in the chat input and see your character speak in comic-style speech bubbles
- **Character Movement**: Click anywhere in the room to move your character
- **Real-time Multi-tab**: Open multiple browser tabs to chat with yourself in real-time (no server needed)
- **Cross-tab Sync**: Messages and character positions sync across browser tabs using localStorage and broadcast channels
- **Persistent Characters**: Your character settings are saved in local storage for next time
- **Voice Feedback**: Sound effects for movement and sending messages
- **Responsive Design**: Works on desktop and mobile devices

## How to Use

1. **Open the Application**: Simply open `index.html` in any modern web browser

2. **Create Your Character**:
   - Enter your name
   - Choose your character's body color (or pick from color swatches)
   - Select a comic style (Hero, Villain, Sidekick, Alien, Monster)
   - Choose a facial expression
   - Click "Enter Chat Room"

3. **Chat in the Room**:
   - Type messages in the chat input box
   - Press Enter or click Send to chat
   - Your character will speak your message in a comic-style speech bubble
   - Click anywhere on the floor to move your character
   - Open multiple browser tabs to chat with yourself across tabs

4. **Leave the Room**: Click the "Leave" button to return to character creation

## Cross-Tab Multiplayer

The application uses browser localStorage and message broadcasting to enable real-time chat across multiple tabs of the same window. To test:

1. Open `index.html` in a browser tab and create your character
2. Open the same file in a new browser tab
3. Create a different character in the second tab
4. Chat between tabs - messages and character positions sync automatically

## Files

- `index.html` - Main HTML structure with character creation and chat room UI
- `styles.css` - Comic book style styling with 16-bit aesthetic
- `character.js` - Character generation and rendering system with comic book art
- `app.js` - Main application logic, character management, and cross-tab sync
- `chat.js` - Chat system module for message processing and formatting

## Technical Details

- **No Backend Required**: Everything runs entirely in the browser using HTML5 Canvas and JavaScript
- **Local Storage**: Character preferences and state are saved to localStorage for persistence
- **Cross-Tab Communication**: Uses localStorage events and broadcast channels for real-time sync
- **Comic Art**: Procedural rendering system creates cartoon-style characters with proper comic book features
- **Responsive Design**: Works on desktop and mobile devices with appropriate scaling
- **Modern JavaScript**: Uses ES6+ features for clean, maintainable code

## Browser Support

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera
- Any modern browser with Canvas and ES6 support

## Customization

### Character Styles

- **Hero**: Cape-wearing, masked characters
- **Villain**: Sharp-angled, spiky characters with horns
- **Sidekick**: Rounded, bow-adorned characters
- **Alien**: Large-headed, antenna-wearing characters
- **Monster**: Rough, irregular shaped characters

### Expressions

- **Neutral**: Small, subtle mouth
- **Happy**: Wide smile
- **Shocked**: Open mouth
- **Angry**: Downward scowl
- **Love**: Heart-shaped mouth

## Credits

Inspired by Microsoft Comic Chat from the 1990s.

## License

This project is provided as-is for educational and entertainment purposes.
