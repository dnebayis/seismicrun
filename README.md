# Seismic Runner

A high-octane 2D endless runner built with vanilla JavaScript and HTML5 Canvas.

## Overview

**Seismic Runner** challenges players to survive as long as possible in a hazardous environment. As text scrolls and speed increases, players must jump, duck, and dodge obstacles to increase their Magnitude (MAG) Level.

### Features

-   **Progressive Difficulty:** Speed increases over time, and obstacles become more complex.
-   **Magnitude System:** Level up your MAG every 150 points.
-   **Win Condition:** Reach **MAG 25** to beat the game!
-   **Dynamic Obstacles:** Jump over cacti, duck under flying pterodactyls, and survive hazardous clusters.
-   **Social Sharing:** Generate a custom, sharable "Ticket" PNG with your final score upon winning or losing.

## Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-username/seismic-runner.git
    cd seismic-runner
    ```

2.  Install dependencies (for asset generation and dev server):
    ```bash
    npm install
    ```

## How to Play

1.  Start the development server:
    ```bash
    npm run dev
    ```
2.  Open your browser to `http://localhost:8080`.
3.  **Controls:**
    *   **Space / Up Arrow:** Jump (Hold to jump higher)
    *   **Down Arrow:** Duck
    *   **ESC:** Pause Game

## Custom Assets

The game uses procedurally generated or standard PNG assets found in the `assets/` folder.
To regenerate the base assets using the included scripts:

```bash
npm run generate-assets
```

## License

This project is licensed under the CC-BY-NC-4.0 License.
