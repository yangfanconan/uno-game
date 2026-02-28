/**
 * UNO UI 渲染模块
 * 负责：卡牌绘制、动画、皮肤切换、界面交互
 */
var UNO = UNO || {};

UNO.UI = (function() {
    'use strict';

    // DOM 元素缓存
    var elements = {};
    var currentSkin = 'classic';
    var selectedCardIndex = -1;
    var isAnimating = false;

    // 图标映射
    var icons = {
        reverse: '⇄',
        skip: '⊘',
        draw2: '+2',
        wild: '🌈',
        wild4: '+4'
    };

    // 初始化
    function init() {
        cacheElements();
        bindEvents();
        loadSettings();
        showScreen('loadingScreen');
        
        setTimeout(function() {
            showScreen('menuScreen');
        }, 1500);

        console.log('UNO UI initialized');
    }

    // 缓存 DOM 元素
    function cacheElements() {
        elements = {
            screens: document.querySelectorAll('.screen'),
            loadingScreen: document.getElementById('loadingScreen'),
            menuScreen: document.getElementById('menuScreen'),
            gameScreen: document.getElementById('gameScreen'),
            resultScreen: document.getElementById('resultScreen'),
            skinScreen: document.getElementById('skinScreen'),
            recordsScreen: document.getElementById('recordsScreen'),
            helpScreen: document.getElementById('helpScreen'),
            pauseScreen: document.getElementById('pauseScreen'),
            playerHand: document.getElementById('playerHand'),
            discardPile: document.getElementById('discardPile'),
            drawPile: document.getElementById('drawPile'),
            playZone: document.getElementById('playZone'),
            colorPicker: document.getElementById('colorPicker'),
            toast: document.getElementById('toast'),
            themeSwitch: document.getElementById('themeSwitch'),
            currentColorIndicator: document.getElementById('currentColorIndicator'),
            directionIndicator: document.getElementById('directionIndicator'),
            topPlayer1: document.getElementById('topPlayer1'),
            topPlayer2: document.getElementById('topPlayer2'),
            btnUno: document.getElementById('btnUno'),
            btnDraw: document.getElementById('btnDraw'),
            btnMenu: document.getElementById('btnMenu')
        };
    }

    // 绑定事件
    function bindEvents() {
        // 菜单按钮
        document.getElementById('btnSinglePlayer').onclick = function() {
            if (UNO.Game) UNO.Game.start('single');
        };
        document.getElementById('btnTwoPlayer').onclick = function() {
            if (UNO.Game) UNO.Game.start('two');
        };
        document.getElementById('btnSkin').onclick = function() {
            showScreen('skinScreen');
        };
        document.getElementById('btnRecords').onclick = function() {
            showRecords();
            showScreen('recordsScreen');
        };
        document.getElementById('btnHelp').onclick = function() {
            showScreen('helpScreen');
        };

        // 游戏按钮
        elements.btnDraw.onclick = function() {
            if (UNO.Game && UNO.Game.isPlayerTurn()) {
                UNO.Game.playerDraw();
            }
        };
        elements.btnUno.onclick = function() {
            if (UNO.Game) {
                UNO.Game.callUno();
            }
        };
        elements.btnMenu.onclick = function() {
            showScreen('pauseScreen');
        };

        // 暂停菜单
        document.getElementById('btnResume').onclick = function() {
            showScreen('gameScreen');
        };
        document.getElementById('btnQuit').onclick = function() {
            if (UNO.Game) {
                UNO.Game.quit();
            }
            showScreen('menuScreen');
        };

        // 结算界面
        document.getElementById('btnPlayAgain').onclick = function() {
            if (UNO.Game) {
                UNO.Game.restart();
            }
        };
        document.getElementById('btnBackToMenu').onclick = function() {
            showScreen('menuScreen');
        };

        // 皮肤界面
        document.getElementById('btnBackFromSkin').onclick = function() {
            showScreen('menuScreen');
        };
        document.querySelectorAll('.skin-item').forEach(function(item) {
            item.onclick = function() {
                var skin = this.getAttribute('data-skin');
                setSkin(skin);
            };
        });

        // 战绩界面
        document.getElementById('btnBackFromRecords').onclick = function() {
            showScreen('menuScreen');
        };

        // 帮助界面
        document.getElementById('btnBackFromHelp').onclick = function() {
            showScreen('menuScreen');
        };

        // 颜色选择器
        document.querySelectorAll('.color-opt').forEach(function(btn) {
            btn.onclick = function() {
                var color = this.getAttribute('data-color');
                if (UNO.Game) {
                    UNO.Game.selectWildColor(color);
                }
            };
        });

        // 主题切换
        if (elements.themeSwitch) {
            elements.themeSwitch.onchange = function() {
                toggleTheme(this.checked);
            };
        }

        // 抽牌堆点击
        if (elements.drawPile) {
            elements.drawPile.onclick = function() {
                if (UNO.Game && UNO.Game.isPlayerTurn()) {
                    UNO.Game.playerDraw();
                }
            };
        }
    }

    // 加载设置
    function loadSettings() {
        try {
            var settings = localStorage.getItem('uno_settings');
            if (settings) {
                var data = JSON.parse(settings);
                if (data.theme) {
                    elements.themeSwitch.checked = data.theme === 'cyber';
                    document.body.classList.toggle('cyber', data.theme === 'cyber');
                }
                if (data.skin) {
                    currentSkin = data.skin;
                }
            }
        } catch (e) {
            console.warn('加载设置失败:', e);
        }
    }

    // 保存设置
    function saveSettings() {
        try {
            var settings = {
                theme: elements.themeSwitch.checked ? 'cyber' : 'classic',
                skin: currentSkin
            };
            localStorage.setItem('uno_settings', JSON.stringify(settings));
        } catch (e) {
            console.warn('保存设置失败:', e);
        }
    }

    // 切换主题
    function toggleTheme(isCyber) {
        document.body.classList.toggle('cyber', isCyber);
        saveSettings();
    }

    // 设置皮肤
    function setSkin(skin) {
        currentSkin = skin;
        document.querySelectorAll('.skin-item').forEach(function(item) {
            item.classList.toggle('selected', item.getAttribute('data-skin') === skin);
        });
        saveSettings();
        showToast('已切换皮肤');
    }

    // 显示界面
    function showScreen(screenId) {
        elements.screens.forEach(function(screen) {
            screen.classList.remove('active');
        });
        var target = document.getElementById(screenId);
        if (target) {
            target.classList.add('active');
        }
    }

    // 开始游戏界面
    function startGameUI(mode) {
        selectedCardIndex = -1;
        showScreen('gameScreen');
        updateDirectionIndicator();
    }

    // 渲染游戏状态
    function renderGame(gameState) {
        if (!gameState) return;

        // 更新颜色指示器
        updateColorIndicator(gameState.currentColor);

        // 更新方向指示器
        updateDirectionIndicator(gameState.direction);

        // 更新 AI 玩家牌数
        updateAIPlayers(gameState.players);

        // 渲染弃牌堆
        renderDiscardPile(gameState.discardPile);

        // 渲染玩家手牌
        renderPlayerHand(gameState.players[0].hand, gameState.currentPlayer === 0);

        // 更新操作按钮状态
        updateButtons(gameState.currentPlayer === 0);
    }

    // 更新颜色指示器
    function updateColorIndicator(color) {
        if (elements.currentColorIndicator) {
            elements.currentColorIndicator.className = 'color-indicator ' + color;
        }
    }

    // 更新方向指示器
    function updateDirectionIndicator(direction) {
        if (elements.directionIndicator) {
            elements.directionIndicator.textContent = direction === 1 ? '→' : '←';
        }
    }

    // 更新 AI 玩家
    function updateAIPlayers(players) {
        for (var i = 1; i < players.length; i++) {
            var el = i === 1 ? elements.topPlayer1 : elements.topPlayer2;
            if (el) {
                el.querySelector('.player-name').textContent = players[i].name;
                el.querySelector('.card-count').textContent = players[i].hand.length;
            }
        }
    }

    // 渲染弃牌堆
    function renderDiscardPile(discardPile) {
        if (!elements.discardPile || discardPile.length === 0) return;

        var topCard = discardPile[discardPile.length - 1];
        elements.discardPile.innerHTML = '';
        elements.discardPile.appendChild(createCardElement(topCard));
    }

    // 渲染玩家手牌
    function renderPlayerHand(hand, isPlayerTurn) {
        if (!elements.playerHand) return;

        elements.playerHand.innerHTML = '';
        
        for (var i = 0; i < hand.length; i++) {
            var cardEl = createCardElement(hand[i]);
            cardEl.dataset.index = i;
            
            // 检查是否可出
            if (isPlayerTurn && UNO.Rules && UNO.Rules.canPlayCard(hand[i])) {
                cardEl.classList.add('playable');
                cardEl.onclick = function() {
                    var idx = parseInt(this.dataset.index);
                    if (UNO.Game) {
                        UNO.Game.playerPlayCard(idx);
                    }
                };
            } else {
                cardEl.classList.add('disabled');
            }

            // 选中状态
            if (i === selectedCardIndex) {
                cardEl.classList.add('selected');
            }

            elements.playerHand.appendChild(cardEl);
        }
    }

    // 创建卡牌元素
    function createCardElement(card) {
        var el = document.createElement('div');
        el.className = 'card ' + card.color;

        var content = getCardContent(card);
        
        el.innerHTML = 
            '<div class="card-corner top-left">' + content.short + '</div>' +
            '<div class="card-content">' + content.main + '</div>' +
            '<div class="card-corner bottom-right">' + content.short + '</div>';

        return el;
    }

    // 获取卡牌内容
    function getCardContent(card) {
        var types = UNO.Rules.CARD_TYPES;
        
        if (card.type === types.NUMBER) {
            return { short: card.number, main: card.number };
        }
        if (card.type === types.REVERSE) {
            return { short: 'R', main: icons.reverse };
        }
        if (card.type === types.SKIP) {
            return { short: 'S', main: icons.skip };
        }
        if (card.type === types.DRAW2) {
            return { short: '+2', main: icons.draw2 };
        }
        if (card.type === types.WILD) {
            return { short: 'W', main: icons.wild };
        }
        if (card.type === types.WILD4) {
            return { short: '+4', main: icons.wild4 };
        }
        
        return { short: '?', main: '?' };
    }

    // 更新按钮状态
    function updateButtons(isPlayerTurn) {
        if (elements.btnUno) {
            elements.btnUno.style.opacity = isPlayerTurn ? '1' : '0.5';
        }
        if (elements.btnDraw) {
            elements.btnDraw.style.opacity = isPlayerTurn ? '1' : '0.5';
        }
    }

    // 显示颜色选择器
    function showColorPicker() {
        if (elements.colorPicker) {
            elements.colorPicker.classList.remove('hidden');
        }
    }

    // 隐藏颜色选择器
    function hideColorPicker() {
        if (elements.colorPicker) {
            elements.colorPicker.classList.add('hidden');
        }
    }

    // 显示提示
    function showToast(message, duration) {
        if (!elements.toast) return;

        elements.toast.textContent = message;
        elements.toast.classList.remove('hidden');

        setTimeout(function() {
            elements.toast.classList.add('hidden');
        }, duration || 2000);
    }

    // 播放出牌动画
    function playCardAnimation(fromEl, toEl, callback) {
        if (!fromEl || !toEl) {
            if (callback) callback();
            return;
        }

        var rect1 = fromEl.getBoundingClientRect();
        var rect2 = toEl.getBoundingClientRect();

        var deltaX = rect2.left - rect1.left;
        var deltaY = rect2.top - rect1.top;

        fromEl.style.setProperty('--fly-x', deltaX + 'px');
        fromEl.style.setProperty('--fly-y', deltaY + 'px');
        fromEl.style.setProperty('--target-x', deltaX + 'px');
        fromEl.style.setProperty('--target-y', deltaY + 'px');

        fromEl.classList.add('flying');

        setTimeout(function() {
            fromEl.classList.remove('flying');
            fromEl.style.removeProperty('--fly-x');
            fromEl.style.removeProperty('--fly-y');
            fromEl.style.removeProperty('--target-x');
            fromEl.style.removeProperty('--target-y');
            if (callback) callback();
        }, 300);
    }

    // 显示结算界面
    function showResult(winnerName, score, stats) {
        document.getElementById('resultTitle').textContent = 
            winnerName === '玩家' || winnerName === '玩家 1' || winnerName === '玩家 2' ? '🎉 胜利!' : '游戏结束';
        document.getElementById('resultWinner').textContent = '获胜者：' + winnerName;
        document.getElementById('resultScore').textContent = '本局得分：' + score;
        document.getElementById('resultCards').textContent = '剩余牌数：0';

        if (stats) {
            document.getElementById('statWins').textContent = stats.wins || 0;
            document.getElementById('statTotalScore').textContent = stats.totalScore || 0;
            document.getElementById('statHighScore').textContent = stats.highScore || 0;
        }

        showScreen('resultScreen');
    }

    // 显示战绩
    function showRecords() {
        if (UNO.Score) {
            var records = UNO.Score.getRecords();
            document.getElementById('recordTotalGames').textContent = records.totalGames || 0;
            document.getElementById('recordWins').textContent = records.wins || 0;
            document.getElementById('recordWinRate').textContent = 
                records.totalGames > 0 ? Math.round(records.wins / records.totalGames * 100) + '%' : '0%';
            document.getElementById('recordTotalScore').textContent = records.totalScore || 0;
            document.getElementById('recordHighScore').textContent = records.highScore || 0;
        }
    }

    // 选中卡牌
    function selectCard(index) {
        selectedCardIndex = index;
        var handEl = elements.playerHand;
        if (handEl) {
            var cards = handEl.querySelectorAll('.card');
            cards.forEach(function(card, i) {
                card.classList.toggle('selected', i === index);
            });
        }
    }

    // 获取当前皮肤
    function getCurrentSkin() {
        return currentSkin;
    }

    // 检查性能降级
    function checkPerformance() {
        try {
            var isLowEnd = false;
            
            if (navigator.deviceMemory && navigator.deviceMemory < 4) {
                isLowEnd = true;
            }

            if (isLowEnd) {
                document.body.classList.add('no-animation');
                console.log('低配设备，关闭动画');
            }
        } catch (e) {
            console.warn('性能检测失败:', e);
        }
    }

    // 公开接口
    return {
        init: init,
        startGameUI: startGameUI,
        renderGame: renderGame,
        showColorPicker: showColorPicker,
        hideColorPicker: hideColorPicker,
        showToast: showToast,
        playCardAnimation: playCardAnimation,
        showResult: showResult,
        showRecords: showRecords,
        selectCard: selectCard,
        getCurrentSkin: getCurrentSkin,
        checkPerformance: checkPerformance,
        setSkin: setSkin,
        toggleTheme: toggleTheme
    };
})();

