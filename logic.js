//config
let boardWidth = 10;
let boardHeight = 20;
let ghostBlock = true;
let nextPieceUIWidth = 5;
let consolePrompt = "nathany100/terminal-tetris> ";

let terminalTxt = document.getElementById("terminalTxt");
let extrasTxt = document.getElementById("extrasTxt");
let consoleInput = document.getElementById("consoleInput");
let consoleLog = document.getElementById("logTxt");
let consolePromptTxt = document.getElementById("consolePromptTxt");
consolePromptTxt.textContent = consolePrompt;
let gameInterval = null;

const emptySquare = [
    "     ",
    "     "
]

const occupiedSquare = [
    "|‾‾‾|",
    "|___|"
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

//setup
let gameInProgress = false;
let holdingPiece = false;
let futurePieces = [];
let futurePiecesShown = 4;
let board = [];
let boardToRender = [];
let formattedBoard = [];
let renderedBoard = "";

//0 is empty
//1 is occupied by falling block
//2 is occupied by falling block (pivot point)
//-1 is occupied by set block

const iPiece = [
    [0, 0, 0, 0, 0],
    [0, 1, 2, 1, 1],
    [0, 0, 0, 0, 0],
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
        //console.log("no valid array inputted");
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
                    //console.log("invalie rotation input");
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



function clearFullRows(board) {
    let rowsToClear = [];
    let count = 0;
    for (let row = 0; row < board.length; row++) {
        if (!board[row].includes(0)) {
            rowsToClear.push(row);
        }
        console.log(board[row]);
    }
    console.log(rowsToClear);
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
                colour = colours[-currentPart - 1];
                let colouredPart = [];
                for (let i = 0; i < occupiedSquare.length; i++) {
                    colouredPart.push(`<span style="color: ${colour};">${occupiedSquare[i]}</span>`);
                }
                formattedBoard[row].push(colouredPart);    
            } else if (currentPart === 1 || currentPart === 2) {
                colour = colours[pieces.indexOf(activePiece.piece)];
                let colouredPart = [];
                for (let i = 0; i < occupiedSquare.length; i++) {
                    colouredPart.push(`<span style="color: ${colour};">${occupiedSquare[i]}</span>`);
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

    renderedBoard = temp.join("\n");
    terminalTxt.innerHTML = renderedBoard;
    /* what its meant to look like
    [full array
        [row
            ["",""], ["",""], ["",""]
        ]
        [row
            ["",""], ["",""], ["",""], 
        ]
        [row
            ["",""], ["",""], ["",""], 
        ]
    ]*/
    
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
                        let colour = colours[pieceArrays.indexOf(piece)];
                        let colouredPart = [];
                        for (let i = 0; i < occupiedSquare.length; i++) {
                            colouredPart.push(`<span style="color: ${colour};">${occupiedSquare[i]}</span>`);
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

    renderedExtras = temp.join("\n");
    extrasTxt.innerHTML = renderedExtras;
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

function gameLoop() {
    moveActivePiece(board, 0);
    createBoardToRender();
    renderBoard(boardToRender);
    renderExtras();
    //console.log("gameloop happened")
    if (!gameInProgress) {
        clearInterval(gameInterval);
    }
}
function startTakeInputs() {
    document.addEventListener("keydown", (e) => {
        if (gameInProgress) {
            let validKeyPressed = true;
            switch (e.key) {
                case "ArrowLeft":
                case "a":
                case "A":
                    e.preventDefault();
                    moveActivePiece(board, -1);
                    break;
                case "ArrowRight":
                case "d":
                case "D":
                    e.preventDefault();
                    moveActivePiece(board, 1);
                    break;
                case "ArrowDown":
                case "s":
                case "S":
                    e.preventDefault();
                    moveActivePiece(board, 0);
                    break;
                case "ArrowUp":
                case "w":
                case "W":
                case "x":
                case "X":
                    e.preventDefault();
                    rotatePiece(1, board);
                    break;
                case "z":
                case "Z":
                    e.preventDefault();
                    rotatePiece(-1, board);
                    break;
                case " ": 
                    e.preventDefault();
                    hardDropActivePiece();
                    break;
                default:
                    validKeyPressed = false;
                    break;
            }
            if (validKeyPressed) {
                createBoardToRender();
                renderBoard(boardToRender);
                renderExtras();
                //console.log("tookinput")
            }
        }   
    })
}
function startGame() {
    //console.log("game started")
    clearInterval(gameInterval);
    resetBoard();
    gameInProgress = true;
    resetActivePiece(board);
    createBoardToRender();
    renderBoard(boardToRender);
    renderExtras();
    gameInterval = setInterval(gameLoop, 1000);
    //startTakeInputs();
}

function endGame() {
    gameInProgress = false;
    clearInterval(gameInterval);
}

function consoleWrite(str, includePrompt) {
    if (includePrompt) {
        consoleLog.textContent += consolePrompt + str + "\n";
    } else {
        consoleLog.textContent += str + "\n";
    }
}

document.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        if (!consoleInput.value) return;
        let input = consoleInput.value.toLowerCase();
        if (input !== " ") {
            input = input.trim();
        }
        consoleWrite(input, true);
        if (gameInProgress) {
            let validKeyPressed = true;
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
                    break;
                case " ": 
                case "drop":
                    hardDropActivePiece();
                case "clear":
                    consoleLog.textContent = "";
                    break;
                case "help":
                    consoleWrite("Active during games: \n", false);
                    consoleWrite("left/a: moves active piece left \n", false);
                    consoleWrite("right/d: moves active piece right \n", false);
                    consoleWrite("down/s: moves active piece down \n", false);
                    consoleWrite("up/w/x: rotates active piece clockwise \n", false);
                    consoleWrite("z: rotates active piece counterclockwise \n", false);
                    consoleWrite("[space key]/drop: drops active piece \n", false);
                    consoleWrite("", false);
                    consoleWrite("Active outside of games \n", false)
                    consoleWrite("start: starts game \n", false);
                    consoleWrite("about: about this project \n", false);
                    consoleWrite("", false);
                    consoleWrite("Active anytime \n", false);
                    consoleWrite("help: displays this message \n", false);
                    consoleWrite("clear: clears the terminal log \n", false);
                    break;
                default:
                    validKeyPressed = false;
                    consoleWrite(`${input} was not recognised as the name of a function \n`);
                    consoleWrite(`${input} may not be available while a game is in progress \n`);
                    consoleWrite(`type "help" for functions available \n`);
                    break;
            }
            if (validKeyPressed) {
                createBoardToRender();
                renderBoard(boardToRender);
                renderExtras();
            }
        } else {
            switch (input) {
                case "start":
                    consoleWrite(`game start!`);
                    startGame();
                    break;
                case "about":
                    consoleWrite(`TerminalTetris is a project coded by nathany100 \n`);
                    consoleWrite(`basically just tetris, but in a terminal \n`);
                    consoleWrite(`it was made for the TTY hackclub ysws, hosted by cloud (ty btw, w ysws) \n`);
                    break;
                case "clear":
                    consoleLog.textContent = "";
                    break;
                case "help":
                    consoleWrite("Active during games: \n", false);
                    consoleWrite("left/a: moves active piece left \n", false);
                    consoleWrite("right/d: moves active piece right \n", false);
                    consoleWrite("down/s: moves active piece down \n", false);
                    consoleWrite("up/w/x: rotates active piece clockwise \n", false);
                    consoleWrite("z: rotates active piece counterclockwise \n", false);
                    consoleWrite("[space key]/drop: drops active piece \n", false);
                    consoleWrite("", false);
                    consoleWrite("Active outside of games \n", false)
                    consoleWrite("start: starts game \n", false);
                    consoleWrite("about: about this project \n", false);
                    consoleWrite("", false);
                    consoleWrite("Active anytime \n", false);
                    consoleWrite("help: displays this message \n", false);
                    consoleWrite("clear: clears the terminal log \n", false);
                    break;
                default:
                    consoleWrite(`${input} was not recognised as the name of a function \n`);
                    consoleWrite(`${input} may not be available while a game isn't in progress \n`);
                    consoleWrite(`type "help" for functions available \n`);
                    break;
            }
        }
        consoleInput.value = "";
    }
});
