// Jeu d'Échecs - Implémentation Complète
console.log('Chess game loading...');

const PIECES = {
    WHITE_KING: '♔', WHITE_QUEEN: '♕', WHITE_ROOK: '♖', WHITE_BISHOP: '♗', WHITE_KNIGHT: '♘', WHITE_PAWN: '♙',
    BLACK_KING: '♚', BLACK_QUEEN: '♛', BLACK_ROOK: '♜', BLACK_BISHOP: '♝', BLACK_KNIGHT: '♞', BLACK_PAWN: '♟'
};

const PIECE_VALUES = {
    '♙': 1, '♟': 1,
    '♘': 3, '♞': 3,
    '♗': 3, '♝': 3,
    '♖': 5, '♜': 5,
    '♕': 9, '♛': 9
};

class ChessGame {
    constructor() {
        this.board = this.createInitialBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.moveHistory = [];
        this.capturedPieces = { white: [], black: [] };
        this.gameOver = false;

        // Suivi des mouvements spéciaux
        this.canCastle = {
            white: { kingside: true, queenside: true },
            black: { kingside: true, queenside: true }
        };
        this.enPassantTarget = null;

        // Paramètres de l'IA
        this.gameMode = 'ai-medium';
        this.aiThinking = false;

        this.initializeUI();
        this.renderBoard();
        this.setupEventListeners();
    }

    createInitialBoard() {
        return [
            ['♜', '♞', '♝', '♛', '♚', '♝', '♞', '♜'],
            ['♟', '♟', '♟', '♟', '♟', '♟', '♟', '♟'],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            ['♙', '♙', '♙', '♙', '♙', '♙', '♙', '♙'],
            ['♖', '♘', '♗', '♕', '♔', '♗', '♘', '♖']
        ];
    }

    initializeUI() {
        this.boardElement = document.getElementById('chessboard');
        this.moveHistoryElement = document.getElementById('moveHistory');
        this.currentTurnElement = document.getElementById('currentTurn');
        this.gameStatusElement = document.getElementById('gameStatus');
        this.capturedWhiteElement = document.getElementById('capturedWhite');
        this.capturedBlackElement = document.getElementById('capturedBlack');
    }

    setupEventListeners() {
        document.getElementById('newGameBtn').addEventListener('click', () => this.newGame());
        document.getElementById('undoBtn').addEventListener('click', () => this.undoMove());
        document.getElementById('resignBtn').addEventListener('click', () => this.resign());

        const modeSelect = document.getElementById('gameMode');
        if (modeSelect) {
            modeSelect.addEventListener('change', (e) => {
                this.gameMode = e.target.value;
                this.newGame();
            });
            this.gameMode = modeSelect.value;
        }
    }

