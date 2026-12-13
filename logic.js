import readline from "node:readline";

//config
let boardWidth = 10;
let boardHeight = 20;
let ghostBlock = true;
let nextPieceUIWidth = 5;
let consolePrompt = "nathany100/terminal-tetris> ";
let boardExtrasGap = 15;
let rawInputInGame = true;
let gameInterval = null;

const emptySquare = [
    "   "
]

const occupiedSquare = [
    "[ ]"
]

let colour = "cyan";
const colours = [
    "cyan",
    "yellow",
    "mediumpurple",
    "dodgerblue",
    "orange",
    "tomato",
    "limegreen",
];
const ansiReset = "\x1b[0m";
const ansiColours = [
    "\x1b[36m", // cyan
    "\x1b[33m", // yellow
    "\x1b[35m", // purpleish
    "\x1b[34m", // blue
    "\x1b[38;5;208m", // orange
    "\x1b[31m", // red
    "\x1b[32m", // green
];

//setup
let gameInProgress = false;
let holdingPiece = false;
let futurePieces = [];
let futurePiecesShown = 4;
let board = [];
let boardToRender = [];
let formattedBoard = [];
let renderedBoard = "";
let lastLine = "";
//0 is empty
//1 is occupied by falling block
//2 is occupied by falling block (pivot point)
//-1 is occupied by set block

const iPiece = [
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 1, 2, 1, 1],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0]
];
const oPiece = [
    [0, 1, 1, 0, 0], 
    [0, 1, 1, 0, 0],
    [0, 0, 0, 0, 0]
];
const tPiece = [
    [0, 0, 1, 0, 0],
    [0, 1, 2, 1, 0],
    [0, 0, 0, 0, 0]
];
const jPiece = [
    [0, 1, 0, 0, 0],
    [0, 1, 2, 1, 0],
    [0, 0, 0, 0, 0]
];
const lPiece = [
    [0, 0, 0, 1, 0],
    [0, 1, 2, 1, 0],
    [0, 0, 0, 0, 0]
];
const zPiece = [
    [0, 1, 1, 0, 0],
    [0, 0, 2, 1, 0],
    [0, 0, 0, 0, 0]
];
const sPiece = [
    [0, 0, 1, 1, 0],
    [0, 1, 2, 0, 0],
    [0, 0, 0, 0, 0]
];

const pieceArrays = [
    iPiece, //-1
    oPiece, //-2
    tPiece, //-3
    jPiece, //-4
    lPiece, //-5
    zPiece, //-6
    sPiece  //-7
];
const pieces = [
    "iPiece", //-1
    "oPiece", //-2
    "tPiece", //-3
    "jPiece", //-4
    "lPiece", //-5
    "zPiece", //-6
    "sPiece"  //-7
];


const wallKicks = [
    [0, 1],
    [0, -1],
    [-1, 0],
    [-1, 1],
    [-1, -1]
]

let activePiece = {
    piece: "tPiece",
    pieceArray: [
        [0, 1, 0],
        [1, 2, 1],
        [0, 0, 0]],
    row: 0,
    col: 5
};

//funcs
function findIn2DArray(item, array) {
    if (!array) {
        return;
    }

    let itemIndex = 0;
    const rows = array.length;
    const cols = array[0].length;
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            if (array[row][col] == item) {
                let result = convertTo1D(row, col, cols);
                return result;
            }
        }
    }
    return -1;
}

function convertTo1D(row, col, cols) {
    let index = row*cols+col;
    return index;
}
function convertTo2D(index, rows, cols) {
    const row = Math.floor(index / cols);
    const col = index % cols;
    return { row: row, col: col };
}


function resetBoard() {
    board = [];
    futurePieces = [];
    let temp = [];
    for (let i = 0; i < boardWidth; i++) {
        temp.push(0);
    }
    for (let i = 0; i < boardHeight; i++) { 
        board.push([...temp]);
    }
    for (let i = 0; i < futurePiecesShown; i++) {
        let randPiece = Math.floor(Math.random() * pieces.length);
        futurePieces.push(pieceArrays[randPiece]);
    }
}


