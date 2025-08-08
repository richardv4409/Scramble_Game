# Scramble Game

A fast-paced word scramble game. Solve as many words as you can in 60 seconds. Correct guesses award points equal to the word length. Using a hint reveals the first letter and costs 2 points.

## Run locally

- Option 1: Open `index.html` directly in your browser (works, but a local server is recommended for best results)
- Option 2: Serve the folder via a static server

```bash
# Using Python (comes with most systems)
python3 -m http.server 5173 -d ./scramble-game
# Then open http://localhost:5173 in your browser
```

## Controls

- Start: begin a 60s round
- Check: submit your guess (Enter also works)
- Shuffle: reshuffle the letters
- Hint: reveal first letter (costs 2 points)
- Skip: get a new word

## Notes

- High score is saved in `localStorage`
- Difficulty filters the word length range
- Keyboard shortcuts: `h` for hint, `s` for shuffle
