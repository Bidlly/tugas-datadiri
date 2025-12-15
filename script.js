// ===========================================
// FILE: script.js (ARCADE EDITION)
// ===========================================

$(document).ready(function(){
    // [BAGIAN 1] DATA DIRI & KONAMI CODE (Tetap Sama)
    const player = { name: "Abid of Aedes Elysiae", class: "5ID", university: "Politeknik Negeri Sriwijaya", phone: "+62812-0000", email: "abid@game.com", intro: "Halo! Saya M. Ambiya Abid, mahasiswa kelas 5ID dengan NIM 062330801652. Saat ini saya berkuliah di Politeknik Negeri Sriwijaya dan tinggal di Amphoreus. Selamat datang di portofolio saya!", avatar: "https://i1.sndcdn.com/artworks-xyCbqWLCOCdDgiXI-ILRHgA-t500x500.jpg", avatar1: "https://static.wikia.nocookie.net/houkai-star-rail/images/8/89/NPC_Flame_Reaver_Unmasked.png/revision/latest?cb=20250710230839", Level: "9999999999999999999999999999999999999++" };
    // Inject Data Index (Jika ada)
    if($("#char-name").length) {
        $("#char-name").text(player.name); $("#char-job").text(player.class); $("#char-uni").text(player.university); $("#char-hp").text(player.phone); $("#char-email").text(player.email); $("#pixel-avatar").attr("src", player.avatar);  $("#pixel-avatar1").attr("src", player.avatar1); $("#char-level").text(player.level);
    }

    let i = 0; 
        let txt = player.intro; // Mengambil teks dari data player di atas
        let speed = 50; // Kecepatan mengetik (ms)

        function typeWriter() {
            // Cek apakah elemennya ada sebelum menulis
            let target = document.getElementById("typewriter-text");
            if (target && i < txt.length) {
                target.innerHTML += txt.charAt(i);
                i++;
                setTimeout(typeWriter, speed);
            }
        }
        
        // Jalankan fungsi setelah setengah detik
        setTimeout(typeWriter, 500);

        // -------------------------------------------

        // 3. Animasi Progress Bar
        setTimeout(function(){
            $(".progress-bar").each(function(){
                $(this).css("width", $(this).data("width"));
            });
        }, 800);

    // Konami Code
    let kCode = [38,38,40,40,37,39,37,39,66,65], kIdx = 0;
    $(document).keydown(function(e){
        if(e.which===kCode[kIdx]){ kIdx++; if(kIdx===kCode.length){ window.location.href="secret.html"; kIdx=0; } } else { kIdx=0; }
    });

    // [BAGIAN 2] LOGIKA LOGIN
    $("#loginForm").submit(function(e){
        e.preventDefault();
        let u = $("#adminUser").val(), p = $("#adminPass").val();
        if(u==="admin" && p==="12345"){
            $("#login-section").hide();
            $("#menu-section").fadeIn(); // Munculkan Menu Game
        } else {
            alert("WRONG PASSWORD!");
        }
    });
});

// ===========================================
// [BAGIAN 3] SISTEM MANAJEMEN GAME
// ===========================================
let gameInterval = null; // Variable global untuk loop game

// Fungsi dipanggil saat tombol game diklik
function startGame(gameName) {
    $("#menu-section").hide();
    $("#game-area").fadeIn();
    $("#game-container").empty(); // Bersihkan area game
    $("#score-display").text("SCORE: 0");
    
    // Switch untuk memilih game engine
    if(gameName === 'tetris') initTetris();
    else if(gameName === 'tictactoe') initTicTacToe();
    else if(gameName === 'minesweeper') initMinesweeper();
    else if(gameName === 'pacman') initPacman();
}

// Fungsi tombol QUIT GAME
function stopGame() {
    clearInterval(gameInterval); // Hentikan loop apapun
    $(document).off('keydown'); // Matikan kontrol keyboard
    $("#game-area").hide();
    $("#menu-section").fadeIn(); // Kembali ke menu
}

