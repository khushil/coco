# Strudel Co-Composer - Quick Start Guide

Get up and running in 5 minutes!

## Prerequisites

- Node.js 20+ installed
- Claude API key (get from https://console.anthropic.com)

## Setup Steps

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment

Create `backend/.env`:
```env
LLM_PROVIDER=claude
CLAUDE_API_KEY=your-claude-api-key-here
PORT=3000
NODE_ENV=development
```

### 3. Start Services

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 4. Open Browser

Navigate to http://localhost:5173

### 5. Enable Audio

Click the "Enable Audio" button when prompted

### 6. Create Your First Loop!

Try these examples:
```
Create a chill lo-fi beat at 90 BPM
```

```
Generate a funky disco groove
```

```
Make a dark techno loop
```

## What's Next?

### Refine Your Loop
```
Make it faster
Add more complexity to the drums
Change the bass to be more melodic
```

### Control Playback
- Click **Play** to hear your loop
- Click **Pause** to stop temporarily
- Click **Stop** to reset
- Use mute buttons to solo individual tracks

### Experiment!
- Try different styles: "jazz", "reggae", "drum and bass", "ambient"
- Specify tempo: "at 140 BPM"
- Request keys: "in A minor"
- Adjust complexity: "more complex", "simpler", "minimal"

## Troubleshooting

**Backend not starting?**
- Check that port 3000 is available
- Verify your API key is set correctly in `.env`

**Frontend not loading?**
- Check that port 5173 is available
- Make sure backend is running first

**Audio not playing?**
- Ensure you clicked "Enable Audio"
- Check browser console for errors
- Try refreshing the page

**LLM errors?**
- Verify your Claude API key is valid
- Check backend logs for details
- Make sure you haven't hit rate limits (20 req/min)

## Tips

1. **Be specific**: "Create a 120 BPM techno loop with minimal drums" works better than "make music"

2. **Iterate gradually**: Make small changes like "make it faster" rather than asking for complete overhauls

3. **Use music terms**: Familiar with music? Use terms like "four on the floor", "syncopated", "arpeggiated"

4. **Experiment**: The AI understands many musical styles and will do its best to interpret your requests

## Example Session

```
You: Create a lo-fi hip hop beat
AI: Created a chill lo-fi beat with laid-back drums and jazzy chords at 90 BPM

You: Make the drums more interesting
AI: Enhanced drum pattern with additional hi-hat variations and ghost notes

You: Add some swing
AI: Applied swing timing to the drums for a more relaxed groove

You: Increase tempo to 100 BPM
AI: Increased tempo to 100 BPM and adjusted patterns accordingly
```

## Need Help?

- Check the full README.md for detailed documentation
- Review the troubleshooting section
- Check Strudel docs: https://strudel.cc

---

Happy music making! 🎵