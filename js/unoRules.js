/**
 * UNO 核心规则模块
 * 负责：牌组管理、出牌校验、功能牌生效、胜利判定
 */
var UNO = UNO || {};

UNO.Rules = (function() {
    'use strict';

    // 常量定义
    var COLORS = ['red', 'yellow', 'green', 'blue'];
    var CARD_TYPES = {
        NUMBER: 'number',
        REVERSE: 'reverse',
        SKIP: 'skip',
        DRAW2: 'draw2',
        WILD: 'wild',
        WILD4: 'wild4'
    };

    // 游戏状态
    var state = {
        deck: [],
        discardPile: [],
        players: [],
        currentPlayer: 0,
        direction: 1,
        currentColor: '',
        currentType: '',
        currentNumber: null,
        gameMode: 'single',
        isPlaying: false,
        unoCalled: false,
        drawStack: 0
    };

    // 创建完整牌组 (108 张)
    function createDeck() {
        var deck = [];
        
        // 数字牌：0-9，4 色，0 有 1 张，1-9 有 2 张
        COLORS.forEach(function(color) {
            deck.push({ color: color, type: CARD_TYPES.NUMBER, number: 0 });
            for (var i = 1; i <= 9; i++) {
                deck.push({ color: color, type: CARD_TYPES.NUMBER, number: i });
                deck.push({ color: color, type: CARD_TYPES.NUMBER, number: i });
            }
        });

        // 功能牌：每色 2 张
        COLORS.forEach(function(color) {
            for (var i = 0; i < 2; i++) {
                deck.push({ color: color, type: CARD_TYPES.REVERSE });
                deck.push({ color: color, type: CARD_TYPES.SKIP });
                deck.push({ color: color, type: CARD_TYPES.DRAW2 });
            }
        });

        // 万能牌：各 4 张
        for (var j = 0; j < 4; j++) {
            deck.push({ color: 'black', type: CARD_TYPES.WILD });
            deck.push({ color: 'black', type: CARD_TYPES.WILD4 });
        }

        return deck;
    }

    // 洗牌 (Fisher-Yates)
    function shuffle(deck) {
        for (var i = deck.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var temp = deck[i];
            deck[i] = deck[j];
            deck[j] = temp;
        }
        return deck;
    }

    // 发牌
    function dealCards(playerCount) {
        var hands = [];
        for (var i = 0; i < playerCount; i++) {
            hands.push([]);
        }
        
        for (var i = 0; i < 7; i++) {
            for (var j = 0; j < playerCount; j++) {
                if (state.deck.length > 0) {
                    hands[j].push(state.deck.pop());
                }
            }
        }
        
        return hands;
    }

    // 初始化游戏
    function initGame(mode, playerNames) {
        state.gameMode = mode;
        state.deck = shuffle(createDeck());
        state.discardPile = [];
        state.players = [];
        state.direction = 1;
        state.unoCalled = false;
        state.drawStack = 0;
        state.isPlaying = true;

        // 确定玩家数
        var playerCount = mode === 'two' ? 2 : 3;
        var hands = dealCards(playerCount);

        // 初始化玩家
        for (var i = 0; i < playerCount; i++) {
            var isHuman = (mode === 'two' && i < 2) || (mode === 'single' && i === 0);
            state.players.push({
                id: i,
                name: playerNames ? playerNames[i] : (isHuman ? '玩家' : 'AI' + (i + 1)),
                hand: hands[i],
                isHuman: isHuman,
                unoCalled: false
            });
        }

        // 设置初始弃牌 (确保是数字牌)
        var firstCard;
        while (state.deck.length > 0) {
            firstCard = state.deck.pop();
            if (firstCard.type === CARD_TYPES.NUMBER) {
                break;
            }
            state.deck.unshift(firstCard);
        }
        
        state.discardPile.push(firstCard);
        state.currentColor = firstCard.color;
        state.currentType = firstCard.type;
        state.currentNumber = firstCard.number;
        state.currentPlayer = 0;

        return getState();
    }

    // 获取当前游戏状态
    function getState() {
        return {
            deck: state.deck,
            discardPile: state.discardPile,
            players: state.players,
            currentPlayer: state.currentPlayer,
            direction: state.direction,
            currentColor: state.currentColor,
            currentType: state.currentType,
            currentNumber: state.currentNumber,
            gameMode: state.gameMode,
            isPlaying: state.isPlaying,
            drawStack: state.drawStack
        };
    }

    // 检查卡牌是否可出
    function canPlayCard(card) {
        var topCard = state.discardPile[state.discardPile.length - 1];
        
        // 万能牌始终可出
        if (card.type === CARD_TYPES.WILD || card.type === CARD_TYPES.WILD4) {
            // +4 仅当无匹配牌时可出
            if (card.type === CARD_TYPES.WILD4) {
                return !hasMatchingCard(state.players[state.currentPlayer].hand);
            }
            return true;
        }

        // 匹配颜色
        if (card.color === state.currentColor) {
            return true;
        }

        // 匹配数字/类型
        if (card.type === topCard.type) {
            if (card.type === CARD_TYPES.NUMBER && card.number === state.currentNumber) {
                return true;
            }
            if (card.type !== CARD_TYPES.NUMBER) {
                return true;
            }
        }

        return false;
    }

    // 检查手牌是否有匹配牌
    function hasMatchingCard(hand) {
        for (var i = 0; i < hand.length; i++) {
            var card = hand[i];
            
            // 匹配颜色
            if (card.color === state.currentColor) {
                return true;
            }
            
            // 匹配数字/类型
            var topCard = state.discardPile[state.discardPile.length - 1];
            if (card.type === topCard.type) {
                if (card.type === CARD_TYPES.NUMBER && card.number === state.currentNumber) {
                    return true;
                }
                if (card.type !== CARD_TYPES.NUMBER) {
                    return true;
                }
            }
        }
        return false;
    }

    // 获取可出的牌
    function getPlayableCards(hand) {
        var playable = [];
        for (var i = 0; i < hand.length; i++) {
            if (canPlayCard(hand[i])) {
                playable.push(i);
            }
        }
        return playable;
    }

    // 出牌
    function playCard(playerIndex, cardIndex, wildColor) {
        var player = state.players[playerIndex];
        var card = player.hand[cardIndex];

        // 校验是否可出
        if (!canPlayCard(card)) {
            return { success: false, message: '此牌不可出' };
        }

        // 检查 UNO 声明
        if (player.hand.length === 2 && !player.unoCalled && player.isHuman) {
            // 剩 1 张牌需要报 UNO
        }

        // 从手牌移除
        player.hand.splice(cardIndex, 1);
        state.discardPile.push(card);

        // 检查是否喊 UNO
        if (player.hand.length === 1) {
            if (!player.unoCalled) {
                player.unoCalled = true;
            }
        }

        // 更新当前牌信息
        state.currentType = card.type;
        state.currentNumber = card.number;

        // 处理万能牌颜色
        if (card.type === CARD_TYPES.WILD || card.type === CARD_TYPES.WILD4) {
            state.currentColor = wildColor || COLORS[Math.floor(Math.random() * 4)];
        } else {
            state.currentColor = card.color;
        }

        // 处理牌效果
        var result = handleCardEffect(card, playerIndex);

        // 检查胜利
        if (player.hand.length === 0) {
            state.isPlaying = false;
            result.winner = playerIndex;
            result.winHand = player;
        }

        // 重置 UNO 状态
        state.players.forEach(function(p) { p.unoCalled = false; });

        return result;
    }

    // 处理牌效果
    function handleCardEffect(card, playerIndex) {
        var result = {
            success: true,
            nextPlayer: state.currentPlayer,
            effect: null,
            drawCount: 0
        };

        var nextPlayerIdx = getNextPlayerIndex();

        switch (card.type) {
            case CARD_TYPES.REVERSE:
                state.direction *= -1;
                result.effect = 'reverse';
                // 双人模式下反转=跳过
                if (state.players.length === 2) {
                    state.currentPlayer = nextPlayerIdx;
                    result.nextPlayer = getNextPlayerIndex();
                }
                break;

            case CARD_TYPES.SKIP:
                result.effect = 'skip';
                state.currentPlayer = getNextPlayerIndex();
                result.nextPlayer = getNextPlayerIndex();
                break;

            case CARD_TYPES.DRAW2:
                result.effect = 'draw2';
                drawCards(nextPlayerIdx, 2);
                result.drawCount = 2;
                state.currentPlayer = getNextPlayerIndex();
                result.nextPlayer = getNextPlayerIndex();
                break;

            case CARD_TYPES.WILD4:
                result.effect = 'wild4';
                drawCards(nextPlayerIdx, 4);
                result.drawCount = 4;
                state.currentPlayer = getNextPlayerIndex();
                result.nextPlayer = getNextPlayerIndex();
                break;

            default:
                result.nextPlayer = nextPlayerIdx;
        }

        // 更新当前玩家
        if (!result.winner) {
            state.currentPlayer = result.nextPlayer;
        }

        return result;
    }

    // 获取下一个玩家索引
    function getNextPlayerIndex() {
        var next = state.currentPlayer + state.direction;
        if (next < 0) next = state.players.length - 1;
        if (next >= state.players.length) next = 0;
        return next;
    }

    // 抽牌
    function drawCards(playerIndex, count) {
        var drawnCards = [];
        for (var i = 0; i < count; i++) {
            if (state.deck.length === 0) {
                // 重新洗牌
                reshuffleDeck();
            }
            if (state.deck.length > 0) {
                var card = state.deck.pop();
                state.players[playerIndex].hand.push(card);
                drawnCards.push(card);
            }
        }
        return drawnCards;
    }

    // 玩家抽牌
    function playerDraw(playerIndex) {
        if (state.deck.length === 0) {
            reshuffleDeck();
        }

        var drawnCards = drawCards(playerIndex, 1);
        var drawnCard = drawnCards[0];

        // 检查抽到的牌是否可出
        var canPlayDrawn = canPlayCard(drawnCard);

        return {
            card: drawnCard,
            canPlay: canPlayDrawn
        };
    }

    // 重洗弃牌堆
    function reshuffleDeck() {
        if (state.discardPile.length <= 1) return;

        var topCard = state.discardPile.pop();
        state.deck = shuffle(state.discardPile);
        state.discardPile = [topCard];
    }

    // 出牌后轮到玩家
    function nextTurn() {
        state.currentPlayer = getNextPlayerIndex();
        state.players.forEach(function(p) { p.unoCalled = false; });
        return state.currentPlayer;
    }

    // 喊 UNO
    function callUno(playerIndex) {
        var player = state.players[playerIndex];
        if (player.hand.length <= 2) {
            player.unoCalled = true;
            return { success: true, message: '已喊 UNO!' };
        }
        return { success: false, message: '牌数不符合 UNO 条件' };
    }

    // 检查 UNO 违规
    function checkUnoViolation(playerIndex) {
        var player = state.players[playerIndex];
        if (player.hand.length === 1 && !player.unoCalled) {
            // 罚 2 张
            drawCards(playerIndex, 2);
            return { violated: true, message: '未喊 UNO，罚 2 张!' };
        }
        return { violated: false };
    }

    // 计算得分
    function calculateScore(winnerIndex) {
        var score = 0;
        state.players.forEach(function(player, idx) {
            if (idx !== winnerIndex) {
                player.hand.forEach(function(card) {
                    score += getCardValue(card);
                });
            }
        });
        return score;
    }

    // 获取牌分值
    function getCardValue(card) {
        if (card.type === CARD_TYPES.NUMBER) {
            return card.number;
        }
        if (card.type === CARD_TYPES.REVERSE || 
            card.type === CARD_TYPES.SKIP || 
            card.type === CARD_TYPES.DRAW2) {
            return 20;
        }
        if (card.type === CARD_TYPES.WILD || card.type === CARD_TYPES.WILD4) {
            return 50;
        }
        return 0;
    }

    // 检查平局
    function checkDraw() {
        if (state.deck.length === 0 && state.discardPile.length <= 1) {
            return true;
        }
        return false;
    }

    // 获取当前玩家
    function getCurrentPlayer() {
        return state.players[state.currentPlayer];
    }

    // 获取弃牌堆顶牌
    function getTopCard() {
        return state.discardPile[state.discardPile.length - 1];
    }

    // 初始化
    function init() {
        console.log('UNO Rules initialized');
    }

    // 公开接口
    return {
        init: init,
        createDeck: createDeck,
        shuffle: shuffle,
        initGame: initGame,
        getState: getState,
        canPlayCard: canPlayCard,
        hasMatchingCard: hasMatchingCard,
        getPlayableCards: getPlayableCards,
        playCard: playCard,
        playerDraw: playerDraw,
        drawCards: drawCards,
        nextTurn: nextTurn,
        callUno: callUno,
        checkUnoViolation: checkUnoViolation,
        calculateScore: calculateScore,
        getCardValue: getCardValue,
        getCurrentPlayer: getCurrentPlayer,
        getTopCard: getTopCard,
        checkDraw: checkDraw,
        COLORS: COLORS,
        CARD_TYPES: CARD_TYPES
    };
})();