// ===========================================
// ENGINE 1: TETRIS
// ===========================================
function initTetris() {
    $("#game-title").text("TETRIS");
    $("#game-container").html('<canvas id="tetrisCanvas" width="240" height="400"></canvas>');
    
    const canvas = document.getElementById('tetrisCanvas');
    const ctx = canvas.getContext('2d');
    const grid=20; const R=20; const C=12;
    let score=0;
    
    // Setup Papan & Warna
    const colors = [null, '#FF0D72', '#0DC2FF', '#0DFF72', '#F538FF', '#FF8E0D', '#FFE138', '#3877FF'];
    const arena = createMatrix(C, R);
    let dropCounter = 0; let dropInterval = 1000; let lastTime = 0;
    
    const player = { pos: {x: 5, y: 0}, matrix: createPiece('T'), score: 0 };

    function createMatrix(w, h) {
        const matrix = []; while (h--) matrix.push(new Array(w).fill(0)); return matrix;
    }
    function createPiece(type) {
        if (type === 'I') return [[0,1,0,0],[0,1,0,0],[0,1,0,0],[0,1,0,0]];
        if (type === 'L') return [[0,2,0],[0,2,0],[0,2,2]];
        if (type === 'J') return [[0,3,0],[0,3,0],[3,3,0]];
        if (type === 'O') return [[4,4],[4,4]];
        if (type === 'Z') return [[5,5,0],[0,5,5],[0,0,0]];
        if (type === 'S') return [[0,6,6],[6,6,0],[0,0,0]];
        if (type === 'T') return [[0,7,0],[7,7,7],[0,0,0]];
    }
    function draw() {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        drawMatrix(arena, {x: 0, y: 0});
        drawMatrix(player.matrix, player.pos);
    }
    function drawMatrix(matrix, offset) {
        matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    ctx.fillStyle = colors[value];
                    ctx.fillRect((x + offset.x) * grid, (y + offset.y) * grid, grid-1, grid-1);
                }
            });
        });
    }
    function merge(arena, player) {
        player.matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) arena[y + player.pos.y][x + player.pos.x] = value;
            });
        });
    }
    function collide(arena, player) {
        const m = player.matrix, o = player.pos;
        for (let y = 0; y < m.length; ++y) {
            for (let x = 0; x < m[y].length; ++x) {
                if (m[y][x] !== 0 && (arena[y + o.y] && arena[y + o.y][x + o.x]) !== 0) return true;
            }
        } return false;
    }
    function playerReset() {
        const pieces = 'ILJOTSZ'; player.matrix = createPiece(pieces[pieces.length * Math.random() | 0]);
        player.pos.y = 0; player.pos.x = (arena[0].length / 2 | 0) - (player.matrix[0].length / 2 | 0);
        if (collide(arena, player)) { arena.forEach(row => row.fill(0)); score = 0; updateScore(); }
    }
    function arenaSweep() {
        outer: for (let y = arena.length - 1; y > 0; --y) {
            for (let x = 0; x < arena[y].length; ++x) if (arena[y][x] === 0) continue outer;
            const row = arena.splice(y, 1)[0].fill(0); arena.unshift(row); ++y; score += 10; updateScore();
        }
    }
    function updateScore() { $("#score-display").text("SCORE: " + score); }
    function update(time = 0) {
        const deltaTime = time - lastTime; lastTime = time; dropCounter += deltaTime;
        if (dropCounter > dropInterval) { playerDrop(); }
        draw();
        gameInterval = requestAnimationFrame(update);
    }
    function playerDrop() {
        player.pos.y++; if (collide(arena, player)) { player.pos.y--; merge(arena, player); playerReset(); arenaSweep(); } dropCounter = 0;
    }
    // Kontrol Tetris
    $(document).on('keydown', function(e){
        if(e.keyCode===37) { player.pos.x--; if(collide(arena,player)) player.pos.x++; }
        if(e.keyCode===39) { player.pos.x++; if(collide(arena,player)) player.pos.x--; }
        if(e.keyCode===40) { playerDrop(); }
        if(e.keyCode===38) { // Rotate
            const pos = player.pos.x; let offset = 1;
            const rotate = (matrix, dir) => {
                for (let y=0; y<matrix.length; ++y) for (let x=0; x<y; ++x) [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
                if (dir > 0) matrix.forEach(row => row.reverse()); else matrix.reverse();
            };
            rotate(player.matrix, 1);
            while (collide(arena, player)) { player.pos.x += offset; offset = -(offset + (offset > 0 ? 1 : -1)); if (offset > player.matrix[0].length) { rotate(player.matrix, -1); player.pos.x = pos; return; } }
        }
    });
    update(); // Start Loop
}

