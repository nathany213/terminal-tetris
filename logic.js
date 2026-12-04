//config
let boardWidth = 10;
let boardHeight = 20;

//setup
let gameInProgress = false;
let holdingPiece = false;
let board = [];
let currentPieceMatrix = [];
//pieces

//0 is empty
//1 is occupied by falling block
//2 is occupied by falling block (pivot point)
//-1 is occupied by set block

let iPiece = [
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [1, 1, 2, 1, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0]
];
let oPiece = [
    [1, 1], 
    [1, 1]
];
let tPiece = [
    [0, 1, 0],
    [1, 2, 1],
    [0, 0, 0]
];
let jPiece = [
    [1, 0, 0],
    [1, 2, 1],
    [0, 0, 0]
];
let lPiece = [
    [0, 0, 1],
    [1, 2, 1],
    [0, 0, 0]
];
let zPiece = [
    [1, 1, 0],
    [0, 2, 1],
    [0, 0, 0]
];
let sPiece = [
    [0, 1, 1],
    [1, 2, 0],
    [0, 0, 0]
];

//funcs
function findIn2DArray(item, array) {
    if (!array) {
        console.log("no valid array inputted");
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


function resetBoard(board) {
    board = [];
    let temp = [];
    for (let i = 0; i < boardWidth; i++) {
        temp.push(0);
    }
    for (let i = 0; i < boardHeight; i++) {
        board.push([...temp]);
    }
}

function solidifyAllPieces(board) {
    for (let row = 0; row < board.length; row++) {
        for (let col = 0; col < board[row].length; col++) {
            if (board[row][col] == 1 || board[row][col] ==2 ) {
                board[row][col] = -1;
            }
        }
    }
}

//  0 1 2 3
//0 0 0 0 0
//1 0 0 0 0
//2 0 0 0 0
//3 0 0 0 0

function rotatePiece(piece, pieceRow, pieceCol, rotation, board) {
    //rotation +1 = clockwise 
    //-1 = anticlockwise

    let finalRowOffset = 0;
    let finalColOffset = 0;

    const rows = piece.length;
    const cols = piece[0].length;
    const pivotIndex = findIn2DArray(2, piece);
    if (pivotIndex == -1) {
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
                    console.log("invalie rotation input");
                    return;
                }


                if (dRow === 0 && dCol === 0) {
                    rotatedPiece[newRow][newCol] = 2;
                } else {
                    rotatedPiece[newRow][newCol] = 1;
                }
            }
        }
    }
    if (!canPlacePiece(rotatedPiece, pieceRow, pieceCol, board)) {
        return piece;
    }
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

function moveActivePiecesDown(board) {
    const rows = board.length;
    const cols = board[0].length;
    let count = 0;
    let piecesToMove = [];
    for (let row = 0; row < board.length; row++) {
        for (let col = 0; col < board[row].length; col++) {
            if (count > 4) continue;
            part = board[row][col];
            if (part == 1 || part == 2) {
                pieceIndex = row*cols+col;
                piecesToMove.push(pieceIndex);
                count++;
            }
        }
    }
    
    for (let part = piecesToMove.length - 1; part >= 0; part--) {
        const pieceIndex = piecesToMove[part];
        let result = convertTo2D(pieceIndex, rows, cols)
        const pieceRow = result.row;
        const pieceCol = result.col;
        if (pieceRow + 1 >= rows || board[pieceRow + 1][pieceCol] !== 0) {
            solidifyAllPieces(board);
            return
        }
        if (board[pieceRow][pieceCol] == 1) {
            board[pieceRow][pieceCol] = 0;
            board[pieceRow + 1][pieceCol] = 1;
        } else {
            board[pieceRow][pieceCol] = 0;
            board[pieceRow + 1][pieceCol] = 2;
        }
    }
}

resetBoard(board);
console.log("Clockwise:", rotatePiece(tPiece, 0, 0, 1, board));
console.log("Anticlockwise:", rotatePiece(tPiece, 0, 0, -1, board)); 