    renderBoard() {
        this.boardElement.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;

                const piece = this.board[row][col];
                if (piece) {
                    const pieceElement = document.createElement('div');
                    const isWhite = '♔♕♖♗♘♙'.includes(piece);
                    pieceElement.className = `piece ${isWhite ? 'white' : 'black'}`;
                    pieceElement.textContent = piece;

                    // Allow drag only if it's player's piece AND it's player's turn (not AI)
                    const isMyTurn = this.currentPlayer === 'white'; // Assuming player is always white vs AI for now
                    const canDrag = this.gameMode === 'pvp'
                        ? this.isPieceCurrentPlayer(piece)
                        : (isMyTurn && this.isPieceCurrentPlayer(piece) && !this.aiThinking);

                    pieceElement.draggable = canDrag;
                    square.appendChild(pieceElement);

                    if (pieceElement.draggable) {
                        pieceElement.addEventListener('dragstart', (e) => this.handleDragStart(e, row, col));
                    }
                }

                square.addEventListener('click', () => this.handleSquareClick(row, col));
                square.addEventListener('dragover', (e) => e.preventDefault());
                square.addEventListener('drop', (e) => this.handleDrop(e, row, col));

                this.boardElement.appendChild(square);
            }
        }

        this.updateUI();
    }

    handleDragStart(e, row, col) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', `${row},${col}`);
        e.target.classList.add('dragging');
        this.selectSquare(row, col);
    }

    handleDrop(e, toRow, toCol) {
        e.preventDefault();
        const data = e.dataTransfer.getData('text/plain');
        const [fromRow, fromCol] = data.split(',').map(Number);

        document.querySelectorAll('.piece.dragging').forEach(p => p.classList.remove('dragging'));

        this.makeMove(fromRow, fromCol, toRow, toCol);
    }

    handleSquareClick(row, col) {
        if (this.selectedSquare) {
            // Try to make a move
            this.makeMove(this.selectedSquare.row, this.selectedSquare.col, row, col);
        } else {
            // Select square
            this.selectSquare(row, col);
        }
    }

    selectSquare(row, col) {
        const piece = this.board[row][col];

        // Clear previous selection
        document.querySelectorAll('.square').forEach(sq => {
            sq.classList.remove('selected', 'valid-move', 'valid-capture');
        });

        if (!piece || !this.isPieceCurrentPlayer(piece)) {
            this.selectedSquare = null;
            return;
        }

        this.selectedSquare = { row, col };

        // Highlight selected square
        const squareIndex = row * 8 + col;
        this.boardElement.children[squareIndex].classList.add('selected');

        // Highlight valid moves
        const validMoves = this.getValidMoves(row, col);
        validMoves.forEach(([r, c]) => {
            const idx = r * 8 + c;
            const targetSquare = this.boardElement.children[idx];
            if (this.board[r][c]) {
                targetSquare.classList.add('valid-capture');
            } else {
                targetSquare.classList.add('valid-move');
            }
        });
    }

    makeMove(fromRow, fromCol, toRow, toCol) {
        if (!this.isValidMove(fromRow, fromCol, toRow, toCol)) {
            this.selectedSquare = null;
            this.renderBoard();
            return;
        }

        const piece = this.board[fromRow][fromCol];
        const capturedPiece = this.board[toRow][toCol];
        const move = { from: [fromRow, fromCol], to: [toRow, toCol], piece, captured: capturedPiece };

        // Handle en passant capture
        if (this.enPassantTarget && toRow === this.enPassantTarget[0] && toCol === this.enPassantTarget[1]) {
            if (piece === '♙' || piece === '♟') {
                const captureRow = this.currentPlayer === 'white' ? toRow + 1 : toRow - 1;
                move.captured = this.board[captureRow][toCol];
                this.board[captureRow][toCol] = null;
            }
        }

        // Handle castling
        if ((piece === '♔' || piece === '♚') && Math.abs(toCol - fromCol) === 2) {
            const rookFromCol = toCol > fromCol ? 7 : 0;
            const rookToCol = toCol > fromCol ? toCol - 1 : toCol + 1;
            this.board[toRow][rookToCol] = this.board[fromRow][rookFromCol];
            this.board[fromRow][rookFromCol] = null;
            move.castling = true;
        }

        // Move piece
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;

        // Check for pawn promotion
        if ((piece === '♙' && toRow === 0) || (piece === '♟' && toRow === 7)) {
            this.handlePawnPromotion(toRow, toCol);
        }

        // Update en passant
        this.enPassantTarget = null;
        if ((piece === '♙' || piece === '♟') && Math.abs(toRow - fromRow) === 2) {
            this.enPassantTarget = [fromRow + (toRow - fromRow) / 2, fromCol];
        }

        // Update castling rights
        if (piece === '♔') this.canCastle.white = { kingside: false, queenside: false };
        if (piece === '♚') this.canCastle.black = { kingside: false, queenside: false };
        if (piece === '♖' && fromRow === 7 && fromCol === 0) this.canCastle.white.queenside = false;
        if (piece === '♖' && fromRow === 7 && fromCol === 7) this.canCastle.white.kingside = false;
        if (piece === '♜' && fromRow === 0 && fromCol === 0) this.canCastle.black.queenside = false;
        if (piece === '♜' && fromRow === 0 && fromCol === 7) this.canCastle.black.kingside = false;

        if (capturedPiece) {
            const capturer = this.currentPlayer === 'white' ? 'black' : 'white';
            this.capturedPieces[capturer].push(capturedPiece);
        }

        this.moveHistory.push(move);
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        this.selectedSquare = null;

        // Vérification Echec et Mat / Pat
        if (this.isCheckmate(this.currentPlayer)) {
            this.gameOver = true;
            const winner = this.currentPlayer === 'white' ? 'Noir' : 'Blanc';
            this.showEndGameAnimation('checkmate', winner);
        } else if (this.isStalemate(this.currentPlayer)) {
            this.gameOver = true;
            this.showEndGameAnimation('stalemate');
        } else if (this.isInCheck(this.currentPlayer)) {
            this.gameStatusElement.textContent = 'Échec !';
        }

        this.renderBoard();

        // Déclenche l'IA si c'est son tour
        console.log('Move complete. Player:', this.currentPlayer, 'Mode:', this.gameMode, 'GameOver:', this.gameOver);
        if (this.gameMode !== 'pvp' && this.currentPlayer === 'black' && !this.gameOver) {
            console.log('Triggering AI move in 100ms...');
            setTimeout(() => this.makeAIMove(), 100);
        }
    }

    handlePawnPromotion(row, col) {
        const modal = document.getElementById('promotionModal');
        const choices = document.getElementById('promotionChoices');
        const isWhite = this.board[row][col] === '♙';

        const pieces = isWhite ?
            [PIECES.WHITE_QUEEN, PIECES.WHITE_ROOK, PIECES.WHITE_BISHOP, PIECES.WHITE_KNIGHT] :
            [PIECES.BLACK_QUEEN, PIECES.BLACK_ROOK, PIECES.BLACK_BISHOP, PIECES.BLACK_KNIGHT];

        choices.innerHTML = '';
        pieces.forEach(piece => {
            const btn = document.createElement('div');
            btn.className = 'promotion-choice';
            btn.textContent = piece;
            btn.onclick = () => {
                this.board[row][col] = piece;
                modal.classList.remove('active');
                this.renderBoard();
            };
            choices.appendChild(btn);
        });

        modal.classList.add('active');
    }

    isValidMove(fromRow, fromCol, toRow, toCol) {
        const validMoves = this.getValidMoves(fromRow, fromCol);
        return validMoves.some(([r, c]) => r === toRow && c === toCol);
    }

    getValidMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];

        let moves = this.getPossibleMoves(row, col, piece);

        // Déterminer le propriétaire de la pièce
        const isWhite = '♔♕♖♗♘♙'.includes(piece);
        const pieceOwner = isWhite ? 'white' : 'black';

        // Filtrer les coups mettant le roi en échec
        moves = moves.filter(([toRow, toCol]) => {
            const originalPiece = this.board[toRow][toCol];
            this.board[toRow][toCol] = piece;
            this.board[row][col] = null;

            const isValid = !this.isInCheck(pieceOwner);

            this.board[row][col] = piece;
            this.board[toRow][toCol] = originalPiece;

            return isValid;
        });

        return moves;
    }

    getPossibleMoves(row, col, piece) {
        const moves = [];
        const isWhite = '♔♕♖♗♘♙'.includes(piece);

        // Pawn moves
        if (piece === '♙' || piece === '♟') {
            const direction = isWhite ? -1 : 1;
            const startRow = isWhite ? 6 : 1;

            // Forward
            if (!this.board[row + direction]?.[col]) {
                moves.push([row + direction, col]);
                // Double move from start
                if (row === startRow && !this.board[row + 2 * direction][col]) {
                    moves.push([row + 2 * direction, col]);
                }
            }

            // Captures
            [-1, 1].forEach(dc => {
                const newRow = row + direction;
                const newCol = col + dc;
                if (this.board[newRow]?.[newCol] && this.isOpponentPiece(this.board[newRow][newCol], isWhite)) {
                    moves.push([newRow, newCol]);
                }
                // En passant
                if (this.enPassantTarget && newRow === this.enPassantTarget[0] && newCol === this.enPassantTarget[1]) {
                    moves.push([newRow, newCol]);
                }
            });
        }

        // Knight moves
        if (piece === '♘' || piece === '♞') {
            const deltas = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
            deltas.forEach(([dr, dc]) => {
                const [r, c] = [row + dr, col + dc];
                if (r >= 0 && r < 8 && c >= 0 && c < 8 &&
                    (!this.board[r][c] || this.isOpponentPiece(this.board[r][c], isWhite))) {
                    moves.push([r, c]);
                }
            });
        }

        // Bishop moves
        if (piece === '♗' || piece === '♝') {
            [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([dr, dc]) => {
                this.addSlidingMoves(row, col, dr, dc, moves, isWhite);
            });
        }

        // Rook moves
        if (piece === '♖' || piece === '♜') {
            [[1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([dr, dc]) => {
                this.addSlidingMoves(row, col, dr, dc, moves, isWhite);
            });
        }

        // Queen moves
        if (piece === '♕' || piece === '♛') {
            [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([dr, dc]) => {
                this.addSlidingMoves(row, col, dr, dc, moves, isWhite);
            });
        }

        // King moves
        if (piece === '♔' || piece === '♚') {
            [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [0, 1], [-1, 0], [0, -1]].forEach(([dr, dc]) => {
                const [r, c] = [row + dr, col + dc];
                if (r >= 0 && r < 8 && c >= 0 && c < 8 &&
                    (!this.board[r][c] || this.isOpponentPiece(this.board[r][c], isWhite))) {
                    moves.push([r, c]);
                }
            });

            // Castling
            const playerCastle = isWhite ? this.canCastle.white : this.canCastle.black;
            const baseRow = isWhite ? 7 : 0;

            if (playerCastle.kingside && !this.board[baseRow][5] && !this.board[baseRow][6]) {
                if (!this.isSquareUnderAttack(baseRow, 4, isWhite) &&
                    !this.isSquareUnderAttack(baseRow, 5, isWhite) &&
                    !this.isSquareUnderAttack(baseRow, 6, isWhite)) {
                    moves.push([baseRow, 6]);
                }
            }
            if (playerCastle.queenside && !this.board[baseRow][1] && !this.board[baseRow][2] && !this.board[baseRow][3]) {
                if (!this.isSquareUnderAttack(baseRow, 4, isWhite) &&
                    !this.isSquareUnderAttack(baseRow, 3, isWhite) &&
                    !this.isSquareUnderAttack(baseRow, 2, isWhite)) {
                    moves.push([baseRow, 2]);
                }
            }
        }

        return moves;
    }

    addSlidingMoves(row, col, dr, dc, moves, isWhite) {
        let r = row + dr;
        let c = col + dc;
        while (r >= 0 && r < 8 && c >= 0 && c < 8) {
            if (this.board[r][c]) {
                if (this.isOpponentPiece(this.board[r][c], isWhite)) {
                    moves.push([r, c]);
                }
                break;
            }
            moves.push([r, c]);
            r += dr;
            c += dc;
        }
    }

    isPieceCurrentPlayer(piece) {
        if (!piece) return false;
        const isWhite = '♔♕♖♗♘♙'.includes(piece);
        return (this.currentPlayer === 'white' && isWhite) ||
            (this.currentPlayer === 'black' && !isWhite);
    }

    isOpponentPiece(piece, isWhite) {
        if (!piece) return false;
        const pieceIsWhite = '♔♕♖♗♘♙'.includes(piece);
        return isWhite !== pieceIsWhite;
    }

    isInCheck(player) {
        const king = player === 'white' ? '♔' : '♚';
        let kingPos = null;

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                if (this.board[r][c] === king) {
                    kingPos = [r, c];
                    break;
                }
            }
            if (kingPos) break;
        }

        if (!kingPos) return false;
        return this.isSquareUnderAttack(kingPos[0], kingPos[1], player === 'white');
    }

    isSquareUnderAttack(row, col, byWhite) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board[r][c];
                if (piece && this.isOpponentPiece(piece, byWhite)) {
                    const moves = this.getPossibleMoves(r, c, piece);
                    if (moves.some(([mr, mc]) => mr === row && mc === col)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    isCheckmate(player) {
        if (!this.isInCheck(player)) return false;
        return this.hasNoValidMoves(player);
    }

    isStalemate(player) {
        if (this.isInCheck(player)) return false;
        return this.hasNoValidMoves(player);
    }

    hasNoValidMoves(player) {
        console.log(`[hasNoValidMoves] Checking for player: ${player}`);
        let foundValidMove = false;

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board[r][c];
                if (piece) {
                    const isWhite = '♔♕♖♗♘♙'.includes(piece);
                    const piecePlayer = isWhite ? 'white' : 'black';
                    if (piecePlayer === player) {
                        const validMoves = this.getValidMoves(r, c);
                        console.log(`  Piece ${piece} at [${r},${c}]: ${validMoves.length} valid moves`);
                        if (validMoves.length > 0) {
                            console.log(`  Found valid move for ${player}! Returning false`);
                            foundValidMove = true;
                            return false;
                        }
                    }
                }
            }
        }
        console.log(`[hasNoValidMoves] No valid moves found for ${player}. Returning true`);
        return true;
    }

    updateUI() {
        this.currentTurnElement.textContent = this.currentPlayer === 'white' ? 'Blanc' : 'Noir';

        // Update captured pieces
        this.capturedWhiteElement.innerHTML = '';
        this.capturedBlackElement.innerHTML = '';

        this.capturedPieces.white.forEach(piece => {
            const span = document.createElement('span');
            span.className = 'captured-piece';
            span.textContent = piece;
            this.capturedWhiteElement.appendChild(span);
        });

        this.capturedPieces.black.forEach(piece => {
            const span = document.createElement('span');
            span.className = 'captured-piece';
            span.textContent = piece;
            this.capturedBlackElement.appendChild(span);
        });

        // Update move history
        this.moveHistoryElement.innerHTML = '';
        this.moveHistory.forEach((move, i) => {
            const div = document.createElement('div');
            div.className = 'move-entry';
            const [fromR, fromC] = move.from;
            const [toR, toC] = move.to;
            div.textContent = `${i + 1}. ${String.fromCharCode(97 + fromC)}${8 - fromR} → ${String.fromCharCode(97 + toC)}${8 - toR}`;
            this.moveHistoryElement.appendChild(div);
        });

        this.moveHistoryElement.scrollTop = this.moveHistoryElement.scrollHeight;
    }

    undoMove() {
        if (this.moveHistory.length === 0) return;

        const lastMove = this.moveHistory.pop();
        const [fromR, fromC] = lastMove.from;
        const [toR, toC] = lastMove.to;

        this.board[fromR][fromC] = lastMove.piece;
        this.board[toR][toC] = lastMove.captured || null;

        if (lastMove.captured) {
            const capturer = this.currentPlayer;
            this.capturedPieces[capturer].pop();
        }

        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        this.gameOver = false;
        this.gameStatusElement.textContent = 'En cours';

        this.renderBoard();
    }

    resign() {
        if (confirm(`Êtes-vous sûr de vouloir abandonner ?`)) {
            this.gameOver = true;
            const winner = this.currentPlayer === 'white' ? 'Noir' : 'Blanc';
            this.showEndGameAnimation('resign', winner);
        }
    }

    showEndGameAnimation(type, winner) {
        const modal = document.getElementById('promotionModal');
        const content = modal.querySelector('.modal-content');

        let title, message, emoji;
        if (type === 'checkmate') {
            title = '👑 Échec et Mat !';
            message = `${winner} remporte la partie !`;
            emoji = '🎉';
        } else if (type === 'stalemate') {
            title = '🤝 Match Nul';
            message = 'Pat - Aucun coup légal disponible';
            emoji = '😐';
        } else if (type === 'resign') {
            title = '🏳️ Abandon';
            message = `${winner} gagne par abandon`;
            emoji = '👏';
        }

        content.innerHTML = `
            <div style="text-align: center;">
                <div style="font-size: 4rem; margin-bottom: 1rem;">${emoji}</div>
                <h2 style="color: var(--primary); margin-bottom: 1rem;">${title}</h2>
                <p style="font-size: 1.2rem; margin-bottom: 2rem;">${message}</p>
                <button class="btn btn-primary" onclick="location.reload()">Nouvelle Partie</button>
            </div>
        `;

        modal.classList.add('active');
        this.gameStatusElement.textContent = message;
    }

    newGame() {
        this.board = this.createInitialBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.moveHistory = [];
        this.capturedPieces = { white: [], black: [] };
        this.gameOver = false;
        this.canCastle = {
            white: { kingside: true, queenside: true },
            black: { kingside: true, queenside: true }
        };
        this.enPassantTarget = null;
        this.gameStatusElement.textContent = 'En cours';
        this.renderBoard();

        // If AI plays black and it's a new game, it might need to move
        // (but usually white starts, so AI waits)
    }

    // AI Methods
    makeAIMove() {
        console.log('makeAIMove called!');
        if (this.gameOver || this.aiThinking) {
            console.log('Exiting: gameOver=', this.gameOver, 'aiThinking=', this.aiThinking);
            return;
        }

        this.aiThinking = true;
        this.gameStatusElement.textContent = 'IA réfléchit...';
        console.log('AI thinking...');

        const move = this.getBestMove();
        console.log('Best move:', move);

        if (move) {
            const [fromRow, fromCol, toRow, toCol] = move;
            setTimeout(() => {
                console.log(`AI moving from [${fromRow},${fromCol}] to [${toRow},${toCol}]`);
                this.makeMove(fromRow, fromCol, toRow, toCol);
                this.aiThinking = false;
            }, 200);
        } else {
            console.log('No move found!');
            this.aiThinking = false;
        }
    }

    getBestMove() {
        const allMoves = this.getAllPossibleMoves('black');
        if (allMoves.length === 0) return null;

        if (this.gameMode === 'ai-easy') {
            // Random move
            return allMoves[Math.floor(Math.random() * allMoves.length)];
        } else if (this.gameMode === 'ai-medium') {
            // Prioritize captures, then random
            const captures = allMoves.filter(([fr, fc, tr, tc]) => this.board[tr][tc] !== null);
            if (captures.length > 0 && Math.random() > 0.3) {
                return captures[Math.floor(Math.random() * captures.length)];
            }
            return allMoves[Math.floor(Math.random() * allMoves.length)];
        } else {
            // ai-hard: Simple evaluation
            return this.getBestMoveByEvaluation(allMoves);
        }
    }

    getAllPossibleMoves(player) {
        const moves = [];
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board[r][c];
                if (piece) {
                    const isWhite = '♔♕♖♗♘♙'.includes(piece);
                    if ((player === 'white' && isWhite) || (player === 'black' && !isWhite)) {
                        const validMoves = this.getValidMoves(r, c);
                        validMoves.forEach(([tr, tc]) => {
                            moves.push([r, c, tr, tc]);
                        });
                    }
                }
            }
        }
        return moves;
    }

    getBestMoveByEvaluation(moves) {
        let bestMove = null;
        let bestScore = -Infinity;

        moves.forEach(([fr, fc, tr, tc]) => {
            const piece = this.board[fr][fc];
            const captured = this.board[tr][tc];

            // Simulate move
            this.board[tr][tc] = piece;
            this.board[fr][fc] = null;

            const score = this.evaluateBoard();

            // Undo move
            this.board[fr][fc] = piece;
            this.board[tr][tc] = captured;

            if (score > bestScore) {
                bestScore = score;
                bestMove = [fr, fc, tr, tc];
            }
        });

        return bestMove;
    }

    evaluateBoard() {
        let score = 0;
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board[r][c];
                if (piece) {
                    const value = PIECE_VALUES[piece] || 0;
                    const isWhite = '♔♕♖♗♘♙'.includes(piece);
                    score += isWhite ? -value : value;
                }
            }
        }
        return score;
    }
}

// Initialise le jeu quand le DOM est chargé
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new ChessGame();
    });
} else {
    new ChessGame();
}