function resetActivePiece(board) {
    futurePieces.splice(0, 1);
    let randPiece = Math.floor(Math.random() * pieces.length);
    futurePieces.push(pieceArrays[randPiece]);

    let newPieceArray = futurePieces[0];
    let newPiece = pieces[pieceArrays.indexOf(newPieceArray)];
    let newRow = 0;
    let newCol = Math.ceil(boardWidth / 2 - newPieceArray[0].length / 2);
    if (canPlacePiece(newPieceArray, newRow, newCol, board)) {
        activePiece.pieceArray = newPieceArray;
        activePiece.piece = newPiece
        activePiece.row = newRow;
        activePiece.col = newCol;
    } else {
        endGame();
        return;
    }
}

//  0 1 2 3
//0 0 0 0 0
//1 0 0 0 0
//2 0 0 0 0
//3 0 0 0 0

function rotatePiece(rotation, board) {
    //rotation +1 = clockwise 
    //-1 = anticlockwise

    let piece = activePiece.pieceArray;
    let pieceRow = activePiece.row;
    let pieceCol = activePiece.col;

    const rows = piece.length;
    const cols = piece[0].length;
    const pivotIndex = findIn2DArray(2, piece);
    if (pivotIndex == -1) {
        //if no pivot
        return piece;
    }
    let result = convertTo2D(pivotIndex, rows, cols);
    const pivotRow = result.row;
    const pivotCol = result.col;

    let rotatedPiece = [];
    let temp = [];
    for (let i = 0; i < cols; i++) {
        temp.push(0);
    }
    for (let i = 0; i < rows; i++) {
        rotatedPiece.push([...temp]);
    }

    let newRow = 0;
    let newCol = 0;

    for (let row = 0; row < piece.length; row++) {
        for (let col = 0; col < piece[row].length; col++) {
            if (piece[row][col] !== 0) {
                const dRow = row - pivotRow;
                const dCol = col - pivotCol;

                if (rotation == -1) {//anticlock
                    newRow =  pivotRow - dCol;
                    newCol = pivotCol + dRow;
                } else if (rotation == 1) {//clock
                    newRow =  pivotRow + dCol;
                    newCol = pivotCol - dRow;
                } else {
                    return piece;
                }

                if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols) {
                    //
                    if (dRow === 0 && dCol === 0) {
                        rotatedPiece[newRow][newCol] = 2;
                    } else {
                        rotatedPiece[newRow][newCol] = 1;
                    }
                } else {
                    return piece;
                }
            }
        }
    }
    let foundWorkingKick = false;
    if (!canPlacePiece(rotatedPiece, pieceRow, pieceCol, board)) {
        for (let kick = 0; kick < wallKicks.length; kick++) {
            if (canPlacePiece(rotatedPiece, pieceRow + wallKicks[kick][0], pieceCol + wallKicks[kick][1], board)) {
                foundWorkingKick = true;
                pieceRow += wallKicks[kick][0];
                pieceCol += wallKicks[kick][1];

                break;
            }
        }
        if (!foundWorkingKick) {
            return piece;
        }
    }
    activePiece.pieceArray = rotatedPiece;
    activePiece.row = pieceRow;
    activePiece.col = pieceCol;
    return rotatedPiece;
}

function canPlacePiece(piece, pieceRow, pieceCol, board) {
    for (let row = 0; row < piece.length; row++) {
        for (let col = 0; col < piece[row].length; col++) {
            let boardRow = pieceRow + row;
            let boardCol = pieceCol + col;

            if (piece[row][col] !== 0) { 
                if (boardRow < board.length 
                && boardCol < board[0].length 
                && boardRow >= 0 
                && boardCol >= 0) {
                    if (board[pieceRow + row][pieceCol + col] !== 0) {
                        return false;
                    }
                } else {
                    return false;
                }
            }
        }
    }
    return true;
}

function moveActivePiece(board, direction) {
    let nextRow = activePiece.row + (direction === 0 ? 1 : 0);
    let nextCol = activePiece.col + direction;
    if (canPlacePiece(activePiece.pieceArray, nextRow, nextCol, board)) {
        //update piece pos cuz its valid
        activePiece.row = nextRow;
        activePiece.col = nextCol;
    } else {
        if (direction === 0) {
            //piece landed
            for (let row = 0; row < activePiece.pieceArray.length; row++) {
                for (let col = 0; col < activePiece.pieceArray[row].length; col++) {
                    if (activePiece.pieceArray[row][col] !== 0) {
                        board[activePiece.row + row][activePiece.col + col] = -(pieces.indexOf(activePiece.piece) + 1);
                    }
                }
            }
            clearFullRows(board);
            resetActivePiece(board);
        }
    }
}