// ===========================================
// ENGINE 2: TIC TAC TOE
// ===========================================
function initTicTacToe() {
    $("#game-title").text("TIC TAC TOE");
    $("#game-container").html('<div class="ttt-board"></div>');
    let board = ["", "", "", "", "", "", "", "", ""];
    let currentPlayer = "X";
    let gameActive = true;

    // Render Board
    for(let i=0; i<9; i++) {
        $(".ttt-board").append(`<div class="ttt-cell" data-index="${i}"></div>`);
    }

    $(".ttt-cell").click(function(){
        let idx = $(this).data("index");
        if(board[idx] !== "" || !gameActive) return;

        board[idx] = currentPlayer;
        $(this).text(currentPlayer).css("color", currentPlayer === "X" ? "#00FFFF" : "#FF00FF");

        checkWin();
        currentPlayer = currentPlayer === "X" ? "O" : "X";
    });

    function checkWin() {
        const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        let roundWon = false;
        for(let i=0; i<wins.length; i++) {
            const [a, b, c] = wins[i];
            if(board[a] && board[a] === board[b] && board[a] === board[c]) { roundWon = true; break; }
        }
        if(roundWon) { alert(currentPlayer + " WINS!"); gameActive = false; }
        else if(!board.includes("")) { alert("DRAW!"); gameActive = false; }
    }
}

// ===========================================
// ENGINE 3: MINESWEEPER
// ===========================================
function initMinesweeper() {
    $("#game-title").text("MINESWEEPER");
    $("#game-container").html('<div class="ms-board"></div>');
    const width = 10; const bombAmount = 15;
    let squares = []; let isGameOver = false;

    // Create Board
    const bombsArray = Array(bombAmount).fill('bomb');
    const emptyArray = Array(width*width - bombAmount).fill('valid');
    const gameArray = emptyArray.concat(bombsArray).sort(() => Math.random() -0.5);

    for(let i=0; i<width*width; i++) {
        const square = document.createElement('div');
        square.setAttribute('id', i);
        square.classList.add('ms-cell');
        square.classList.add(gameArray[i]);
        $(".ms-board").append(square);
        squares.push(square);

        square.addEventListener('click', function(e) {
            click(square);
        });
    }

    function click(square) {
        if(isGameOver) return;
        if(square.classList.contains('revealed')) return;
        if(square.classList.contains('bomb')) {
            alert("GAME OVER! BOOM!");
            isGameOver = true;
            squares.forEach(sq => { if(sq.classList.contains('bomb')) sq.style.backgroundColor = 'red'; });
        } else {
            let total = square.getAttribute('data');
            if(total != 0) {
                square.classList.add('revealed');
                square.innerHTML = total;
                return;
            }
            checkSquare(square);
        }
        square.classList.add('revealed');
    }

    // Add Numbers Logic (Sederhana)
    for (let i = 0; i < squares.length; i++) {
        let total = 0;
        const isLeftEdge = (i % width === 0);
        const isRightEdge = (i % width === width -1);

        if (squares[i].classList.contains('valid')) {
            if (i > 0 && !isLeftEdge && squares[i -1].classList.contains('bomb')) total++;
            if (i > 9 && !isRightEdge && squares[i +1 -width].classList.contains('bomb')) total++;
            if (i > 10 && squares[i -width].classList.contains('bomb')) total++;
            if (i > 11 && !isLeftEdge && squares[i -1 -width].classList.contains('bomb')) total++;
            if (i < 98 && !isRightEdge && squares[i +1].classList.contains('bomb')) total++;
            if (i < 90 && !isLeftEdge && squares[i -1 +width].classList.contains('bomb')) total++;
            if (i < 88 && !isRightEdge && squares[i +1 +width].classList.contains('bomb')) total++;
            if (i < 89 && squares[i +width].classList.contains('bomb')) total++;
            squares[i].setAttribute('data', total);
            if(total !== 0) squares[i].innerHTML = ""; // Hide number initially
        }
    }
    
    function checkSquare(square) { // Flood fill sederhana
        const currentId = square.id;
        const isLeftEdge = (currentId % width === 0);
        const isRightEdge = (currentId % width === width -1);
        setTimeout(() => {
            // Logic flood fill bisa dikembangkan, untuk demo ini cukup reveal single click
        }, 10);
    }
}