/**
 * UNO 游戏控制模块
 * 协调规则、UI、AI、积分
 */
UNO.Game = (function() {
    'use strict';

    var gameState = null;
    var pendingWildColor = false;
    var pendingCardIndex = -1;

    // 初始化游戏
    function start(mode) {
        var names = mode === 'two' ? ['玩家 1', '玩家 2'] : ['玩家', 'AI1', 'AI2'];
        gameState = UNO.Rules.initGame(mode, names);
        UNO.UI.startGameUI(mode);
        UNO.UI.renderGame(gameState);
        
        // AI 先手处理
        if (gameState.currentPlayer !== 0 && mode === 'single') {
            setTimeout(aiTurn, 1000);
        }
    }

    // 重新开始
    function restart() {
        if (gameState) {
            start(gameState.gameMode);
        }
    }

    // 退出游戏
    function quit() {
        gameState = null;
        pendingWildColor = false;
        pendingCardIndex = -1;
    }

    // 是否玩家回合
    function isPlayerTurn() {
        if (!gameState || !gameState.isPlaying) return false;
        return gameState.currentPlayer === 0;
    }

    // 玩家出牌
    function playerPlayCard(cardIndex) {
        if (!isPlayerTurn()) return;

        var card = gameState.players[0].hand[cardIndex];
        var types = UNO.Rules.CARD_TYPES;

        // 万能牌需要选择颜色
        if (card.type === types.WILD || card.type === types.WILD4) {
            pendingCardIndex = cardIndex;
            pendingWildColor = true;
            UNO.UI.showColorPicker();
            return;
        }

        // 普通出牌
        playCardInternal(0, cardIndex, null);
    }

    // 选择万能牌颜色
    function selectWildColor(color) {
        if (!pendingWildColor) return;

        UNO.UI.hideColorPicker();
        playCardInternal(0, pendingCardIndex, color);
        pendingWildColor = false;
        pendingCardIndex = -1;
    }

    // 执行出牌
    function playCardInternal(playerIdx, cardIdx, wildColor) {
        var result = UNO.Rules.playCard(playerIdx, cardIdx, wildColor);

        if (result.success) {
            gameState = UNO.Rules.getState();
            UNO.UI.renderGame(gameState);

            // 检查胜利
            if (result.winner !== undefined) {
                handleWin(result.winner, result.winHand);
                return;
            }

            // AI 回合
            if (gameState.isPlaying && gameState.currentPlayer !== 0) {
                setTimeout(aiTurn, 1000);
            }
        } else {
            UNO.UI.showToast(result.message);
        }
    }

    // 玩家抽牌
    function playerDraw() {
        if (!isPlayerTurn()) return;

        var result = UNO.Rules.playerDraw(0);
        gameState = UNO.Rules.getState();
        UNO.UI.renderGame(gameState);

        if (result.canPlay) {
            UNO.UI.showToast('可出此牌');
        } else {
            // 自动跳过
            setTimeout(function() {
                UNO.Rules.nextTurn();
                gameState = UNO.Rules.getState();
                UNO.UI.renderGame(gameState);
                
                if (gameState.isPlaying && gameState.currentPlayer !== 0) {
                    setTimeout(aiTurn, 1000);
                }
            }, 1000);
        }
    }

    // 喊 UNO
    function callUno() {
        if (!isPlayerTurn()) return;

        var result = UNO.Rules.callUno(0);
        UNO.UI.showToast(result.message);
    }

    // AI 回合
    function aiTurn() {
        if (!gameState || !gameState.isPlaying) return;
        if (gameState.currentPlayer === 0) return;

        var aiPlayer = gameState.players[gameState.currentPlayer];
        var move = UNO.AI.getMove(aiPlayer.hand, gameState);

        if (move.type === 'play') {
            var card = aiPlayer.hand[move.index];
            var types = UNO.Rules.CARD_TYPES;
            var wildColor = null;

            if (card.type === types.WILD || card.type === types.WILD4) {
                wildColor = UNO.AI.selectWildColor(aiPlayer.hand);
            }

            playCardInternal(gameState.currentPlayer, move.index, wildColor);
        } else if (move.type === 'draw') {
            UNO.Rules.playerDraw(gameState.currentPlayer);
            gameState = UNO.Rules.getState();
            UNO.UI.renderGame(gameState);

            setTimeout(function() {
                UNO.Rules.nextTurn();
                gameState = UNO.Rules.getState();
                UNO.UI.renderGame(gameState);

                if (gameState.isPlaying && gameState.currentPlayer !== 0) {
                    setTimeout(aiTurn, 1000);
                }
            }, 1000);
        }
    }

    // 处理胜利
    function handleWin(winnerIdx, winner) {
        var score = UNO.Rules.calculateScore(winnerIdx);
        var winnerName = gameState.players[winnerIdx].name;

        // 保存战绩
        if (UNO.Score) {
            UNO.Score.saveResult(winnerIdx === 0, score);
        }

        // 显示结果
        var stats = UNO.Score ? UNO.Score.getRecords() : null;
        UNO.UI.showResult(winnerName, score, stats);
    }

    // 公开接口
    return {
        start: start,
        restart: restart,
        quit: quit,
        isPlayerTurn: isPlayerTurn,
        playerPlayCard: playerPlayCard,
        playerDraw: playerDraw,
        callUno: callUno,
        selectWildColor: selectWildColor
    };
})();