function hardDropActivePiece() {
    let rowOffset = 0;
    while (canPlacePiece(activePiece.pieceArray, activePiece.row + rowOffset, activePiece.col, board)) {
        rowOffset++;
    }
    rowOffset--;
    activePiece.row += rowOffset;
    moveActivePiece(board, 0); //to lock it
}


function clearFullRows(board) {
    let rowsToClear = [];
    let count = 0;
    for (let row = 0; row < board.length; row++) {
        if (!board[row].includes(0)) {
            rowsToClear.push(row);
        }
    }
    const newEmptyRow = [];
    for (let col = 0; col < board[0].length; col++) {
        newEmptyRow.push(0);
    }
    for (let row = rowsToClear.length -1; row >= 0; row--) {
        board.splice(rowsToClear[row], 1);
    }
    for (let i = 0; i < rowsToClear.length; i++) {
        board.unshift([...newEmptyRow]);
        //unshift adds from index 0 
        //and push adds to end
    }
}

function createBoardToRender () {
    boardToRender = board.map((row) => [...row]);
    for (let pieceRow = 0; pieceRow < activePiece.pieceArray.length; pieceRow++) {
        for (let pieceCol = 0; pieceCol < activePiece.pieceArray[pieceRow].length; pieceCol++) {
            if (activePiece.pieceArray[pieceRow][pieceCol] !== 0) {
                let targetRow = pieceRow + activePiece.row;
                let targetCol = pieceCol + activePiece.col;
                if (targetRow >= 0 &&
                    targetRow <= boardToRender.length - 1 &&
                    targetCol >= 0 &&
                    targetCol <= boardToRender[0].length - 1
                ) {
                    boardToRender[pieceRow + activePiece.row][pieceCol + activePiece.col] = activePiece.pieceArray[pieceRow][pieceCol];
                }
            }
        }
    }
}

function renderBoard(boardToRender) {
    formattedBoard = [];
    renderedBoard = "";
    let formattedRow = [];
    let temp = [];
    for (let row = 0; row < boardToRender.length; row++) {
        formattedBoard.push([]);
        //create all rows
        for (let col = 0; col < boardToRender[row].length; col++) {
            let currentPart = boardToRender[row][col]
            if (currentPart === 0) {
                formattedBoard[row].push(emptySquare);
            } else if (currentPart < 0) {
                colour = ansiColours[-currentPart - 1];
                let colouredPart = [];
                for (let i = 0; i < occupiedSquare.length; i++) {
                    colouredPart.push(`${colour}${occupiedSquare[i]}${ansiReset}`);
                }
                formattedBoard[row].push(colouredPart);    
            } else if (currentPart === 1 || currentPart === 2) {
                colour = ansiColours[pieces.indexOf(activePiece.piece)];
                let colouredPart = [];
                for (let i = 0; i < occupiedSquare.length; i++) {
                    colouredPart.push(`${colour}${occupiedSquare[i]}${ansiReset}`);
                }
                formattedBoard[row].push(colouredPart);    
            }
        }
    }
    for (let row = 0; row < formattedBoard.length; row++) {
        for (let part = 0; part < formattedBoard[row][0].length; part++) {
            formattedRow = [];
            formattedRow.push("║");
            for (let col = 0; col < formattedBoard[row].length; col++) {
                formattedRow.push(formattedBoard[row][col][part]);
            }
            formattedRow.push("║");
            temp.push(formattedRow.join(""));
        }
    }
    formattedRow = ["╚"];
    for (let col = 0; col < (formattedBoard[0].length)*emptySquare[0].length; col++) {
        formattedRow.push("═");
    }
    formattedRow.push("╝");
    temp.push(formattedRow.join(""));

    renderedBoard = temp;
    return renderedBoard;
}

