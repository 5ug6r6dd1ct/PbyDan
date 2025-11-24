const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const player = { x:50, y:300, w:28, h:32, dx:0, dy:0, speed:4, jumpPower:14, onGround:false };
const keys = {};
window.addEventListener('keydown', e => keys[e.code]=true);
window.addEventListener('keyup', e => keys[e.code]=false);

const platforms = [
    { x:0, y:400, w:960, h:32 },
    { x:150, y:340, w:120, h:16 },
    { x:320, y:280, w:120, h:16 },
    { x:500, y:220, w:120, h:16 },
    { x:700, y:160, w:120, h:16 },
    { x:850, y:100, w:100, h:16 }
];

const spikes = [
    { x:200, y:384, w:32, h:16 },
    { x:380, y:384, w:32, h:16 },
    { x:600, y:192, w:32, h:16 },
    { x:780, y:144, w:32, h:16 }
];

const checkpoint = { x:320, y:248, w:32, h:32 };
const finish = { x:880, y:64, w:64, h:32 };
let checkpointActivated=false;
let gameWon=false;

function update() {
    if(gameWon) return;

    if(keys['ArrowRight']||keys['KeyD']) player.dx=player.speed;
    else if(keys['ArrowLeft']||keys['KeyA']) player.dx=-player.speed;
    else player.dx*=0.85;

    if((keys['ArrowUp']||keys['KeyW']||keys['Space']) && player.onGround){
        player.dy=-player.jumpPower;
        player.onGround=false;
    }

    player.dy+=0.6;
    player.x+=player.dx;
    player.y+=player.dy;

    player.onGround=false;
    platforms.forEach(p=>{
        if(player.x<p.x+p.w && player.x+player.w>p.x &&
           player.y<p.y+p.h && player.y+player.h>p.y){
            if(player.dy>=0){
                player.y=p.y-player.h;
                player.dy=0;
                player.onGround=true;
            }else if(player.dy<0){
                player.y=p.y+p.h;
                player.dy=0;
            }
        }
    });

    spikes.forEach(s=>{
        if(player.x<s.x+s.w && player.x+player.w>s.x &&
           player.y<s.y+s.h && player.y+player.h>s.y){
            respawn();
        }
    });

    if(!checkpointActivated &&
       player.x<checkpoint.x+checkpoint.w && player.x+player.w>checkpoint.x &&
       player.y<checkpoint.y+checkpoint.h && player.y+player.h>checkpoint.y){
        checkpointActivated=true;
        const msg=document.getElementById('hud-msg');
        if(msg) msg.textContent='Чекпоинт активирован!';
    }

    if(player.x<finish.x+finish.w && player.x+player.w>finish.x &&
       player.y<finish.y+finish.h && player.y+player.h>finish.y){
        gameWon=true;
        const overlay=document.getElementById('center-overlay');
        const text=document.getElementById('center-text');
        if(overlay && text){
            text.textContent='Вы победили!';
            overlay.hidden=false;
        }
    }

    if(player.y>canvas.height+100) respawn();
}

function respawn(){
    if(checkpointActivated){
        player.x=checkpoint.x;
        player.y=checkpoint.y-player.h;
    }else{
        player.x=50;
        player.y=300;
    }
    player.dx=0;
    player.dy=0;
}

function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#555';
    platforms.forEach(p=>ctx.fillRect(p.x,p.y,p.w,p.h));
    ctx.fillStyle='#f55';
    spikes.forEach(s=>ctx.fillRect(s.x,s.y,s.w,s.h));
    ctx.fillStyle=checkpointActivated?'#b05fbf':'#9a5fbf';
    ctx.fillRect(checkpoint.x,checkpoint.y,checkpoint.w,checkpoint.h);
    ctx.fillStyle='#7ee7c6';
    ctx.fillRect(player.x,player.y,player.w,player.h);
    ctx.fillStyle='#ff0';
    ctx.fillRect(finish.x,finish.y,finish.w,finish.h);
}

function loop(){ update(); draw(); requestAnimationFrame(loop); }
loop();
