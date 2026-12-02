//config
let boardWidth = 10;
let boardHeight = 20;

//setup
let gameInProgress = false;
let holdingPiece = false;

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
    let rows = array.length;
    let cols = array[0].length;
    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            if (array[row][col] == item) {
                itemIndex = row*cols+col;
                return itemIndex;
            }
        }
    }
    return -1;
}



function setupBoard() {
    let board = [];
    let temp = [];
    for (let i = 0; i < boardWidth; i++) {
        temp.push(0);
    }
    for (let i = 0; i < boardHeight; i++) {
        board.push([...temp]);
    }
    return board;
}

//  0 1 2 3
//0 0 0 0 0
//1 0 0 0 0
//2 0 0 0 0
//3 0 0 0 0

function rotatePiece(piece, rotation) {
    //rotation +1 = clockwise 
    //-1 = anticlockwise
    const rows = piece.length;
    const cols = piece[0].length;
    const pivotIndex = findIn2DArray(2, piece);
    if (pivotIndex == -1) {
        return piece;
    }
    const pivotRow = Math.floor(pivotIndex / cols);
    const pivotCol = pivotIndex % cols;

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

                if (newRow >= 0 &&
                    newRow < rows &&
                    newCol >= 0 &&
                    newCol < cols
                ) {
                    if (dRow === 0 && dCol === 0) {
                        rotatedPiece[newRow][newCol] = 2;
                    } else {
                        rotatedPiece[newRow][newCol] = 1;
                    }
                }
            }
        }
    }
    return rotatedPiece
}

console.log("Clockwise:", rotatePiece(tPiece, 1));
console.log("Anticlockwise:", rotatePiece(tPiece, -1));