// ===========================================
// ENGINE 4: PACMAN (Simplified - Pixel Chaser)
// ===========================================
function initPacman() {
    $("#game-title").text("PIXEL CHASER (PACMAN)");
    $("#game-container").html('<canvas id="pacCanvas" width="300" height="300"></canvas>');
    const canvas = document.getElementById("pacCanvas");
    const ctx = canvas.getContext("2d");
    
    let gridSize = 15; // Ukuran kotak
    let player = {x: 1, y: 1};
    let ghost = {x: 18, y: 18};
    let score = 0;
    
    // Buat Peta (1 = Tembok, 0 = Jalan/Makanan)
    // Map Sederhana 20x20
    let map = [];
    for(let r=0; r<20; r++) {
        let row = [];
        for(let c=0; c<20; c++) {
            if(r===0 || r===19 || c===0 || c===19 || (r%4===0 && c%4===0)) row.push(1); // Tembok
            else row.push(0); // Titik
        }
        map.push(row);
    }
    
    function drawGame() {
        ctx.fillStyle = "#000"; ctx.fillRect(0,0,300,300);
        
        // Gambar Map
        for(let r=0; r<20; r++) {
            for(let c=0; c<20; c++) {
                if(map[r][c] === 1) { ctx.fillStyle = "blue"; ctx.fillRect(c*gridSize, r*gridSize, gridSize-1, gridSize-1); }
                else if(map[r][c] === 0) { ctx.fillStyle = "white"; ctx.fillRect(c*gridSize+6, r*gridSize+6, 3, 3); }
            }
        }
        
        // Gambar Player (Kuning)
        ctx.fillStyle = "yellow";
        ctx.beginPath(); ctx.arc(player.x*gridSize + gridSize/2, player.y*gridSize + gridSize/2, gridSize/2 - 2, 0, Math.PI*2); ctx.fill();
        
        // Gambar Hantu (Merah)
        ctx.fillStyle = "red";
        ctx.fillRect(ghost.x*gridSize, ghost.y*gridSize, gridSize, gridSize);
    }
    
    function updateGame() {
        // AI Hantu Sederhana (Kejar Player)
        if(Math.random() < 0.1) { // Bergerak pelan
            if(ghost.x < player.x && map[ghost.y][ghost.x+1] !== 1) ghost.x++;
            else if(ghost.x > player.x && map[ghost.y][ghost.x-1] !== 1) ghost.x--;
            else if(ghost.y < player.y && map[ghost.y+1][ghost.x] !== 1) ghost.y++;
            else if(ghost.y > player.y && map[ghost.y-1][ghost.x] !== 1) ghost.y--;
        }
        
        // Cek Tabrakan
        if(player.x === ghost.x && player.y === ghost.y) {
            alert("GAME OVER! Score: " + score);
            stopGame();
        }
        
        drawGame();
    }
    
    gameInterval = setInterval(updateGame, 100); // Game Loop Pacman
    
    // Kontrol Pacman
    $(document).on('keydown', function(e){
        let newX = player.x, newY = player.y;
        if(e.keyCode===37) newX--;
        if(e.keyCode===38) newY--;
        if(e.keyCode===39) newX++;
        if(e.keyCode===40) newY++;
        
        // Cek Tembok
        if(map[newY][newX] !== 1) {
            player.x = newX; player.y = newY;
            // Makan Titik
            if(map[newY][newX] === 0) {
                map[newY][newX] = 2; // 2 = Kosong
                score += 10;
                $("#score-display").text("SCORE: " + score);
            }
        }
    });
}

// --- [BARU] LOGIKA EFEK BLACKHOLE ---
    $(".btn-back-action").click(function(e){
        e.preventDefault(); // 1. Tahan! Jangan pindah halaman dulu.
        
        // 2. Mainkan suara efek (Opsional, kalau ada sound file)
        // let sound = new Audio('audio/implode.mp3'); sound.play();

        // 3. Tambahkan class animasi ke seluruh BODY
        $("body").addClass("blackhole-effect");

        // 4. Tunggu 1.5 detik (sesuai durasi animasi CSS), baru pindah
        setTimeout(function(){
            window.location.href = "index.html";
        }, 1500); 

    // --- [TAMBAHAN] LOGIKA VIRTUAL GAMEPAD (UNTUK HP) ---
    $(".d-btn, .a-btn").on("touchstart mousedown", function(e){
        e.preventDefault(); // Mencegah zoom/scroll saat tap tombol
        
        // Ambil kode angka dari tombol yang ditekan (data-key)
        let key = $(this).data("key");
        
        // Buat event keyboard palsu
        let pressEvent = $.Event("keydown");
        pressEvent.which = parseInt(key); // Setel kode tombolnya
        pressEvent.keyCode = parseInt(key);
        
        // Picu event ke dokumen (seolah-olah keyboard fisik ditekan)
        $(document).trigger(pressEvent);
        
        // Efek getar (Haptic Feedback) jika HP mendukung
        if(navigator.vibrate) navigator.vibrate(50); 
    });
    
    });