function renderExtras() {
    let formattedExtras = [];
    let renderedExtras = "";
    let temp = [];

    let formattedRow = ["╔"];
    for (let col = 0; col < (nextPieceUIWidth)*emptySquare[0].length; col++) {
        formattedRow.push("═");
    }
    formattedRow.push("╗");
    temp.push(formattedRow.join(""));
    

    for (let futurePiecesIndex = 0; futurePiecesIndex < futurePieces.length; futurePiecesIndex++) {
        for (let row = 0; row < futurePieces[futurePiecesIndex].length; row++) {
            let tempRow = [];
            for (let col = 0; col < futurePieces[futurePiecesIndex][row].length; col++) {
                if (col < futurePieces[futurePiecesIndex][row].length) {
                    let currentPart = futurePieces[futurePiecesIndex][row][col];
                    if (currentPart === 0) {
                        tempRow.push(emptySquare);
                    } else if (currentPart === 1 || currentPart === 2) {
                        let piece = futurePieces[futurePiecesIndex];
                        let colour = ansiColours[pieceArrays.indexOf(piece)]
                        let colouredPart = [];
                        for (let i = 0; i < occupiedSquare.length; i++) {
                            colouredPart.push(`${colour}${occupiedSquare[i]}${ansiReset}`);
                        }
                        tempRow.push(colouredPart);
                    }
                }
            }
            formattedExtras.push(tempRow);
        }
    }
    for (let row = 0; row < formattedExtras.length; row++) {
        for (let part = 0; part < formattedExtras[row][0].length; part++) {
            formattedRow = [];
            formattedRow.push("║");
            for (let col = 0; col < formattedExtras[row].length; col++) {
                formattedRow.push(formattedExtras[row][col][part]);
            }
            formattedRow.push("║");
            temp.push(formattedRow.join(""));
        }
    }

    formattedRow = ["╚"];
    for (let col = 0; col < (nextPieceUIWidth)*emptySquare[0].length; col++) {
        formattedRow.push("═");
    }
    formattedRow.push("╝");
    temp.push(formattedRow.join(""));

    renderedExtras = temp;
    return renderedExtras;
}

function arrangeUI(board, extras) {
    let temp = [];
    let gapStr = [];
    for (let gap = 0; gap < boardExtrasGap; gap++) {
        gapStr.push(" ");
    }
    gapStr = gapStr.join("");
    if (board.length >= extras.length) {
        for (let i = 0; i < board.length; i++) {
            let row = [];
            if (i >= extras.length) {
                row.push(board[i]);
            } else {
                row.push(board[i]);
                row.push(gapStr)
                row.push(extras[i]);
            }
            row = row.join("");
            temp.push(row);
        }
    } else {
        let boardGap = [];
        for (let i = 0; i < board[0].length; i++) {
            boardGap.push(" ");
        }
        boardGap = boardGap.join("");
        for (let i = 0; i < extras.length; i++) {
            let row = [];
            if (i >= board.length) {
                row.push(boardGap);
                row.push(gapStr);
                row.push(extras[i]);
            } else {
                row.push(board[i]);
                row.push(gapStr)
                row.push(extras[i]);
            }
            row = row.join("");
            temp.push(row);
        }
    }
    readline.cursorTo(process.stdout, 0, 0);
    readline.clearScreenDown(process.stdout);
    process.stdout.write(temp.join("\n") + "\n");
    consoleWrite(lastLine, true);
}


function gameLoop() {
    moveActivePiece(board, 0);
    createBoardToRender();
    arrangeUI(renderBoard(boardToRender), renderExtras());
    if (!gameInProgress) {
        clearInterval(gameInterval);
        gameInterval = null;
    }
}

function startGame() {
    if (rawInputInGame) { 
        process.stdin.setRawMode(true);
        rl.pause();
    }

    gameInProgress = true;
    clearInterval(gameInterval);

    resetBoard();
    resetActivePiece(board);

    createBoardToRender();
    arrangeUI(renderBoard(boardToRender), renderExtras());

    gameInterval = setInterval(gameLoop, 1000);
}

function endGame() {
    process.stdin.setRawMode(false);
    gameInProgress = false;
    clearInterval(gameInterval);
    gameInterval = null;
    consoleWrite("game over rip");
    rl.resume();
    rl.prompt();
}

function consoleWrite(str, includePrompt) {
    if (includePrompt) {
        process.stdout.write(consolePrompt + str + "\n");
    } else {
        process.stdout.write(str + "\n");
    }
}

