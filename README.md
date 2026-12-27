# terminal-tetris
ss of the game running:
<img width="1489" height="705" alt="image" src="https://github.com/user-attachments/assets/e92abff0-e7d2-4c47-b2b6-407d6cdd6299" />









to download:
click on the latest release in the "releases" tab on the right side
<img width="899" height="392" alt="Screenshot 2026-12-27 091747" src="https://github.com/user-attachments/assets/8b2dc9c4-5665-4d68-a3be-10bc9358553b" />
Then download the .exe
<img width="956" height="409" alt="Screenshot 2026-12-27 092130" src="https://github.com/user-attachments/assets/91c0eca8-6cdd-489a-83ed-ed391650d130" />


---
Controls: 
  - Functions active only while game is in progress:
    - In raw input mode (interprets each individual key press)
        - "a": moves active piece left
        - "d": moves active piece right
        - "s": moves active piece down
        - "w"/"x": rotates active piece clockwise
        - "z": rotates active piece anticlockwise
        - " ": drops active piece
    - In return reading mode (only takes input once you press enter) (this mode is always active outside of games)
        - "left": moves active piece left
        - "right": moves active piece right
        - "down": moves active piece down
        - "up"/"clock": rotates active piece clockwise
        - "anticlock": rotates active piece anticlockwise
        - "space"/"drop": drops active piece
  - Function active only outside of a game:
      - "start": starts the game (obvs)
      - "about": tells you about the project
      - "switchinputtype": toggles the input format during games, between raw input and return reading
  - Functions active anytime:
      - In raw input mode:
          - "h": displays help message
          - "clear": clears terminal
      - In return reading mode:
          - "help": displays help message
          - "clear": clears terminal
---
(this took so long to type lol)





To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

To type check:

```bash
bun check
```

Run `bun fmt` to format the code.

This project was created using `bun init` in bun v1.4.5. [Bun](https://bun.com) is a fast all-in-one JavaScript runtime.
To run:
```
bun start
```
