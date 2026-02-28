/**
 * UNO AI 模块
 * 负责：AI 出牌逻辑（简易/中等难度）
 */
var UNO = UNO || {};

UNO.AI = (function() {
    'use strict';

    // AI 难度配置
    var difficulty = 'medium';

    // 颜色优先级（用于万能牌）
    var colorPriority = ['red', 'yellow', 'green', 'blue'];

    // 初始化
    function init() {
        console.log('UNO AI initialized');
    }

    // 设置难度
    function setDifficulty(level) {
        difficulty = level;
    }

    // 获取 AI 出牌决策
    function getMove(hand, gameState) {
        if (!hand || hand.length === 0) {
            return { type: 'none' };
        }

        // 获取可出的牌
        var playableIndices = [];
        for (var i = 0; i < hand.length; i++) {
            if (UNO.Rules.canPlayCard(hand[i])) {
                playableIndices.push(i);
            }
        }

        // 无牌可出，抽牌
        if (playableIndices.length === 0) {
            return { type: 'draw' };
        }

        // 根据难度选择策略
        if (difficulty === 'easy') {
            return getEasyMove(playableIndices, hand);
        } else {
            return getMediumMove(playableIndices, hand, gameState);
        }
    }

    // 简易难度：随机出牌
    function getEasyMove(playableIndices, hand) {
        var randomIdx = playableIndices[Math.floor(Math.random() * playableIndices.length)];
        return { type: 'play', index: randomIdx };
    }

    // 中等难度：智能出牌
    function getMediumMove(playableIndices, hand, gameState) {
        var types = UNO.Rules.CARD_TYPES;
        var bestCard = null;
        var bestScore = -1;

        for (var i = 0; i < playableIndices.length; i++) {
            var cardIdx = playableIndices[i];
            var card = hand[cardIdx];
            var score = evaluateCard(card, hand, gameState);

            if (score > bestScore) {
                bestScore = score;
                bestCard = cardIdx;
            }
        }

        return { type: 'play', index: bestCard };
    }

    // 评估卡牌价值
    function evaluateCard(card, hand, gameState) {
        var types = UNO.Rules.CARD_TYPES;
        var score = 0;

        // 优先出分值高的牌
        if (card.type === types.WILD || card.type === types.WILD4) {
            score += 50;
        } else if (card.type === types.DRAW2 || card.type === types.SKIP || card.type === types.REVERSE) {
            score += 20;
        } else if (card.type === types.NUMBER) {
            score += card.number;
        }

        // 剩少量牌时，优先出功能牌
        if (hand.length <= 3) {
            if (card.type === types.SKIP || card.type === types.REVERSE) {
                score += 30;
            }
            if (card.type === types.DRAW2 || card.type === types.WILD4) {
                score += 40;
            }
        }

        // 保留同色牌（颜色匹配）
        var sameColorCount = 0;
        for (var i = 0; i < hand.length; i++) {
            if (hand[i].color === card.color && hand[i] !== card) {
                sameColorCount++;
            }
        }
        score += sameColorCount * 5;

        // 优先出与当前牌匹配的牌
        if (card.color === gameState.currentColor) {
            score += 10;
        }

        // +4 仅当无匹配牌时使用（规则检查已在 Rules 模块处理）
        if (card.type === types.WILD4) {
            score += 20;
        }

        return score;
    }

    // AI 选择万能牌颜色
    function selectWildColor(hand) {
        if (!hand || hand.length === 0) {
            return colorPriority[0];
        }

        // 统计手牌中各颜色数量
        var colorCount = { red: 0, yellow: 0, green: 0, blue: 0 };
        
        for (var i = 0; i < hand.length; i++) {
            var color = hand[i].color;
            if (colorCount.hasOwnProperty(color)) {
                colorCount[color]++;
            }
        }

        // 选择数量最多的颜色
        var bestColor = colorPriority[0];
        var maxCount = 0;

        for (var j = 0; j < colorPriority.length; j++) {
            var color = colorPriority[j];
            if (colorCount[color] > maxCount) {
                maxCount = colorCount[color];
                bestColor = color;
            }
        }

        return bestColor;
    }

    // 检查是否需要喊 UNO
    function shouldCallUno(hand) {
        return hand.length === 1;
    }

    // 模拟思考延迟
    function getThinkDelay() {
        // 简易难度：0.5-1 秒
        // 中等难度：0.3-0.8 秒
        var min = difficulty === 'easy' ? 500 : 300;
        var max = difficulty === 'easy' ? 1000 : 800;
        return Math.floor(Math.random() * (max - min + 1)) + min;
    }

    // 获取 AI 信息
    function getInfo() {
        return {
            difficulty: difficulty,
            colorPriority: colorPriority
        };
    }

    // 公开接口
    return {
        init: init,
        setDifficulty: setDifficulty,
        getMove: getMove,
        selectWildColor: selectWildColor,
        shouldCallUno: shouldCallUno,
        getThinkDelay: getThinkDelay,
        getInfo: getInfo
    };
})();