function inputLogic(rawInput) {
    let input = "";
    if (typeof rawInput === "string") {
        input = rawInput.trim().toLowerCase();
    } else if (rawInput?.sequence === " " || rawInput?.name === "space") {
        input = " ";
    } else if (rawInput?.name) {
        input = rawInput.name.toLowerCase();
    } else {
        return;
    }

    let validInput = true;
    switch (input) {
        case "clear":
        case "c":
            console.clear();
            if (gameInProgress) {
                createBoardToRender();
                arrangeUI(renderBoard(boardToRender), renderExtras());
            }
            break;
        case "help":
        case "h":
            consoleWrite("Active during games:", false);
            consoleWrite("left/a: moves active piece left", false);
            consoleWrite("right/d: moves active piece right", false);
            consoleWrite("down/s: moves active piece down", false);
            consoleWrite("up/w/x: rotates active piece clockwise", false);
            consoleWrite("z: rotates active piece counterclockwise", false);
            consoleWrite("[space key]/drop: drops active piece", false);
            consoleWrite("", false);
            consoleWrite("Active outside of games", false)
            consoleWrite("start: starts game", false);
            consoleWrite("about: about this project", false);
            consoleWrite("switchinputtype: switches input between key presses (eg w, a, s, d) and line inputs (eg down, up, drop)", false);
            consoleWrite("", false);
            consoleWrite("help/h: displays this message", false);
            consoleWrite("clear/c: clears the terminal log", false);
            break;
        default: 
            validInput = false;
    }
    if (validInput) return;
    if (gameInProgress) {
        switch (input) {
            case "left":
            case "a":
                moveActivePiece(board, -1);
                break;
            case "right":
            case "d":
                moveActivePiece(board, 1);
                break;
            case "down":
            case "s":
                moveActivePiece(board, 0);
                break;
            case "up":
            case "w":
            case "x":
                rotatePiece(1, board);
                break;
            case "z":
                rotatePiece(-1, board);
                break;
            case " ":
            case "space":
            case "drop":
                hardDropActivePiece();
                break;
            default:
                validInput = false;
                consoleWrite(`${input} was not recognised as the name of a function`);
                consoleWrite(`${input} may not be available while a game is in progress`);
                consoleWrite(`type "help" for functions available`);
                break;
        }
        if (validInput) {
            createBoardToRender();
            arrangeUI(renderBoard(boardToRender), renderExtras());
        }
    } else {
        switch (input) {
            case "start":
                consoleWrite(`game start!`);
                startGame();
                break;
            case "about":
                consoleWrite(`TerminalTetris is a project coded by nathany100`);
                consoleWrite(`basically just tetris, but in a terminal`);
                consoleWrite(`it was made for the TTY hackclub ysws, hosted by cloud (ty btw, w ysws)`);
                break;
            case "switchinputtype":
                rawInputInGame = !rawInputInGame;
                consoleWrite(`raw input in game: ${rawInputInGame ? "ON" : "OFF"}`);
                break;
            default:
                consoleWrite(`${input} was not recognised as the name of a function`);
                consoleWrite(`${input} may not be available while a game isn't in progress`);
                consoleWrite(`type "help" for functions available`);
                break;
        }
    }
}





//startup stuff
if (!process.stdin.isTTY || !process.stdout.isTTY) {
    console.error("This app requires an interactive terminal (TTY).");
    process.exit(1);
}
process.stdin.setEncoding("utf8");
process.stdin.resume();
readline.emitKeypressEvents(process.stdin);

process.stdin.on("keypress", (str, key) => {
    if (!key) return;
    if (key.ctrl && key.name === "c") {
        process.stdin.setRawMode(false);
        process.exit(0);
    }
    if (gameInProgress && rawInputInGame) {
        lastLine = str;
        inputLogic(key);
    }
});

let rl = readline.createInterface({input: process.stdin, output: process.stdout, prompt: consolePrompt});
rl.on("line", (line) => { 
    if (gameInProgress && rawInputInGame) return;
    inputLogic(line);
    lastLine = line;
    rl.prompt();
})
rl.on("SIGINT", () => { //ctrlc
    rl.close();
    process.exit(0);
});

rl.prompt();